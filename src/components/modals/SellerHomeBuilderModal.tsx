'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Image as ImageIcon,
  X,
  Link as LinkIcon,
  Type,
  Upload,
  Loader2,
  Check,
  Package,
  Sparkles,
} from 'lucide-react';

export type SectionType =
  | 'full_banner'
  | 'slider_banner'
  | 'grid_banner'
  | 'featured_products'
  | 'catalog';

export interface BannerItem {
  id: string;
  image: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
}

export interface StoreSection {
  id: string;
  name?: string;
  type: SectionType;
  enabled: boolean;
  banner?: BannerItem;
  slides?: BannerItem[];
  columns?: 2 | 3;
  items?: BannerItem[];
  eyebrow?: string;
  title?: string;
  mode?: 'auto' | 'manual';
  productIds?: string[];
  catalogEyebrow?: string;
  catalogTitle?: string;
}

export interface HeroConfig {
  image: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
}

export interface FooterConfig {
  enabled: boolean;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  openDays: number[]; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  about: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  workingHours: string;
  instagram: string;
  telegram: string;
  linkedin: string;
  copyrightText: string;
}

export interface StorefrontConfig {
  hero: HeroConfig;
  sections: StoreSection[];
  footer?: FooterConfig;
}

export const SECTION_TYPES: {
  label: string;
  value: Exclude<SectionType, 'catalog'>;
}[] = [
  { label: 'بنر تمام‌عرض (Full Banner)', value: 'full_banner' },
  { label: 'بنر اسلایدری (Slider Banner)', value: 'slider_banner' },
  { label: 'بنر شبکه‌ای (Grid Banner)', value: 'grid_banner' },
  { label: 'محصولات منتخب (Featured Products)', value: 'featured_products' },
];

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const createEmptyBanner = (overrides?: Partial<BannerItem>): BannerItem => ({
  id: uid(),
  image: '',
  eyebrow: '',
  title: '',
  subtitle: '',
  ctaText: 'Explore Now',
  ctaLink: '#catalog',
  ...overrides,
});

export const DEFAULT_FOOTER: FooterConfig = {
  enabled: true,
  isOpen: true,
  openTime: '10:00',
  closeTime: '22:00',
  openDays: [6, 0, 1, 2, 3, 4], // شنبه تا پنج‌شنبه
  about: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  address: '',
  workingHours: 'Sat – Thu: 10:00 – 22:00',
  instagram: '',
  telegram: '',
  linkedin: '',
  copyrightText: '',
};

export const DEFAULT_CONFIG: StorefrontConfig = {
  hero: {
    image: '',
    badge: 'Verified Flagship Boutique',
    title: '',
    subtitle: '',
    ctaText: 'Explore Collection',
  },
  sections: [
    {
      id: 'catalog-main',
      name: 'Main Product Catalog',
      type: 'catalog',
      enabled: true,
      catalogEyebrow: 'Full Catalog',
      catalogTitle: 'All Products',
    },
  ],
  footer: DEFAULT_FOOTER,
};

export function normalizeConfig(raw: any, fallbackCover?: string): StorefrontConfig {
  const cfg = raw && typeof raw === 'object' ? raw : {};
  const sections: StoreSection[] =
    Array.isArray(cfg.sections) && cfg.sections.length > 0
      ? cfg.sections
      : DEFAULT_CONFIG.sections;

  const hasCatalog = sections.some((s) => s.type === 'catalog');
  const finalSections = hasCatalog
    ? sections
    : [
        ...sections,
        {
          id: 'catalog-main',
          name: 'Main Product Catalog',
          type: 'catalog' as const,
          enabled: true,
          catalogEyebrow: 'Full Catalog',
          catalogTitle: 'All Products',
        },
      ];

  const mergedFooter: FooterConfig = {
    ...DEFAULT_FOOTER,
    ...(cfg.footer || {}),
    openDays: Array.isArray(cfg.footer?.openDays)
      ? cfg.footer.openDays
      : DEFAULT_FOOTER.openDays,
  };

  return {
    hero: {
      ...DEFAULT_CONFIG.hero,
      ...(cfg.hero || {}),
      image: cfg.hero?.image || fallbackCover || '',
    },
    sections: finalSections,
    footer: mergedFooter,
  };
}

export function createBlankSection(
  type: Exclude<SectionType, 'catalog'>
): StoreSection {
  const id = uid();
  if (type === 'full_banner') {
    return {
      id,
      name: '',
      type,
      enabled: true,
      banner: createEmptyBanner({ eyebrow: 'New Campaign', title: '' }),
    };
  }
  if (type === 'slider_banner') {
    return {
      id,
      name: '',
      type,
      enabled: true,
      slides: [createEmptyBanner({ eyebrow: 'Slide 01', title: '' })],
    };
  }
  if (type === 'grid_banner') {
    return {
      id,
      name: '',
      type,
      enabled: true,
      columns: 2,
      items: [
        createEmptyBanner({ eyebrow: 'Lookbook 01', title: '' }),
        createEmptyBanner({ eyebrow: 'Lookbook 02', title: '' }),
      ],
    };
  }
  return {
    id,
    name: '',
    type: 'featured_products',
    enabled: true,
    eyebrow: 'Curated Selection',
    title: 'Featured Highlights',
    mode: 'auto',
    productIds: [],
  };
}

/* ---------------------------------------------------------
   HERO MODAL (Bottom Sheet در موبایل + موشن نرم استاندارد)
--------------------------------------------------------- */
export function HeroModal({
  isOpen,
  supabase,
  storeId,
  storeName,
  initialHero,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  supabase: any;
  storeId: string | null;
  storeName: string;
  initialHero: HeroConfig;
  onClose: () => void;
  onSave: (hero: HeroConfig) => Promise<void>;
}) {
  const [hero, setHero] = useState<HeroConfig>(initialHero);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (isOpen) setHero({ ...initialHero });
  }, [isOpen, initialHero]);

  const handleUpload = async (file: File) => {
    if (!storeId) return;
    setIsUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `home-${storeId}-hero-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('stores').upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage.from('stores').getPublicUrl(fileName);
      setHero((prev) => ({ ...prev, image: data.publicUrl }));
    } catch {
      alert('خطا در آپلود تصویر در سرور');
    }
    setIsUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSave(hero);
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
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-sm sm:text-base font-semibold text-zinc-900">Edit Hero Cover</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <form id="hero-form" onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Hero Cover Image
              </label>
              <div className="flex items-center gap-2.5">
                <div className="w-12 h-10 rounded-lg border border-zinc-200 shrink-0 flex items-center justify-center bg-zinc-50 overflow-hidden">
                  {hero.image ? (
                    <img src={hero.image} alt="Hero" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-zinc-300" />
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Image URL or Upload..."
                  value={hero.image}
                  onChange={(e) => setHero({ ...hero, image: e.target.value })}
                  className="flex-1 h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
                <div className="relative shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <button
                    type="button"
                    disabled={isUploading}
                    className="h-10 sm:h-[38px] px-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">Upload</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Top Badge Text
                </label>
                <input
                  type="text"
                  value={hero.badge}
                  onChange={(e) => setHero({ ...hero, badge: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={hero.ctaText}
                  onChange={(e) => setHero({ ...hero, ctaText: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Hero Headline (Optional — defaults to store name)
              </label>
              <input
                type="text"
                placeholder={storeName || 'Store Headline'}
                value={hero.title}
                onChange={(e) => setHero({ ...hero, title: e.target.value })}
                className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Subtitle / Tagline
              </label>
              <textarea
                rows={3}
                value={hero.subtitle}
                onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
                className="w-full p-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] resize-none"
              />
            </div>
          </form>
        </div>

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto h-10 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs sm:text-[13px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="hero-form"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-11 sm:h-auto px-5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[13px] font-medium hover:bg-zinc-800 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Hero'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   SECTION MODAL (Bottom Sheet در موبایل + موشن نرم استاندارد)
--------------------------------------------------------- */
export function SectionModal({
  isOpen,
  supabase,
  storeId,
  products,
  onClose,
  onSave,
  editData,
}: {
  isOpen: boolean;
  supabase: any;
  storeId: string | null;
  products: any[];
  onClose: () => void;
  onSave: (section: StoreSection) => Promise<void>;
  editData: StoreSection | null;
}) {
  const [draft, setDraft] = useState<StoreSection>(() => createBlankSection('full_banner'));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editData) {
      setDraft(JSON.parse(JSON.stringify(editData)));
    } else {
      setDraft(createBlankSection('full_banner'));
    }
  }, [editData, isOpen]);

  const handleTypeChange = (newType: Exclude<SectionType, 'catalog'>) => {
    const fresh = createBlankSection(newType);
    setDraft({
      ...fresh,
      id: draft.id,
      name: draft.name,
      enabled: draft.enabled,
    });
  };

  const uploadBannerImage = async (
    key: string,
    file: File,
    onSuccess: (url: string) => void
  ) => {
    if (!storeId) return;
    setUploadingId(key);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `home-${storeId}-${key}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('stores').upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage.from('stores').getPublicUrl(fileName);
      onSuccess(data.publicUrl);
    } catch {
      alert('خطا در آپلود تصویر در سرور');
    }
    setUploadingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name?.trim()) return;
    setIsSubmitting(true);
    await onSave(draft);
    setIsSubmitting(false);
  };

  const isBannerList = draft.type === 'slider_banner' || draft.type === 'grid_banner';
  const activeItems: BannerItem[] =
    draft.type === 'full_banner'
      ? draft.banner
        ? [draft.banner]
        : []
      : draft.type === 'slider_banner'
        ? draft.slides || []
        : draft.type === 'grid_banner'
          ? draft.items || []
          : [];

  const updateItemField = (itemId: string, field: keyof BannerItem, value: string) => {
    if (draft.type === 'full_banner' && draft.banner) {
      setDraft({ ...draft, banner: { ...draft.banner, [field]: value } });
    } else if (draft.type === 'slider_banner') {
      setDraft({
        ...draft,
        slides: (draft.slides || []).map((it) =>
          it.id === itemId ? { ...it, [field]: value } : it
        ),
      });
    } else if (draft.type === 'grid_banner') {
      setDraft({
        ...draft,
        items: (draft.items || []).map((it) =>
          it.id === itemId ? { ...it, [field]: value } : it
        ),
      });
    }
  };

  const addBannerItem = () => {
    if (draft.type === 'slider_banner') {
      setDraft({
        ...draft,
        slides: [
          ...(draft.slides || []),
          createEmptyBanner({ eyebrow: `Slide 0${(draft.slides?.length || 0) + 1}` }),
        ],
      });
    } else if (draft.type === 'grid_banner') {
      setDraft({
        ...draft,
        items: [
          ...(draft.items || []),
          createEmptyBanner({ eyebrow: `Card 0${(draft.items?.length || 0) + 1}` }),
        ],
      });
    }
  };

  const removeBannerItem = (itemId: string) => {
    if (draft.type === 'slider_banner') {
      setDraft({
        ...draft,
        slides: (draft.slides || []).filter((it) => it.id !== itemId),
      });
    } else if (draft.type === 'grid_banner') {
      setDraft({
        ...draft,
        items: (draft.items || []).filter((it) => it.id !== itemId),
      });
    }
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
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
            {editData ? 'Edit Layout Section' : 'Add New Layout Section'}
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

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <form id="vendor-section-form" onSubmit={handleSubmit} className="space-y-5 text-sm">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Internal Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Winter Collection Banner"
                  value={draft.name || ''}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Section Type
                  </label>
                  <select
                    value={draft.type}
                    disabled={draft.type === 'catalog'}
                    onChange={(e) =>
                      handleTypeChange(e.target.value as Exclude<SectionType, 'catalog'>)
                    }
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer disabled:bg-zinc-50 disabled:text-zinc-500"
                  >
                    {draft.type === 'catalog' ? (
                      <option value="catalog">کاتالوگ محصولات (Product Catalog)</option>
                    ) : (
                      SECTION_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Initial Status
                  </label>
                  <select
                    value={draft.enabled ? 'visible' : 'hidden'}
                    onChange={(e) =>
                      setDraft({ ...draft, enabled: e.target.value === 'visible' })
                    }
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer"
                  >
                    <option value="visible">Visible (Published)</option>
                    <option value="hidden">Hidden (Draft)</option>
                  </select>
                </div>
              </div>
            </div>

            {(draft.type === 'full_banner' || isBannerList) && (
              <div className="border-t border-zinc-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <label className="block text-xs font-medium text-zinc-700">
                    Section Content (Images & Details)
                  </label>

                  <div className="flex items-center gap-2">
                    {draft.type === 'grid_banner' && (
                      <div className="inline-flex rounded-lg bg-zinc-100 p-0.5">
                        {([2, 3] as const).map((cols) => (
                          <button
                            key={cols}
                            type="button"
                            onClick={() => setDraft({ ...draft, columns: cols })}
                            className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                              (draft.columns || 2) === cols
                                ? 'bg-zinc-900 text-white'
                                : 'text-zinc-600'
                            }`}
                          >
                            {cols} Cols
                          </button>
                        ))}
                      </div>
                    )}

                    {isBannerList && (
                      <button
                        type="button"
                        onClick={addBannerItem}
                        className="text-[11px] font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Item</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {activeItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3.5 sm:p-4 bg-zinc-50 border border-zinc-200 rounded-xl relative group"
                    >
                      {isBannerList && activeItems.length > 1 && (
                        <>
                          <div className="flex items-center justify-between mb-2.5 sm:hidden">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                              Item #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeBannerItem(item.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 px-2 py-1 rounded-md bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeBannerItem(item.id)}
                            aria-label="Remove item"
                            className="hidden sm:flex absolute -top-2.5 -right-2.5 bg-white border border-zinc-200 text-rose-500 p-1.5 rounded-full shadow-sm hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all z-10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}

                      <div className="space-y-3">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="w-10 h-10 rounded-lg border border-zinc-200 shrink-0 flex items-center justify-center bg-white overflow-hidden shadow-xs">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-zinc-300" />
                            )}
                          </div>
                          <input
                            type="text"
                            placeholder="Image URL or Upload..."
                            value={item.image}
                            onChange={(e) => updateItemField(item.id, 'image', e.target.value)}
                            className="flex-1 min-w-0 h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                          />
                          <div className="relative shrink-0">
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingId === item.id}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  uploadBannerImage(item.id, file, (url) =>
                                    updateItemField(item.id, 'image', url)
                                  );
                                }
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            />
                            <button
                              type="button"
                              disabled={uploadingId === item.id}
                              className="h-10 sm:h-[38px] px-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                            >
                              {uploadingId === item.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span className="hidden sm:inline">
                                {uploadingId === item.id ? 'Uploading...' : 'Upload'}
                              </span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                          <div className="relative">
                            <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                              type="text"
                              placeholder="Headline / Title"
                              value={item.title}
                              onChange={(e) => updateItemField(item.id, 'title', e.target.value)}
                              className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                            />
                          </div>
                          <div className="relative">
                            <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                              type="text"
                              placeholder="Label / Eyebrow (Optional)"
                              value={item.eyebrow}
                              onChange={(e) =>
                                updateItemField(item.id, 'eyebrow', e.target.value)
                              }
                              className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Short Subtitle (Optional)"
                          value={item.subtitle}
                          onChange={(e) => updateItemField(item.id, 'subtitle', e.target.value)}
                          className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                          <input
                            type="text"
                            placeholder="Button Text (e.g. Shop Now)"
                            value={item.ctaText}
                            onChange={(e) => updateItemField(item.id, 'ctaText', e.target.value)}
                            className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                          />
                          <div className="relative">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                              type="text"
                              placeholder="Target Link (#catalog or URL)"
                              value={item.ctaLink}
                              onChange={(e) =>
                                updateItemField(item.id, 'ctaLink', e.target.value)
                              }
                              className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draft.type === 'featured_products' && (
              <div className="border-t border-zinc-100 pt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draft.eyebrow || ''}
                      onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                      className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={draft.title || ''}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, mode: 'auto' })}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      draft.mode !== 'manual'
                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                        : 'border-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-semibold">Automatic</div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Highlights discounted or newest items.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, mode: 'manual' })}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      draft.mode === 'manual'
                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                        : 'border-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-semibold">Manual Pick (Max 4)</div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Choose specific products below.
                    </p>
                  </button>
                </div>

                {draft.mode === 'manual' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-52 overflow-y-auto p-1">
                    {products.map((prod) => {
                      const selected = (draft.productIds || []).includes(prod.id);
                      const thumb =
                        (Array.isArray(prod.images) && prod.images[0]) || prod.image_url || null;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            const curr = draft.productIds || [];
                            if (curr.includes(prod.id)) {
                              setDraft({
                                ...draft,
                                productIds: curr.filter((x) => x !== prod.id),
                              });
                            } else if (curr.length < 4) {
                              setDraft({ ...draft, productIds: [...curr, prod.id] });
                            }
                          }}
                          className={`relative rounded-xl border p-2 text-left cursor-pointer ${
                            selected
                              ? 'border-zinc-900 ring-1 ring-zinc-900 bg-zinc-50'
                              : 'border-zinc-200 bg-white'
                          }`}
                        >
                          <div className="aspect-square rounded-lg bg-zinc-100 overflow-hidden mb-1.5 relative">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-4 h-4 text-zinc-300" />
                              </div>
                            )}
                            {selected && (
                              <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-semibold truncate">{prod.name}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {draft.type === 'catalog' && (
              <div className="border-t border-zinc-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Catalog Eyebrow
                  </label>
                  <input
                    type="text"
                    value={draft.catalogEyebrow || 'Full Catalog'}
                    onChange={(e) => setDraft({ ...draft, catalogEyebrow: e.target.value })}
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Catalog Title
                  </label>
                  <input
                    type="text"
                    value={draft.catalogTitle || 'All Products'}
                    onChange={(e) => setDraft({ ...draft, catalogTitle: e.target.value })}
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                  />
                </div>
              </div>
            )}
          </form>
        </div>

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
            form="vendor-section-form"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-11 sm:h-auto px-5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[13px] font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : editData ? (
              'Save Changes'
            ) : (
              'Add Section'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   FOOTER MODAL (Bottom Sheet در موبایل + موشن نرم استاندارد)
--------------------------------------------------------- */
export function FooterModal({
  isOpen,
  initialFooter,
  storeName,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  initialFooter: FooterConfig;
  storeName: string;
  onClose: () => void;
  onSave: (footer: FooterConfig) => Promise<void>;
}) {
  const [footer, setFooter] = useState<FooterConfig>({
    ...DEFAULT_FOOTER,
    ...initialFooter,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFooter({
        ...DEFAULT_FOOTER,
        ...initialFooter,
        openDays: Array.isArray(initialFooter?.openDays)
          ? initialFooter.openDays
          : DEFAULT_FOOTER.openDays,
      });
    }
  }, [isOpen, initialFooter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSave(footer);
    setIsSubmitting(false);
  };

  const inputClass =
    'w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white';
  const labelClass = 'block text-xs font-medium text-zinc-700 mb-1.5';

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
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
              Edit Storefront Footer
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Logo, bio, phone, address, and operating hours sync automatically from Store Settings.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <form id="footer-form" onSubmit={handleSubmit} className="space-y-5 text-sm">
            {/* Digital Support Channels */}
            <div className="space-y-3.5">
              <div className="text-xs font-semibold text-zinc-900 uppercase tracking-wider">
                Support Channels
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +989120000000"
                    value={footer.whatsapp}
                    onChange={(e) => setFooter({ ...footer, whatsapp: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>Support Email</label>
                  <input
                    type="email"
                    placeholder="hello@yourbrand.com"
                    value={footer.email}
                    onChange={(e) => setFooter({ ...footer, email: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="border-t border-zinc-100 pt-4 space-y-3.5">
              <div className="text-xs font-semibold text-zinc-900 uppercase tracking-wider">
                Social Media & Website
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Instagram (Username or URL)</label>
                  <input
                    type="text"
                    placeholder="@yourbrand or https://instagram.com/..."
                    value={footer.instagram}
                    onChange={(e) => setFooter({ ...footer, instagram: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>Telegram (Username or URL)</label>
                  <input
                    type="text"
                    placeholder="@yourchannel or https://t.me/..."
                    value={footer.telegram}
                    onChange={(e) => setFooter({ ...footer, telegram: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Website URL</label>
                  <input
                    type="text"
                    placeholder="https://yourbrand.com"
                    value={footer.website}
                    onChange={(e) => setFooter({ ...footer, website: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>LinkedIn URL</label>
                  <input
                    type="text"
                    placeholder="https://linkedin.com/company/..."
                    value={footer.linkedin}
                    onChange={(e) => setFooter({ ...footer, linkedin: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-zinc-100 pt-4">
              <label className={labelClass}>Custom Copyright Text (Optional)</label>
              <input
                type="text"
                placeholder={`© ${new Date().getFullYear()} ${storeName || 'Your Store'}. All rights reserved.`}
                value={footer.copyrightText}
                onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })}
                className={inputClass}
              />
            </div>
          </form>
        </div>

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto h-10 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs sm:text-[13px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="footer-form"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-11 sm:h-auto px-5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[13px] font-medium hover:bg-zinc-800 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Footer'}
          </button>
        </div>
      </div>
    </div>
  );
}