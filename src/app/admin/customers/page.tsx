'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Eye, Edit2, Trash2, Building2, Mail, Phone, MapPin, Save } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { Customer, CustomerStatus } from '@/types';
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    company_name: '',
    contact_person: '',
    email: '',
    mobile: '',
    gst_number: '',
    business_type: 'Bakery / Industrial Bakery',
    address: '',
    city: '',
    state: 'Gujarat',
    pincode: '',
    payment_terms: '50% Advance, 50% On Dispatch',
    status: 'active' as CustomerStatus,
    total_orders: 0,
    notes: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getCustomers();
    setCustomers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const states = useMemo(
    () => Array.from(new Set(customers.map((c) => c.state).filter(Boolean))),
    [customers]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      company_name: '',
      contact_person: '',
      email: '',
      mobile: '',
      gst_number: '',
      business_type: 'Bakery / Industrial Bakery',
      address: '',
      city: '',
      state: 'Gujarat',
      pincode: '',
      payment_terms: '50% Advance, 50% On Dispatch',
      status: 'active',
      total_orders: 0,
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditing(cust);
    setForm({
      company_name: cust.company_name,
      contact_person: cust.contact_person,
      email: cust.email,
      mobile: cust.mobile,
      gst_number: cust.gst_number || '',
      business_type: cust.business_type,
      address: cust.address,
      city: cust.city,
      state: cust.state,
      pincode: cust.pincode || '',
      payment_terms: cust.payment_terms || '',
      status: cust.status,
      total_orders: cust.total_orders || 0,
      notes: cust.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateCustomer(editing.id, form);
        setBanner(`Updated business account "${form.company_name}".`);
      } else {
        await createCustomer(form);
        setBanner(`Added "${form.company_name}" to business directory.`);
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteCustomer(deleteTarget.id);
    setDeleteTarget(null);
    setBanner('Customer account deleted.');
    await loadData();
  };

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        c.company_name.toLowerCase().includes(q) ||
        c.contact_person.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        (c.gst_number || '').toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesState = stateFilter === 'all' || c.state === stateFilter;
      return matchesSearch && matchesStatus && matchesState;
    });
  }, [customers, search, statusFilter, stateFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Customers & Businesses"
        subtitle="Maintain verified B2B buyer accounts with GSTIN, billing address, contact details, and payment terms."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Business</span>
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
          searchPlaceholder="Search company, contact person, GSTIN, mobile, or city..."
          filters={
            <>
              <select
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium"
              >
                <option value="all">All States</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="prospect">Prospect</option>
                <option value="inactive">Inactive</option>
              </select>
            </>
          }
        />

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading customers...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No businesses found.</div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[840px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Company &amp; Contact</th>
                    <th className="py-3.5 px-4">GSTIN &amp; Type</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Orders</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-start space-x-2.5">
                          <div className="w-8 h-8 rounded-lg bg-stone-100 text-[#1C2C40] flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-stone-900">{c.company_name}</p>
                            <p className="text-[11px] text-stone-500">
                              {c.contact_person} · {c.mobile}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-mono text-[11px] font-semibold text-stone-800">
                          {c.gst_number || 'Unregistered / Pending'}
                        </p>
                        <p className="text-[11px] text-stone-400">{c.business_type}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-stone-800">
                          {c.city}, {c.state}
                        </p>
                        <p className="text-[11px] text-stone-400 line-clamp-1">{c.address}</p>
                      </td>
                      <td className="py-3.5 px-4 font-heading font-bold text-[#1C2C40]">
                        {c.total_orders || 0}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => setViewing(c)}
                          className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg"
                          title="View Business Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(c)}
                          className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(c)}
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

      {/* Business Profile View Modal */}
      <AdminModal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.company_name || 'Business Account'}
        subtitle={viewing?.business_type}
        maxWidth="xl"
      >
        {viewing && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <StatusBadge status={viewing.status} />
              <span className="text-stone-400">Account since {formatDate(viewing.created_at)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF7F2] p-4 rounded-xl border border-stone-200/80">
              <div>
                <span className="text-stone-400 block">Primary Contact</span>
                <strong className="text-stone-900">{viewing.contact_person}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">GSTIN Number</span>
                <strong className="font-mono text-stone-900">{viewing.gst_number || 'Not provided'}</strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <a href={`mailto:${viewing.email}`} className="text-[#C9184A] hover:underline">
                  {viewing.email}
                </a>
              </div>
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>{viewing.mobile}</span>
              </div>
              <div className="sm:col-span-2 flex items-start space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400 mt-0.5 flex-shrink-0" />
                <span>
                  {viewing.address}, {viewing.city}, {viewing.state}
                  {viewing.pincode ? ` - ${viewing.pincode}` : ''}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block">Payment Terms</span>
                <strong>{viewing.payment_terms || 'Standard'}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Completed Orders</span>
                <strong>{viewing.total_orders || 0}</strong>
              </div>
            </div>

            {viewing.notes && (
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-700">
                {viewing.notes}
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Business: ${editing.company_name}` : 'Add Customer / Business'}
        subtitle="Store GST billing info, contact person, address, and commercial terms."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
                value={form.contact_person}
                onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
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
              <label className="block font-semibold text-stone-700 mb-1">Mobile *</label>
              <input
                type="tel"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">GSTIN Number</label>
              <input
                type="text"
                placeholder="24AADCS8921K1Z8"
                value={form.gst_number}
                onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Business Type</label>
              <select
                value={form.business_type}
                onChange={(e) => setForm({ ...form, business_type: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="Bakery / Industrial Bakery">Bakery / Industrial Bakery</option>
                <option value="Food Distributor / Wholesaler">Food Distributor / Wholesaler</option>
                <option value="Confectionery & Mithai Maker">Confectionery &amp; Mithai Maker</option>
                <option value="Ice Cream & Dairy Manufacturer">Ice Cream &amp; Dairy Manufacturer</option>
                <option value="Retail Chain / Supermarket">Retail Chain / Supermarket</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Account Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="active">Active</option>
                <option value="prospect">Prospect</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Registered Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">State *</label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Pincode</label>
              <input
                type="text"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Payment Terms</label>
              <input
                type="text"
                value={form.payment_terms}
                onChange={(e) => setForm({ ...form, payment_terms: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Total Orders</label>
              <input
                type="number"
                min={0}
                value={form.total_orders}
                onChange={(e) => setForm({ ...form, total_orders: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Account Notes</label>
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
              <span>{saving ? 'Saving...' : 'Save Business'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Business Account"
        message={`Permanently delete "${deleteTarget?.company_name}" from the B2B customer directory?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
