'use client';

import React, { useEffect, useState } from 'react';
import { Save, Shield, Building2, Bell, KeyRound } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ActionBanner } from '@/components/admin/ui/AdminUI';
import { AdminSettings } from '@/types';
import { getAdminSettings, saveAdminSettings } from '@/services/b2b.service';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    getAdminSettings().then((data) => {
      setSettings(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await saveAdminSettings(settings);
      if (updated) setSettings(updated);
      setBanner('Admin profile and B2B company settings saved successfully.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (passwords.next.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    setPasswords({ current: '', next: '', confirm: '' });
    setBanner('Admin password preference updated.');
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Admin Profile & Settings"
        subtitle="Manage administrator profile, Comfit Foods GST & FSSAI credentials, default quotation terms, and alert preferences."
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        {loading || !settings ? (
          <div className="p-12 text-center text-xs text-stone-400">Loading settings...</div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6 text-xs">
            {/* 1. Admin Profile */}
            <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center space-x-2.5 border-b border-stone-100 pb-3">
                <div className="w-8 h-8 rounded-lg bg-pink-50 text-[#C9184A] flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-[#1C2C40]">Administrator Profile</h2>
                  <p className="text-[11px] text-stone-500">Account owner details used on quotations and reports</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={settings.admin_name}
                    onChange={(e) => setSettings({ ...settings, admin_name: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={settings.designation}
                    onChange={(e) => setSettings({ ...settings, designation: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Admin Email</label>
                  <input
                    type="email"
                    value={settings.admin_email}
                    onChange={(e) => setSettings({ ...settings, admin_email: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Direct Phone</label>
                  <input
                    type="tel"
                    value={settings.admin_phone}
                    onChange={(e) => setSettings({ ...settings, admin_phone: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* 2. Company & Commercial Settings */}
            <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center space-x-2.5 border-b border-stone-100 pb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#267B43] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-[#1C2C40]">
                    Company, GST &amp; Quotation Defaults
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Used across B2B proforma invoices, trade emails, and specification sheets
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={settings.company_name}
                    onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Parent Entity</label>
                  <input
                    type="text"
                    value={settings.parent_company}
                    onChange={(e) => setSettings({ ...settings, parent_company: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={settings.gst_number}
                    onChange={(e) => setSettings({ ...settings, gst_number: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">FSSAI License No.</label>
                  <input
                    type="text"
                    value={settings.fssai_number}
                    onChange={(e) => setSettings({ ...settings, fssai_number: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">Factory / Registered Address</label>
                  <input
                    type="text"
                    value={settings.factory_address}
                    onChange={(e) => setSettings({ ...settings, factory_address: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Trade Sales Email</label>
                  <input
                    type="email"
                    value={settings.trade_email}
                    onChange={(e) => setSettings({ ...settings, trade_email: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Default GST Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={settings.default_gst_percent}
                    onChange={(e) =>
                      setSettings({ ...settings, default_gst_percent: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">Default Payment Terms</label>
                  <input
                    type="text"
                    value={settings.default_payment_terms}
                    onChange={(e) => setSettings({ ...settings, default_payment_terms: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">Quotation Footer Note</label>
                  <textarea
                    rows={2}
                    value={settings.quote_footer_note}
                    onChange={(e) => setSettings({ ...settings, quote_footer_note: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* 3. Notification Preferences */}
            <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-3">
              <div className="flex items-center space-x-2.5 border-b border-stone-100 pb-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-[#1C2C40]">Alert Preferences</h2>
                  <p className="text-[11px] text-stone-500">Choose which B2B events trigger admin alerts</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#FAF7F2] border border-stone-200/70 cursor-pointer">
                  <span className="font-medium text-stone-800">Notify on new bulk or product enquiry</span>
                  <input
                    type="checkbox"
                    checked={settings.notify_new_enquiry}
                    onChange={(e) => setSettings({ ...settings, notify_new_enquiry: e.target.checked })}
                    className="w-4 h-4 text-[#C9184A] rounded"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#FAF7F2] border border-stone-200/70 cursor-pointer">
                  <span className="font-medium text-stone-800">Notify on new product sample request</span>
                  <input
                    type="checkbox"
                    checked={settings.notify_sample_request}
                    onChange={(e) => setSettings({ ...settings, notify_sample_request: e.target.checked })}
                    className="w-4 h-4 text-[#C9184A] rounded"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#FAF7F2] border border-stone-200/70 cursor-pointer">
                  <span className="font-medium text-stone-800">Highlight overdue &amp; daily follow-up reminders</span>
                  <input
                    type="checkbox"
                    checked={settings.notify_follow_up_due}
                    onChange={(e) => setSettings({ ...settings, notify_follow_up_due: e.target.checked })}
                    className="w-4 h-4 text-[#C9184A] rounded"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-[#C9184A] hover:bg-[#a5133c] text-white font-semibold uppercase tracking-wider rounded-lg shadow-sm disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Settings...' : 'Save All Settings'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Security / Password Box */}
        <form
          onSubmit={handlePasswordSubmit}
          className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4 text-xs"
        >
          <div className="flex items-center space-x-2.5 border-b border-stone-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-base text-[#1C2C40]">Change Password</h2>
              <p className="text-[11px] text-stone-500">Keep administrator portal credentials secure</p>
            </div>
          </div>

          {pwError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">{pwError}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={passwords.current}
                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">New Password</label>
              <input
                type="password"
                required
                value={passwords.next}
                onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#1C2C40] hover:bg-stone-800 text-white font-semibold uppercase tracking-wider rounded-lg"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
