'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Eye, Edit2, Trash2, Truck, FlaskConical, Save } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { SampleRequest, SampleStatus } from '@/types';
import {
  getSampleRequests,
  createSampleRequest,
  updateSampleRequest,
  deleteSampleRequest,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;
const PRODUCT_CHOICES = ['Red Tutti Frutti', 'Green Tutti Frutti', 'Yellow Tutti Frutti', 'Rainbow Mix'];

export default function AdminSamplesPage() {
  const [samples, setSamples] = useState<SampleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SampleRequest | null>(null);
  const [viewing, setViewing] = useState<SampleRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SampleRequest | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    request_code: '',
    contact_name: '',
    company_name: '',
    email: '',
    phone: '',
    shipping_address: '',
    products: ['Rainbow Mix'] as string[],
    pack_size: '500g Bakery Trial Pack',
    purpose: '',
    courier_partner: '',
    tracking_number: '',
    dispatch_date: '',
    status: 'requested' as SampleStatus,
    feedback: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getSampleRequests();
    setSamples(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    const nextNum = String(samples.length + 1).padStart(3, '0');
    setForm({
      request_code: `SMP-2026-${nextNum}`,
      contact_name: '',
      company_name: '',
      email: '',
      phone: '',
      shipping_address: '',
      products: ['Rainbow Mix', 'Red Tutti Frutti'],
      pack_size: '500g Bakery Trial Pack',
      purpose: 'Baking & texture evaluation',
      courier_partner: '',
      tracking_number: '',
      dispatch_date: '',
      status: 'requested',
      feedback: '',
    });
    setModalOpen(true);
  };

  const openEdit = (smp: SampleRequest) => {
    setEditing(smp);
    setForm({
      request_code: smp.request_code,
      contact_name: smp.contact_name,
      company_name: smp.company_name,
      email: smp.email,
      phone: smp.phone,
      shipping_address: smp.shipping_address,
      products: smp.products || [],
      pack_size: smp.pack_size,
      purpose: smp.purpose,
      courier_partner: smp.courier_partner || '',
      tracking_number: smp.tracking_number || '',
      dispatch_date: smp.dispatch_date || '',
      status: smp.status,
      feedback: smp.feedback || '',
    });
    setModalOpen(true);
  };

  const toggleProduct = (prod: string) => {
    setForm((prev) => ({
      ...prev,
      products: prev.products.includes(prod)
        ? prev.products.filter((p) => p !== prod)
        : [...prev.products, prod],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateSampleRequest(editing.id, form);
        setBanner(`Updated sample request ${form.request_code}.`);
      } else {
        await createSampleRequest(form);
        setBanner(`Created sample request ${form.request_code}.`);
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: SampleStatus) => {
    await updateSampleRequest(id, { status });
    setSamples((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    setBanner(`Sample status updated to "${status.replace('_', ' ')}".`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteSampleRequest(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Sample request deleted.');
    await loadData();
  };

  const filtered = useMemo(() => {
    return samples.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        s.request_code.toLowerCase().includes(q) ||
        s.company_name.toLowerCase().includes(q) ||
        s.contact_name.toLowerCase().includes(q) ||
        (s.tracking_number || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [samples, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Sample Requests"
        subtitle="Manage B2B product tasting kits, courier dispatch tracking, and customer quality feedback."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Sample Request</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            { label: 'Total Requests', val: samples.length, cls: 'text-[#1C2C40]' },
            {
              label: 'Awaiting Dispatch',
              val: samples.filter((s) => s.status === 'requested' || s.status === 'approved').length,
              cls: 'text-amber-600',
            },
            {
              label: 'In Transit / Dispatched',
              val: samples.filter((s) => s.status === 'dispatched').length,
              cls: 'text-indigo-600',
            },
            {
              label: 'Delivered / Feedback',
              val: samples.filter((s) => s.status === 'delivered' || s.status === 'feedback_received').length,
              cls: 'text-[#267B43]',
            },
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
          searchPlaceholder="Search request code, company, buyer, or tracking #..."
          filters={
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="requested">Requested</option>
              <option value="approved">Approved</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="feedback_received">Feedback Received</option>
              <option value="rejected">Rejected</option>
            </select>
          }
        />

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading sample requests...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No sample requests found.</div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[820px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Code &amp; Company</th>
                    <th className="py-3.5 px-4">Products &amp; Kit</th>
                    <th className="py-3.5 px-4">Courier &amp; Tracking</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Requested</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((smp) => (
                    <tr key={smp.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <span className="font-mono text-[11px] font-bold text-[#C9184A]">
                          {smp.request_code}
                        </span>
                        <p className="font-semibold text-stone-900 mt-0.5">{smp.company_name}</p>
                        <p className="text-[11px] text-stone-500">{smp.contact_name}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-stone-800">{smp.pack_size}</p>
                        <p className="text-[11px] text-stone-500 line-clamp-1">
                          {smp.products.join(', ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        {smp.courier_partner ? (
                          <div>
                            <p className="font-medium text-stone-800 flex items-center gap-1">
                              <Truck className="w-3.5 h-3.5 text-stone-400" />
                              {smp.courier_partner}
                            </p>
                            <p className="font-mono text-[11px] text-stone-500">{smp.tracking_number}</p>
                          </div>
                        ) : (
                          <span className="text-stone-400">Not dispatched</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={smp.status}
                          onChange={(e) => handleStatusChange(smp.id, e.target.value as SampleStatus)}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-[11px] font-semibold text-stone-700"
                        >
                          <option value="requested">Requested</option>
                          <option value="approved">Approved</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="feedback_received">Feedback Received</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-stone-500">{formatDate(smp.created_at)}</td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => setViewing(smp)}
                          className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(smp)}
                          className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                          title="Edit / Update Tracking"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(smp)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

      {/* View Detail Modal */}
      <AdminModal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={`${viewing?.request_code} — ${viewing?.company_name}`}
        subtitle={`Sample Kit: ${viewing?.pack_size || ''}`}
        maxWidth="xl"
      >
        {viewing && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <StatusBadge status={viewing.status} />
              <span className="text-stone-400">Created {formatDate(viewing.created_at)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF7F2] p-4 rounded-xl border border-stone-200/80">
              <div>
                <span className="text-stone-400 block">Contact Person</span>
                <strong className="text-stone-900">{viewing.contact_name}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Phone / Email</span>
                <strong className="text-stone-900">{viewing.phone}</strong>
                <span className="block text-stone-500">{viewing.email}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-stone-400 block">Shipping Address</span>
                <p className="text-stone-800 font-medium">{viewing.shipping_address}</p>
              </div>
            </div>

            <div>
              <span className="font-semibold text-stone-700 block mb-1.5">Requested Varieties</span>
              <div className="flex flex-wrap gap-1.5">
                {viewing.products.map((p) => (
                  <span
                    key={p}
                    className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-pink-50 text-[#C9184A] font-semibold"
                  >
                    <FlaskConical className="w-3 h-3" />
                    <span>{p}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div>
                <span className="text-stone-400 block">Courier Partner</span>
                <strong className="text-stone-800">{viewing.courier_partner || 'Pending'}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Tracking Number</span>
                <strong className="font-mono text-stone-800">{viewing.tracking_number || '—'}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-stone-400 block">Testing Purpose</span>
                <p className="text-stone-700">{viewing.purpose}</p>
              </div>
              {viewing.feedback && (
                <div className="sm:col-span-2 pt-2 border-t border-stone-200">
                  <span className="text-[#267B43] font-semibold block">Buyer Feedback</span>
                  <p className="text-stone-700 mt-0.5">{viewing.feedback}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Sample ${editing.request_code}` : 'New Product Sample Request'}
        subtitle="Record buyer shipping address, sample varieties, and courier tracking details."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Request Code *</label>
              <input
                type="text"
                required
                value={form.request_code}
                onChange={(e) => setForm({ ...form, request_code: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono bg-stone-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Sample Kit Size</label>
              <select
                value={form.pack_size}
                onChange={(e) => setForm({ ...form, pack_size: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="250g Tasting Kit">250g Tasting Kit</option>
                <option value="500g Bakery Trial Pack">500g Bakery Trial Pack</option>
                <option value="1kg Assorted Pack">1kg Assorted Pack</option>
                <option value="Custom Commercial Sample">Custom Commercial Sample</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as SampleStatus })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="requested">Requested</option>
                <option value="approved">Approved</option>
                <option value="dispatched">Dispatched</option>
                <option value="delivered">Delivered</option>
                <option value="feedback_received">Feedback Received</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Company / Bakery *</label>
              <input
                type="text"
                required
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1.5">Sample Varieties</label>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_CHOICES.map((prod) => {
                const checked = form.products.includes(prod);
                return (
                  <button
                    type="button"
                    key={prod}
                    onClick={() => toggleProduct(prod)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      checked
                        ? 'bg-[#C9184A] text-white border-[#C9184A]'
                        : 'bg-[#FAF7F2] text-stone-700 border-stone-200'
                    }`}
                  >
                    {prod}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Shipping Address *</label>
            <textarea
              rows={2}
              required
              value={form.shipping_address}
              onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Courier Partner</label>
              <input
                type="text"
                placeholder="BlueDart, DTDC..."
                value={form.courier_partner}
                onChange={(e) => setForm({ ...form, courier_partner: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Tracking Number</label>
              <input
                type="text"
                value={form.tracking_number}
                onChange={(e) => setForm({ ...form, tracking_number: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Dispatch Date</label>
              <input
                type="date"
                value={form.dispatch_date}
                onChange={(e) => setForm({ ...form, dispatch_date: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Purpose / Application</label>
            <input
              type="text"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Customer Feedback Notes</label>
            <textarea
              rows={2}
              value={form.feedback}
              onChange={(e) => setForm({ ...form, feedback: e.target.value })}
              placeholder="Record buyer tasting/baking feedback after delivery..."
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
              <span>{saving ? 'Saving...' : 'Save Sample Request'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Sample Request"
        message={`Remove sample request ${deleteTarget?.request_code} for ${deleteTarget?.company_name}?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
