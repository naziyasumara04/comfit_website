'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Trash2,
  Mail,
  Phone,
  MapPin,
  UserPlus,
  CalendarPlus,
  Save,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { ProductEnquiry, ProductEnquiryStatus } from '@/types';
import {
  getProductEnquiries,
  createProductEnquiry,
  updateProductEnquiry,
  deleteProductEnquiry,
  createLead,
  createFollowUp,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;

export default function AdminProductEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<ProductEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ProductEnquiry | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductEnquiry | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    product_name: 'Rainbow Mix',
    customer_name: '',
    company_name: '',
    email: '',
    phone: '',
    pack_format: '20kg Master Carton',
    quantity: '',
    city: '',
    message: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getProductEnquiries();
    setEnquiries(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const products = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.product_name).filter(Boolean))),
    [enquiries]
  );

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        e.customer_name.toLowerCase().includes(q) ||
        e.company_name.toLowerCase().includes(q) ||
        e.product_name.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
      const matchesProduct = productFilter === 'all' || e.product_name === productFilter;
      return matchesSearch && matchesStatus && matchesProduct;
    });
  }, [enquiries, search, statusFilter, productFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleStatusChange = async (id: string, status: ProductEnquiryStatus) => {
    await updateProductEnquiry(id, { status });
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    if (selected?.id === id) setSelected((prev) => (prev ? { ...prev, status } : null));
    setBanner(`Product enquiry status updated to "${status}".`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createProductEnquiry({ ...form, status: 'pending' });
      setCreateOpen(false);
      setForm({
        product_name: 'Rainbow Mix',
        customer_name: '',
        company_name: '',
        email: '',
        phone: '',
        pack_format: '20kg Master Carton',
        quantity: '',
        city: '',
        message: '',
      });
      setBanner('Logged new product enquiry.');
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleConvertToLead = async (enq: ProductEnquiry) => {
    await createLead({
      contact_name: enq.customer_name,
      company_name: enq.company_name,
      email: enq.email,
      phone: enq.phone,
      business_type: 'Bakery / Commercial Buyer',
      source: 'Product Enquiry',
      product_interest: `${enq.product_name} (${enq.pack_format})`,
      estimated_value: 50000,
      priority: 'high',
      status: 'new',
      notes: `Converted from Product Enquiry: ${enq.message}`,
    });
    await handleStatusChange(enq.id, 'contacted');
    setBanner(`Created B2B Lead for ${enq.company_name} in Lead Management.`);
  };

  const handleScheduleFollowUp = async (enq: ProductEnquiry) => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString();
    await createFollowUp({
      title: `Follow up on ${enq.product_name} enquiry`,
      entity_type: 'product_enquiry',
      contact_name: enq.customer_name,
      company_name: enq.company_name,
      phone: enq.phone,
      email: enq.email,
      follow_up_date: tomorrow,
      priority: 'high',
      status: 'pending',
      notes: `Requested ${enq.quantity} (${enq.pack_format}). ${enq.message}`,
    });
    setBanner(`Scheduled follow-up reminder for ${enq.company_name}.`);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteProductEnquiry(deleteTarget.id);
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
    setBanner('Product enquiry deleted.');
    await loadData();
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Product Enquiries"
        subtitle="Track product-specific price and pack-size enquiries submitted from product pages and direct channels."
        action={
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Log Enquiry</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search buyer, company, product, or city..."
          filters={
            <>
              <select
                value={productFilter}
                onChange={(e) => {
                  setProductFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium focus:outline-none focus:border-[#C9184A]"
              >
                <option value="all">All Products</option>
                {products.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium focus:outline-none focus:border-[#C9184A]"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="quoted">Quoted</option>
                <option value="converted">Converted</option>
                <option value="closed">Closed</option>
              </select>
            </>
          }
        />

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading product enquiries...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No product enquiries found.</div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[780px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Customer / Company</th>
                    <th className="py-3.5 px-4">Product &amp; Format</th>
                    <th className="py-3.5 px-4">Volume &amp; City</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((enq) => (
                    <tr key={enq.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-stone-900">{enq.company_name}</p>
                        <p className="text-[11px] text-stone-500">
                          {enq.customer_name} · {enq.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#C9184A]">{enq.product_name}</p>
                        <p className="text-[11px] text-stone-500">{enq.pack_format}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-stone-800">{enq.quantity}</p>
                        <p className="text-[11px] text-stone-400">{enq.city}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            handleStatusChange(enq.id, e.target.value as ProductEnquiryStatus)
                          }
                          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-[11px] font-semibold text-stone-700 focus:outline-none focus:border-[#C9184A]"
                        >
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="quoted">Quoted</option>
                          <option value="converted">Converted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-stone-500">{formatDate(enq.created_at)}</td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => setSelected(enq)}
                          className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleConvertToLead(enq)}
                          className="p-1.5 text-stone-500 hover:text-[#267B43] hover:bg-emerald-50 rounded-lg"
                          title="Add to Lead Pipeline"
                        >
                          <UserPlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleScheduleFollowUp(enq)}
                          className="p-1.5 text-stone-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Schedule Follow-up"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(enq)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Enquiry"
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

      {/* Detail Modal */}
      <AdminModal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.company_name || 'Enquiry Details'}
        subtitle={`Product Enquiry · ${selected?.product_name || ''}`}
        maxWidth="xl"
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} />
              <span className="text-stone-400">Submitted {formatDate(selected.created_at)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF7F2] p-4 rounded-xl border border-stone-200/80">
              <div>
                <span className="text-stone-400 block">Contact Person</span>
                <strong className="text-stone-900">{selected.customer_name}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Product &amp; Format</span>
                <strong className="text-[#C9184A]">
                  {selected.product_name} ({selected.pack_format})
                </strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <a href={`mailto:${selected.email}`} className="text-[#C9184A] hover:underline">
                  {selected.email}
                </a>
              </div>
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <a href={`tel:${selected.phone}`} className="text-stone-800 hover:underline">
                  {selected.phone}
                </a>
              </div>
              <div className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                <span>{selected.city}</span>
              </div>
              <div>
                <span className="text-stone-400">Quantity: </span>
                <strong className="text-stone-800">{selected.quantity}</strong>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-stone-700 mb-1.5">Customer Requirements</h4>
              <p className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-700 leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-stone-100">
              <button
                onClick={() => handleConvertToLead(selected)}
                className="px-4 py-2 rounded-lg bg-[#1C2C40] hover:bg-stone-800 text-white font-semibold"
              >
                Move to Lead Pipeline
              </button>
              <button
                onClick={() => handleScheduleFollowUp(selected)}
                className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold"
              >
                Schedule Follow-up
              </button>
              <a
                href={`mailto:${selected.email}?subject=Comfit%20Foods%20-%20${encodeURIComponent(selected.product_name)}%20Pricing`}
                className="px-4 py-2 rounded-lg bg-[#C9184A] hover:bg-[#a5133c] text-white font-semibold ml-auto"
              >
                Reply via Email
              </a>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Log New Product Enquiry Modal */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Log Product Enquiry"
        subtitle="Record a product-specific enquiry received via phone, WhatsApp, or email."
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Product *</label>
              <select
                value={form.product_name}
                onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="Red Tutti Frutti">Red Tutti Frutti</option>
                <option value="Green Tutti Frutti">Green Tutti Frutti</option>
                <option value="Yellow Tutti Frutti">Yellow Tutti Frutti</option>
                <option value="Rainbow Mix">Rainbow Mix</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Pack Format *</label>
              <select
                value={form.pack_format}
                onChange={(e) => setForm({ ...form, pack_format: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="250g Retail Pouches">250g Retail Pouches</option>
                <option value="10kg Master Carton">10kg Master Carton</option>
                <option value="15kg Master Carton">15kg Master Carton</option>
                <option value="20kg Master Carton">20kg Master Carton</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Quantity *</label>
              <input
                type="text"
                required
                placeholder="e.g. 250 kg"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">City / State *</label>
              <input
                type="text"
                required
                placeholder="e.g. Surat, Gujarat"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Requirements / Notes *</label>
            <textarea
              rows={3}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div className="pt-3 border-t border-stone-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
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
              <span>{saving ? 'Saving...' : 'Save Enquiry'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Product Enquiry"
        message={`Delete enquiry from ${deleteTarget?.company_name} (${deleteTarget?.product_name})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
