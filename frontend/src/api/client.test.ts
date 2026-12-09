import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './client';
import { getExperience, getProfile, getProjects, login } from './content';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('API client', () => {
  it('uses the configured base URL and existing public endpoint paths', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/base/');
    const profile = {
      name: 'Sample', headline: 'Developer', bio: 'Bio', skills: ['C#'],
      linkedInUrl: null, gitHubUrl: null, email: null, resumeUrl: null,
    };
    const experience = [{
      id: 1, title: 'Developer', company: 'Example', startDate: '2022-01-01',
      endDate: null, description: 'Role', techTags: ['C#'],
    }];
    const projects = [{
      id: 2, name: 'Portfolio', description: 'Project', techStack: ['React'],
      repositoryUrl: null, liveUrl: null, imageUrl: null,
    }];
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(profile), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(experience), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(projects), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await getProfile()).toEqual(profile);
    expect(await getExperience()).toEqual(experience);
    expect(await getProjects()).toEqual(projects);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.example.test/base/api/public/profile',
      'https://api.example.test/base/api/public/experience',
      'https://api.example.test/base/api/public/projects',
    ]);
  });

  it('sends login credentials as JSON and returns the backend response', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5106');
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ accessToken: 'test-token', expiresAtUtc: '2026-01-01T00:00:00Z' }),
      { status: 200 },
    ));
    vi.stubGlobal('fetch', fetchMock);
    expect(await login({ username: 'admin', password: 'test' })).toEqual({
      accessToken: 'test-token', expiresAtUtc: '2026-01-01T00:00:00Z',
    });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:5106/api/auth/login', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'test' }),
    }));
  });

  it.each([404, 401])('surfaces ProblemDetails for HTTP %s', async status => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5106');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ title: 'Failed', detail: 'Request could not be completed.' }), { status },
    )));
    await expect(getProfile()).rejects.toMatchObject({
      name: 'ApiError', kind: 'http', status, message: 'Request could not be completed.',
    });
  });

  it('reports network and invalid JSON failures', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5106');
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError('network failed'))
      .mockResolvedValueOnce(new Response('not json', { status: 200 }))
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(getProjects()).rejects.toMatchObject({ kind: 'network' });
    await expect(getProjects()).rejects.toMatchObject({ kind: 'response', status: 200 });
    await expect(getProjects()).rejects.toMatchObject({ kind: 'http', status: 503 });
  });

  it('rejects missing or invalid configuration before requesting', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    for (const base of ['', 'not a URL', 'https://user:password@example.test']) {
      vi.stubEnv('VITE_API_BASE_URL', base);
      await expect(getProfile()).rejects.toBeInstanceOf(ApiError);
      await expect(getProfile()).rejects.toMatchObject({ kind: 'configuration' });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
