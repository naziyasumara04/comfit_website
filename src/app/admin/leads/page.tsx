'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Edit2,
  Trash2,
  Building2,
  CalendarPlus,
  Mail,
  Phone,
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
  formatINR,
} from '@/components/admin/ui/AdminUI';
import { Lead, LeadStatus, PriorityLevel } from '@/types';
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  createCustomer,
  createFollowUp,
} from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 8;
const LEAD_STATUSES: LeadStatus[] = [
  'new',
  'contacted',
  'follow_up',
  'interested',
  'converted',
  'rejected',
];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [viewing, setViewing] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [form, setForm] = useState({
    contact_name: '',
    company_name: '',
    email: '',
    phone: '',
    business_type: 'Bakery / Industrial Bakery',
    source: 'Website Bulk Form',
    product_interest: 'Rainbow Mix (20kg Cartons)',
    estimated_value: 50000,
    priority: 'medium' as PriorityLevel,
    status: 'new' as LeadStatus,
    next_follow_up: '',
    notes: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getLeads();
    setLeads(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      contact_name: '',
      company_name: '',
      email: '',
      phone: '',
      business_type: 'Bakery / Industrial Bakery',
      source: 'Website Bulk Form',
      product_interest: 'Rainbow Mix (20kg Cartons)',
      estimated_value: 50000,
      priority: 'medium',
      status: 'new',
      next_follow_up: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setForm({
      contact_name: lead.contact_name,
      company_name: lead.company_name,
      email: lead.email,
      phone: lead.phone,
      business_type: lead.business_type,
      source: lead.source,
      product_interest: lead.product_interest,
      estimated_value: lead.estimated_value || 0,
      priority: lead.priority,
      status: lead.status,
      next_follow_up: lead.next_follow_up || '',
      notes: lead.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateLead(editing.id, form);
        setBanner(`Updated lead "${form.company_name}".`);
      } else {
        await createLead(form);
        setBanner(`Added lead "${form.company_name}" to pipeline.`);
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    await updateLead(id, { status });
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    if (viewing?.id === id) setViewing((prev) => (prev ? { ...prev, status } : null));
    setBanner(`Lead stage updated to "${status.replace('_', ' ')}".`);
  };

  const handleConvertCustomer = async (lead: Lead) => {
    await createCustomer({
      company_name: lead.company_name,
      contact_person: lead.contact_name,
      email: lead.email,
      mobile: lead.phone,
      business_type: lead.business_type,
      address: 'Update registered address',
      city: 'Ahmedabad',
      state: 'Gujarat',
      status: 'active',
      total_orders: 1,
      notes: `Converted from Lead (${lead.product_interest}). ${lead.notes || ''}`,
    });
    await handleStatusChange(lead.id, 'converted');
    setBanner(`Converted "${lead.company_name}" to an Active Business Customer!`);
  };

  const handleCreateFollowUp = async (lead: Lead) => {
    await createFollowUp({
      title: `Follow up with ${lead.company_name}`,
      entity_type: 'lead',
      contact_name: lead.contact_name,
      company_name: lead.company_name,
      phone: lead.phone,
      email: lead.email,
      follow_up_date: lead.next_follow_up
        ? new Date(lead.next_follow_up).toISOString()
        : new Date(Date.now() + 86400000).toISOString(),
      priority: lead.priority,
      status: 'pending',
      notes: lead.notes || `Discuss ${lead.product_interest}`,
    });
    setBanner(`Scheduled follow-up for ${lead.company_name}.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteLead(deleteTarget.id);
    if (viewing?.id === deleteTarget.id) setViewing(null);
    setDeleteTarget(null);
    setBanner('Lead deleted.');
    await loadData();
  };

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        l.company_name.toLowerCase().includes(q) ||
        l.contact_name.toLowerCase().includes(q) ||
        l.product_interest.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || l.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [leads, search, statusFilter, priorityFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Lead Management"
        subtitle="Track B2B sales prospects across New, Contacted, Follow-up, Interested, Converted, and Rejected stages."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {/* Stage Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LEAD_STATUSES.map((stage) => {
            const count = leads.filter((l) => l.status === stage).length;
            const active = statusFilter === stage;
            return (
              <button
                key={stage}
                onClick={() => {
                  setStatusFilter(active ? 'all' : stage);
                  setPage(1);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-[#1C2C40] text-white border-[#1C2C40] shadow-sm'
                    : 'bg-white border-stone-200/90 hover:border-stone-300'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider block ${
                    active ? 'text-stone-300' : 'text-stone-500'
                  }`}
                >
                  {stage.replace('_', ' ')}
                </span>
                <span
                  className={`font-heading font-extrabold text-2xl mt-1 block ${
                    active ? 'text-white' : 'text-[#1C2C40]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search company, contact name, source, or product..."
          filters={
            <>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium"
              >
                <option value="all">All Stages</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </>
          }
        />

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading leads pipeline...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">No leads matching filters.</div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[840px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Lead / Company</th>
                    <th className="py-3.5 px-4">Product Interest &amp; Source</th>
                    <th className="py-3.5 px-4">Est. Deal Value</th>
                    <th className="py-3.5 px-4">Priority</th>
                    <th className="py-3.5 px-4">Stage</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((lead) => (
                    <tr key={lead.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-stone-900">{lead.company_name}</p>
                        <p className="text-[11px] text-stone-500">
                          {lead.contact_name} · {lead.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-stone-800">{lead.product_interest}</p>
                        <p className="text-[11px] text-stone-400">
                          {lead.source} · {lead.business_type}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-heading font-bold text-[#1C2C40]">
                        {formatINR(lead.estimated_value)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={lead.priority} />
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-[11px] font-semibold text-stone-700"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="follow_up">Follow-up</option>
                          <option value="interested">Interested</option>
                          <option value="converted">Converted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => setViewing(lead)}
                          className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(lead)}
                          className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                          title="Edit Lead"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleCreateFollowUp(lead)}
                          className="p-1.5 text-stone-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Schedule Follow-up"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(lead)}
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
        title={viewing?.company_name || 'Lead Details'}
        subtitle={`${viewing?.business_type || ''} · Source: ${viewing?.source || ''}`}
        maxWidth="xl"
      >
        {viewing && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={viewing.status} />
                <StatusBadge status={viewing.priority} />
              </div>
              <span className="font-heading font-bold text-lg text-[#C9184A]">
                {formatINR(viewing.estimated_value)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF7F2] p-4 rounded-xl border border-stone-200/80">
              <div>
                <span className="text-stone-400 block">Contact Person</span>
                <strong className="text-stone-900">{viewing.contact_name}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Product Interest</span>
                <strong className="text-stone-900">{viewing.product_interest}</strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <a href={`mailto:${viewing.email}`} className="text-[#C9184A] hover:underline">
                  {viewing.email}
                </a>
              </div>
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>{viewing.phone}</span>
              </div>
              <div>
                <span className="text-stone-400 block">Next Follow-up</span>
                <strong>{viewing.next_follow_up || 'Not scheduled'}</strong>
              </div>
              <div>
                <span className="text-stone-400 block">Created</span>
                <strong>{formatDate(viewing.created_at)}</strong>
              </div>
            </div>

            {viewing.notes && (
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-700 leading-relaxed">
                {viewing.notes}
              </div>
            )}

            <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-2">
              {viewing.status !== 'converted' && (
                <button
                  onClick={() => handleConvertCustomer(viewing)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#267B43] hover:bg-[#1E6135] text-white font-semibold rounded-lg"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Convert to Business Customer</span>
                </button>
              )}
              <button
                onClick={() => handleCreateFollowUp(viewing)}
                className="px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold rounded-lg"
              >
                Add Follow-up Reminder
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Add / Edit Lead Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Lead: ${editing.company_name}` : 'Create B2B Lead'}
        subtitle="Track prospective commercial bakeries, wholesalers, and retail chains."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Company / Business Name *</label>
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
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Business Type</label>
              <select
                value={form.business_type}
                onChange={(e) => setForm({ ...form, business_type: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="Bakery / Industrial Bakery">Bakery / Industrial Bakery</option>
                <option value="Food Distributor / Wholesaler">Food Distributor / Wholesaler</option>
                <option value="Ice Cream & Dairy Manufacturer">Ice Cream &amp; Dairy Manufacturer</option>
                <option value="Confectionery & Mithai Maker">Confectionery &amp; Mithai Maker</option>
                <option value="Retail Chain / Supermarket">Retail Chain / Supermarket</option>
                <option value="Export / International Trade">Export / International Trade</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Lead Source</label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="Website Bulk Form">Website Bulk Form</option>
                <option value="Product Enquiry">Product Enquiry</option>
                <option value="Contact Form">Contact Form</option>
                <option value="Phone / WhatsApp">Phone / WhatsApp</option>
                <option value="Referral">Referral</option>
                <option value="Trade Show">Trade Show</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Est. Value (₹)</label>
              <input
                type="number"
                min={0}
                value={form.estimated_value}
                onChange={(e) => setForm({ ...form, estimated_value: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Lead Stage</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="follow_up">Follow-up</option>
                <option value="interested">Interested</option>
                <option value="converted">Converted</option>
                <option value="rejected">Rejected</option>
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
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Next Follow-up Date</label>
              <input
                type="date"
                value={form.next_follow_up}
                onChange={(e) => setForm({ ...form, next_follow_up: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Product Interest</label>
            <input
              type="text"
              value={form.product_interest}
              onChange={(e) => setForm({ ...form, product_interest: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Sales Notes</label>
            <textarea
              rows={3}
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
              <span>{saving ? 'Saving...' : 'Save Lead'}</span>
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Lead"
        message={`Remove lead "${deleteTarget?.company_name}" from pipeline?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
