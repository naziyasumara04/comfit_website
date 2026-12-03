'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Mail, Phone, Reply, Trash2, CheckCheck, UserPlus, FlaskConical } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { ContactMessage, ContactStatus } from '@/types';
import {
  getContactMessages,
  updateContactStatus,
  deleteContactMessage,
} from '@/services/contact.service';
import { createLead, createSampleRequest } from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 6;

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await getContactMessages();
    setMessages(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    await updateContactStatus(id, status);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    setBanner(`Marked message as "${status}".`);
  };

  const handleConvertLead = async (msg: ContactMessage) => {
    await createLead({
      contact_name: msg.name,
      company_name: `${msg.name} (Contact Enquiry)`,
      email: msg.email,
      phone: msg.phone || 'Not provided',
      business_type: 'General Trade Enquiry',
      source: 'Contact Form',
      product_interest: msg.subject,
      estimated_value: 35000,
      priority: 'medium',
      status: 'new',
      notes: msg.message,
    });
    await handleStatusChange(msg.id, 'read');
    setBanner(`Converted ${msg.name}'s message into a B2B Lead.`);
  };

  const handleCreateSample = async (msg: ContactMessage) => {
    await createSampleRequest({
      request_code: `SMP-2026-${String(Date.now()).slice(-3)}`,
      contact_name: msg.name,
      company_name: msg.name,
      email: msg.email,
      phone: msg.phone || 'Not provided',
      shipping_address: 'Confirm shipping address with customer',
      products: ['Rainbow Mix'],
      pack_size: '250g Tasting Kit',
      purpose: msg.message.slice(0, 120),
      status: 'requested',
    });
    await handleStatusChange(msg.id, 'read');
    setBanner(`Created Sample Request from ${msg.name}'s contact enquiry.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteContactMessage(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Contact message deleted.');
    await load();
  };

  const filtered = useMemo(() => {
    return messages.filter((m) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      const st = m.status || 'unread';
      const matchesStatus = statusFilter === 'all' || st === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [messages, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Contact Enquiries"
        subtitle="Review, respond to, and convert website contact form messages into leads or sample dispatches."
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search sender name, email, subject, or message..."
          filters={
            <div className="flex items-center gap-1.5">
              {['all', 'unread', 'read', 'replied'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    statusFilter === st
                      ? 'bg-[#1C2C40] text-white'
                      : 'bg-[#FAF7F2] text-stone-600 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          }
        />

        {loading ? (
          <div className="p-12 text-center text-xs text-stone-400">Loading messages...</div>
        ) : paginated.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-stone-200 text-stone-400 text-xs">
            No contact messages matching the selected filter.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {paginated.map((msg) => {
                const st = (msg.status || 'unread') as ContactStatus;
                return (
                  <div
                    key={msg.id}
                    className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 flex flex-col justify-between space-y-4 hover:border-stone-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3 mb-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C9184A] bg-pink-50 px-2.5 py-0.5 rounded">
                          {msg.subject}
                        </span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={st} />
                          <span className="text-[11px] text-stone-400">{formatDate(msg.created_at)}</span>
                        </div>
                      </div>

                      <h3 className="font-heading font-bold text-base text-[#1C2C40]">{msg.name}</h3>

                      <div className="mt-2 space-y-1 text-xs text-stone-500">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-3.5 h-3.5 text-stone-400" />
                          <a href={`mailto:${msg.email}`} className="text-stone-700 hover:text-[#C9184A]">
                            {msg.email}
                          </a>
                        </div>
                        {msg.phone && (
                          <div className="flex items-center space-x-2">
                            <Phone className="w-3.5 h-3.5 text-stone-400" />
                            <a href={`tel:${msg.phone}`} className="text-stone-700 hover:text-[#C9184A]">
                              {msg.phone}
                            </a>
                          </div>
                        )}
                      </div>

                      <p className="mt-3.5 text-xs text-stone-700 bg-[#FAF7F2] p-3.5 rounded-xl border border-stone-200/80 leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStatusChange(msg.id, st === 'replied' ? 'read' : 'replied')}
                          className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-[#FAF7F2] hover:bg-stone-100 text-[11px] font-semibold text-stone-700"
                          title="Mark as Replied"
                        >
                          <CheckCheck className="w-3.5 h-3.5 text-[#267B43]" />
                          <span>{st === 'replied' ? 'Replied' : 'Mark Replied'}</span>
                        </button>
                        <button
                          onClick={() => handleConvertLead(msg)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-50"
                          title="Convert to Lead"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCreateSample(msg)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-purple-600 hover:bg-purple-50"
                          title="Log Sample Request"
                        >
                          <FlaskConical className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(msg)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50"
                          title="Delete Message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <a
                        href={`mailto:${msg.email}?subject=Re:%20${encodeURIComponent(msg.subject)}`}
                        onClick={() => handleStatusChange(msg.id, 'replied')}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-[#1C2C40] hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-xl border border-stone-200/90 overflow-hidden">
              <Pagination
                currentPage={page}
                totalItems={filtered.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Contact Message"
        message={`Delete message from "${deleteTarget?.name}" (${deleteTarget?.subject})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
