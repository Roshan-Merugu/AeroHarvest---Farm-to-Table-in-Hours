import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';

const authMocks = vi.hoisted(() => {
  const mockUser = {
    id: 'user-1',
    email: 'marcus@urbanplate.sg',
    user_metadata: { role: 'restaurant', name: 'Marcus Chen' },
  };

  const mockSession = {
    access_token: 'token',
    refresh_token: 'refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: mockUser,
  };

  const mockProfile = {
    id: 'user-1',
    name: 'Marcus Chen',
    email: 'marcus@urbanplate.sg',
    phone: '+65 9123 4567',
    role: 'restaurant',
    business_name: 'Urban Plate',
    location: 'Singapore',
    created_at: '2026-01-01T00:00:00Z',
  };

  return {
    mockUser,
    mockSession,
    mockProfile,
    authStateCallback: null as null | ((_event: string, session: unknown) => void),
  };
});

vi.mock('@/integration/supabase/client', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      onAuthStateChange: vi.fn((callback) => {
        authMocks.authStateCallback = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      getSession: vi.fn(async () => ({ data: { session: null } })),
      signInWithPassword: vi.fn(async () => {
        authMocks.authStateCallback?.('SIGNED_IN', authMocks.mockSession);
        return { data: { session: authMocks.mockSession, user: authMocks.mockUser }, error: null };
      }),
      signOut: vi.fn(async () => ({ error: null })),
    },
    from: vi.fn((table: string) => {
      if (table !== 'profiles') throw new Error(`Unexpected table in auth test: ${table}`);
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn(async () => ({ data: authMocks.mockProfile, error: null })),
          })),
        })),
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(async () => ({ data: authMocks.mockProfile, error: null })),
          })),
        })),
        upsert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(async () => ({ data: authMocks.mockProfile, error: null })),
          })),
        })),
      };
    }),
  },
}));

vi.mock('@/services/data', () => ({
  getAll: vi.fn(async () => []),
  createRecord: vi.fn(),
  deleteRecord: vi.fn(),
  updateRecord: vi.fn(),
}));

describe('Supabase auth flow', () => {
  beforeEach(() => {
    authMocks.authStateCallback = null;
    localStorage.clear();
    window.history.pushState({}, '', '/login');
  });

  it('loads the profile role after login and shows the dashboard', async () => {
    render(<App />);

    fireEvent.change(await screen.findByLabelText('Email address'), {
      target: { value: 'marcus@urbanplate.sg' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => expect(window.location.pathname).toBe('/dashboard'));
    expect(await screen.findByText('Dashboard Overview')).toBeInTheDocument();
    expect(screen.getByText(/restaurant dashboard/i)).toBeInTheDocument();
  });
});
