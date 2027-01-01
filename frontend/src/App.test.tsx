import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('routes', () => {
  it.each([
    ['/', 'About'],
    ['/experience', 'Experience'],
    ['/projects', 'Projects'],
    ['/login', 'Login'],
    ['/admin', 'Admin'],
    ['/missing', 'Page not found'],
  ])('renders %s', (path, title) => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });
});
