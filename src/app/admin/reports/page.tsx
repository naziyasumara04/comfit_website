'use client';

import React, { useEffect, useState } from 'react';
import { Download, BarChart3, TrendingUp, Package, Users } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { formatINR } from '@/components/admin/ui/AdminUI';
import { getProducts } from '@/services/product.service';
import { getBulkInquiries } from '@/services/inquiry.service';
import { getContactMessages } from '@/services/contact.service';
import {
  getProductEnquiries,
  getLeads,
  getQuotes,
  getSampleRequests,
  getCustomers,
} from '@/services/b2b.service';
import {
  Product,
  BulkInquiry,
  ContactMessage,
  ProductEnquiry,
  Lead,
  Quote,
  SampleRequest,
  Customer,
} from '@/types';

export default function AdminReportsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [bulkInquiries, setBulkInquiries] = useState<BulkInquiry[]>([]);
  const [productEnquiries, setProductEnquiries] = useState<ProductEnquiry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [samples, setSamples] = useState<SampleRequest[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getProducts({ activeOnly: false }),
      getBulkInquiries(),
      getProductEnquiries(),
      getContactMessages(),
      getLeads(),
      getQuotes(),
      getSampleRequests(),
      getCustomers(),
    ]).then(([p, b, pe, m, l, q, s, c]) => {
      setProducts(p);
      setBulkInquiries(b);
      setProductEnquiries(pe);
      setMessages(m);
      setLeads(l);
      setQuotes(q);
      setSamples(s);
      setCustomers(c);
      setLoading(false);
    });
  }, []);

  const totalEnquiries = bulkInquiries.length + productEnquiries.length + messages.length;
  const convertedLeads = leads.filter((l) => l.status === 'converted').length;
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  const acceptedQuotes = quotes.filter((q) => q.status === 'accepted');
  const quoteWinRate = quotes.length > 0 ? Math.round((acceptedQuotes.length / quotes.length) * 100) : 0;
  const totalQuotedValue = quotes.reduce((sum, q) => sum + q.grand_total, 0);
  const wonRevenue = acceptedQuotes.reduce((sum, q) => sum + q.grand_total, 0);

  // Product performance matrix
  const productPerformance = products.map((prod) => {
    const enqCount =
      productEnquiries.filter((e) => e.product_name.toLowerCase().includes(prod.name.toLowerCase())).length +
      bulkInquiries.filter((b) => b.product_interest.toLowerCase().includes(prod.name.toLowerCase())).length;
    const sampleCount = samples.filter((s) =>
      s.products.some((sp) => sp.toLowerCase().includes(prod.name.toLowerCase()))
    ).length;
    const quotedKg = quotes.reduce((sum, q) => {
      const matched = q.items.filter((i) => i.product_name.toLowerCase().includes(prod.name.toLowerCase()));
      return sum + matched.reduce((s2, i) => s2 + (i.quantity_kg || 0), 0);
    }, 0);
    return {
      name: prod.name,
      color: prod.color_code || '#C9184A',
      enquiries: enqCount,
      samples: sampleCount,
      quotedKg,
    };
  });

  const maxKg = Math.max(...productPerformance.map((p) => p.quotedKg), 1);

  // Lead funnel stages
  const funnelStages = [
    { key: 'new', label: 'New Leads', color: 'bg-sky-500' },
    { key: 'contacted', label: 'Contacted', color: 'bg-blue-600' },
    { key: 'follow_up', label: 'Follow-up', color: 'bg-amber-500' },
    { key: 'interested', label: 'Interested', color: 'bg-violet-600' },
    { key: 'converted', label: 'Converted', color: 'bg-[#267B43]' },
    { key: 'rejected', label: 'Rejected', color: 'bg-red-500' },
  ].map((st) => ({
    ...st,
    count: leads.filter((l) => l.status === st.key).length,
    pct: leads.length > 0 ? Math.round((leads.filter((l) => l.status === st.key).length / leads.length) * 100) : 0,
  }));

  const handleExportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Enquiries', String(totalEnquiries)],
      ['Bulk Trade Enquiries', String(bulkInquiries.length)],
      ['Product Enquiries', String(productEnquiries.length)],
      ['Contact Enquiries', String(messages.length)],
      ['Total B2B Leads', String(leads.length)],
      ['Converted Leads', String(convertedLeads)],
      ['Lead Conversion Rate', `${conversionRate}%`],
      ['Total Quotations Value (INR)', String(totalQuotedValue)],
      ['Accepted Quotations Value (INR)', String(wonRevenue)],
      ['Quote Acceptance Rate', `${quoteWinRate}%`],
      ['Active B2B Customers', String(customers.filter((c) => c.status === 'active').length)],
      ['Sample Requests', String(samples.length)],
      [''],
      ['Product Name', 'Enquiries', 'Sample Kits', 'Quoted Volume (kg)'],
      ...productPerformance.map((p) => [p.name, String(p.enquiries), String(p.samples), String(p.quotedKg)]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comfit-foods-b2b-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Reports & Analytics"
        subtitle="Enquiry volume breakdown, Tutti Frutti product demand performance, and lead-to-customer conversion metrics."
        action={
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#1C2C40] hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-400">Compiling B2B analytics...</div>
        ) : (
          <>
            {/* Executive Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-stone-200/90 shadow-2xs">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Lead Conversion Rate
                </span>
                <p className="font-heading font-extrabold text-3xl text-[#267B43] mt-2">
                  {conversionRate}%
                </p>
                <p className="text-[11px] text-stone-500 mt-1">
                  {convertedLeads} converted out of {leads.length} B2B leads
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-stone-200/90 shadow-2xs">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Quote Acceptance Rate
                </span>
                <p className="font-heading font-extrabold text-3xl text-[#C9184A] mt-2">
                  {quoteWinRate}%
                </p>
                <p className="text-[11px] text-stone-500 mt-1">
                  {acceptedQuotes.length} accepted of {quotes.length} quotations
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-stone-200/90 shadow-2xs">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Total Quoted Value
                </span>
                <p className="font-heading font-extrabold text-2xl sm:text-3xl text-[#1C2C40] mt-2">
                  {formatINR(totalQuotedValue)}
                </p>
                <p className="text-[11px] text-stone-500 mt-1">
                  Accepted: {formatINR(wonRevenue)}
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-stone-200/90 shadow-2xs">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Active B2B Accounts
                </span>
                <p className="font-heading font-extrabold text-3xl text-indigo-600 mt-2">
                  {customers.filter((c) => c.status === 'active').length}
                </p>
                <p className="text-[11px] text-stone-500 mt-1">
                  {customers.length} total businesses registered
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Product Performance */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6">
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2 mb-1">
                  <Package className="w-4 h-4 text-[#C9184A]" />
                  <span>Product Demand &amp; Quoted Volume</span>
                </h2>
                <p className="text-xs text-stone-500 mb-5">
                  Comparison of enquiries, sample trials, and commercial tonnage quoted per variety
                </p>

                <div className="space-y-4">
                  {productPerformance.map((p) => (
                    <div key={p.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-stone-900 flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                          {p.name}
                        </span>
                        <span className="text-stone-500">
                          <strong className="text-stone-800">{p.quotedKg} kg</strong> quoted · {p.enquiries} enquiries · {p.samples} samples
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(8, Math.round((p.quotedKg / maxKg) * 100))}%`,
                            backgroundColor: p.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lead Conversion Funnel */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6">
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-[#C9184A]" />
                  <span>Lead Pipeline Distribution</span>
                </h2>
                <p className="text-xs text-stone-500 mb-5">
                  Current distribution across all 6 sales stages
                </p>

                <div className="space-y-3.5">
                  {funnelStages.map((st) => (
                    <div key={st.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-stone-700">{st.label}</span>
                        <span className="font-semibold text-stone-900">
                          {st.count} ({st.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${st.color}`} style={{ width: `${Math.max(4, st.pct)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Enquiry Source Breakdown */}
            <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6">
              <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C2C40] flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#C9184A]" />
                <span>Enquiry Channel Summary</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    label: 'Product-Specific Enquiries',
                    count: productEnquiries.length,
                    desc: 'Submitted directly from product detail & quick pricing modals',
                  },
                  {
                    label: 'Bulk Master Carton Enquiries',
                    count: bulkInquiries.length,
                    desc: 'Commercial 10kg / 15kg / 20kg carton & distributor requests',
                  },
                  {
                    label: 'Website Contact Form Enquiries',
                    count: messages.length,
                    desc: 'General conversations, spec requests, and retail queries',
                  },
                ].map((ch) => (
                  <div
                    key={ch.label}
                    className="p-4 rounded-xl bg-[#FAF7F2] border border-stone-200/80 space-y-1"
                  >
                    <p className="text-xs font-semibold text-stone-600">{ch.label}</p>
                    <p className="font-heading font-extrabold text-2xl text-[#1C2C40] flex items-center gap-2">
                      {ch.count}
                      <TrendingUp className="w-4 h-4 text-[#267B43]" />
                    </p>
                    <p className="text-[11px] text-stone-500">{ch.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
