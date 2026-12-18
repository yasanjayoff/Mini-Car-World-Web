import {
  ArrowLeft,
  Car,
  Factory,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import logoMark from '@/assets/brand/logo-mark.svg';
import { ThemeToggle } from '@/components';
import { cn } from '@/utils/cn';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Brands', to: '/admin/brands', icon: Tag },
  { label: 'Real Cars', to: '/admin/cars', icon: Car },
  { label: 'Manufacturers', to: '/admin/manufacturers', icon: Factory },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Blog Articles', to: '/admin/articles', icon: FileText },
  { label: 'Content & Settings', to: '/admin/content', icon: Settings },
  { label: 'FAQs', to: '/admin/faqs', icon: HelpCircle },
  { label: 'Advertising', to: '/admin/ads', icon: Megaphone },
  { label: 'Messages', to: '/admin/messages', icon: MessageSquare },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-lightGrey text-charcoal dark:bg-canvasBase">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-obsidian text-white transition-transform duration-200 dark:border-r dark:border-white/10 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img src={logoMark} alt="Mini Car World" className="h-8 w-8 rounded-full" />
            <div>
              <p className="font-display text-sm font-bold">MCW Admin</p>
              <p className="text-sm text-white/60">Control Center</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-neonPinkStrong text-white'
                      : 'text-white/75 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-charcoal/10 bg-surfaceWhite px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="rounded-xl p-2 text-charcoal hover:bg-lightGrey lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-base font-bold text-charcoal">
              Mini Car World Administration
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/" className="text-sm font-semibold text-neonPinkText hover:underline">
              View Live Site →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
