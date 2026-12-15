'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutTemplate,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import {
  DEFAULT_CONFIG,
  DEFAULT_FOOTER,
  FooterConfig,
  FooterModal,
  HeroConfig,
  HeroModal,
  SECTION_TYPES,
  SectionModal,
  StoreSection,
  StorefrontConfig,
  normalizeConfig,
} from '../../../../components/modals/SellerHomeBuilderModal';

export default function VendorHomePageBuilder() {
  const supabase = createClient();

  const [storeId, setStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [config, setConfig] = useState<StorefrontConfig>(DEFAULT_CONFIG);
  const [isLoading, setIsLoading] = useState(true);

  const [isHeroModalOpen, setIsHeroModalOpen] = useState(false);
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [isFooterModalOpen, setIsFooterModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<StoreSection | null>(null);

  useEffect(() => {
    const fetchStoreBuilder = async () => {
      setIsLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/login/vendor';
        return;
      }

      const { data: storeData } = await supabase
        .from('stores')
        .select('id, name, cover_image_url, storefront_config')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (storeData) {
        setStoreId(storeData.id);
        setStoreName(storeData.name || '');
        setConfig(normalizeConfig(storeData.storefront_config, storeData.cover_image_url));

        const { data: prodData } = await supabase
          .from('products')
          .select('id, name, price, discount_price, images, image_url, status, is_published')
          .eq('store_id', storeData.id)
          .order('created_at', { ascending: false });

        setProducts(
          (prodData || []).filter(
            (p: any) => p.is_published !== false && p.status !== 'inactive'
          )
        );
      }

      setIsLoading(false);
    };

    fetchStoreBuilder();
  }, []);

  const persistConfig = async (nextConfig: StorefrontConfig) => {
    setConfig(nextConfig);
    if (!storeId) return;

    const payload: any = {
      storefront_config: nextConfig,
      cover_image_url: nextConfig.hero.image?.trim() || null,
    };

    const { error } = await supabase.from('stores').update(payload).eq('id', storeId);
    if (error) {
      alert('خطا در ذخیره تغییرات: ' + error.message);
    }
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...config.sections];
    [newSections[index - 1], newSections[index]] = [
      newSections[index],
      newSections[index - 1],
    ];
    persistConfig({ ...config, sections: newSections });
  };

  const moveDown = (index: number) => {
    if (index === config.sections.length - 1) return;
    const newSections = [...config.sections];
    [newSections[index + 1], newSections[index]] = [
      newSections[index],
      newSections[index + 1],
    ];
    persistConfig({ ...config, sections: newSections });
  };

  const togglePublish = (id: string) => {
    const newSections = config.sections.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    persistConfig({ ...config, sections: newSections });
  };

  const deleteSection = (id: string) => {
    if (window.confirm('Are you sure you want to remove this section?')) {
      const newSections = config.sections.filter((s) => s.id !== id);
      persistConfig({ ...config, sections: newSections });
    }
  };

  const handleAddNew = () => {
    setEditingSection(null);
    setIsSectionModalOpen(true);
  };

  const handleEdit = (section: StoreSection) => {
    setEditingSection(section);
    setIsSectionModalOpen(true);
  };

  const handleSaveHero = async (hero: HeroConfig) => {
    await persistConfig({ ...config, hero });
    setIsHeroModalOpen(false);
  };

  const handleSaveSection = async (savedSection: StoreSection) => {
    const isEdit = Boolean(editingSection);
    const nextSections = isEdit
      ? config.sections.map((s) => (s.id === savedSection.id ? savedSection : s))
      : [savedSection, ...config.sections];

    await persistConfig({ ...config, sections: nextSections });
    setIsSectionModalOpen(false);
  };

  const handleSaveFooter = async (footer: FooterConfig) => {
    const currentFooter = (config.footer || DEFAULT_FOOTER) as FooterConfig &
      Record<string, any>;

    const mergedFooter: FooterConfig = {
      ...currentFooter,
      ...footer,
      // حفظ تنظیمات عملیاتی که در Store Settings مدیریت می‌شوند
      ...(currentFooter.isOpen !== undefined ? { isOpen: currentFooter.isOpen } : {}),
      ...(currentFooter.openTime !== undefined ? { openTime: currentFooter.openTime } : {}),
      ...(currentFooter.closeTime !== undefined ? { closeTime: currentFooter.closeTime } : {}),
      ...(currentFooter.openDays !== undefined ? { openDays: currentFooter.openDays } : {}),
      ...(currentFooter.workingHours !== undefined
        ? { workingHours: currentFooter.workingHours }
        : {}),
    };

    await persistConfig({ ...config, footer: mergedFooter });
    setIsFooterModalOpen(false);
  };

  const publishedCount = config.sections.filter((s) => s.enabled).length;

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
              Home Page Builder
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] sm:text-[11px] font-semibold text-emerald-700 uppercase tracking-wide inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live CMS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Configure layout blocks, banners, sliders, and product sections for your storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          {storeId && (
            <Link
              href={`/store/${storeId}`}
              target="_blank"
              className="h-10 sm:h-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 text-xs sm:text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors shadow-2xs shrink-0"
            >
              <span>Preview</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
            </Link>
          )}

          <button
            type="button"
            onClick={handleAddNew}
            className="flex-1 sm:flex-initial h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Section</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Total Blocks
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              config.sections.length
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Published
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              publishedCount
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Drafts
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-amber-600 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-amber-200/50 rounded animate-pulse" />
            ) : (
              config.sections.length - publishedCount
            )}
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[300px]">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <div className="text-xs sm:text-sm font-semibold text-zinc-800 flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Storefront Layout Structure</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-60">
            <Loader2 className="w-8 h-8 animate-spin text-zinc-400 mb-4" />
            <span className="text-xs sm:text-sm font-medium text-zinc-500">
              Loading layout blocks...
            </span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {/* Pinned Hero Cover Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4 p-4 bg-zinc-50/60">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-900 text-white text-[10px] font-bold tracking-wider shrink-0">
                  TOP
                </div>
                <div className="w-12 h-9 rounded-lg border border-zinc-200 bg-white overflow-hidden shrink-0 hidden sm:flex items-center justify-center">
                  {config.hero.image ? (
                    <img
                      src={config.hero.image}
                      alt="Hero Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-zinc-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-zinc-900 text-sm flex flex-wrap items-center gap-2">
                    <span className="truncate">
                      {config.hero.title?.trim() || storeName || 'Hero Cover'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-200/80 text-zinc-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Pinned
                    </span>
                  </div>
                  <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 truncate">
                    Hero Cover Image, Headline & Brand Identity
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2 md:pt-0 border-t border-zinc-200/60 md:border-t-0 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsHeroModalOpen(true)}
                  className="h-9 md:h-auto px-3.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Hero</span>
                </button>
              </div>
            </div>

            {/* Dynamic Ordered Sections */}
            {config.sections.map((section, index) => {
              const typeLabel =
                section.type === 'catalog'
                  ? 'کاتالوگ محصولات (Product Catalog)'
                  : SECTION_TYPES.find((t) => t.value === section.type)?.label || section.type;

              const itemCount =
                section.type === 'full_banner'
                  ? 1
                  : section.type === 'slider_banner'
                    ? section.slides?.length || 0
                    : section.type === 'grid_banner'
                      ? section.items?.length || 0
                      : section.type === 'featured_products'
                        ? section.mode === 'manual'
                          ? section.productIds?.length || 0
                          : 'Auto'
                        : products.length;

              return (
                <div
                  key={section.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4 p-4 hover:bg-zinc-50/70 transition-colors group"
                >
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className="flex flex-col gap-0.5 lg:opacity-40 lg:group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => moveUp(index)}
                        disabled={index === 0}
                        aria-label="Move section up"
                        className="p-1 sm:p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDown(index)}
                        disabled={index === config.sections.length - 1}
                        aria-label="Move section down"
                        className="p-1 sm:p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-600 shrink-0 tabular-nums mt-0.5 sm:mt-0">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-zinc-900 text-sm flex flex-wrap items-center gap-2">
                        <span className="truncate">
                          {section.name ||
                            section.banner?.title ||
                            section.title ||
                            section.catalogTitle ||
                            typeLabel}
                        </span>
                        {!section.enabled && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold uppercase tracking-wider shrink-0">
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] sm:text-xs text-zinc-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="truncate max-w-full">Type: {typeLabel}</span>
                        <span className="text-zinc-300">•</span>
                        <span>Items: {itemCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 pt-3 md:pt-0 border-t border-zinc-100 md:border-t-0 shrink-0">
                    <div
                      className="flex items-center gap-2.5"
                      title={
                        section.enabled
                          ? 'Currently published on storefront'
                          : 'Unpublished (Hidden)'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => togglePublish(section.id)}
                        aria-label={section.enabled ? 'Unpublish section' : 'Publish section'}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          section.enabled ? 'bg-emerald-500' : 'bg-zinc-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                            section.enabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider min-w-[78px] ${
                          section.enabled ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      >
                        {section.enabled ? 'Published' : 'Unpublished'}
                      </span>
                    </div>

                    <div className="hidden md:block w-px h-6 bg-zinc-200" />

                    <div className="flex items-center gap-1.5 sm:gap-1 lg:opacity-40 lg:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleEdit(section)}
                        title="Edit Content"
                        className="h-9 md:h-auto px-3 md:p-1.5 rounded-lg md:rounded-md border border-zinc-200 md:border-transparent bg-white md:bg-transparent text-zinc-700 md:text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        <span className="md:hidden">Edit</span>
                      </button>

                      {section.type !== 'catalog' ? (
                        <button
                          type="button"
                          onClick={() => deleteSection(section.id)}
                          title="Delete Section"
                          aria-label="Delete section"
                          className="h-9 w-9 md:h-auto md:w-auto md:p-1.5 rounded-lg md:rounded-md border border-rose-200/70 md:border-transparent bg-rose-50/50 md:bg-transparent text-rose-600 md:text-zinc-500 hover:text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="hidden md:block w-7" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Pinned Footer Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4 p-4 bg-zinc-50/60">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-900 text-white text-[9px] font-bold tracking-wider shrink-0">
                  END
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-zinc-900 text-sm flex flex-wrap items-center gap-2">
                    <span className="truncate">Storefront Footer</span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-200/80 text-zinc-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Pinned
                    </span>
                  </div>
                  <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 truncate">
                    {[
                      config.footer?.instagram,
                      config.footer?.telegram,
                      config.footer?.whatsapp,
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Social Links & Footer Content'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2 md:pt-0 border-t border-zinc-200/60 md:border-t-0 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFooterModalOpen(true)}
                  className="h-9 md:h-auto px-3.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Footer</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals imported from src/components/modals/SellerHomeBuilderModal.tsx */}
      <HeroModal
        isOpen={isHeroModalOpen}
        supabase={supabase}
        storeId={storeId}
        storeName={storeName}
        initialHero={config.hero}
        onClose={() => setIsHeroModalOpen(false)}
        onSave={handleSaveHero}
      />

      <SectionModal
        isOpen={isSectionModalOpen}
        supabase={supabase}
        storeId={storeId}
        products={products}
        onClose={() => setIsSectionModalOpen(false)}
        onSave={handleSaveSection}
        editData={editingSection}
      />

      <FooterModal
        isOpen={isFooterModalOpen}
        initialFooter={config.footer || DEFAULT_FOOTER}
        storeName={storeName}
        onClose={() => setIsFooterModalOpen(false)}
        onSave={handleSaveFooter}
      />
    </div>
  );
}