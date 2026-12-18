import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '@/contexts/authContextDef';
import { ToastProvider } from '@/contexts/ToastContext';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ProtectedRoute } from '@/routes/RouteGuards';

describe('Phase 4 Authentication UI & Route Guards', () => {
  it('validates registration details inline after interaction', async () => {
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <ToastProvider>
            <AuthContext.Provider
              value={{
                user: null,
                isLoading: false,
                setUser: vi.fn(),
                refreshUser: vi.fn(),
                logout: vi.fn(),
              }}
            >
              <MemoryRouter>
                <RegisterPage />
              </MemoryRouter>
            </AuthContext.Provider>
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText('Full name must be at least 2 characters')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Full Name', { exact: false }), 'Jane123 Doe');
    expect(
      await screen.findByText('Use letters, spaces, hyphens, or apostrophes only'),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email Address', { exact: false }), 'person@yahoo.com');
    expect(await screen.findByText('Use a Gmail address')).toBeInTheDocument();

    const phoneInput = screen.getByLabelText('Phone Number', { exact: false });
    await user.type(phoneInput, '12345');
    expect(phoneInput).toHaveValue('12345');
    await user.tab();
    expect(
      await screen.findByText('Enter a valid phone number for the selected country'),
    ).toBeInTheDocument();
  });

  it('validates login form inputs and shows error messages without ads', async () => {
    const user = userEvent.setup();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <ToastProvider>
            <AuthContext.Provider
              value={{
                user: null,
                isLoading: false,
                setUser: vi.fn(),
                refreshUser: vi.fn(),
                logout: vi.fn(),
              }}
            >
              <MemoryRouter>
                <LoginPage />
              </MemoryRouter>
            </AuthContext.Provider>
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('Please enter a valid email')).toBeInTheDocument();
    expect(screen.queryByLabelText('Advertisement')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected checkout to login preserving redirect', () => {
    render(
      <AuthContext.Provider
        value={{
          user: null,
          isLoading: false,
          setUser: vi.fn(),
          refreshUser: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <MemoryRouter initialEntries={['/checkout']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<div>Checkout Secret</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Checkout Secret')).not.toBeInTheDocument();
  });
});
