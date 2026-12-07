import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PageLayout, Skeleton } from '@/components';
import { PublicLayout } from '@/layouts/PublicLayout';
import { RouteStubPage } from '@/pages/RouteStubPage';
import { AdminRoute, ProtectedRoute } from '@/routes/RouteGuards';

const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const ShopPage = lazy(() => import('@/pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('@/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const RealCarsPage = lazy(() =>
  import('@/pages/RealCarsPage').then((m) => ({ default: m.RealCarsPage })),
);
const RealCarDetailPage = lazy(() =>
  import('@/pages/RealCarDetailPage').then((m) => ({ default: m.RealCarDetailPage })),
);
const BlogListPage = lazy(() =>
  import('@/pages/BlogListPage').then((m) => ({ default: m.BlogListPage })),
);
const BlogDetailPage = lazy(() =>
  import('@/pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage })),
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const FaqPage = lazy(() => import('@/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteFallback() {
  return (
    <PageLayout>
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    </PageLayout>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/product/:slug" element={<ProductDetailPage />} />
          <Route path="/real-cars" element={<RealCarsPage />} />
          <Route path="/real-cars/:manufacturer" element={<RealCarsPage />} />
          <Route path="/real-cars/:manufacturer/:model" element={<RealCarDetailPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          <Route
            path="/compare"
            element={
              <RouteStubPage
                title="Car Comparison"
                description="Side-by-side 2–3 real car comparison is scheduled in Phase 6."
                phaseLabel="Phase 6"
              />
            }
          />
          <Route
            path="/cart"
            element={
              <RouteStubPage
                title="Shopping Cart"
                description="Full server-validated cart, merge, and checkout are scheduled in Phase 5."
                phaseLabel="Phase 5"
              />
            }
          />

          {/* Protected Customer Routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/checkout"
              element={
                <RouteStubPage
                  title="Checkout"
                  description="Authenticated checkout with COD, Bank Transfer, and PayHere sandbox is scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
            <Route
              path="/account/profile"
              element={
                <RouteStubPage
                  title="My Profile"
                  description="Customer dashboard is scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
            <Route
              path="/account/orders"
              element={
                <RouteStubPage
                  title="My Orders"
                  description="Order history & status tracking are scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
            <Route
              path="/account/orders/:id"
              element={
                <RouteStubPage
                  title="Order Details"
                  description="Order details & timeline are scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
            <Route
              path="/account/wishlist"
              element={
                <RouteStubPage
                  title="My Wishlist"
                  description="Saved wishlist is scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
            <Route
              path="/account/password"
              element={
                <RouteStubPage
                  title="Change Password"
                  description="Password settings are scheduled in Phase 5."
                  phaseLabel="Phase 5"
                />
              }
            />
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="/admin/*"
              element={
                <RouteStubPage
                  title="Admin Dashboard"
                  description="Full Admin Dashboard is scheduled in Phase 7."
                  phaseLabel="Phase 7"
                />
              }
            />
          </Route>

          <Route
            path="/privacy-policy"
            element={
              <RouteStubPage
                title="Privacy Policy"
                description="Legal & AdSense compliance pages are scheduled in Phase 8."
                phaseLabel="Phase 8"
              />
            }
          />
          <Route
            path="/cookie-policy"
            element={
              <RouteStubPage
                title="Cookie Policy"
                description="Cookie consent & policy pages are scheduled in Phase 8."
                phaseLabel="Phase 8"
              />
            }
          />
          <Route
            path="/terms"
            element={
              <RouteStubPage
                title="Terms & Conditions"
                description="Terms & Conditions page is scheduled in Phase 8."
                phaseLabel="Phase 8"
              />
            }
          />
          <Route
            path="/shipping-returns"
            element={
              <RouteStubPage
                title="Shipping & Returns"
                description="Shipping & Returns policy page is scheduled in Phase 8."
                phaseLabel="Phase 8"
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
