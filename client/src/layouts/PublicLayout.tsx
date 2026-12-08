import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Heart, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import logoMark from '@/assets/brand/logo-mark.svg';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { useToast } from '@/hooks/useToast';
import { fetchPublicSettings } from '@/services/publicApi';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Mini Car Shop', to: '/shop' },
  { label: 'Real Cars', to: '/real-cars' },
  { label: 'Car Comparison', to: '/compare' },
  { label: 'Blog / News', to: '/blog' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function PublicLayout() {
  const { user, logout } = useAuth();
  const { totalCount, wishlistIds } = useCart();
  const { openPreferences } = useCookieConsent();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    showToast({ variant: 'info', title: 'Signed out' });
    navigate('/');
  };

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchPublicSettings,
    staleTime: 120_000,
  });

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surfaceWhite text-charcoal">
      <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-surfaceWhite/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <img
              src={logoMark}
              alt="Mini Car World logo"
              className="h-8 w-8 rounded-full sm:h-10 sm:w-10"
            />
            <div className="leading-tight">
              <span className="block font-display text-sm font-extrabold tracking-tight text-charcoal sm:text-base">
                MINI CAR WORLD
              </span>
              <span className="hidden text-[11px] font-medium text-charcoal/60 2xl:block">
                Collectibles &amp; Real Auto Archive
              </span>
            </div>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors 2xl:px-3 2xl:text-sm',
                    isActive
                      ? 'bg-lightPink font-semibold text-neonPinkText'
                      : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle product search"
              aria-expanded={searchOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-charcoal/80 transition-colors hover:bg-lightGrey hover:text-charcoal sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <Link
              to="/account/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-charcoal/80 transition-colors hover:bg-lightGrey hover:text-charcoal sm:h-10 sm:w-10"
            >
              <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-softCyan px-1 text-[10px] font-bold text-charcoal sm:right-1 sm:top-1">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart (${totalCount} items)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-charcoal/80 transition-colors hover:bg-lightGrey hover:text-charcoal sm:h-10 sm:w-10"
            >
              <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
              {totalCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neonPinkStrong px-1 text-[10px] font-bold text-surfaceWhite sm:right-1 sm:top-1">
                  {totalCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-charcoal/15 bg-surfaceWhite px-3 text-xs font-semibold text-charcoal transition-colors hover:bg-lightGrey 2xl:h-10 2xl:text-sm"
                >
                  <User className="h-4 w-4 text-neonPinkText" aria-hidden="true" />
                  <span className="max-w-28 truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-48 rounded-xl border border-charcoal/10 bg-surfaceWhite p-1.5 shadow-cardHover"
                  >
                    <Link
                      role="menuitem"
                      to="/account/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-charcoal hover:bg-lightGrey"
                    >
                      My Profile
                    </Link>
                    <Link
                      role="menuitem"
                      to="/account/orders"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-charcoal hover:bg-lightGrey"
                    >
                      My Orders
                    </Link>
                    <Link
                      role="menuitem"
                      to="/account/wishlist"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-charcoal hover:bg-lightGrey"
                    >
                      My Wishlist
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        role="menuitem"
                        to="/admin"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-neonPinkText hover:bg-lightPink/60"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => void handleLogout()}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-charcoal/10 px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-charcoal/15 px-3 text-xs font-semibold text-charcoal transition-colors hover:bg-lightGrey 2xl:h-10 2xl:text-sm"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-9 items-center rounded-xl bg-neonPinkStrong px-3 text-xs font-semibold text-surfaceWhite transition-colors hover:bg-[#ad2068] 2xl:h-10 2xl:px-3.5 2xl:text-sm"
                >
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-charcoal hover:bg-lightGrey lg:hidden sm:h-10 sm:w-10"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-charcoal/10 bg-lightGrey/70 px-4 py-3 sm:px-6 lg:px-8">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search miniature models (e.g. Porsche, GT-R, 1:18)..."
                aria-label="Search miniature cars"
                className="h-10 flex-1 rounded-xl border border-charcoal/20 bg-surfaceWhite px-3.5 text-sm text-charcoal"
              />
              <button
                type="submit"
                className="h-10 rounded-xl bg-charcoal px-4 text-sm font-semibold text-surfaceWhite hover:bg-charcoal/90"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="border-t border-charcoal/10 bg-surfaceWhite px-4 py-4 lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-lightPink text-neonPinkText font-semibold'
                        : 'text-charcoal hover:bg-lightGrey',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 flex gap-2 border-t border-charcoal/10 pt-3 sm:hidden">
                {user ? (
                  <>
                    <Link
                      to="/account/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl border border-charcoal/20 py-2.5 text-center text-sm font-semibold text-charcoal"
                    >
                      My Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex-1 rounded-xl bg-red-600 py-2.5 text-center text-sm font-semibold text-surfaceWhite"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl border border-charcoal/20 py-2.5 text-center text-sm font-semibold text-charcoal"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl bg-neonPinkStrong py-2.5 text-center text-sm font-semibold text-surfaceWhite"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-charcoal/10 bg-charcoal text-surfaceWhite">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={logoMark} alt="Mini Car World" className="h-10 w-10 rounded-full" />
              <span className="font-display text-lg font-extrabold">MINI CAR WORLD</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-surfaceWhite/75">
              Collectible die-cast cars in Sri Lanka alongside a strictly source-cited full-size
              automobile encyclopedia.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-softCyan">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-surfaceWhite/80">
              <li>
                <Link to="/shop" className="hover:text-pastelPink">
                  Mini Car Shop
                </Link>
              </li>
              <li>
                <Link to="/real-cars" className="hover:text-pastelPink">
                  Real Cars Encyclopedia
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-pastelPink">
                  Compare Real Cars
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-pastelPink">
                  Automotive Journal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-softCyan">
              Customer Care &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-surfaceWhite/80">
              <li>
                <Link to="/faq" className="hover:text-pastelPink">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="hover:text-pastelPink">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-pastelPink">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-pastelPink">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-pastelPink">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-left hover:text-pastelPink"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-softCyan">
              Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-surfaceWhite/80">
              <li>{settings?.storeAddress ?? 'Colombo, Sri Lanka'}</li>
              <li>{settings?.contactEmail ?? 'hello@minicarworld.lk'}</li>
              <li>{settings?.contactPhone ?? '+94 11 234 5678'}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-surfaceWhite/10 px-4 py-4 text-center text-xs text-surfaceWhite/60">
          © {new Date().getFullYear()} Mini Car World. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
