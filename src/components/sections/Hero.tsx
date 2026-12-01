'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { ChevronDown, Search, MapPin, Grid2X2, Building2, Loader2, X } from 'lucide-react';
import Link from 'next/link';
import Container from '../layout/Container';
import { CITIES, NEIGHBORHOODS, CATEGORIES } from '../../data/mockData';
import { createClient } from '../../utils/supabase/client';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    y: 30,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
      mass: 0.8,
    },
  },
};

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCity, setActiveCity] = useState('Tehran');
  const [activeNeighborhood, setActiveNeighborhood] = useState('ALL');
  const [activeCategory, setActiveCategory] = useState('ALL');

  const [malls, setMalls] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchMalls() {
      const { data, error } = await supabase
        .from('malls')
        .select(`
          *,
          stores(id, products(id))
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase Error:', error.message);
      }

      if (data) {
        const formattedMalls = data.map((mall: any) => {
          const storesList = Array.isArray(mall.stores) ? mall.stores : [];
          const storesCount = storesList.length;
          const productsCount = storesList.reduce(
            (sum: number, store: any) =>
              sum + (Array.isArray(store.products) ? store.products.length : 0),
            0
          );

          return {
            ...mall,
            stores: [{ count: storesCount }],
            products: [{ count: productsCount }],
          };
        });

        setMalls(formattedMalls);
      }
      setIsLoading(false);
    }
    fetchMalls();
  }, []);

  const filteredMalls = useMemo(() => {
    return malls.filter((mall) => {
      const mallName = mall.name || '';
      const mallCategory = mall.category || '';
      const mallCity = mall.city || 'Tehran';
      const mallNeighborhood = mall.neighborhood || 'ALL';

      const matchSearch =
        mallName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mallCategory.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCity = activeCity === 'ALL' || mallCity === activeCity;
      const matchNeighborhood =
        activeNeighborhood === 'ALL' || mallNeighborhood === activeNeighborhood;
      const matchCategory = activeCategory === 'ALL' || mallCategory === activeCategory;

      return matchSearch && matchCity && matchNeighborhood && matchCategory;
    });
  }, [searchQuery, activeCity, activeNeighborhood, activeCategory, malls]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCity !== 'ALL' ||
    activeNeighborhood !== 'ALL' ||
    activeCategory !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCity('ALL');
    setActiveNeighborhood('ALL');
    setActiveCategory('ALL');
  };

  return (
    <section className="w-full min-h-screen flex flex-col items-center pt-5 sm:pt-10 lg:pt-[8vh] pb-20 sm:pb-24">
      <Container className="flex flex-col gap-5 sm:gap-6">
        {/* نوار جستجو و فیلترها */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative lg:sticky lg:top-24 z-30 w-full bg-white/95 backdrop-blur-xl rounded-2xl lg:rounded-full shadow-[0_4px_30px_rgb(0,0,0,0.06)] border border-black/[0.05] p-2 lg:p-1.5 flex flex-col lg:flex-row items-center gap-2 lg:gap-1 shrink-0"
        >
          {/* 1. Search Box */}
          <div className="relative flex-1 w-full lg:min-w-[200px] group">
            <Search
              size={16}
              className="absolute left-3.5 lg:left-6 top-1/2 -translate-y-1/2 text-black/35 group-focus-within:text-black transition-colors pointer-events-none"
            />
            <input
              suppressHydrationWarning
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destinations..."
              className="w-full h-11 lg:h-auto bg-black/[0.03] lg:bg-transparent hover:bg-black/[0.04] lg:hover:bg-black/[0.02] focus:bg-black/[0.03] text-sm font-medium rounded-xl lg:rounded-full lg:py-3.5 pl-10 lg:pl-14 pr-9 lg:pr-10 outline-none transition-all placeholder:text-black/35 text-black"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 lg:right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-black/40 hover:text-black hover:bg-black/5 transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="hidden lg:block w-[1px] h-7 bg-black/5 shrink-0" />

          {/* 2, 3, 4. Selects */}
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-3 lg:flex lg:items-center gap-1.5 lg:gap-1">
            {/* City Select */}
            <div className="relative w-full lg:w-auto lg:min-w-[140px]">
              <Building2
                size={15}
                className="absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
              <select
                suppressHydrationWarning
                value={activeCity}
                onChange={(e) => setActiveCity(e.target.value)}
                aria-label="Filter by city"
                className="w-full h-10 lg:h-auto appearance-none bg-black/[0.03] lg:bg-transparent hover:bg-black/[0.05] lg:hover:bg-black/[0.02] cursor-pointer text-xs sm:text-sm font-bold text-black lg:py-3.5 pl-9 lg:pl-12 pr-7 lg:pr-9 rounded-xl lg:rounded-full outline-none transition-colors border-transparent focus:ring-0 truncate"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 lg:right-4 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
            </div>

            <div className="hidden lg:block w-[1px] h-7 bg-black/5 shrink-0" />

            {/* Neighborhood Select */}
            <div className="relative w-full lg:w-auto lg:min-w-[145px]">
              <MapPin
                size={15}
                className="absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
              <select
                suppressHydrationWarning
                value={activeNeighborhood}
                onChange={(e) => setActiveNeighborhood(e.target.value)}
                aria-label="Filter by zone"
                className="w-full h-10 lg:h-auto appearance-none bg-black/[0.03] lg:bg-transparent hover:bg-black/[0.05] lg:hover:bg-black/[0.02] cursor-pointer text-xs sm:text-sm font-bold text-black lg:py-3.5 pl-9 lg:pl-12 pr-7 lg:pr-9 rounded-xl lg:rounded-full outline-none transition-colors border-transparent focus:ring-0 truncate"
              >
                {NEIGHBORHOODS.map((n) => (
                  <option key={n} value={n}>
                    {n === 'ALL' ? 'All Zones' : n}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 lg:right-4 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
            </div>

            <div className="hidden lg:block w-[1px] h-7 bg-black/5 shrink-0" />

            {/* Category Select */}
            <div className="relative col-span-2 sm:col-span-1 w-full lg:w-auto lg:min-w-[155px]">
              <Grid2X2
                size={15}
                className="absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
              <select
                suppressHydrationWarning
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full h-10 lg:h-auto appearance-none bg-black/[0.03] lg:bg-transparent hover:bg-black/[0.05] lg:hover:bg-black/[0.02] cursor-pointer text-xs sm:text-sm font-bold text-black lg:py-3.5 pl-9 lg:pl-12 pr-7 lg:pr-9 rounded-xl lg:rounded-full outline-none transition-colors border-transparent focus:ring-0 truncate"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'ALL' ? 'Categories' : cat}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 lg:right-4 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Directory Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="w-full flex items-end justify-between mt-1 sm:mt-4 px-1 sm:px-2"
        >
          <h2 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-tight text-black">
            Directory
          </h2>
          <span className="text-[10px] sm:text-xs font-mono tracking-widest text-black/40 uppercase tabular-nums">
            {isLoading ? '...' : filteredMalls.length} Results
          </span>
        </motion.div>

        {/* Malls Grid */}
        <div className="w-full mt-2 sm:mt-4 min-h-[40vh]">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center pt-20">
              <Loader2 className="animate-spin text-black/20" size={40} />
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="w-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-x-3 sm:gap-x-5 md:gap-x-6 gap-y-7 sm:gap-y-9 md:gap-y-12"
            >
              <AnimatePresence mode="popLayout">
                {filteredMalls.map((mall) => (
                  <motion.div
                    key={mall.id}
                    layout
                    variants={cardVariants}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    className="group flex flex-col items-center text-center min-w-0"
                  >
                    <Link
                      href={`/mall/${mall.id}`}
                      className="w-full flex flex-col items-center cursor-pointer min-w-0"
                    >
                      <div className="relative w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] md:w-[90px] md:h-[90px] rounded-[1.25rem] md:rounded-[1.75rem] bg-gray-100 shadow-sm border border-black/5 group-hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.15)] group-hover:-translate-y-2 transition-all duration-400 overflow-hidden mb-2.5 sm:mb-3 shrink-0">
                        {mall.image_url || mall.cover_image ? (
                          <img
                            src={mall.image_url || mall.cover_image}
                            alt={mall.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 will-change-transform transform-gpu"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#EAE8E3] text-black/25 group-hover:text-black/40 transition-colors duration-500">
                            <Building2 size={28} strokeWidth={1.5} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                      </div>

                      <div className="flex flex-col items-center w-full px-0.5 sm:px-1 min-w-0">
                        <h3 className="text-[11px] md:text-xs font-black text-black uppercase leading-tight truncate w-full group-hover:text-blue-600 transition-colors">
                          {mall.name}
                        </h3>

                        <div className="mt-1 flex items-center justify-center gap-1.5 text-[8px] sm:text-[9px] font-mono text-black/40 uppercase tracking-widest tabular-nums">
                          <span>{mall.stores?.[0]?.count || 0} STS</span>
                          <span className="w-[3px] h-[3px] rounded-full bg-black/20" />
                          <span>{mall.products?.[0]?.count || 0} ITM</span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredMalls.length === 0 && (
                <div className="col-span-full pt-16 sm:pt-20 flex flex-col items-center justify-center text-black/35 text-center">
                  <Search size={36} className="mb-3.5 opacity-25" />
                  <p className="text-xs sm:text-sm font-mono tracking-widest uppercase">
                    No destinations found.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 rounded-full bg-black/5 hover:bg-black/10 text-black text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </Container>
    </section>
  );
}