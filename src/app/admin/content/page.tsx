'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  TrendingUp,
  FileText,
  CheckCircle,
  XCircle,
  Save,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  AdminModal,
  ConfirmModal,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import {
  WebsiteBanner,
  BannerPlacement,
  WebsiteContentBlock,
  CompanyStat,
} from '@/types';
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getContentBlocks,
  createContentBlock,
  updateContentBlock,
  deleteContentBlock,
} from '@/services/b2b.service';
import { getStats, createStat, updateStat, deleteStat } from '@/services/stats.service';
import { formatDate } from '@/lib/utils';

type TabKey = 'banners' | 'stats' | 'blocks';

export default function AdminContentPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('banners');
  const [banners, setBanners] = useState<WebsiteBanner[]>([]);
  const [stats, setStats] = useState<CompanyStat[]>([]);
  const [blocks, setBlocks] = useState<WebsiteContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Banner modal state
  const [bannerModal, setBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<WebsiteBanner | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    badge_text: '',
    cta_label: 'Explore Our Products',
    cta_href: '/products',
    image_url: '/images/hero/hero-tutti-frutti.jpg',
    placement: 'home_hero' as BannerPlacement,
    display_order: 1,
    is_active: true,
  });

  // Stat modal state
  const [statModal, setStatModal] = useState(false);
  const [editingStat, setEditingStat] = useState<CompanyStat | null>(null);
  const [statForm, setStatForm] = useState({
    value: '',
    label: '',
    display_order: 1,
    is_active: true,
  });

  // Content Block modal state
  const [blockModal, setBlockModal] = useState(false);
  const [editingBlock, setEditingBlock] = useState<WebsiteContentBlock | null>(null);
  const [blockForm, setBlockForm] = useState({
    section_key: '',
    page_name: 'Home Page',
    title: '',
    subtitle: '',
    body: '',
    cta_text: '',
    is_active: true,
  });

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{
    type: TabKey;
    id: string;
    label: string;
  } | null>(null);

  const loadAll = async () => {
    setLoading(true);
    const [b, s, c] = await Promise.all([
      getBanners(),
      getStats({ activeOnly: false }),
      getContentBlocks(),
    ]);
    setBanners(b);
    setStats(s);
    setBlocks(c);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Banner handlers
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBanner) {
      await updateBanner(editingBanner.id, bannerForm);
      setBannerMsg(`Updated banner "${bannerForm.title}".`);
    } else {
      await createBanner(bannerForm);
      setBannerMsg(`Added new banner "${bannerForm.title}".`);
    }
    setBannerModal(false);
    await loadAll();
  };

  // Stat handlers
  const handleSaveStat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStat) {
      await updateStat(editingStat.id, statForm);
      setBannerMsg(`Updated About Us milestone "${statForm.value} ${statForm.label}".`);
    } else {
      await createStat(statForm);
      setBannerMsg(`Created About Us milestone "${statForm.value} ${statForm.label}".`);
    }
    setStatModal(false);
    await loadAll();
  };

  // Content block handlers
  const handleSaveBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBlock) {
      await updateContentBlock(editingBlock.id, blockForm);
      setBannerMsg(`Updated content block "${blockForm.title}".`);
    } else {
      await createContentBlock(blockForm);
      setBannerMsg(`Created content block "${blockForm.title}".`);
    }
    setBlockModal(false);
    await loadAll();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'banners') await deleteBanner(deleteTarget.id);
    else if (deleteTarget.type === 'stats') await deleteStat(deleteTarget.id);
    else await deleteContentBlock(deleteTarget.id);
    setBannerMsg(`Deleted "${deleteTarget.label}".`);
    setDeleteTarget(null);
    await loadAll();
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Banners & Website Content"
        subtitle="Manage promotional banners, About Us Growth & Reach milestone numbers, and key website copy blocks."
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={bannerMsg} onDismiss={() => setBannerMsg(null)} />

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-xl border border-stone-200/90 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'banners' as TabKey, label: `Hero & Promo Banners (${banners.length})`, icon: ImageIcon },
              { key: 'stats' as TabKey, label: `About Us Growth Stats (${stats.length})`, icon: TrendingUp },
              { key: 'blocks' as TabKey, label: `Content Blocks (${blocks.length})`, icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#1C2C40] text-white shadow-2xs'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              if (activeTab === 'banners') {
                setEditingBanner(null);
                setBannerForm({
                  title: '',
                  subtitle: '',
                  badge_text: 'COMFIT FOODS',
                  cta_label: 'Explore Products',
                  cta_href: '/products',
                  image_url: '/images/hero/hero-tutti-frutti.jpg',
                  placement: 'home_hero',
                  display_order: banners.length + 1,
                  is_active: true,
                });
                setBannerModal(true);
              } else if (activeTab === 'stats') {
                setEditingStat(null);
                setStatForm({ value: '', label: '', display_order: stats.length + 1, is_active: true });
                setStatModal(true);
              } else {
                setEditingBlock(null);
                setBlockForm({
                  section_key: '',
                  page_name: 'Home Page',
                  title: '',
                  subtitle: '',
                  body: '',
                  cta_text: '',
                  is_active: true,
                });
                setBlockModal(true);
              }
            }}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeTab === 'banners'
                ? 'Add Banner'
                : activeTab === 'stats'
                  ? 'Add Milestone'
                  : 'Add Content Block'}
            </span>
          </button>
        </div>

        {/* TAB 1: BANNERS */}
        {activeTab === 'banners' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full p-12 text-center text-xs text-stone-400">Loading banners...</div>
            ) : (
              banners.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-stone-100">
                      <Image src={b.image_url} alt={b.title} fill className="object-cover" />
                      <div className="absolute top-3 left-3">
                        <StatusBadge status={b.is_active ? 'active' : 'inactive'} />
                      </div>
                      <span className="absolute top-3 right-3 bg-[#141414]/85 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
                        {b.placement.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                      {b.badge_text && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#267B43]">
                          {b.badge_text}
                        </span>
                      )}
                      <h3 className="font-heading font-bold text-sm text-[#1C2C40] leading-snug">
                        {b.title}
                      </h3>
                      <p className="text-xs text-stone-500 line-clamp-2">{b.subtitle}</p>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-stone-100 bg-[#FAF7F2]/60 flex items-center justify-between text-xs">
                    <button
                      onClick={async () => {
                        await updateBanner(b.id, { is_active: !b.is_active });
                        await loadAll();
                      }}
                      className="text-stone-600 hover:text-[#1C2C40] font-semibold"
                    >
                      {b.is_active ? 'Hide' : 'Publish'}
                    </button>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => {
                          setEditingBanner(b);
                          setBannerForm({
                            title: b.title,
                            subtitle: b.subtitle,
                            badge_text: b.badge_text || '',
                            cta_label: b.cta_label || '',
                            cta_href: b.cta_href || '/products',
                            image_url: b.image_url,
                            placement: b.placement,
                            display_order: b.display_order,
                            is_active: b.is_active,
                          });
                          setBannerModal(true);
                        }}
                        className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ type: 'banners', id: b.id, label: b.title })}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: ABOUT US GROWTH & REACH STATS */}
        {activeTab === 'stats' && (
          <div className="space-y-5">
            <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-stone-200/90 space-y-3">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-[#C9184A]" />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-600">
                  Live Preview on About Us Page (Growth &amp; Reach · Sabarkantha, Gujarat)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {stats
                  .filter((s) => s.is_active)
                  .map((stat) => (
                    <div
                      key={stat.id}
                      className="bg-white rounded-xl p-4 border border-stone-200/80 text-center"
                    >
                      <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#C9184A]">
                        {stat.value}
                      </span>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#1C2C40] mt-1">
                        {stat.label}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs divide-y divide-stone-200">
                  <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-5">Order</th>
                      <th className="py-3.5 px-5">Number / Value</th>
                      <th className="py-3.5 px-5">Label</th>
                      <th className="py-3.5 px-5">Visibility</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {stats.map((st) => (
                      <tr key={st.id} className="hover:bg-stone-50/70">
                        <td className="py-3.5 px-5 font-mono text-stone-400">#{st.display_order}</td>
                        <td className="py-3.5 px-5 font-heading text-lg font-extrabold text-[#C9184A]">
                          {st.value}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-stone-800">{st.label}</td>
                        <td className="py-3.5 px-5">
                          <button
                            onClick={async () => {
                              await updateStat(st.id, { is_active: !st.is_active });
                              await loadAll();
                            }}
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              st.is_active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-100 text-stone-500'
                            }`}
                          >
                            {st.is_active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            <span>{st.is_active ? 'Visible' : 'Hidden'}</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-1">
                          <button
                            onClick={() => {
                              setEditingStat(st);
                              setStatForm({
                                value: st.value,
                                label: st.label,
                                display_order: st.display_order,
                                is_active: st.is_active,
                              });
                              setStatModal(true);
                            }}
                            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteTarget({
                                type: 'stats',
                                id: st.id,
                                label: `${st.value} ${st.label}`,
                              })
                            }
                            className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONTENT BLOCKS */}
        {activeTab === 'blocks' && (
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs divide-y divide-stone-100">
            {blocks.map((blk) => (
              <div
                key={blk.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-stone-50/70"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-pink-50 text-[#C9184A]">
                      {blk.page_name}
                    </span>
                    <span className="font-mono text-[11px] text-stone-400">{blk.section_key}</span>
                    <StatusBadge status={blk.is_active ? 'active' : 'inactive'} />
                  </div>
                  <h3 className="font-heading font-bold text-base text-[#1C2C40]">{blk.title}</h3>
                  {blk.subtitle && (
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#267B43]">
                      {blk.subtitle}
                    </p>
                  )}
                  <p className="text-xs text-stone-600 leading-relaxed">{blk.body}</p>
                  <p className="text-[10px] text-stone-400 pt-1">Updated {formatDate(blk.updated_at)}</p>
                </div>

                <div className="flex items-center space-x-1 flex-shrink-0">
                  <button
                    onClick={() => {
                      setEditingBlock(blk);
                      setBlockForm({
                        section_key: blk.section_key,
                        page_name: blk.page_name,
                        title: blk.title,
                        subtitle: blk.subtitle || '',
                        body: blk.body,
                        cta_text: blk.cta_text || '',
                        is_active: blk.is_active,
                      });
                      setBlockModal(true);
                    }}
                    className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ type: 'blocks', id: blk.id, label: blk.title })}
                    className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Banner Modal */}
      <AdminModal
        open={bannerModal}
        onClose={() => setBannerModal(false)}
        title={editingBanner ? 'Edit Website Banner' : 'Add Website Banner'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveBanner} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Placement</label>
              <select
                value={bannerForm.placement}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, placement: e.target.value as BannerPlacement })
                }
                className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="home_hero">Home Hero</option>
                <option value="bulk_promo">Bulk Promo</option>
                <option value="about_banner">About Us Banner</option>
                <option value="announcement_bar">Announcement Bar</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Badge Label</label>
              <input
                type="text"
                value={bannerForm.badge_text}
                onChange={(e) => setBannerForm({ ...bannerForm, badge_text: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Headline *</label>
            <input
              type="text"
              required
              value={bannerForm.title}
              onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Subtitle *</label>
            <textarea
              rows={2}
              required
              value={bannerForm.subtitle}
              onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Image URL *</label>
            <input
              type="text"
              required
              value={bannerForm.image_url}
              onChange={(e) => setBannerForm({ ...bannerForm, image_url: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">CTA Button Text</label>
              <input
                type="text"
                value={bannerForm.cta_label}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_label: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">CTA Link</label>
              <input
                type="text"
                value={bannerForm.cta_href}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_href: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
            </div>
          </div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={bannerForm.is_active}
              onChange={(e) => setBannerForm({ ...bannerForm, is_active: e.target.checked })}
              className="w-4 h-4 text-[#C9184A] rounded"
            />
            <span className="font-semibold text-stone-700">Active Banner</span>
          </label>
          <div className="pt-3 border-t border-stone-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setBannerModal(false)}
              className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white rounded-lg font-semibold flex items-center space-x-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Banner</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Stat Modal */}
      <AdminModal
        open={statModal}
        onClose={() => setStatModal(false)}
        title={editingStat ? 'Edit About Us Milestone' : 'Add About Us Milestone'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveStat} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Number / Metric Value *</label>
            <input
              type="text"
              required
              placeholder="e.g. 850+"
              value={statForm.value}
              onChange={(e) => setStatForm({ ...statForm, value: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Label *</label>
            <input
              type="text"
              required
              placeholder="e.g. Happy Clients Served"
              value={statForm.label}
              onChange={(e) => setStatForm({ ...statForm, label: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Display Order</label>
              <input
                type="number"
                min={1}
                value={statForm.display_order}
                onChange={(e) => setStatForm({ ...statForm, display_order: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={statForm.is_active}
                  onChange={(e) => setStatForm({ ...statForm, is_active: e.target.checked })}
                  className="w-4 h-4 text-[#C9184A] rounded"
                />
                <span className="font-semibold text-stone-700">Visible</span>
              </label>
            </div>
          </div>
          <div className="pt-3 border-t border-stone-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setStatModal(false)}
              className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white rounded-lg font-semibold"
            >
              Save Milestone
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Content Block Modal */}
      <AdminModal
        open={blockModal}
        onClose={() => setBlockModal(false)}
        title={editingBlock ? 'Edit Content Block' : 'Add Website Content Block'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveBlock} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Page Name *</label>
              <input
                type="text"
                required
                value={blockForm.page_name}
                onChange={(e) => setBlockForm({ ...blockForm, page_name: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Section Key *</label>
              <input
                type="text"
                required
                placeholder="e.g. about_growth_reach"
                value={blockForm.section_key}
                onChange={(e) => setBlockForm({ ...blockForm, section_key: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Section Title *</label>
            <input
              type="text"
              required
              value={blockForm.title}
              onChange={(e) => setBlockForm({ ...blockForm, title: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Eyebrow / Subtitle</label>
            <input
              type="text"
              value={blockForm.subtitle}
              onChange={(e) => setBlockForm({ ...blockForm, subtitle: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Body Copy *</label>
            <textarea
              rows={3}
              required
              value={blockForm.body}
              onChange={(e) => setBlockForm({ ...blockForm, body: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg"
            />
          </div>
          <div className="pt-3 border-t border-stone-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setBlockModal(false)}
              className="px-4 py-2 border border-stone-300 rounded-lg font-semibold text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white rounded-lg font-semibold"
            >
              Save Content
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Confirm Removal"
        message={`Permanently delete "${deleteTarget?.label}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
