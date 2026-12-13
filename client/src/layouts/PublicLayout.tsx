import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Heart, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import logoMark from '@/assets/brand/logo-mark.svg';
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
    <div className="flex min-h-screen flex-col bg-surfaceWhite text-charcoal">
      <header
        className={cn(
          'z-40 w-full transition-[background-color,border-color,color] duration-200',
          isHeroRoute ? 'fixed inset-x-0 top-0' : 'sticky top-0',
          transparentOverHero
            ? 'border-b border-transparent bg-gradient-to-b from-obsidian/75 to-transparent text-surfaceWhite'
            : 'border-b border-charcoal/10 bg-surfaceWhite text-charcoal shadow-card',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src={logoMark} alt="Mini Car World logo" className="h-9 w-9 rounded-full" />
            <span
              className={cn(
                'font-display text-lg font-bold tracking-tight sm:text-xl',
                transparentOverHero ? 'text-surfaceWhite' : 'text-charcoal',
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
                        ? 'bg-surfaceWhite/15 font-semibold text-surfaceWhite'
                        : 'text-surfaceWhite/85 hover:bg-surfaceWhite/10 hover:text-surfaceWhite'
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
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle product search"
              aria-expanded={searchOpen}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
                transparentOverHero
                  ? 'text-surfaceWhite/90 hover:bg-surfaceWhite/10 hover:text-surfaceWhite'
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
                  ? 'text-surfaceWhite/90 hover:bg-surfaceWhite/10 hover:text-surfaceWhite'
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
                  ? 'text-surfaceWhite/90 hover:bg-surfaceWhite/10 hover:text-surfaceWhite'
                  : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {totalCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-neonPinkStrong px-1 text-[11px] font-bold tabular-nums text-surfaceWhite">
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
                      ? 'border-surfaceWhite/25 bg-surfaceWhite/10 text-surfaceWhite hover:bg-surfaceWhite/20'
                      : 'border-charcoal/15 bg-surfaceWhite text-charcoal hover:bg-lightGrey',
                  )}
                >
                  <User
                    className={cn(
                      'h-4 w-4',
                      transparentOverHero ? 'text-surfaceWhite' : 'text-neonPinkText',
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
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-charcoal/10 px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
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
                      ? 'text-surfaceWhite/90 hover:bg-surfaceWhite/10 hover:text-surfaceWhite'
                      : 'text-charcoal/85 hover:bg-lightGrey hover:text-charcoal',
                  )}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-xl bg-neonPinkStrong px-4 text-sm font-semibold text-surfaceWhite transition-colors duration-150 hover:bg-[#a51e62]"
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
                  ? 'text-surfaceWhite hover:bg-surfaceWhite/10'
                  : 'text-charcoal hover:bg-lightGrey',
              )}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-charcoal/10 bg-surfaceWhite px-4 py-3.5 text-charcoal sm:px-6 lg:px-8">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search miniature models (e.g. Porsche, GT-R, 1:18)..."
                aria-label="Search miniature cars"
                className="h-11 flex-1 rounded-xl border border-charcoal/20 bg-surfaceWhite px-4 text-sm text-charcoal focus:border-neonPinkStrong"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-charcoal px-5 text-sm font-semibold text-surfaceWhite transition-colors hover:bg-obsidianElevated"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="border-t border-charcoal/10 bg-surfaceWhite px-4 py-4 text-charcoal lg:hidden">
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

      <footer className="mt-20 border-t border-charcoal/10 bg-obsidian text-surfaceWhite">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={logoMark} alt="Mini Car World" className="h-9 w-9 rounded-full" />
              <span className="font-display text-lg font-bold tracking-tight">Mini Car World</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-surfaceWhite/70">
              Collectible die-cast cars in Sri Lanka alongside a source-verified full-size
              automobile archive.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-surfaceWhite">Explore</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-surfaceWhite/75">
              <li>
                <Link to="/shop" className="transition-colors hover:text-surfaceWhite">
                  Mini Car Shop
                </Link>
              </li>
              <li>
                <Link to="/real-cars" className="transition-colors hover:text-surfaceWhite">
                  Real Cars Encyclopedia
                </Link>
              </li>
              <li>
                <Link to="/compare" className="transition-colors hover:text-surfaceWhite">
                  Compare Real Cars
                </Link>
              </li>
              <li>
                <Link to="/blog" className="transition-colors hover:text-surfaceWhite">
                  Automotive Journal
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-surfaceWhite">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-surfaceWhite">
              Customer Care &amp; Legal
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-surfaceWhite/75">
              <li>
                <Link to="/contact" className="transition-colors hover:text-surfaceWhite">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition-colors hover:text-surfaceWhite">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="transition-colors hover:text-surfaceWhite">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-surfaceWhite">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="transition-colors hover:text-surfaceWhite">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-surfaceWhite">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-left transition-colors hover:text-surfaceWhite"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-surfaceWhite">Showroom</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-surfaceWhite/75">
              <li>{settings?.storeAddress ?? 'Colombo, Sri Lanka'}</li>
              <li>{settings?.contactEmail ?? 'hello@minicarworld.lk'}</li>
              <li className="tabular-nums">{settings?.contactPhone ?? '+94 11 234 5678'}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-surfaceWhite/10 px-4 py-5 text-center text-sm text-surfaceWhite/55">
          © {new Date().getFullYear()} Mini Car World. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
