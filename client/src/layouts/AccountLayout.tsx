import { Heart, KeyRound, Package, User } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Breadcrumbs, PageLayout } from '@/components';
import { cn } from '@/utils/cn';

const ACCOUNT_LINKS = [
  { label: 'My Profile & Addresses', to: '/account/profile', icon: User },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'My Wishlist', to: '/account/wishlist', icon: Heart },
  { label: 'Change Password', to: '/account/password', icon: KeyRound },
];

export function AccountLayout() {
  return (
    <PageLayout>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3 lg:border-r lg:border-charcoal/10 lg:pr-6">
          <nav aria-label="Account Navigation" className="flex flex-col gap-1">
            {ACCOUNT_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-lightPink font-semibold text-neonPinkText'
                        : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 lg:col-span-9">
          <Outlet />
        </div>
      </div>
    </PageLayout>
  );
}
