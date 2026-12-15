'use client';
export const dynamic = 'force-dynamic';

import React, { use, useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Globe,
  Grid2X2,
  LayoutGrid,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

interface BannerItem {
  id: string;
  image: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
}

interface StoreSection {
  id: string;
  type:
    | 'full_banner'
    | 'slider_banner'
    | 'grid_banner'
    | 'featured_products'
    | 'catalog';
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

interface FooterConfig {
  enabled?: boolean;
  isOpen?: boolean;
  openTime?: string;
  closeTime?: string;
  openDays?: number[];
  about?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  address?: string;
  workingHours?: string;
  instagram?: string;
  telegram?: string;
  linkedin?: string;
  copyrightText?: string;
}

function BannerActionLink({
  href,
  children,
  className,
}: {
  href?: string;
  children: React.ReactNode;
  className: string;
}) {
  const target = href?.trim() || '#catalog';
  if (target.startsWith('#')) {
    return (
      <a href={target} className={className}>
        {children}
      </a>
    );
  }
  if (target.startsWith('http')) {
    return (
      <a href={target} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className}>
      {children}
    </Link>
  );
}

function SliderBannerBlock({ slides }: { slides: BannerItem[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const validSlides = slides.length > 0 ? slides : [];

  useEffect(() => {
    if (validSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % validSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [validSlides.length]);

  if (validSlides.length === 0) return null;
  const current = validSlides[activeIdx % validSlides.length];

  return (
    <section className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] rounded-3xl overflow-hidden bg-zinc-900 border border-black/[0.06]">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0.3, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.3 }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0"
        >
          {current.image ? (
            <img
              src={current.image}
              alt={current.title || 'Banner'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full flex flex-col justify-end sm:justify-center p-6 sm:p-12 lg:p-16 max-w-2xl text-white">
        {current.eyebrow && (
          <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-white/70">
            {current.eyebrow}
          </p>
        )}
        {current.title && (
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight mt-2 leading-tight">
            {current.title}
          </h2>
        )}
        {current.subtitle && (
          <p className="text-xs sm:text-sm text-white/80 mt-3 leading-relaxed max-w-lg">
            {current.subtitle}
          </p>
        )}
        {current.ctaText && (
          <div className="pt-5">
            <BannerActionLink
              href={current.ctaLink}
              className="inline-flex items-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-white text-black hover:bg-zinc-100 text-xs font-mono uppercase tracking-widest font-semibold transition-colors"
            >
              <span>{current.ctaText}</span>
              <ArrowUpRight className="w-4 h-4" />
            </BannerActionLink>
          </div>
        )}
      </div>

      {validSlides.length > 1 && (
        <>
          <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveIdx((prev) => (prev - 1 + validSlides.length) % validSlides.length)
              }
              aria-label="Previous slide"
              className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev + 1) % validSlides.length)}
              aria-label="Next slide"
              className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-6 left-6 sm:left-12 z-20 flex items-center gap-1.5">
            {validSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIdx ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function FlagshipStorePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const supabase = createClient();

  const [store, setStore] = useState<any>(null);
  const [mall, setMall] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [gridCols, setGridCols] = useState<4 | 5>(5);
  const [copied, setCopied] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    const loadStoreData = async () => {
      setIsLoading(true);
      setNotFound(false);

      try {
        const { data: storeData, error: storeError } = await supabase
          .from('stores')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (storeError || !storeData) {
          setNotFound(true);
          return;
        }

        setStore(storeData);

        const [productsRes, mallRes] = await Promise.all([
          supabase
            .from('products')
            .select('*')
            .eq('store_id', storeData.id)
            .order('created_at', { ascending: false }),
          storeData.mall_id
            ? supabase
                .from('malls')
                .select('id, name, image_url')
                .eq('id', storeData.mall_id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);

        const visibleProducts = (productsRes.data || []).filter(
          (p: any) => p.is_published !== false && p.status !== 'inactive'
        );

        setProducts(visibleProducts);
        if (mallRes?.data) setMall(mallRes.data);
      } catch (error) {
        console.error('Error loading flagship store:', error);
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoreData();
  }, [id]);

  const getThumb = (p: any) =>
    (Array.isArray(p?.images) && p.images.length > 0 ? p.images[0] : null) ||
    p?.image_url ||
    p?.image ||
    null;

  const getPricing = (p: any) => {
    const base = Number(p?.price || 0);
    const discountPercent = Number(p?.discount_percent || 0);
    const rawDiscountPrice = Number(p?.discount_price || 0);

    const hasDiscount =
      discountPercent > 0 || (rawDiscountPrice > 0 && rawDiscountPrice < base);

    const finalPrice =
      rawDiscountPrice > 0 && rawDiscountPrice < base
        ? rawDiscountPrice
        : discountPercent > 0
          ? Math.round(base * (1 - discountPercent / 100))
          : base;

    const computedPercent =
      discountPercent > 0
        ? discountPercent
        : hasDiscount && base > 0
          ? Math.round(((base - finalPrice) / base) * 100)
          : 0;

    return { base, finalPrice, hasDiscount, computedPercent };
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const matchesSearch =
        !query ||
        (p.name || '').toLowerCase().includes(query) ||
        (p.category || '').toLowerCase().includes(query) ||
        (p.sku || '').toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'all' || p.category === selectedCategory;

      const matchesStock = !onlyInStock || Number(p.stock ?? 1) > 0;
      const matchesSale = !onlyOnSale || getPricing(p).hasDiscount;

      return matchesSearch && matchesCategory && matchesStock && matchesSale;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...list].sort(
          (a, b) => getPricing(a).finalPrice - getPricing(b).finalPrice
        );
      case 'price-desc':
        return [...list].sort(
          (a, b) => getPricing(b).finalPrice - getPricing(a).finalPrice
        );
      case 'newest':
      default:
        return list;
    }
  }, [products, searchQuery, selectedCategory, onlyInStock, onlyOnSale, sortBy]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return (
      <div className="w-full h-[100dvh] bg-[#0a0a0a] flex items-center justify-center px-6 text-center">
        <motion.div
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="text-white tracking-[0.28em] text-[11px] sm:text-xs uppercase font-mono"
        >
          Entering Boutique...
        </motion.div>
      </div>
    );
  }

  if (notFound || !store) {
    return (
      <div className="w-full min-h-[100dvh] bg-[#f4f3f0] text-[#1a1a1a] flex flex-col items-center justify-center px-6 text-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-black/5 flex items-center justify-center">
          <Store className="w-7 h-7 text-black/40" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-black/45">
            404 — Boutique Not Found
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            This storefront is currently unavailable
          </h1>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1a1a1a] text-white text-xs font-mono uppercase tracking-widest hover:bg-black/80 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Directory</span>
        </Link>
      </div>
    );
  }

  const cfg =
    store.storefront_config && typeof store.storefront_config === 'object'
      ? store.storefront_config
      : {};
  const heroCfg = cfg.hero || {};
  const footerCfg = (cfg.footer || {}) as FooterConfig;

  const activeSections: StoreSection[] =
    Array.isArray(cfg.sections) && cfg.sections.length > 0
      ? cfg.sections.filter((s: StoreSection) => s.enabled !== false)
      : [
          {
            id: 'catalog-default',
            type: 'catalog',
            enabled: true,
            catalogEyebrow: 'Full Catalog',
            catalogTitle: 'All Products',
          },
        ];

  const storeName = store.name || store.brand_name || 'Boutique';
  const heroTitle = heroCfg.title?.trim() || storeName;
  const heroSubtitle = heroCfg.subtitle?.trim() || store.tagline || store.description || '';
  const heroBadge = heroCfg.badge?.trim() || 'Verified Flagship Boutique';
  const heroCta = heroCfg.ctaText?.trim() || 'Explore Collection';
  const coverImage =
    heroCfg.image?.trim() ||
    store.cover_image_url?.trim() ||
    store.banner_url?.trim() ||
    '';

  const floorLabel = store.floor_code ?? store.floor ?? store.floor_level;
  const unitLabel = store.unit || store.unit_number;

  // Footer formatted links & smart fallbacks
  const formatSocialUrl = (
    val: string | undefined,
    base: string,
    stripAt = true
  ) => {
    if (!val?.trim()) return '';
    const clean = val.trim();
    if (/^https?:\/\//i.test(clean)) return clean;
    const handle = stripAt ? clean.replace(/^@/, '') : clean;
    return `${base}${handle}`;
  };

  const instagramUrl = formatSocialUrl(footerCfg.instagram, 'https://instagram.com/');
  const telegramUrl = formatSocialUrl(footerCfg.telegram, 'https://t.me/');
  const whatsappClean = footerCfg.whatsapp?.replace(/[^\d+]/g, '') || '';
  const whatsappUrl = whatsappClean
    ? `https://wa.me/${whatsappClean.replace(/^\+/, '')}`
    : '';
  const websiteUrl = footerCfg.website?.trim()
    ? /^https?:\/\//i.test(footerCfg.website.trim())
      ? footerCfg.website.trim()
      : `https://${footerCfg.website.trim()}`
    : '';
  const linkedinUrl = formatSocialUrl(
    footerCfg.linkedin,
    'https://linkedin.com/in/',
    false
  );

  const hasSocialLinks = Boolean(
    instagramUrl || telegramUrl || whatsappUrl || linkedinUrl || websiteUrl
  );

  const footerBio = footerCfg.about?.trim() || store.description?.trim() || '';
  const footerPhone = footerCfg.phone?.trim() || store.phone?.trim() || '';
  const footerAddress =
    footerCfg.address?.trim() ||
    [
      mall?.name,
      floorLabel ? `Floor ${floorLabel}` : null,
      unitLabel ? `Unit ${unitLabel}` : null,
    ]
      .filter(Boolean)
      .join(' • ');

  // Automatic Open/Closed calculation with manual override
  const getStoreOpenStatus = () => {
    if (footerCfg.isOpen === false) {
      return { isOpen: false, label: 'Closed', sublabel: 'Temporarily closed' };
    }

    const now = new Date();
    const currentDay = now.getDay();
    const openDays = Array.isArray(footerCfg.openDays)
      ? footerCfg.openDays
      : [6, 0, 1, 2, 3, 4];

    if (openDays.length > 0 && !openDays.includes(currentDay)) {
      return { isOpen: false, label: 'Closed', sublabel: 'Closed today' };
    }

    const parseMinutes = (t?: string) => {
      if (!t || !t.includes(':')) return null;
      const [h, m] = t.split(':').map(Number);
      if (Number.isNaN(h) || Number.isNaN(m)) return null;
      return h * 60 + m;
    };

    const openMin = parseMinutes(footerCfg.openTime || '10:00');
    const closeMin = parseMinutes(footerCfg.closeTime || '22:00');

    if (openMin === null || closeMin === null) {
      return { isOpen: true, label: 'Open Now', sublabel: '' };
    }

    const nowMin = now.getHours() * 60 + now.getMinutes();
    const withinHours =
      closeMin > openMin
        ? nowMin >= openMin && nowMin < closeMin
        : nowMin >= openMin || nowMin < closeMin;

    return withinHours
      ? {
          isOpen: true,
          label: 'Open Now',
          sublabel: `Until ${footerCfg.closeTime || '22:00'}`,
        }
      : {
          isOpen: false,
          label: 'Closed',
          sublabel: `Opens ${footerCfg.openTime || '10:00'}`,
        };
  };

  const storeStatus = getStoreOpenStatus();
  const displayWorkingHours =
    footerCfg.workingHours?.trim() ||
    (footerCfg.openTime && footerCfg.closeTime
      ? `${footerCfg.openTime} – ${footerCfg.closeTime}`
      : '');

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#f4f3f0] text-[#1a1a1a] selection:bg-black selection:text-white flex flex-col">
      {/* 1. Mall Utility Strip */}
      <div className="w-full bg-[#0a0a0a] text-white/75 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-10 flex items-center justify-between text-[11px] font-mono tracking-wider">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <Link
              href={mall ? `/mall/${mall.id}` : '/'}
              className="inline-flex items-center gap-1.5 text-white/80 hover:text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="uppercase">{mall ? mall.name : 'MINIMALL'}</span>
            </Link>
            {(floorLabel || unitLabel) && (
              <span className="hidden sm:inline text-white/35 truncate">
                • {floorLabel ? `FLOOR ${floorLabel}` : ''}
                {floorLabel && unitLabel ? ' / ' : ''}
                {unitLabel ? `UNIT ${unitLabel}` : ''}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-white/80 hover:text-white transition-colors cursor-pointer uppercase"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Brand Sticky Header */}
      <header className="sticky top-0 z-40 w-full bg-[#f4f3f0]/85 backdrop-blur-xl border-b border-black/[0.07]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 min-w-0 cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-black text-white overflow-hidden shrink-0 flex items-center justify-center border border-black/10">
              {store.logo_url ? (
                <img src={store.logo_url} alt={storeName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-bold uppercase">{storeName.slice(0, 1)}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-bold tracking-tight truncate">
                  {storeName}
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              {(store.category || store.tagline) && (
                <p className="text-[10px] font-mono uppercase tracking-widest text-black/45 truncate">
                  {store.category || store.tagline}
                </p>
              )}
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-xs font-mono uppercase tracking-widest text-black/65">
            <button
              type="button"
              onClick={() => scrollToSection('catalog')}
              className="hover:text-black transition-colors cursor-pointer"
            >
              Collection ({products.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about-brand')}
              className="hover:text-black transition-colors cursor-pointer"
            >
              About & Contact
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('catalog')}
            className="h-9 px-4 rounded-full bg-[#1a1a1a] hover:bg-black text-white text-[11px] font-mono uppercase tracking-widest transition-colors cursor-pointer shrink-0"
          >
            Shop Now
          </button>
        </div>
      </header>

      {/* 3. Hero Section */}
      <section className="relative w-full min-h-[52vh] sm:min-h-[60vh] bg-[#111111] overflow-hidden flex items-end">
        {coverImage ? (
          <motion.div
            className="absolute inset-0 z-0"
            initial={{ scale: 1.06, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.78 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <img src={coverImage} alt={heroTitle} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-[#f4f3f0]" />
          </motion.div>
        ) : (
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-zinc-900 via-zinc-800/90 to-[#f4f3f0]" />
        )}

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-10 sm:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl space-y-4"
            >
              {heroBadge && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-xs font-mono uppercase tracking-[0.2em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{heroBadge}</span>
                </div>
              )}

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-white drop-shadow-sm leading-[1.02] break-words">
                {heroTitle}
              </h1>

              {heroSubtitle && (
                <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                  {heroSubtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('catalog')}
                  className="h-11 px-6 rounded-full bg-white text-[#1a1a1a] hover:bg-zinc-100 text-xs font-mono font-semibold uppercase tracking-widest inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <span>{heroCta}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-11 px-5 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 text-white text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span>{copied ? 'Copied URL' : 'Copy Store URL'}</span>
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="grid grid-cols-3 gap-3 sm:gap-5 p-4 sm:p-5 rounded-2xl bg-white/90 backdrop-blur-md border border-black/[0.06] shadow-sm w-full lg:w-auto lg:min-w-[340px]"
            >
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-black/45">
                  Items
                </div>
                <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5">
                  {products.length}
                </div>
              </div>
              <div className="border-l border-black/10 pl-3 sm:pl-5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-black/45">
                  Location
                </div>
                <div className="text-xs sm:text-sm font-semibold mt-1 truncate">
                  {floorLabel ? `Fl ${floorLabel}` : 'Online'}
                  {unitLabel ? ` • #${unitLabel}` : ''}
                </div>
              </div>
              <div className="border-l border-black/10 pl-3 sm:pl-5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-black/45">
                  Status
                </div>
                <div
                  className={`text-xs sm:text-sm font-semibold mt-1 inline-flex items-center gap-1.5 ${
                    storeStatus.isOpen ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      storeStatus.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                    }`}
                  />
                  <span>{storeStatus.label}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Dynamic Modular Sections */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16 space-y-16 sm:space-y-24">
        {activeSections.map((section) => {
          // A) FULL-WIDTH BANNER
          if (section.type === 'full_banner' && section.banner) {
            const b = section.banner;
            return (
              <section
                key={section.id}
                className="relative w-full min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden bg-zinc-900 border border-black/[0.06] flex items-end sm:items-center"
              >
                {b.image ? (
                  <img
                    src={b.image}
                    alt={b.title || 'Banner'}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-700" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />

                <div className="relative z-10 p-6 sm:p-12 lg:p-16 max-w-2xl text-white space-y-2.5">
                  {b.eyebrow && (
                    <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-white/70">
                      {b.eyebrow}
                    </p>
                  )}
                  {b.title && (
                    <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                      {b.title}
                    </h2>
                  )}
                  {b.subtitle && (
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-lg">
                      {b.subtitle}
                    </p>
                  )}
                  {b.ctaText && (
                    <div className="pt-3">
                      <BannerActionLink
                        href={b.ctaLink}
                        className="inline-flex items-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-white text-black hover:bg-zinc-100 text-xs font-mono uppercase tracking-widest font-semibold transition-colors"
                      >
                        <span>{b.ctaText}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </BannerActionLink>
                    </div>
                  )}
                </div>
              </section>
            );
          }

          // B) SLIDER BANNER
          if (section.type === 'slider_banner') {
            return <SliderBannerBlock key={section.id} slides={section.slides || []} />;
          }

          // C) GRID BANNER (2 or 3 columns)
          if (section.type === 'grid_banner' && (section.items?.length || 0) > 0) {
            const cols = section.columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2';
            return (
              <section key={section.id} className={`grid grid-cols-1 ${cols} gap-4 sm:gap-6`}>
                {(section.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="group relative min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden bg-zinc-900 border border-black/[0.06] flex flex-col justify-end p-6 sm:p-8"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title || 'Lookbook'}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                    <div className="relative z-10 text-white space-y-2">
                      {item.eyebrow && (
                        <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/70">
                          {item.eyebrow}
                        </p>
                      )}
                      {item.title && (
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                          {item.title}
                        </h3>
                      )}
                      {item.subtitle && (
                        <p className="text-xs sm:text-sm text-white/75 line-clamp-2">
                          {item.subtitle}
                        </p>
                      )}
                      {item.ctaText && (
                        <div className="pt-2">
                          <BannerActionLink
                            href={item.ctaLink}
                            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-white hover:underline underline-offset-4"
                          >
                            <span>{item.ctaText}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </BannerActionLink>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            );
          }

          // D) OPTIONAL FEATURED PRODUCTS
          if (section.type === 'featured_products') {
            let list: any[] = [];
            if (section.mode === 'manual' && (section.productIds?.length || 0) > 0) {
              list = (section.productIds || [])
                .map((pid) => products.find((p) => p.id === pid))
                .filter(Boolean);
            } else {
              const discounted = products.filter((p) => getPricing(p).hasDiscount);
              list = (discounted.length >= 2 ? discounted : products).slice(0, 3);
            }

            if (list.length === 0) return null;

            const smartCols =
              list.length === 1
                ? 'grid-cols-1 max-w-md'
                : list.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : list.length === 4
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                    : 'grid-cols-1 md:grid-cols-3';

            return (
              <section key={section.id} className="space-y-6">
                <div className="flex items-end justify-between gap-4 border-b border-black/10 pb-4">
                  <div>
                    <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-black/45">
                      {section.eyebrow || 'Curated Selection'}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                      {section.title || 'Featured Highlights'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('catalog')}
                    className="text-xs font-mono uppercase tracking-widest text-black/60 hover:text-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className={`grid ${smartCols} gap-4 sm:gap-6`}>
                  {list.map((product) => {
                    const thumb = getThumb(product);
                    const { base, finalPrice, hasDiscount, computedPercent } =
                      getPricing(product);

                    return (
                      <Link
                        key={product.id}
                        href={`/product/${product.id}`}
                        className="group relative aspect-[4/5] rounded-3xl overflow-hidden bg-zinc-900 border border-black/[0.06] flex flex-col justify-end p-5 sm:p-6"
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={product.name}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-zinc-800">
                            <Package className="w-10 h-10 text-white/25" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                        {hasDiscount && computedPercent > 0 && (
                          <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-white text-black text-[11px] font-mono font-bold">
                            -{computedPercent}%
                          </span>
                        )}

                        <div className="relative z-10 text-white space-y-1.5">
                          {product.category && (
                            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/65">
                              {product.category}
                            </p>
                          )}
                          <h3 className="text-lg sm:text-xl font-semibold tracking-tight line-clamp-1">
                            {product.name}
                          </h3>
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-baseline gap-2 tabular-nums">
                              <span className="text-base font-bold">
                                {finalPrice.toLocaleString()} تومان
                              </span>
                              {hasDiscount && (
                                <span className="text-xs text-white/50 line-through">
                                  {base.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          }

          // E) FULL PRODUCT CATALOG
          if (section.type === 'catalog') {
            return (
              <section key={section.id} id="catalog" className="scroll-mt-24 space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/10 pb-4">
                  <div>
                    <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-black/45">
                      {section.catalogEyebrow || 'Full Catalog'}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                      {section.catalogTitle || 'All Products'}
                    </h2>
                  </div>

                  <div className="text-xs font-mono text-black/55 tabular-nums">
                    Showing <strong className="text-black">{filteredProducts.length}</strong> of{' '}
                    <strong className="text-black">{products.length}</strong> items
                  </div>
                </div>

                {/* Filter Toolbar */}
                <div className="bg-white/80 backdrop-blur-sm border border-black/[0.07] rounded-2xl p-3.5 sm:p-4 space-y-3.5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-black/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`Search inside ${storeName}...`}
                        className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#f4f3f0] text-sm focus:outline-none focus:ring-1 focus:ring-black/30 transition-all"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOnlyInStock((v) => !v)}
                        className={`h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          onlyInStock
                            ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                            : 'bg-white text-black/70 border-black/10 hover:border-black/25'
                        }`}
                      >
                        In Stock
                      </button>

                      <button
                        type="button"
                        onClick={() => setOnlyOnSale((v) => !v)}
                        className={`h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          onlyOnSale
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-black/70 border-black/10 hover:border-black/25'
                        }`}
                      >
                        On Sale
                      </button>

                      <div className="relative flex items-center">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-black/45 absolute left-3 pointer-events-none" />
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="h-9 pl-8 pr-3 rounded-xl bg-[#f4f3f0] text-xs font-medium text-black/80 focus:outline-none cursor-pointer"
                        >
                          <option value="newest">Sort: Newest</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>

                      <div className="hidden lg:flex items-center p-1 rounded-xl bg-[#f4f3f0]">
                        <button
                          type="button"
                          onClick={() => setGridCols(4)}
                          aria-label="4 column grid"
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            gridCols === 4 ? 'bg-white text-black shadow-xs' : 'text-black/45'
                          }`}
                        >
                          <Grid2X2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setGridCols(5)}
                          aria-label="Compact grid"
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            gridCols === 5 ? 'bg-white text-black shadow-xs' : 'text-black/45'
                          }`}
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {categories.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('all')}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                          selectedCategory === 'all'
                            ? 'bg-[#1a1a1a] text-white'
                            : 'bg-[#f4f3f0] text-black/65 hover:bg-black/10'
                        }`}
                      >
                        All
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-[#1a1a1a] text-white'
                              : 'bg-[#f4f3f0] text-black/65 hover:bg-black/10'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="py-20 px-6 text-center bg-white rounded-3xl border border-black/[0.06] space-y-3">
                    <Package className="w-10 h-10 text-black/20 mx-auto" />
                    <h3 className="text-base font-semibold">No products match your filters</h3>
                    {(searchQuery ||
                      selectedCategory !== 'all' ||
                      onlyInStock ||
                      onlyOnSale) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('all');
                          setOnlyInStock(false);
                          setOnlyOnSale(false);
                        }}
                        className="mt-2 px-5 py-2 rounded-full bg-[#1a1a1a] text-white text-xs font-mono uppercase tracking-widest cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div
                    className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5 ${
                      gridCols === 5 ? 'lg:grid-cols-5 xl:grid-cols-6' : 'lg:grid-cols-4'
                    }`}
                  >
                    {filteredProducts.map((product) => {
                      const thumb = getThumb(product);
                      const { base, finalPrice, hasDiscount, computedPercent } =
                        getPricing(product);
                      const isOutOfStock = product.stock === 0;
                      const isLowStock = product.stock > 0 && product.stock <= 5;

                      return (
                        <div key={product.id} className="group flex flex-col">
                          <div className="relative aspect-square w-full rounded-2xl bg-[#e7e5e0] overflow-hidden">
                            <Link href={`/product/${product.id}`} className="block w-full h-full">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={product.name}
                                  className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="w-7 h-7 text-black/20" />
                                </div>
                              )}
                            </Link>

                            <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                              {hasDiscount && computedPercent > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold">
                                  -{computedPercent}%
                                </span>
                              )}
                              {isLowStock && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/95 text-white text-[10px] font-medium">
                                  Only {product.stock} left
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setQuickViewProduct(product)}
                              aria-label={`Quick view ${product.name}`}
                              className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-black hover:text-white text-black flex items-center justify-center shadow-sm lg:opacity-0 lg:translate-y-1 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {isOutOfStock && (
                              <div className="absolute inset-0 bg-black/45 flex items-center justify-center pointer-events-none">
                                <span className="px-2.5 py-1 rounded-full bg-white text-black text-[10px] font-mono uppercase tracking-wider font-semibold">
                                  Sold Out
                                </span>
                              </div>
                            )}
                          </div>

                          <Link href={`/product/${product.id}`} className="pt-2.5 space-y-1">
                            <h3 className="text-sm font-semibold text-[#1a1a1a] truncate group-hover:underline underline-offset-4">
                              {product.name}
                            </h3>

                            <div className="flex items-baseline gap-2 flex-wrap tabular-nums">
                              <span
                                className={`text-sm font-bold ${
                                  hasDiscount ? 'text-rose-600' : 'text-[#1a1a1a]'
                                }`}
                              >
                                {finalPrice.toLocaleString()} تومان
                              </span>
                              {hasDiscount && (
                                <span className="text-xs text-black/40 line-through">
                                  {base.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          }

          return null;
        })}

        {/* 5. Trust Guarantees Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="bg-white/80 rounded-2xl border border-black/[0.06] p-5 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-black shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold">Verified Boutique</div>
              <div className="text-[11px] text-black/55 mt-0.5">
                100% authentic catalog curated directly by {storeName}
              </div>
            </div>
          </div>
          <div className="bg-white/80 rounded-2xl border border-black/[0.06] p-5 flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-black shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold">Direct Fulfillment</div>
              <div className="text-[11px] text-black/55 mt-0.5">
                Packaged and dispatched directly from the flagship store
              </div>
            </div>
          </div>
          <div className="bg-white/80 rounded-2xl border border-black/[0.06] p-5 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-black shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold">Protected Checkout</div>
              <div className="text-[11px] text-black/55 mt-0.5">
                Secure online ordering powered by MINIMALL
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Storefront Professional Footer */}
      <footer
        id="about-brand"
        className="scroll-mt-20 mt-10 bg-[#111111] text-[#f4f3f0] border-t border-white/10"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1: Brand Identity + Logo + Bio */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3.5">
                {store.logo_url ? (
                  <div className="w-12 h-12 rounded-2xl bg-white p-1.5 overflow-hidden shrink-0">
                    <img
                      src={store.logo_url}
                      alt={storeName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-lg font-bold shrink-0">
                    {storeName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                    <span>{storeName}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                  {(store.tagline || store.category) && (
                    <div className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                      {store.tagline || store.category}
                    </div>
                  )}
                </div>
              </div>

              {footerBio && (
                <p className="text-sm text-white/65 leading-relaxed max-w-md">
                  {footerBio}
                </p>
              )}
            </div>

            {/* Column 2: Contact & Location */}
            <div className="lg:col-span-4 space-y-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/45">
                Contact & Visit
              </div>

              <ul className="space-y-3 text-sm text-white/75">
                {footerAddress && (
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-white/45 mt-0.5 shrink-0" />
                    <span>{footerAddress}</span>
                  </li>
                )}

                {footerPhone && (
                  <li className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-white/45 shrink-0" />
                    <a
                      href={`tel:${footerPhone}`}
                      className="hover:text-white transition-colors"
                      dir="ltr"
                    >
                      {footerPhone}
                    </a>
                  </li>
                )}

                {footerCfg.email?.trim() && (
                  <li className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-white/45 shrink-0" />
                    <a
                      href={`mailto:${footerCfg.email.trim()}`}
                      className="hover:text-white transition-colors"
                      dir="ltr"
                    >
                      {footerCfg.email.trim()}
                    </a>
                  </li>
                )}

                {(displayWorkingHours || footerCfg.isOpen === false) && (
                  <li className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-white/45 mt-0.5 shrink-0" />
                    <div className="flex flex-wrap items-center gap-2">
                      {displayWorkingHours && <span>{displayWorkingHours}</span>}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${
                          storeStatus.isOpen
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                        }`}
                      >
                        {storeStatus.label}
                      </span>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            {/* Column 3: Social Media & Links (Only rendered if configured) */}
            {hasSocialLinks && (
              <div className="lg:col-span-3 space-y-4">
                <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/45">
                  Social & Connect
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Instagram</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {telegramUrl && (
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Telegram</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {websiteUrl && (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Website</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
            <div>
              {footerCfg.copyrightText?.trim() ||
                `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
            </div>
            <Link
              href="/"
              className="font-mono uppercase tracking-widest text-[10px] hover:text-white transition-colors"
            >
              Powered by <span className="text-white/85 font-semibold">MINIMALL</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 16, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl bg-[#f4f3f0] rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                aria-label="Close quick view"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-black hover:text-white text-black flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="aspect-[4/5] md:aspect-auto bg-[#e6e4de] overflow-hidden">
                {getThumb(quickViewProduct) ? (
                  <img
                    src={getThumb(quickViewProduct)}
                    alt={quickViewProduct.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[260px] flex items-center justify-center">
                    <Package className="w-10 h-10 text-black/20" />
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/45">
                    {storeName}
                    {quickViewProduct.category ? ` • ${quickViewProduct.category}` : ''}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {quickViewProduct.name}
                  </h3>

                  {(() => {
                    const { base, finalPrice, hasDiscount } = getPricing(quickViewProduct);
                    return (
                      <div className="flex items-baseline gap-2.5 tabular-nums">
                        <span className="text-xl font-bold">
                          {finalPrice.toLocaleString()} تومان
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-black/40 line-through">
                            {base.toLocaleString()}
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  {quickViewProduct.description && (
                    <p className="text-xs sm:text-sm text-black/65 leading-relaxed line-clamp-4 pt-1">
                      {quickViewProduct.description}
                    </p>
                  )}
                </div>

                <Link
                  href={`/product/${quickViewProduct.id}`}
                  className="w-full h-12 rounded-full bg-[#1a1a1a] hover:bg-black text-white text-xs font-mono uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>View Full Details & Buy</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}