import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PageLayout, Skeleton } from '@/components';
import { AccountLayout } from '@/layouts/AccountLayout';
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
const ComparePage = lazy(() =>
  import('@/pages/ComparePage').then((m) => ({ default: m.ComparePage })),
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
const CartPage = lazy(() => import('@/pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const OrderConfirmationPage = lazy(() =>
  import('@/pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage })),
);
const AccountProfilePage = lazy(() =>
  import('@/pages/AccountPages').then((m) => ({ default: m.AccountProfilePage })),
);
const AccountOrdersPage = lazy(() =>
  import('@/pages/AccountPages').then((m) => ({ default: m.AccountOrdersPage })),
);
const AccountOrderDetailPage = lazy(() =>
  import('@/pages/AccountPages').then((m) => ({ default: m.AccountOrderDetailPage })),
);
const AccountWishlistPage = lazy(() =>
  import('@/pages/AccountPages').then((m) => ({ default: m.AccountWishlistPage })),
);
const AccountPasswordPage = lazy(() =>
  import('@/pages/AccountPages').then((m) => ({ default: m.AccountPasswordPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const AdminLayout = lazy(() =>
  import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminOverviewPage = lazy(() =>
  import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminProductsPage = lazy(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminCategoriesPage = lazy(() =>
  import('@/pages/admin/AdminTaxonomiesPage').then((m) => ({ default: m.AdminCategoriesPage })),
);
const AdminBrandsPage = lazy(() =>
  import('@/pages/admin/AdminTaxonomiesPage').then((m) => ({ default: m.AdminBrandsPage })),
);
const AdminManufacturersPage = lazy(() =>
  import('@/pages/admin/AdminTaxonomiesPage').then((m) => ({ default: m.AdminManufacturersPage })),
);
const AdminCarsPage = lazy(() =>
  import('@/pages/admin/AdminCarsPage').then((m) => ({ default: m.AdminCarsPage })),
);
const AdminOrdersPage = lazy(() =>
  import('@/pages/admin/AdminOrdersCustomersPage').then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminCustomersPage = lazy(() =>
  import('@/pages/admin/AdminOrdersCustomersPage').then((m) => ({ default: m.AdminCustomersPage })),
);
const AdminArticlesPage = lazy(() =>
  import('@/pages/admin/AdminEditorialSettingsPage').then((m) => ({
    default: m.AdminArticlesPage,
  })),
);
const AdminContentSettingsPage = lazy(() =>
  import('@/pages/admin/AdminEditorialSettingsPage').then((m) => ({
    default: m.AdminContentSettingsPage,
  })),
);
const AdminFaqsPage = lazy(() =>
  import('@/pages/admin/AdminEditorialSettingsPage').then((m) => ({ default: m.AdminFaqsPage })),
);
const AdminAdsPage = lazy(() =>
  import('@/pages/admin/AdminEditorialSettingsPage').then((m) => ({ default: m.AdminAdsPage })),
);
const AdminMessagesPage = lazy(() =>
  import('@/pages/admin/AdminEditorialSettingsPage').then((m) => ({
    default: m.AdminMessagesPage,
  })),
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

          <Route path="/compare" element={<ComparePage />} />
          <Route path="/cart" element={<CartPage />} />

          {/* Protected Customer Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderRef" element={<OrderConfirmationPage />} />
            <Route path="/account" element={<AccountLayout />}>
              <Route path="profile" element={<AccountProfilePage />} />
              <Route path="orders" element={<AccountOrdersPage />} />
              <Route path="orders/:id" element={<AccountOrderDetailPage />} />
              <Route path="wishlist" element={<AccountWishlistPage />} />
              <Route path="password" element={<AccountPasswordPage />} />
            </Route>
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

        {/* Admin Protected Routes (Dedicated AdminLayout, zero ads) */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="cars" element={<AdminCarsPage />} />
            <Route path="manufacturers" element={<AdminManufacturersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="articles" element={<AdminArticlesPage />} />
            <Route path="content" element={<AdminContentSettingsPage />} />
            <Route path="faqs" element={<AdminFaqsPage />} />
            <Route path="ads" element={<AdminAdsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
