import { act, render, screen } from '@testing-library/react';
import { useContext } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/contexts/AuthContext';
import { AuthContext } from '@/contexts/authContextDef';
import { AUTH_SESSION_EXPIRED_EVENT } from '@/services/api';

vi.mock('@/services/authApi', () => ({
  fetchCurrentUser: vi.fn().mockResolvedValue({
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '+94110000000',
    role: 'admin',
  }),
  logoutApi: vi.fn().mockResolvedValue(undefined),
}));

function CurrentUser() {
  const auth = useContext(AuthContext);
  return <p>{auth?.user?.email ?? 'signed out'}</p>;
}

describe('AuthProvider', () => {
  it('clears a stale user when the session expires', async () => {
    render(
      <AuthProvider>
        <CurrentUser />
      </AuthProvider>,
    );

    expect(await screen.findByText('admin@example.com')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
    });

    expect(screen.getByText('signed out')).toBeInTheDocument();
  });
});
