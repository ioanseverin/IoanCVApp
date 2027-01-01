import { request } from './client';
import type { ExperienceEntry, LoginRequest, LoginResponse, Profile, Project } from './types';

export function getProfile(signal?: AbortSignal): Promise<Profile> {
  return request<Profile>('api/public/profile', { signal });
}

export function getExperience(signal?: AbortSignal): Promise<ExperienceEntry[]> {
  return request<ExperienceEntry[]>('api/public/experience', { signal });
}

export function getProjects(signal?: AbortSignal): Promise<Project[]> {
  return request<Project[]>('api/public/projects', { signal });
}

export function login(credentials: LoginRequest, signal?: AbortSignal): Promise<LoginResponse> {
  return request<LoginResponse>('api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
    signal,
  });
}
