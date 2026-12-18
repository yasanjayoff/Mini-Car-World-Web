import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Heart, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import logoMark from '@/assets/brand/logo-emblem.jpg';
import { ThemeToggle } from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { useToast } from '@/hooks/useToast';
import { fetchPublicSettings } from '@/services/publicApi';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { label: 'Shop', to: '/shop' },
  { label: 'Real Cars', to: '/real-cars' },
  { label: 'Compare', to: '/compare' },
  { label: 'Journal', to: '/blog' },
  { label: 'About', to: '/about' },
];

export function PublicLayout() {
  const { user, logout } = useAuth();
  const { totalCount, wishlistIds } = useCart();
  const { openPreferences } = useCookieConsent();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const isHeroRoute = location.pathname === '/';
  const transparentOverHero = isHeroRoute && !isScrolled && !mobileMenuOpen && !searchOpen;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <div className="relative isolate flex min-h-screen flex-col text-charcoal">
      <div
        aria-hidden="true"
        className="mcw-ambient-canvas pointer-events-none fixed inset-0 -z-10"
      >
        <svg
          className="mcw-toy-car mcw-toy-car--pink mcw-toy-car--one"
          viewBox="0 0 64 36"
          focusable="false"
        >
          <path
            className="mcw-toy-car__body"
            d="M5 23v-2.5c0-1.5 1-2.8 2.5-3.2l5.2-1.5 6-7.1c.8-.9 1.9-1.4 3.1-1.4h15.4c2 0 3.7.9 4.9 2.5l4.3 5.5 7.1 2c1.5.4 2.5 1.8 2.5 3.3V23c0 1.3-1 2.3-2.3 2.3H7.3C6 25.3 5 24.3 5 23Z"
          />
          <path
            className="mcw-toy-car__window"
            d="m16 15 4.8-5.7c.5-.6 1.2-.9 2-.9h7.6V15H16Zm16.8-6.6h4.2c1.1 0 2.1.5 2.8 1.4l4 5.2H32.8V8.4Z"
          />
          <circle className="mcw-toy-car__wheel" cx="17" cy="24" r="4.3" />
          <circle className="mcw-toy-car__wheel" cx="45" cy="24" r="4.3" />
        </svg>

        <svg
          className="mcw-toy-car mcw-toy-car--blue mcw-toy-car--two"
          viewBox="0 0 64 36"
          focusable="false"
        >
          <path
            className="mcw-toy-car__body"
            d="M4.5 23v-2.4c0-1.4 1-2.6 2.4-3l7.2-1.8 8-7.2c1-.9 2.2-1.3 3.5-1.3h10.8c2.4 0 4.3 1 5.7 2.8l4.2 5.4 8.3 2.1c1.5.4 2.6 1.8 2.6 3.3V23c0 1.3-1 2.3-2.3 2.3H6.8c-1.3 0-2.3-1-2.3-2.3Z"
          />
          <path
            className="mcw-toy-car__window"
            d="m18.7 15 5-4.5c.6-.5 1.2-.8 2-.8h7.1V15H18.7Zm16.9-5.3h.8c1.5 0 2.8.6 3.7 1.8l2.7 3.5h-7.2V9.7Z"
          />
          <circle className="mcw-toy-car__wheel" cx="17" cy="24" r="4.3" />
          <circle className="mcw-toy-car__wheel" cx="46" cy="24" r="4.3" />
        </svg>

        <svg
          className="mcw-toy-car mcw-toy-car--blue mcw-toy-car--three"
          viewBox="0 0 64 36"
          focusable="false"
        >
          <path
            className="mcw-toy-car__body"
            d="M7 23v-9.5c0-1.7 1.3-3 3-3h26.5c1.8 0 3.4.8 4.5 2.2l4.1 5.2 9.1 2c1.6.4 2.8 1.8 2.8 3.5v1.4c0 1.3-1 2.3-2.3 2.3H9.3C8 25.3 7 24.3 7 23Z"
          />
          <path
            className="mcw-toy-car__window"
            d="M13 13h9v5h-9v-5Zm11.5 0h9v5h-9v-5Zm11.5 0h1c1 0 1.9.4 2.5 1.2l3 3.8H36v-5Z"
          />
          <circle className="mcw-toy-car__wheel" cx="18" cy="24" r="4.3" />
          <circle className="mcw-toy-car__wheel" cx="47" cy="24" r="4.3" />
        </svg>

        <svg
          className="mcw-toy-car mcw-toy-car--pink mcw-toy-car--four"
          viewBox="0 0 64 36"
          focusable="false"
        >
          <path
            className="mcw-toy-car__body"
            d="M4 23v-2c0-1.5 1-2.8 2.5-3.2l6.3-1.7 5.8-6.5c1-1.1 2.3-1.7 3.8-1.7h15.2c1.7 0 3.2.7 4.3 2l5.5 6.3 8.8 1.9c1.6.3 2.8 1.8 2.8 3.4V23c0 1.3-1 2.3-2.3 2.3H6.3C5 25.3 4 24.3 4 23Z"
          />
          <path
            className="mcw-toy-car__window"
            d="m17.5 15 4.4-4.9c.4-.5 1-.7 1.7-.7h8.2V15H17.5Zm17.3-5.6h2.8c.9 0 1.7.4 2.3 1.1l3.9 4.5H34.8V9.4Z"
          />
          <circle className="mcw-toy-car__wheel" cx="16" cy="24" r="4.3" />
          <circle className="mcw-toy-car__wheel" cx="47" cy="24" r="4.3" />
        </svg>
      </div>
      <header
        className={cn(
          'z-40 w-full transition-[background-color,border-color,color,box-shadow] duration-200',
          isHeroRoute ? 'fixed inset-x-0 top-0' : 'sticky top-0',
          transparentOverHero
            ? 'border-b border-transparent bg-gradient-to-b from-obsidian/75 to-transparent text-white'
            : 'border-b border-charcoal/10 bg-surfaceWhite/80 text-charcoal shadow-card backdrop-blur-md supports-[backdrop-filter]:bg-surfaceWhite/75',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src={logoMark} alt="Mini Car World logo" className="h-9 w-9 rounded-full" />
            <span
              className={cn(
                'font-display text-lg font-bold tracking-tight sm:text-xl',
                transparentOverHero ? 'text-white' : 'text-charcoal',
              )}
            >
              Mini Car World
            </span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                    transparentOverHero
                      ? isActive
                        ? 'bg-white/15 font-semibold text-white'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                      : isActive
                        ? 'bg-lightPink font-semibold text-neonPinkText'
                        : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <ThemeToggle overHero={transparentOverHero} />
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle product search"
              aria-expanded={searchOpen}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
                transparentOverHero
                  ? 'text-white/90 hover:bg-white/10 hover:text-white'
                  : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <Link
              to="/account/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className={cn(
                'relative inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
                transparentOverHero
                  ? 'text-white/90 hover:bg-white/10 hover:text-white'
                  : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlistIds.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-charcoal px-1 text-[11px] font-bold tabular-nums text-surfaceWhite">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart (${totalCount} items)`}
              className={cn(
                'relative inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
                transparentOverHero
                  ? 'text-white/90 hover:bg-white/10 hover:text-white'
                  : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {totalCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-neonPinkStrong px-1 text-[11px] font-bold tabular-nums text-white">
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
                  className={cn(
                    'inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors duration-150',
                    transparentOverHero
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                      : 'border-charcoal/15 bg-surfaceWhite text-charcoal hover:bg-lightGrey',
                  )}
                >
                  <User
                    className={cn(
                      'h-4 w-4',
                      transparentOverHero ? 'text-white' : 'text-neonPinkText',
                    )}
                    aria-hidden="true"
                  />
                  <span className="max-w-28 truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-48 rounded-xl border border-charcoal/10 bg-surfaceWhite p-1.5 text-charcoal shadow-popover"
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
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-neonPinkText hover:bg-lightPink"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => void handleLogout()}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-charcoal/10 px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className={cn(
                    'inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors duration-150',
                    transparentOverHero
                      ? 'text-white/90 hover:bg-white/10 hover:text-white'
                      : 'text-charcoal/85 hover:bg-lightGrey hover:text-charcoal',
                  )}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-xl bg-neonPinkStrong px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#a51e62]"
                >
                  Sign up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors lg:hidden',
                transparentOverHero
                  ? 'text-white hover:bg-white/10'
                  : 'text-charcoal hover:bg-lightGrey',
              )}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-charcoal/10 bg-surfaceWhite/95 px-4 py-3.5 text-charcoal backdrop-blur-md sm:px-6 lg:px-8">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search miniature models (e.g. Porsche, GT-R, 1:18)..."
                aria-label="Search miniature cars"
                className="h-11 flex-1 rounded-xl border border-charcoal/20 bg-surfaceWhite px-4 text-sm text-charcoal placeholder:text-mutedInk focus:border-neonPinkStrong"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-charcoal px-5 text-sm font-semibold text-surfaceWhite transition-opacity hover:opacity-90"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="border-t border-charcoal/10 bg-surfaceWhite/95 px-4 py-4 text-charcoal backdrop-blur-md lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-lightPink font-semibold text-neonPinkText'
                        : 'text-charcoal hover:bg-lightGrey',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2.5 text-sm font-medium',
                    isActive
                      ? 'bg-lightPink font-semibold text-neonPinkText'
                      : 'text-charcoal hover:bg-lightGrey',
                  )
                }
              >
                Contact
              </NavLink>
              <div className="mt-2 flex items-center justify-between border-t border-charcoal/10 pt-3">
                <span className="text-sm font-medium text-charcoal">Theme</span>
                <ThemeToggle variant="segmented" />
              </div>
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
                      className="flex-1 rounded-xl bg-red-600 py-2.5 text-center text-sm font-semibold text-white"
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
                      className="flex-1 rounded-xl bg-neonPinkStrong py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Sign up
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

      <footer className="mcw-glass-footer mt-20 text-charcoal">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={logoMark} alt="Mini Car World" className="h-9 w-9 rounded-full" />
              <span className="font-display text-lg font-bold tracking-tight">Mini Car World</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mutedInk">
              Collectible die-cast cars in Sri Lanka alongside a source-verified full-size
              automobile archive.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-charcoal">Explore</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-mutedInk">
              <li>
                <Link to="/shop" className="transition-colors hover:text-charcoal">
                  Mini Car Shop
                </Link>
              </li>
              <li>
                <Link to="/real-cars" className="transition-colors hover:text-charcoal">
                  Real Cars Encyclopedia
                </Link>
              </li>
              <li>
                <Link to="/compare" className="transition-colors hover:text-charcoal">
                  Compare Real Cars
                </Link>
              </li>
              <li>
                <Link to="/blog" className="transition-colors hover:text-charcoal">
                  Automotive Journal
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-charcoal">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-charcoal">
              Customer Care &amp; Legal
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-mutedInk">
              <li>
                <Link to="/contact" className="transition-colors hover:text-charcoal">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition-colors hover:text-charcoal">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="transition-colors hover:text-charcoal">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-charcoal">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="transition-colors hover:text-charcoal">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-charcoal">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-left transition-colors hover:text-charcoal"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-charcoal">Showroom</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-mutedInk">
              <li>{settings?.storeAddress ?? 'Colombo, Sri Lanka'}</li>
              <li>{settings?.contactEmail ?? 'hello@minicarworld.lk'}</li>
              <li className="tabular-nums">{settings?.contactPhone ?? '+94 11 234 5678'}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-charcoal/10 px-4 py-5 text-center text-sm text-mutedInk">
          © {new Date().getFullYear()} Mini Car World. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
