'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Edit2,
  Trash2,
  Send,
  Printer,
  Save,
  X,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
  formatINR,
} from '@/components/admin/ui/AdminUI';
import { Quote, QuoteItem, QuoteStatus } from '@/types';
import { getQuotes, createQuote, updateQuote, deleteQuote } from '@/services/b2b.service';
import { COMPANY_INFO } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;

const EMPTY_ITEM: QuoteItem = {
  product_name: 'Rainbow Mix',
  pack_format: '20kg Master Carton',
  quantity_kg: 200,
  unit_price: 155,
  total: 31000,
};

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [previewQuote, setPreviewQuote] = useState<Quote | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quote | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    quote_number: '',
    customer_name: '',
    company_name: '',
    email: '',
    phone: '',
    gst_number: '',
    items: [{ ...EMPTY_ITEM }] as QuoteItem[],
    gst_percent: 5,
    valid_until: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
    delivery_terms: 'Ex-Factory Vadali, Gujarat (Dispatch in 3–5 business days)',
    payment_terms: '50% Advance, 50% Prior to Dispatch',
    notes: '',
    status: 'draft' as QuoteStatus,
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getQuotes();
    setQuotes(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const calcTotals = (items: QuoteItem[], gstPercent: number) => {
    const subtotal = items.reduce((s, it) => s + Number(it.quantity_kg || 0) * Number(it.unit_price || 0), 0);
    const gst_amount = Math.round((subtotal * gstPercent) / 100);
    return { subtotal, gst_amount, grand_total: subtotal + gst_amount };
  };

  const openCreate = () => {
    setEditing(null);
    const nextNum = String(quotes.length + 1).padStart(3, '0');
    setForm({
      quote_number: `CF-QT-2026-${nextNum}`,
      customer_name: '',
      company_name: '',
      email: '',
      phone: '',
      gst_number: '',
      items: [{ ...EMPTY_ITEM }],
      gst_percent: 5,
      valid_until: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
      delivery_terms: 'Ex-Factory Vadali, Gujarat (Dispatch in 3–5 business days)',
      payment_terms: '50% Advance, 50% Prior to Dispatch',
      notes: '',
      status: 'draft',
    });
    setModalOpen(true);
  };

  const openEdit = (qt: Quote) => {
    setEditing(qt);
    setForm({
      quote_number: qt.quote_number,
      customer_name: qt.customer_name,
      company_name: qt.company_name,
      email: qt.email,
      phone: qt.phone,
      gst_number: qt.gst_number || '',
      items: qt.items.length > 0 ? qt.items : [{ ...EMPTY_ITEM }],
      gst_percent: qt.gst_percent,
      valid_until: qt.valid_until,
      delivery_terms: qt.delivery_terms,
      payment_terms: qt.payment_terms,
      notes: qt.notes || '',
      status: qt.status,
    });
    setModalOpen(true);
  };

  const updateItem = (idx: number, field: keyof QuoteItem, value: string | number) => {
    setForm((prev) => {
      const next = [...prev.items];
      const updated = { ...next[idx], [field]: value };
      updated.total = Number(updated.quantity_kg || 0) * Number(updated.unit_price || 0);
      next[idx] = updated;
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, { ...EMPTY_ITEM }] }));
  };

  const removeItem = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== idx) : prev.items,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const normalizedItems = form.items.map((it) => ({
        ...it,
        quantity_kg: Number(it.quantity_kg) || 0,
        unit_price: Number(it.unit_price) || 0,
        total: (Number(it.quantity_kg) || 0) * (Number(it.unit_price) || 0),
      }));
      const totals = calcTotals(normalizedItems, form.gst_percent);
      const payload = { ...form, items: normalizedItems, ...totals };

      if (editing) {
        await updateQuote(editing.id, payload);
        setBanner(`Updated quotation ${form.quote_number}.`);
      } else {
        await createQuote(payload);
        setBanner(`Created quotation ${form.quote_number} (${formatINR(totals.grand_total)}).`);
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleMarkSent = async (qt: Quote) => {
    await updateQuote(qt.id, { status: 'sent' });
    setQuotes((prev) => prev.map((q) => (q.id === qt.id ? { ...q, status: 'sent' } : q)));
    if (previewQuote?.id === qt.id) setPreviewQuote({ ...qt, status: 'sent' });
    setBanner(`Quotation ${qt.quote_number} marked as Sent.`);
  };

  const handleStatusChange = async (id: string, status: QuoteStatus) => {
    await updateQuote(id, { status });
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    setBanner(`Quotation status updated to "${status}".`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteQuote(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Quotation deleted.');
    await loadData();
  };

  const buildEmailHref = (qt: Quote) => {
    const lines = qt.items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.product_name} (${it.pack_format}) - ${it.quantity_kg} kg @ Rs.${it.unit_price}/kg = Rs.${it.total.toLocaleString('en-IN')}`
      )
      .join('%0D%0A');
    const body = `Dear ${qt.customer_name},%0D%0A%0D%0APlease find our commercial quotation ${qt.quote_number} for ${qt.company_name}:%0D%0A%0D%0A${lines}%0D%0A%0D%0ASubtotal: Rs.${qt.subtotal.toLocaleString('en-IN')}%0D%0AGST (${qt.gst_percent}%): Rs.${qt.gst_amount.toLocaleString('en-IN')}%0D%0AGrand Total: Rs.${qt.grand_total.toLocaleString('en-IN')}%0D%0AValid Until: ${qt.valid_until}%0D%0APayment Terms: ${qt.payment_terms}%0D%0ADelivery: ${qt.delivery_terms}%0D%0A%0D%0AWarm regards,%0D%0ACOMFIT FOODS (GHK Foods)`;
    return `mailto:${qt.email}?subject=Commercial%20Quotation%20${encodeURIComponent(qt.quote_number)}%20-%20Comfit%20Foods&body=${body}`;
  };

  const filtered = useMemo(() => {
    return quotes.filter((q) => {
      const s = search.toLowerCase();
      const matchesSearch =
        !s ||
        q.quote_number.toLowerCase().includes(s) ||
        q.company_name.toLowerCase().includes(s) ||
        q.customer_name.toLowerCase().includes(s);
      const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [quotes, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const liveTotals = calcTotals(form.items, form.gst_percent);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Quote Management"
        subtitle="Create, revise, preview, and send GST-compliant commercial B2B quotations with pricing and tonnage details."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Quotation</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {/* Quote Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            { label: 'Total Quotes', val: quotes.length, cls: 'text-[#1C2C40]' },
            {
              label: 'Sent / Open Value',
              val: formatINR(
                quotes
                  .filter((q) => q.status === 'sent' || q.status === 'revised')
                  .reduce((s, q) => s + q.grand_total, 0)
              ),
              cls: 'text-indigo-600',
            },
            {
              label: 'Accepted Revenue',
              val: formatINR(
                quotes
                  .filter((q) => q.status === 'accepted')
                  .reduce((s, q) => s + q.grand_total, 0)
              ),
              cls: 'text-[#267B43]',
            },
            {
              label: 'Drafts Pending',
              val: quotes.filter((q) => q.status === 'draft').length,
              cls: 'text-amber-600',
            },
          ].map((k) => (
            <div key={k.label} className="bg-white p-4 rounded-xl border border-stone-200/90 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">{k.label}</p>
              <p className={`font-heading font-extrabold text-xl sm:text-2xl mt-1 ${k.cls}`}>{k.val}</p>
            </div>
          ))}
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search quote number, company, or customer..."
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
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="revised">Revised</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          }
        />

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading quotations...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No quotations found.</div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[820px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Quote # &amp; Buyer</th>
                    <th className="py-3.5 px-4">Items Summary</th>
                    <th className="py-3.5 px-4">Grand Total (Incl. GST)</th>
                    <th className="py-3.5 px-4">Valid Until</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((qt) => (
                    <tr key={qt.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <span className="font-mono text-[11px] font-bold text-[#C9184A]">
                          {qt.quote_number}
                        </span>
                        <p className="font-semibold text-stone-900 mt-0.5">{qt.company_name}</p>
                        <p className="text-[11px] text-stone-500">{qt.customer_name}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-stone-800">
                          {qt.items.length} line {qt.items.length === 1 ? 'item' : 'items'}
                        </p>
                        <p className="text-[11px] text-stone-400 line-clamp-1">
                          {qt.items.map((i) => `${i.product_name} (${i.quantity_kg}kg)`).join(', ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-heading font-bold text-sm text-[#1C2C40]">
                          {formatINR(qt.grand_total)}
                        </p>
                        <p className="text-[11px] text-stone-400">GST {qt.gst_percent}% included</p>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">{qt.valid_until}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={qt.status}
                          onChange={(e) => handleStatusChange(qt.id, e.target.value as QuoteStatus)}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-[11px] font-semibold text-stone-700"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="revised">Revised</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => setPreviewQuote(qt)}
                          className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg"
                          title="Preview & Send Quotation"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(qt)}
                          className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                          title="Edit Quotation"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(qt)}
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

      {/* Printable Quotation Preview Modal */}
      <AdminModal
        open={!!previewQuote}
        onClose={() => setPreviewQuote(null)}
        title={`Quotation ${previewQuote?.quote_number || ''}`}
        subtitle="Commercial Proforma & Pricing Sheet"
        maxWidth="3xl"
      >
        {previewQuote && (
          <div className="space-y-5 text-xs">
            <div className="bg-[#FAF7F2] p-5 rounded-xl border border-stone-200 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <p className="font-heading font-extrabold text-xl text-[#C9184A]">COMFIT FOODS</p>
                <p className="text-[11px] text-stone-600">{COMPANY_INFO.parentCompany}</p>
                <p className="text-[11px] text-stone-500 mt-1 max-w-xs">{COMPANY_INFO.fullAddress}</p>
                <p className="text-[11px] text-stone-500">{COMPANY_INFO.phoneFormatted} · {COMPANY_INFO.tradeEmail}</p>
              </div>
              <div className="sm:text-right space-y-1">
                <StatusBadge status={previewQuote.status} />
                <p className="font-mono font-bold text-stone-900 pt-1">{previewQuote.quote_number}</p>
                <p className="text-stone-500">Issued: {formatDate(previewQuote.created_at)}</p>
                <p className="text-stone-600 font-medium">Valid Until: {previewQuote.valid_until}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-stone-200">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">Prepared For</span>
                <p className="font-bold text-stone-900 text-sm mt-0.5">{previewQuote.company_name}</p>
                <p className="text-stone-600">Attn: {previewQuote.customer_name}</p>
                <p className="text-stone-500">{previewQuote.email} · {previewQuote.phone}</p>
                {previewQuote.gst_number && (
                  <p className="font-mono text-[11px] text-stone-600 mt-1">GSTIN: {previewQuote.gst_number}</p>
                )}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">Commercial Terms</span>
                <p className="text-stone-700"><strong>Delivery:</strong> {previewQuote.delivery_terms}</p>
                <p className="text-stone-700"><strong>Payment:</strong> {previewQuote.payment_terms}</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-left text-xs divide-y divide-stone-200">
                <thead className="bg-stone-50 text-stone-500 font-semibold uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Format</th>
                    <th className="py-2.5 px-4 text-right">Qty (kg)</th>
                    <th className="py-2.5 px-4 text-right">Rate/kg</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {previewQuote.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-semibold text-stone-900">{it.product_name}</td>
                      <td className="py-2.5 px-4 text-stone-600">{it.pack_format}</td>
                      <td className="py-2.5 px-4 text-right">{it.quantity_kg} kg</td>
                      <td className="py-2.5 px-4 text-right">{formatINR(it.unit_price)}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-stone-900">
                        {formatINR(it.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-full sm:w-72 bg-[#FAF7F2] p-4 rounded-xl border border-stone-200 space-y-1.5">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatINR(previewQuote.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>GST ({previewQuote.gst_percent}%)</span>
                  <span>{formatINR(previewQuote.gst_amount)}</span>
                </div>
                <div className="flex justify-between font-heading font-extrabold text-base text-[#1C2C40] pt-2 border-t border-stone-300">
                  <span>Grand Total</span>
                  <span className="text-[#C9184A]">{formatINR(previewQuote.grand_total)}</span>
                </div>
              </div>
            </div>

            {previewQuote.notes && (
              <p className="text-stone-600 bg-stone-50 p-3 rounded-lg border border-stone-200">
                <strong>Notes:</strong> {previewQuote.notes}
              </p>
            )}

            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center space-x-1.5 px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-50 rounded-lg font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
              <a
                href={buildEmailHref(previewQuote)}
                onClick={() => handleMarkSent(previewQuote)}
                className="inline-flex items-center space-x-1.5 px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white rounded-lg font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Quotation via Email</span>
              </a>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Create / Edit Quotation Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Quotation ${editing.quote_number}` : 'Create B2B Quotation'}
        subtitle="Add product line items, quantities, per-kg pricing, and GST calculations."
        maxWidth="3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Quote Number *</label>
              <input
                type="text"
                required
                value={form.quote_number}
                onChange={(e) => setForm({ ...form, quote_number: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono bg-stone-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Valid Until *</label>
              <input
                type="date"
                required
                value={form.valid_until}
                onChange={(e) => setForm({ ...form, valid_until: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as QuoteStatus })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="revised">Revised</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
              </select>
            </div>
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
              <label className="block font-semibold text-stone-700 mb-1">Contact Person *</label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Buyer GSTIN</label>
              <input
                type="text"
                value={form.gst_number}
                onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono uppercase"
              />
            </div>
          </div>

          {/* Line Items Builder */}
          <div className="bg-[#FAF7F2] p-4 rounded-xl border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-stone-800 uppercase tracking-wider text-[11px]">
                Quotation Line Items
              </span>
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-semibold text-[#C9184A] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            {form.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-white p-3 rounded-lg border border-stone-200">
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-stone-500 mb-1">Product</label>
                  <select
                    value={item.product_name}
                    onChange={(e) => updateItem(idx, 'product_name', e.target.value)}
                    className="w-full px-2 py-1.5 border border-stone-300 rounded bg-white"
                  >
                    <option value="Red Tutti Frutti">Red Tutti Frutti</option>
                    <option value="Green Tutti Frutti">Green Tutti Frutti</option>
                    <option value="Yellow Tutti Frutti">Yellow Tutti Frutti</option>
                    <option value="Rainbow Mix">Rainbow Mix</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-stone-500 mb-1">Pack Format</label>
                  <select
                    value={item.pack_format}
                    onChange={(e) => updateItem(idx, 'pack_format', e.target.value)}
                    className="w-full px-2 py-1.5 border border-stone-300 rounded bg-white"
                  >
                    <option value="250g Retail Pouch">250g Retail Pouch</option>
                    <option value="10kg Master Carton">10kg Master Carton</option>
                    <option value="15kg Master Carton">15kg Master Carton</option>
                    <option value="20kg Master Carton">20kg Master Carton</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold text-stone-500 mb-1">Qty (kg)</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity_kg}
                    onChange={(e) => updateItem(idx, 'quantity_kg', Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-stone-300 rounded"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold text-stone-500 mb-1">Rate (₹/kg)</label>
                  <input
                    type="number"
                    min={1}
                    value={item.unit_price}
                    onChange={(e) => updateItem(idx, 'unit_price', Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-stone-300 rounded"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between gap-1">
                  <span className="font-bold text-stone-800">{formatINR(item.quantity_kg * item.unit_price)}</span>
                  {form.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="p-1 text-stone-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-stone-200">
              <div className="flex items-center space-x-2">
                <label className="font-semibold text-stone-700">GST %:</label>
                <select
                  value={form.gst_percent}
                  onChange={(e) => setForm({ ...form, gst_percent: Number(e.target.value) })}
                  className="px-2.5 py-1 border border-stone-300 rounded bg-white font-semibold"
                >
                  <option value={0}>0% (Export)</option>
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                </select>
              </div>
              <div className="text-right">
                <span className="text-stone-500 mr-3">
                  Subtotal: {formatINR(liveTotals.subtotal)} + GST: {formatINR(liveTotals.gst_amount)}
                </span>
                <span className="font-heading font-extrabold text-base text-[#C9184A]">
                  Total: {formatINR(liveTotals.grand_total)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Delivery Terms</label>
              <input
                type="text"
                value={form.delivery_terms}
                onChange={(e) => setForm({ ...form, delivery_terms: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Payment Terms</label>
              <input
                type="text"
                value={form.payment_terms}
                onChange={(e) => setForm({ ...form, payment_terms: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
              <span>{saving ? 'Saving...' : 'Save Quotation'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Quotation"
        message={`Permanently delete quotation ${deleteTarget?.quote_number} (${deleteTarget?.company_name})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
