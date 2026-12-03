'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Building,
  Trash2,
  UserPlus,
  Building2,
  CalendarPlus,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { BulkInquiry, InquiryStatus } from '@/types';
import {
  getBulkInquiries,
  updateInquiryStatus,
  deleteBulkInquiry,
} from '@/services/inquiry.service';
import { createLead, createCustomer, createFollowUp } from '@/services/b2b.service';
import { formatDate } from '@/lib/utils';

const PAGE_SIZE = 6;

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<BulkInquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<BulkInquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BulkInquiry | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadInquiries = async () => {
    setLoading(true);
    const data = await getBulkInquiries();
    setInquiries(data);
    setLoading(false);
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleStatusChange = async (id: string, newStatus: InquiryStatus) => {
    await updateInquiryStatus(id, newStatus);
    setInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    if (selectedInquiry?.id === id) {
      setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    setBanner(`Updated inquiry status to "${newStatus.replace('_', ' ')}".`);
  };

  const handleConvertToLead = async (inq: BulkInquiry) => {
    await createLead({
      contact_name: inq.full_name,
      company_name: inq.company_name,
      email: inq.email,
      phone: inq.phone,
      business_type: inq.business_type,
      source: 'Website Bulk Form',
      product_interest: inq.product_interest,
      estimated_value: 100000,
      priority: 'high',
      status: 'new',
      notes: `Qty: ${inq.estimated_quantity} | Region: ${inq.delivery_region || 'India'} | ${inq.message}`,
    });
    setBanner(`Added "${inq.company_name}" to Lead Management pipeline.`);
  };

  const handleAddCustomer = async (inq: BulkInquiry) => {
    await createCustomer({
      company_name: inq.company_name,
      contact_person: inq.full_name,
      email: inq.email,
      mobile: inq.phone,
      business_type: inq.business_type,
      address: inq.delivery_region || 'India',
      city: inq.delivery_region?.split(',')[0]?.trim() || 'Gujarat',
      state: inq.delivery_region?.split(',')[1]?.trim() || 'Gujarat',
      status: 'prospect',
      total_orders: 0,
      notes: `Imported from Bulk Trade Inquiry (${inq.product_interest})`,
    });
    setBanner(`Saved "${inq.company_name}" to Customers / Businesses directory.`);
  };

  const handleScheduleFollowUp = async (inq: BulkInquiry) => {
    await createFollowUp({
      title: `Bulk quote discussion — ${inq.company_name}`,
      entity_type: 'bulk_enquiry',
      contact_name: inq.full_name,
      company_name: inq.company_name,
      phone: inq.phone,
      email: inq.email,
      follow_up_date: new Date(Date.now() + 86400000).toISOString(),
      priority: 'high',
      status: 'pending',
      notes: `${inq.product_interest} · ${inq.estimated_quantity}`,
    });
    setBanner(`Scheduled follow-up for ${inq.company_name}.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteBulkInquiry(deleteTarget.id);
    if (selectedInquiry?.id === deleteTarget.id) setSelectedInquiry(null);
    setDeleteTarget(null);
    setBanner('Bulk inquiry removed.');
    await loadInquiries();
  };

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        inq.company_name.toLowerCase().includes(q) ||
        inq.full_name.toLowerCase().includes(q) ||
        inq.product_interest.toLowerCase().includes(q) ||
        inq.business_type.toLowerCase().includes(q) ||
        (inq.delivery_region || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [inquiries, search, statusFilter]);

  const paginated = filteredInquiries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Bulk Trade Enquiries"
        subtitle="Manage wholesale and bulk master-carton purchase requests from bakeries, distributors, and exporters."
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search company, buyer, product, or region..."
          filters={
            <div className="flex flex-wrap items-center gap-1.5">
              {['all', 'pending', 'contacted', 'in_discussion', 'closed'].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    statusFilter === status
                      ? 'bg-[#1C2C40] text-white shadow-2xs'
                      : 'bg-[#FAF7F2] text-stone-600 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          }
        />

        {/* Inquiries List & Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* List */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden w-full">
            {loading ? (
              <div className="p-12 text-center text-xs text-stone-400">Loading trade inquiries...</div>
            ) : paginated.length === 0 ? (
              <div className="p-12 text-center text-xs text-stone-400">
                No bulk inquiries matching your filters.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {paginated.map((inq) => {
                  const isSelected = selectedInquiry?.id === inq.id;
                  return (
                    <div
                      key={inq.id}
                      onClick={() => setSelectedInquiry(inq)}
                      className={`p-4 sm:p-5 cursor-pointer transition-colors ${
                        isSelected ? 'bg-pink-50/50 border-l-4 border-[#C9184A]' : 'hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-semibold text-stone-900 text-sm truncate">
                          {inq.company_name}
                        </span>
                        <StatusBadge status={inq.status} />
                      </div>

                      <p className="text-xs text-stone-600">
                        Contact: <span className="font-medium text-stone-800">{inq.full_name}</span> ({inq.business_type})
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                        <span className="text-[#C9184A] font-semibold">{inq.product_interest}</span>
                        <span>•</span>
                        <span>{inq.estimated_quantity}</span>
                        <span>•</span>
                        <span>{formatDate(inq.created_at)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              currentPage={page}
              totalItems={filteredInquiries.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>

          {/* Detail Card */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 relative lg:sticky lg:top-6 w-full">
            {selectedInquiry ? (
              <div className="space-y-5">
                <div className="border-b border-stone-100 pb-4 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-stone-400 block mb-1">
                      BULK INQUIRY #{selectedInquiry.id.slice(-6)}
                    </span>
                    <h3 className="font-heading font-bold text-xl text-[#1C2C40]">
                      {selectedInquiry.company_name}
                    </h3>
                    <p className="text-xs text-stone-500 mt-1">
                      Submitted on {formatDate(selectedInquiry.created_at)}
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(selectedInquiry)}
                    className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Status Dropdown */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Update Processing Status
                  </label>
                  <select
                    value={selectedInquiry.status}
                    onChange={(e) =>
                      handleStatusChange(selectedInquiry.id, e.target.value as InquiryStatus)
                    }
                    className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 bg-[#FAF7F2] focus:outline-none focus:border-[#C9184A]"
                  >
                    <option value="pending">Pending Review</option>
                    <option value="contacted">Contacted Buyer</option>
                    <option value="in_discussion">In Commercial Discussion</option>
                    <option value="closed">Closed / Fulfilled</option>
                  </select>
                </div>

                {/* Quick CRM Conversion Actions */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleConvertToLead(selectedInquiry)}
                    className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone-200 bg-[#FAF7F2] hover:border-[#C9184A] text-[11px] font-semibold text-[#1C2C40] gap-1 transition-colors"
                  >
                    <UserPlus className="w-4 h-4 text-[#C9184A]" />
                    <span>To Lead</span>
                  </button>
                  <button
                    onClick={() => handleAddCustomer(selectedInquiry)}
                    className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone-200 bg-[#FAF7F2] hover:border-[#267B43] text-[11px] font-semibold text-[#1C2C40] gap-1 transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-[#267B43]" />
                    <span>Save Client</span>
                  </button>
                  <button
                    onClick={() => handleScheduleFollowUp(selectedInquiry)}
                    className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-stone-200 bg-[#FAF7F2] hover:border-indigo-500 text-[11px] font-semibold text-[#1C2C40] gap-1 transition-colors"
                  >
                    <CalendarPlus className="w-4 h-4 text-indigo-600" />
                    <span>Follow-up</span>
                  </button>
                </div>

                {/* Buyer Contact Details */}
                <div className="space-y-2.5 text-xs text-stone-700 bg-stone-50 p-4 rounded-xl border border-stone-200/80">
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    <span>
                      Business Type: <strong className="font-semibold">{selectedInquiry.business_type}</strong>
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    <a href={`mailto:${selectedInquiry.email}`} className="text-[#C9184A] hover:underline break-all">
                      {selectedInquiry.email}
                    </a>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    <a href={`tel:${selectedInquiry.phone}`} className="hover:underline">
                      {selectedInquiry.phone}
                    </a>
                  </div>
                  {selectedInquiry.delivery_region && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-stone-400 flex-shrink-0" />
                      <span>{selectedInquiry.delivery_region}</span>
                    </div>
                  )}
                </div>

                {/* Requirements Message */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700 mb-2">
                    Commercial Requirements &amp; Notes
                  </h4>
                  <div className="p-4 bg-[#FAF7F2] rounded-xl border border-stone-200 text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                    {selectedInquiry.message}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={`mailto:${selectedInquiry.email}?subject=Comfit%20Foods%20Trade%20Pricing%20Quote`}
                    className="flex-1 py-2.5 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg text-center transition-colors"
                  >
                    Reply via Email
                  </a>
                  <a
                    href={`tel:${selectedInquiry.phone}`}
                    className="px-6 py-2.5 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-stone-50 text-center transition-colors"
                  >
                    Call Buyer
                  </a>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-stone-400">
                Select a bulk inquiry from the list to inspect full buyer specifications, convert into a B2B lead, or update status.
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Bulk Inquiry"
        message={`Permanently delete trade inquiry from "${deleteTarget?.company_name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
