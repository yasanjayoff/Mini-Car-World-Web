import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { ToastViewport } from '@/components';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AppRouter } from '@/routes/AppRouter';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ToastProvider>
            <CookieConsentProvider>
              <AuthProvider>
                <CartProvider>
                  <BrowserRouter>
                    <AppRouter />
                    <CookieConsentBanner />
                    <ToastViewport />
                  </BrowserRouter>
                </CartProvider>
              </AuthProvider>
            </CookieConsentProvider>
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
