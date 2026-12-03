'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, Phone, Mail, CalendarClock, Save } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { FollowUp, FollowUpEntityType, FollowUpStatus, PriorityLevel } from '@/types';
import {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;

export default function AdminFollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FollowUp | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FollowUp | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    entity_type: 'lead' as FollowUpEntityType,
    contact_name: '',
    company_name: '',
    phone: '',
    email: '',
    follow_up_date: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    priority: 'high' as PriorityLevel,
    status: 'pending' as FollowUpStatus,
    notes: '',
    outcome: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getFollowUps();
    setFollowUps(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      entity_type: 'lead',
      contact_name: '',
      company_name: '',
      phone: '',
      email: '',
      follow_up_date: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
      priority: 'high',
      status: 'pending',
      notes: '',
      outcome: '',
    });
    setModalOpen(true);
  };

  const openEdit = (fu: FollowUp) => {
    setEditing(fu);
    setForm({
      title: fu.title,
      entity_type: fu.entity_type,
      contact_name: fu.contact_name,
      company_name: fu.company_name,
      phone: fu.phone || '',
      email: fu.email || '',
      follow_up_date: fu.follow_up_date ? fu.follow_up_date.slice(0, 16) : '',
      priority: fu.priority,
      status: fu.status,
      notes: fu.notes,
      outcome: fu.outcome || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        follow_up_date: form.follow_up_date ? new Date(form.follow_up_date).toISOString() : new Date().toISOString(),
      };
      if (editing) {
        await updateFollowUp(editing.id, payload);
        setBanner('Follow-up updated.');
      } else {
        await createFollowUp(payload);
        setBanner('Follow-up reminder created.');
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async (fu: FollowUp) => {
    await updateFollowUp(fu.id, {
      status: 'completed',
      outcome: fu.outcome || 'Completed via Admin Portal',
    });
    setFollowUps((prev) =>
      prev.map((item) => (item.id === fu.id ? { ...item, status: 'completed' } : item))
    );
    setBanner(`Marked "${fu.title}" as completed.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteFollowUp(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Follow-up removed.');
    await loadData();
  };

  const filtered = useMemo(() => {
    return followUps.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.company_name.toLowerCase().includes(q) ||
        f.contact_name.toLowerCase().includes(q) ||
        f.notes.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [followUps, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Follow-up Management"
        subtitle="Schedule sales calls, quotation follow-ups, sample feedback checks, and buyer reminders."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Follow-up</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            { label: 'Overdue', val: followUps.filter((f) => f.status === 'overdue').length, cls: 'text-red-600' },
            { label: 'Pending Upcoming', val: followUps.filter((f) => f.status === 'pending').length, cls: 'text-amber-600' },
            { label: 'Rescheduled', val: followUps.filter((f) => f.status === 'rescheduled').length, cls: 'text-indigo-600' },
            { label: 'Completed', val: followUps.filter((f) => f.status === 'completed').length, cls: 'text-[#267B43]' },
          ].map((k) => (
            <div key={k.label} className="bg-white p-4 rounded-xl border border-stone-200/90 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">{k.label}</p>
              <p className={`font-heading font-extrabold text-2xl mt-1 ${k.cls}`}>{k.val}</p>
            </div>
          ))}
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search task title, company, buyer, or notes..."
          filters={
            <div className="flex flex-wrap items-center gap-1.5">
              {['all', 'overdue', 'pending', 'rescheduled', 'completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider ${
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

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading follow-ups...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No follow-ups matching filter.</div>
          ) : (
            <div className="divide-y divide-stone-100">
              {paginated.map((fu) => (
                <div
                  key={fu.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={fu.status} />
                      <StatusBadge status={fu.priority} />
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        {fu.entity_type.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-stone-500 flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5 text-[#C9184A]" />
                        {formatDate(fu.follow_up_date)}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-sm sm:text-base text-[#1C2C40]">
                      {fu.title}
                    </h3>
                    <p className="text-xs text-stone-600">
                      <strong>{fu.company_name}</strong> · {fu.contact_name}
                      {fu.phone && (
                        <>
                          {' · '}
                          <a href={`tel:${fu.phone}`} className="text-[#C9184A] hover:underline">
                            {fu.phone}
                          </a>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-stone-500 leading-relaxed">{fu.notes}</p>
                    {fu.outcome && (
                      <p className="text-[11px] text-[#267B43] font-medium">Outcome: {fu.outcome}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {fu.status !== 'completed' && (
                      <button
                        onClick={() => handleMarkComplete(fu)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#267B43] text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete</span>
                      </button>
                    )}
                    {fu.phone && (
                      <a
                        href={`tel:${fu.phone}`}
                        className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-stone-900"
                        title="Call Contact"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {fu.email && (
                      <a
                        href={`mailto:${fu.email}`}
                        className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-[#C9184A]"
                        title="Email Contact"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => openEdit(fu)}
                      className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-stone-900"
                      title="Edit / Reschedule"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(fu)}
                      className="p-2 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Add / Edit Follow-up Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Follow-up Reminder' : 'Schedule New Follow-up'}
        subtitle="Set next action date, priority, and conversation notes."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Follow-up Subject *</label>
            <input
              type="text"
              required
              placeholder="e.g. Confirm PO dispatch date for Rainbow Mix"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Company Name *</label>
              <input
                type="text"
                required
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Contact Name *</label>
              <input
                type="text"
                required
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Next Follow-up *</label>
              <input
                type="datetime-local"
                required
                value={form.follow_up_date}
                onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Related Module</label>
              <select
                value={form.entity_type}
                onChange={(e) => setForm({ ...form, entity_type: e.target.value as FollowUpEntityType })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="lead">Lead</option>
                <option value="quote">Quotation</option>
                <option value="bulk_enquiry">Bulk Enquiry</option>
                <option value="product_enquiry">Product Enquiry</option>
                <option value="sample">Sample Request</option>
                <option value="customer">Customer</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as PriorityLevel })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as FollowUpStatus })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
            >
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="rescheduled">Rescheduled</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Reminder Notes *</label>
            <textarea
              rows={3}
              required
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Outcome / Result (Optional)</label>
            <input
              type="text"
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              placeholder="Summary after call or meeting..."
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div className="pt-3 border-t border-stone-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white rounded-lg font-semibold flex items-center space-x-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Follow-up'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Follow-up"
        message={`Delete reminder "${deleteTarget?.title}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
