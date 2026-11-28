'use client';

import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  Image as ImageIcon,
  X,
  Link as LinkIcon,
  Type,
  Upload,
  Loader2,
  MonitorPlay,
  MapPin,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

const TARGET_PAGES = [
  { label: 'همه صفحات (Global)', value: 'all' },
  { label: 'فقط صفحه اصلی (Home)', value: 'home' },
  { label: 'صفحه محصولات (Shop)', value: 'shop' },
  { label: 'صفحه تسویه حساب (Checkout)', value: 'checkout' },
];

const POSITIONS = [
  { label: 'نوار اطلاع‌رسانی بالا (Top Bar)', value: 'top_bar' },
  { label: 'پاپ‌آپ وسط صفحه (Popup)', value: 'popup' },
  { label: 'بنر شناور گوشه پایین (Floating)', value: 'floating' },
  { label: 'بین سکشن‌ها (Inline)', value: 'inline' },
];

export default function CampaignBannersPage() {
  const supabase = createClient();
  const [banners, setBanners] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);

  const fetchBanners = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from('campaign_banners')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setBanners(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const toggleVisibility = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setBanners(banners.map((b) => (b.id === id ? { ...b, is_active: newStatus } : b)));
    await supabase.from('campaign_banners').update({ is_active: newStatus }).eq('id', id);
  };

  const deleteBanner = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this campaign banner?')) {
      setBanners(banners.filter((b) => b.id !== id));
      await supabase.from('campaign_banners').delete().eq('id', id);
    }
  };

  const handleAddNew = () => {
    setEditingBanner(null);
    setIsModalOpen(true);
  };

  const handleEdit = (banner: any) => {
    setEditingBanner(banner);
    setIsModalOpen(true);
  };

  const activeCount = banners.filter((b) => b.is_active).length;

  return (
    <div
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6"
      dir="ltr"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Campaign Banners
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10px] sm:text-[11px] font-semibold text-blue-700 uppercase tracking-wide inline-flex items-center gap-1 whitespace-nowrap">
              <Megaphone className="w-3 h-3" />
              Marketing
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Manage announcement bars, popups, and promotional floating banners.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Campaign</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Total
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              banners.length
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Active Now
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-emerald-600 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              activeCount
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Paused
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-amber-600 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-amber-200/50 rounded animate-pulse" />
            ) : (
              banners.length - activeCount
            )}
          </div>
        </div>
      </div>

      {/* Banners List */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[300px]">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <div className="text-xs sm:text-sm font-semibold text-zinc-800 flex items-center gap-2">
            <MonitorPlay className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Active Placements</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-60">
            <Loader2 className="w-8 h-8 animate-spin text-zinc-400 mb-4" />
            <span className="text-xs sm:text-sm font-medium text-zinc-500">
              Loading campaigns...
            </span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {banners.length === 0 ? (
              <div className="px-5 py-14 text-center text-zinc-500 text-xs sm:text-sm">
                No campaigns found. Create one to start marketing.
              </div>
            ) : (
              banners.map((banner) => {
                const pageLabel =
                  TARGET_PAGES.find((p) => p.value === banner.target_page)?.label ||
                  banner.target_page;
                const posLabel =
                  POSITIONS.find((p) => p.value === banner.position)?.label || banner.position;

                return (
                  <div
                    key={banner.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4 p-4 hover:bg-zinc-50/70 transition-colors group"
                  >
                    {/* Left: Thumbnail + Info */}
                    <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                      <div className="w-14 h-14 md:w-12 md:h-12 rounded-xl md:rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center overflow-hidden shrink-0">
                        {banner.image_url ? (
                          <img
                            src={banner.image_url}
                            alt="Campaign"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Megaphone className="w-5 h-5 text-zinc-300" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-zinc-900 text-sm flex flex-wrap items-center gap-2">
                          <span className="truncate">{banner.title}</span>
                          {banner.is_active ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Active
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Paused
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] sm:text-xs text-zinc-500 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1">
                            <MonitorPlay className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{pageLabel}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{posLabel}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right / Bottom Mobile: Actions */}
                    <div className="flex items-center justify-between md:justify-end gap-2 pt-3 md:pt-0 border-t border-zinc-100 md:border-t-0 shrink-0 lg:opacity-75 lg:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => toggleVisibility(banner.id, banner.is_active)}
                        title={banner.is_active ? 'Pause Campaign' : 'Activate Campaign'}
                        className={`flex-1 md:flex-none h-9 md:h-auto px-3 md:p-2 rounded-lg md:rounded-md transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer ${
                          banner.is_active
                            ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 md:border-transparent'
                            : 'text-amber-700 bg-amber-50/80 hover:bg-amber-100/70 border border-amber-200/70 md:border-transparent'
                        }`}
                      >
                        {banner.is_active ? (
                          <>
                            <Eye className="w-4 h-4" />
                            <span className="md:hidden">Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-4 h-4" />
                            <span className="md:hidden">Paused</span>
                          </>
                        )}
                      </button>

                      <div className="hidden md:block w-px h-5 bg-zinc-200 mx-0.5" />

                      <button
                        type="button"
                        onClick={() => handleEdit(banner)}
                        title="Edit Campaign"
                        className="flex-1 md:flex-none h-9 md:h-auto px-3 md:p-2 rounded-lg md:rounded-md border border-zinc-200 md:border-transparent bg-white md:bg-transparent text-zinc-700 md:text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        <span className="md:hidden">Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteBanner(banner.id)}
                        title="Delete Campaign"
                        aria-label="Delete campaign"
                        className="h-9 w-9 md:h-auto md:w-auto md:p-2 rounded-lg md:rounded-md border border-rose-200/70 md:border-transparent bg-rose-50/50 md:bg-transparent text-rose-600 md:text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <CampaignModal
        isOpen={isModalOpen}
        supabase={supabase}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchBanners}
        editData={editingBanner}
      />
    </div>
  );
}

/* ---------------------------------------------------------
   CAMPAIGN MODAL (Bottom Sheet در موبایل + موشن نرم استاندارد)
--------------------------------------------------------- */
function CampaignModal({ isOpen, supabase, onClose, onSuccess, editData }: any) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    target_page: TARGET_PAGES[0].value,
    position: POSITIONS[0].value,
    target_link: '',
    image_url: '',
    is_active: false,
  });

  useEffect(() => {
    if (!isOpen) return;

    if (editData) {
      setForm({
        title: editData.title || '',
        target_page: editData.target_page || TARGET_PAGES[0].value,
        position: editData.position || POSITIONS[0].value,
        target_link: editData.target_link || '',
        image_url: editData.image_url || '',
        is_active: editData.is_active || false,
      });
    } else {
      setForm({
        title: '',
        target_page: TARGET_PAGES[0].value,
        position: POSITIONS[0].value,
        target_link: '',
        image_url: '',
        is_active: false,
      });
    }
  }, [editData, isOpen]);

  const handleUploadImage = async (file: File) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `camp-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('banners')
        .upload(fileName, file);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('banners').getPublicUrl(fileName);
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
    } catch (error) {
      alert('Error uploading image');
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setIsSubmitting(true);

    try {
      if (editData) {
        await supabase.from('campaign_banners').update(form).eq('id', editData.id);
      } else {
        await supabase.from('campaign_banners').insert([form]);
      }
      onSuccess();
      onClose();
    } catch (error) {
      alert('Error saving campaign');
    }
    setIsSubmitting(false);
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className={`w-full max-w-xl bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-2xl flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen
            ? 'translate-y-0 sm:scale-100 sm:opacity-100'
            : 'translate-y-full sm:translate-y-4 sm:scale-95 sm:opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* دستگیره بصری Bottom Sheet (فقط در موبایل) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
            {editData ? 'Edit Campaign' : 'Create New Campaign'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <form id="campaign-form" onSubmit={handleSubmit} className="space-y-5 text-sm">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Campaign Internal Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Black Friday 2026 Promo"
                  className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 border-t border-zinc-100 pt-4">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1.5 flex items-center gap-1.5">
                  <MonitorPlay className="w-3.5 h-3.5 text-zinc-400" />
                  Target Page
                </label>
                <select
                  value={form.target_page}
                  onChange={(e) => setForm({ ...form, target_page: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer"
                >
                  {TARGET_PAGES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  Display Position
                </label>
                <select
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer"
                >
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-4">
              <label className="block text-xs font-medium text-zinc-700 mb-2.5">
                Campaign Creative (Image)
              </label>
              <div className="flex items-center gap-2.5 sm:gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-zinc-200 shrink-0 flex items-center justify-center bg-white overflow-hidden shadow-xs">
                  {form.image_url ? (
                    <img
                      src={form.image_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-zinc-300" />
                  )}
                </div>
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    placeholder="Image URL or Upload..."
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                  />
                </div>
                <div className="relative shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleUploadImage(e.target.files[0]);
                    }}
                    disabled={uploading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    className="h-10 sm:h-[38px] px-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">{uploading ? '...' : 'Upload'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Destination URL
              </label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={form.target_link}
                  onChange={(e) => setForm({ ...form, target_link: e.target.value })}
                  placeholder="/collections/sale"
                  className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2.5 cursor-pointer p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl hover:bg-zinc-100 transition-colors">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer shrink-0"
                />
                <span className="text-xs sm:text-[13px] font-medium text-zinc-700">
                  Activate this campaign immediately after saving
                </span>
              </label>
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto h-10 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs sm:text-[13px] font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="campaign-form"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-11 sm:h-auto px-5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[13px] font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{editData ? 'Save Changes' : 'Launch Campaign'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}