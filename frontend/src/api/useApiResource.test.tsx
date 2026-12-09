import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useApiResource } from './useApiResource';

function Resource({ load }: { load: (signal: AbortSignal) => Promise<string> }) {
  const state = useApiResource(load);
  if (state.status === 'loading') return <p>Loading</p>;
  if (state.status === 'error') return <p>{state.error.message}</p>;
  return <p>{state.data}</p>;
}

describe('useApiResource', () => {
  it('exposes loading and successful data', async () => {
    let resolve!: (value: string) => void;
    const load = () => new Promise<string>(done => { resolve = done; });
    render(<Resource load={load} />);
    expect(screen.getByText('Loading')).toBeInTheDocument();
    await act(async () => resolve('Loaded'));
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });

  it('exposes an error instead of empty success', async () => {
    const load = () => Promise.reject(new Error('API unavailable'));
    render(<Resource load={load} />);
    expect(await screen.findByText('API unavailable')).toBeInTheDocument();
  });

  it('aborts pending work on unmount', async () => {
    let signal: AbortSignal | undefined;
    let reject!: (error: Error) => void;
    const load = vi.fn((requestSignal: AbortSignal) => {
      signal = requestSignal;
      return new Promise<string>((_, fail) => { reject = fail; });
    });
    const { unmount } = render(<Resource load={load} />);
    unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => reject(new Error('cancelled')));
  });
});
