'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shield, Bell, Settings } from 'lucide-react';
import { getNotifications } from '@/services/b2b.service';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title, subtitle, action }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getNotifications()
      .then((list) => setUnreadCount(list.filter((n) => !n.is_read).length))
      .catch(() => {});
  }, []);

  return (
    <header className="bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
      <div className="min-w-0">
        <h1 className="font-heading font-bold text-xl sm:text-2xl lg:text-[28px] text-[#1C2C40] tracking-[-0.02em] leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs sm:text-[13px] text-stone-500 mt-1 leading-relaxed">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-shrink-0">
        {action}

        <Link
          href="/admin/notifications"
          aria-label="Notifications"
          className="relative p-2 rounded-lg border border-stone-200 bg-[#FAF7F2] hover:bg-stone-100 text-stone-600 hover:text-[#1C2C40] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C9184A] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <Link
          href="/admin/settings"
          className="hidden sm:flex items-center space-x-2 bg-[#FAF7F2] hover:bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-full text-xs text-stone-700 transition-colors"
        >
          <Shield className="w-3.5 h-3.5 text-[#267B43]" />
          <span className="font-semibold">Administrator</span>
          <Settings className="w-3 h-3 text-stone-400" />
        </Link>
      </div>
    </header>
  );
};
