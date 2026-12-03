'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, XCircle, TrendingUp, X, ArrowUpDown } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { CompanyStat } from '@/types';
import { getStats, createStat, updateStat, deleteStat } from '@/services/stats.service';

export default function AdminStatsPage() {
  const [stats, setStats] = useState<CompanyStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStat, setEditingStat] = useState<CompanyStat | null>(null);

  // Form states
  const [formValue, setFormValue] = useState('');
  const [formLabel, setFormLabel] = useState('');
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);

  const loadStats = async () => {
    setLoading(false);
    const data = await getStats({ activeOnly: false });
    setStats(data);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const openAddModal = () => {
    setEditingStat(null);
    setFormValue('');
    setFormLabel('');
    setFormOrder(stats.length + 1);
    setFormIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (stat: CompanyStat) => {
    setEditingStat(stat);
    setFormValue(stat.value);
    setFormLabel(stat.label);
    setFormOrder(stat.display_order);
    setFormIsActive(stat.is_active);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValue.trim() || !formLabel.trim()) return;

    setSubmitting(true);
    try {
      if (editingStat) {
        await updateStat(editingStat.id, {
          value: formValue.trim(),
          label: formLabel.trim(),
          display_order: Number(formOrder) || 1,
          is_active: formIsActive,
        });
      } else {
        await createStat({
          value: formValue.trim(),
          label: formLabel.trim(),
          display_order: Number(formOrder) || (stats.length + 1),
          is_active: formIsActive,
        });
      }
      setIsModalOpen(false);
      await loadStats();
    } catch (err) {
      console.error('Failed to save stat:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (stat: CompanyStat) => {
    await updateStat(stat.id, { is_active: !stat.is_active });
    await loadStats();
  };

  const handleDelete = async (stat: CompanyStat) => {
    if (confirm(`Are you sure you want to delete "${stat.value} - ${stat.label}"?`)) {
      await deleteStat(stat.id);
      await loadStats();
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Milestones & Numbers"
        subtitle="Manage key achievements, metrics, and reach numbers displayed on the About Us page."
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full">
        
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-stone-500">
              Total milestones: <span className="font-semibold text-stone-800">{stats.length}</span>
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-sm transition-colors space-x-1.5 min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Milestone</span>
          </button>
        </div>

        {/* Live Preview Cards Box */}
        <div className="bg-[#FAF7F2] p-5 sm:p-6 rounded-2xl border border-stone-200/90 shadow-2xs space-y-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-[#C9184A]" />
            <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-600">
              Website Live Preview (What visitors see)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
            {stats.filter(s => s.is_active).map((stat) => (
              <div
                key={stat.id}
                className="bg-white rounded-xl p-4 border border-stone-200/80 shadow-xs flex flex-col items-center text-center justify-center"
              >
                <span className="font-serif text-2xl sm:text-3xl font-bold text-[#C9184A]">
                  {stat.value}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1C2C40] mt-1 line-clamp-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Management Table */}
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading milestones...</div>
          ) : stats.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">
              No milestones added yet. Click &quot;Add New Milestone&quot; to create one.
            </div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[580px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Order</th>
                    <th className="py-3 px-6">Number / Value</th>
                    <th className="py-3 px-6">Label / Description</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {stats.map((stat) => (
                    <tr key={stat.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-4 px-5 font-mono text-stone-400">
                        #{stat.display_order}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-serif text-lg font-bold text-[#C9184A]">
                          {stat.value}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-stone-800">
                        {stat.label}
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={() => handleToggleActive(stat)}
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                            stat.is_active
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                          }`}
                        >
                          {stat.is_active ? (
                            <>
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-stone-400" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end space-x-1 sm:space-x-2">
                          <button
                            onClick={() => openEditModal(stat)}
                            className="p-2 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                            title="Edit Milestone"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(stat)}
                            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                            title="Delete Milestone"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1C2C40]">
                  {editingStat ? 'Edit Milestone' : 'Add New Milestone'}
                </h3>
                <p className="text-[11px] text-stone-500">
                  {editingStat ? 'Update number or label' : 'Create a new counter for About Us page'}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Number / Metric Value <span className="text-[#C9184A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 850+, 4+, 210+, 100%"
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-[#C9184A] bg-white"
                />
                <span className="text-[10px] text-stone-400 mt-1 block">
                  Supports symbols like +, %, etc. (e.g. 4+, 850+)
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Label / Description <span className="text-[#C9184A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Happy Clients Served"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-[#C9184A] bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-[#C9184A] bg-white"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center space-x-2 py-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="w-4 h-4 rounded text-[#C9184A] focus:ring-[#C9184A]"
                    />
                    <span className="text-xs font-medium text-stone-700">
                      Visible on Website
                    </span>
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingStat ? 'Save Changes' : 'Create Milestone'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
