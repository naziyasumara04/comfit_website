'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Inbox,
  ShoppingBag,
  FileSpreadsheet,
  Users,
  Building2,
  FlaskConical,
  MessageSquare,
  CalendarClock,
  Image as ImageIcon,
  BarChart3,
  Bell,
  Settings,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';
import { ComfitLogo } from '../layout/ComfitLogo';
import { getNotifications } from '@/services/b2b.service';

interface AdminSidebarProps {
  onClose?: () => void;
  className?: string;
}

interface NavGroup {
  label: string;
  items: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ onClose, className = '' }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    getNotifications()
      .then((list) => setUnreadCount(list.filter((n) => !n.is_read).length))
      .catch(() => {});
  }, [pathname]);

  const groups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Reports & Analytics', href: '/admin/reports', icon: BarChart3 },
        { name: 'Notifications', href: '/admin/notifications', icon: Bell, badge: unreadCount },
      ],
    },
    {
      label: 'Sales & B2B CRM',
      items: [
        { name: 'Lead Management', href: '/admin/leads', icon: Users },
        { name: 'Customers & Businesses', href: '/admin/customers', icon: Building2 },
        { name: 'Quotations', href: '/admin/quotes', icon: FileSpreadsheet },
        { name: 'Follow-ups', href: '/admin/follow-ups', icon: CalendarClock },
      ],
    },
    {
      label: 'Enquiries & Samples',
      items: [
        { name: 'Product Enquiries', href: '/admin/product-enquiries', icon: ShoppingBag },
        { name: 'Bulk Enquiries', href: '/admin/inquiries', icon: Inbox },
        { name: 'Sample Requests', href: '/admin/samples', icon: FlaskConical },
        { name: 'Contact Enquiries', href: '/admin/messages', icon: MessageSquare },
      ],
    },
    {
      label: 'Catalogue & Website',
      items: [
        { name: 'Products', href: '/admin/products', icon: Package },
        { name: 'Categories', href: '/admin/categories', icon: FolderTree },
        { name: 'Banners & Content', href: '/admin/content', icon: ImageIcon },
      ],
    },
    {
      label: 'Administration',
      items: [{ name: 'Profile & Settings', href: '/admin/settings', icon: Settings }],
    },
  ];

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('comfit_admin_auth');
      document.cookie = 'comfit_admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    }
    router.push('/admin/login');
  };

  return (
    <aside
      className={`w-72 sm:w-64 bg-[#141414] text-white flex flex-col justify-between border-r border-stone-800 min-h-screen flex-shrink-0 ${className}`}
    >
      <div className="flex flex-col flex-1 min-h-0">
        {/* Admin Header Logo */}
        <div className="p-5 border-b border-stone-800 flex items-center justify-between flex-shrink-0">
          <div>
            <ComfitLogo variant="dark" />
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#C9184A] font-semibold block mt-1">
              B2B MANAGEMENT CONSOLE
            </span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden text-stone-400 hover:text-white p-2 rounded-lg hover:bg-stone-800 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Grouped Navigation Links */}
        <nav className="p-3 space-y-5 overflow-y-auto flex-1">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((link) => {
                  const Icon = link.icon;
                  const active =
                    pathname === link.href ||
                    (link.href === '/admin/content' && pathname === '/admin/stats');
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => onClose?.()}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                        active
                          ? 'bg-[#C9184A] text-white font-semibold shadow-sm'
                          : 'text-stone-300 hover:bg-stone-800/80 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5 min-w-0">
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{link.name}</span>
                      </span>
                      {link.badge && link.badge > 0 ? (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            active ? 'bg-white text-[#C9184A]' : 'bg-[#C9184A] text-white'
                          }`}
                        >
                          {link.badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-stone-800 space-y-1 flex-shrink-0">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 text-xs text-stone-400 hover:text-stone-200 hover:bg-stone-800/60 rounded-lg transition-colors"
        >
          <span>View Live Website</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg transition-colors text-left"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
