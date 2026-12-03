'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Trash2, ArrowUpRight, MailOpen } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ConfirmModal, ActionBanner } from '@/components/admin/ui/AdminUI';
import { AdminNotification } from '@/types';
import {
  getNotifications,
  updateNotification,
  deleteNotification,
  markAllNotificationsRead,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<AdminNotification | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const data = await getNotifications();
    setNotifications(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleRead = async (n: AdminNotification) => {
    await updateNotification(n.id, { is_read: !n.is_read });
    setNotifications((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, is_read: !item.is_read } : item))
    );
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setBanner('All notifications marked as read.');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteNotification(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Notification dismissed.');
    await loadData();
  };

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'all') return true;
      if (filter === 'unread') return !n.is_read;
      return n.category === filter;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Notifications Center"
        subtitle="Stay informed about incoming B2B enquiries, overdue follow-ups, sample requests, and accepted quotes."
        action={
          unreadCount > 0 ? (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#1C2C40] hover:bg-stone-800 text-white text-xs font-semibold rounded-lg"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-5xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'unread', 'enquiry', 'follow_up', 'sample', 'quote', 'lead'].map((key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                filter === key
                  ? 'bg-[#C9184A] text-white shadow-2xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              {key.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden divide-y divide-stone-100">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading notifications...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400 space-y-2">
              <Bell className="w-8 h-8 text-stone-300 mx-auto" />
              <p>No notifications in this category.</p>
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                  !n.is_read ? 'bg-pink-50/35 border-l-4 border-[#C9184A]' : 'hover:bg-stone-50/70'
                }`}
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                      {n.category.replace('_', ' ')}
                    </span>
                    {!n.is_read && (
                      <span className="text-[10px] font-bold text-[#C9184A] uppercase">● New</span>
                    )}
                    <span className="text-[11px] text-stone-400">{formatDate(n.created_at)}</span>
                  </div>
                  <h3 className="font-heading font-bold text-sm text-[#1C2C40]">{n.title}</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{n.message}</p>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => !n.is_read && handleToggleRead(n)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-[#1C2C40]"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                  <button
                    onClick={() => handleToggleRead(n)}
                    className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-stone-900"
                    title={n.is_read ? 'Mark as unread' : 'Mark as read'}
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(n)}
                    className="p-2 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50"
                    title="Delete notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Dismiss Notification"
        message={`Remove "${deleteTarget?.title}" from your notifications list?`}
        confirmLabel="Remove"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
