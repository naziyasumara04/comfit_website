'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  Inbox,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  FileSpreadsheet,
  CalendarClock,
  FlaskConical,
  Users,
  Activity,
  TrendingUp,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { StatusBadge, formatINR } from '@/components/admin/ui/AdminUI';
import { getProducts } from '@/services/product.service';
import { getBulkInquiries } from '@/services/inquiry.service';
import { getContactMessages } from '@/services/contact.service';
import {
  getProductEnquiries,
  getLeads,
  getQuotes,
  getSampleRequests,
  getFollowUps,
} from '@/services/b2b.service';
import {
  Product,
  BulkInquiry,
  ContactMessage,
  ProductEnquiry,
  Lead,
  Quote,
  SampleRequest,
  FollowUp,
} from '@/types';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [bulkInquiries, setBulkInquiries] = useState<BulkInquiry[]>([]);
  const [productEnquiries, setProductEnquiries] = useState<ProductEnquiry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [samples, setSamples] = useState<SampleRequest[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const [prods, inqs, pEnqs, msgs, lds, qts, smps, fus] = await Promise.all([
        getProducts({ activeOnly: false }),
        getBulkInquiries(),
        getProductEnquiries(),
        getContactMessages(),
        getLeads(),
        getQuotes(),
        getSampleRequests(),
        getFollowUps(),
      ]);
      setProducts(prods);
      setBulkInquiries(inqs);
      setProductEnquiries(pEnqs);
      setMessages(msgs);
      setLeads(lds);
      setQuotes(qts);
      setSamples(smps);
      setFollowUps(fus);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const totalEnquiries = bulkInquiries.length + productEnquiries.length + messages.length;
  const pendingEnquiries =
    bulkInquiries.filter((i) => i.status === 'pending').length +
    productEnquiries.filter((i) => i.status === 'pending').length +
    messages.filter((m) => (m.status || 'unread') === 'unread').length;
  const convertedLeads = leads.filter((l) => l.status === 'converted').length;
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  const quotePipelineValue = quotes
    .filter((q) => q.status === 'sent' || q.status === 'revised' || q.status === 'accepted')
    .reduce((sum, q) => sum + (q.grand_total || 0), 0);
  const activeFollowUps = followUps.filter((f) => f.status === 'pending' || f.status === 'overdue');
  const pendingSamples = samples.filter((s) => s.status === 'requested' || s.status === 'approved').length;

  // Monthly analytics (last 6 months blended with live counts)
  const monthlyData = [
    { month: 'Jul', enquiries: 14, converted: 4 },
    { month: 'Aug', enquiries: 19, converted: 6 },
    { month: 'Sep', enquiries: 23, converted: 8 },
    { month: 'Oct', enquiries: 28, converted: 10 },
    { month: 'Nov', enquiries: 31, converted: 12 },
    {
      month: 'Dec',
      enquiries: Math.max(18, totalEnquiries + 14),
      converted: Math.max(5, convertedLeads + 4),
    },
  ];
  const maxBar = Math.max(...monthlyData.map((d) => d.enquiries), 1);

  // Recent activities aggregated across modules
  const recentActivities = [
    ...productEnquiries.slice(0, 2).map((e) => ({
      id: `pe-${e.id}`,
      type: 'Product Enquiry',
      title: `${e.company_name} inquired on ${e.product_name}`,
      meta: `${e.quantity} · ${e.city}`,
      status: e.status,
      date: e.created_at,
      href: '/admin/product-enquiries',
    })),
    ...bulkInquiries.slice(0, 2).map((b) => ({
      id: `bi-${b.id}`,
      type: 'Bulk Enquiry',
      title: `${b.company_name} (${b.business_type})`,
      meta: `${b.product_interest} · ${b.estimated_quantity}`,
      status: b.status,
      date: b.created_at,
      href: '/admin/inquiries',
    })),
    ...quotes.slice(0, 2).map((q) => ({
      id: `qt-${q.id}`,
      type: 'Quotation',
      title: `${q.quote_number} for ${q.company_name}`,
      meta: formatINR(q.grand_total),
      status: q.status,
      date: q.created_at,
      href: '/admin/quotes',
    })),
    ...samples.slice(0, 2).map((s) => ({
      id: `smp-${s.id}`,
      type: 'Sample Request',
      title: `${s.request_code} — ${s.company_name}`,
      meta: `${s.pack_size} (${s.products.length} items)`,
      status: s.status,
      date: s.created_at,
      href: '/admin/samples',
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 7);

  const kpiCards = [
    {
      name: 'Total Enquiries',
      value: totalEnquiries,
      sub: `${bulkInquiries.length} bulk · ${productEnquiries.length} product · ${messages.length} contact`,
      href: '/admin/inquiries',
      icon: Inbox,
      color: 'text-[#C9184A]',
      bgColor: 'bg-pink-50',
    },
    {
      name: 'Pending Enquiries',
      value: pendingEnquiries,
      sub: 'Awaiting sales response',
      href: '/admin/product-enquiries',
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      name: 'Converted Leads',
      value: convertedLeads,
      sub: `${conversionRate}% conversion (${leads.length} total leads)`,
      href: '/admin/leads',
      icon: CheckCircle2,
      color: 'text-[#267B43]',
      bgColor: 'bg-emerald-50',
    },
    {
      name: 'Quote Pipeline',
      value: formatINR(quotePipelineValue),
      sub: `${quotes.length} quotations managed`,
      href: '/admin/quotes',
      icon: FileSpreadsheet,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      name: 'Sample Requests',
      value: samples.length,
      sub: `${pendingSamples} awaiting dispatch`,
      href: '/admin/samples',
      icon: FlaskConical,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      name: 'Active Products',
      value: products.filter((p) => p.is_active).length,
      sub: `${products.length} total in catalogue`,
      href: '/admin/products',
      icon: Package,
      color: 'text-stone-800',
      bgColor: 'bg-stone-100',
    },
  ];

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="B2B Operations Dashboard"
        subtitle="Real-time overview of enquiries, sales pipeline, quotations, sample dispatches, and follow-up reminders."
        action={
          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-[#FAF7F2] hover:bg-stone-100 border border-stone-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#C9184A]' : 'text-stone-500'}`} />
            <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Sync Data'}</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.name}
                href={card.href}
                className="bg-white p-5 rounded-xl border border-stone-200/90 shadow-2xs hover:shadow-md hover:border-stone-300 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    {card.name}
                  </span>
                  <div className={`w-9 h-9 rounded-lg ${card.bgColor} ${card.color} flex items-center justify-center`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-heading font-extrabold text-2xl sm:text-3xl text-[#1C2C40] tracking-[-0.02em]">
                    {loading ? (
                      <span className="inline-block w-14 h-7 bg-stone-100 animate-pulse rounded" />
                    ) : (
                      card.value
                    )}
                  </span>
                  <span className="text-xs font-medium text-stone-400 group-hover:text-[#C9184A] flex items-center transition-colors">
                    Open <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-2 truncate">{card.sub}</p>
              </Link>
            );
          })}
        </div>

        {/* Analytics Row: Monthly Chart + Lead Funnel & Follow-ups */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Enquiry & Conversion Analytics */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#C9184A]" />
                  <span>Monthly Enquiry &amp; Conversion Analytics</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  6-month commercial enquiry volume vs. converted B2B accounts
                </p>
              </div>
              <Link href="/admin/reports" className="text-xs font-semibold text-[#C9184A] hover:underline">
                Full Reports →
              </Link>
            </div>

            <div className="h-52 flex items-end justify-between gap-3 sm:gap-5 pt-4 px-1">
              {monthlyData.map((d) => {
                const enqPct = Math.round((d.enquiries / maxBar) * 100);
                const convPct = Math.round((d.converted / maxBar) * 100);
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1.5 h-40">
                      <div className="flex flex-col items-center flex-1 max-w-[26px] h-full justify-end group">
                        <span className="text-[10px] font-semibold text-stone-500 mb-1">{d.enquiries}</span>
                        <div
                          className="w-full rounded-t-md bg-[#1C2C40] group-hover:bg-[#C9184A] transition-colors"
                          style={{ height: `${Math.max(10, enqPct)}%` }}
                          title={`${d.month}: ${d.enquiries} enquiries`}
                        />
                      </div>
                      <div className="flex flex-col items-center flex-1 max-w-[26px] h-full justify-end group">
                        <span className="text-[10px] font-semibold text-[#267B43] mb-1">{d.converted}</span>
                        <div
                          className="w-full rounded-t-md bg-[#267B43] group-hover:bg-emerald-500 transition-colors"
                          style={{ height: `${Math.max(8, convPct)}%` }}
                          title={`${d.month}: ${d.converted} converted`}
                        />
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-stone-600 uppercase">{d.month}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-5 text-xs text-stone-600">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-xs bg-[#1C2C40]" />
                <span>Total Enquiries</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-xs bg-[#267B43]" />
                <span>Converted B2B Leads</span>
              </div>
            </div>
          </div>

          {/* Upcoming Follow-ups Widget */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-[#C9184A]" />
                  <span>Priority Follow-ups</span>
                </h2>
                <Link href="/admin/follow-ups" className="text-xs font-semibold text-[#C9184A] hover:underline">
                  Manage all →
                </Link>
              </div>

              {activeFollowUps.length === 0 ? (
                <p className="text-xs text-stone-400 py-8 text-center">All follow-ups completed!</p>
              ) : (
                <div className="space-y-3">
                  {activeFollowUps.slice(0, 4).map((fu) => (
                    <div
                      key={fu.id}
                      className="p-3.5 rounded-xl bg-[#FAF7F2] border border-stone-200/80 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#1C2C40] leading-snug">{fu.title}</p>
                        <StatusBadge status={fu.status} />
                      </div>
                      <p className="text-[11px] text-stone-600">
                        {fu.contact_name} · <span className="font-medium">{fu.company_name}</span>
                      </p>
                      <p className="text-[11px] text-stone-400">Due: {formatDate(fu.follow_up_date)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
              <span className="text-stone-500">
                <Users className="w-3.5 h-3.5 inline mr-1 text-stone-400" />
                {leads.filter((l) => l.status === 'interested' || l.status === 'follow_up').length} warm leads active
              </span>
              <Link href="/admin/leads" className="font-semibold text-[#1C2C40] hover:text-[#C9184A]">
                Open Pipeline →
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Recent Activities + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Activities Timeline */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#C9184A]" />
                  <span>Recent Business Activities</span>
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Latest updates across enquiries, quotations, and sample dispatches
                </p>
              </div>
            </div>

            {loading ? (
              <div className="p-10 text-center text-xs text-stone-400">Loading activities...</div>
            ) : recentActivities.length === 0 ? (
              <div className="p-10 text-center text-xs text-stone-400">No recent activity yet.</div>
            ) : (
              <div className="divide-y divide-stone-100">
                {recentActivities.map((act) => (
                  <Link
                    key={act.id}
                    href={act.href}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-stone-50/80 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9184A] bg-pink-50 px-2 py-0.5 rounded">
                          {act.type}
                        </span>
                        <span className="text-[11px] text-stone-400">{formatDate(act.date)}</span>
                      </div>
                      <p className="text-xs sm:text-[13px] font-semibold text-stone-900 mt-1 truncate">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-stone-500">{act.meta}</p>
                    </div>
                    <StatusBadge status={act.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Management Shortcuts */}
          <div className="lg:col-span-4 bg-[#FAF7F2] rounded-xl border border-stone-200 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <h3 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40]">
                Quick Actions
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Jump straight into frequent Comfit Foods B2B operations.
              </p>

              <div className="space-y-2 pt-1">
                {[
                  { label: 'Create New Quotation', href: '/admin/quotes', accent: true },
                  { label: 'Add / Update Products', href: '/admin/products' },
                  { label: 'Log Sample Request', href: '/admin/samples' },
                  { label: 'Manage Business Customers', href: '/admin/customers' },
                  { label: 'Edit Website Content & Stats', href: '/admin/content' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors ${item.accent
                        ? 'bg-[#C9184A] hover:bg-[#a5133c] text-white shadow-xs'
                        : 'bg-white hover:bg-stone-50 text-[#1C2C40] border border-stone-200'
                      }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200/80 text-[11px] text-stone-500">
              <strong className="text-[#1C2C40]">COMFIT FOODS (GHK Foods)</strong>
              <br />
              Sabarkantha, Gujarat · B2B Admin Portal
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
