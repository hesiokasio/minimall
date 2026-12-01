'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Store } from 'lucide-react';
import Link from 'next/link';
import Container from '../layout/Container';
import { createClient } from '../../utils/supabase/client';

interface HorizontalBrandRowProps {
  category?: string;
  title?: string;
  sectionId?: string;
}

const HorizontalBrandRow = ({
  category = 'Boutiques',
  title = 'Featured Brands',
  sectionId,
}: HorizontalBrandRowProps) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const [dragConstraints, setDragConstraints] = useState(0);
  const [banners, setBanners] = useState<any[]>([]);

  const supabase = createClient();

  useEffect(() => {
    if (sectionId) {
      const fetchBanners = async () => {
        const { data } = await supabase
          .from('home_section_items')
          .select('id, image_url, target_link, title')
          .eq('section_id', sectionId);

        if (data) setBanners(data);
      };
      fetchBanners();
    }
  }, [sectionId]);

  useEffect(() => {
    const updateConstraints = () => {
      if (carouselRef.current && trackRef.current) {
        const maxDrag = trackRef.current.scrollWidth - carouselRef.current.offsetWidth;
        setDragConstraints(Math.max(0, maxDrag));
      }
    };

    updateConstraints();

    const observer = new ResizeObserver(updateConstraints);
    if (carouselRef.current) observer.observe(carouselRef.current);
    if (trackRef.current) observer.observe(trackRef.current);

    window.addEventListener('resize', updateConstraints);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateConstraints);
    };
  }, [banners]);

  if (!sectionId || banners.length === 0) return null;

  return (
    <section className="w-full py-10 sm:py-16 md:py-24 relative z-20 overflow-hidden">
      <Container>
        {/* هدر */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 md:mb-12 gap-3 md:gap-4">
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-black/40 font-semibold mb-1.5 sm:mb-2 block">
              {category}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif text-black leading-tight">
              {title}
            </h2>
          </div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-black/50 hidden md:block pointer-events-none shrink-0">
            Drag to explore &rarr;
          </div>
        </div>

        {/* اسلایدر */}
        <div ref={carouselRef} className="w-full overflow-hidden touch-pan-y" dir="ltr">
          <motion.div
            ref={trackRef}
            drag={dragConstraints > 0 ? 'x' : false}
            dragConstraints={{ right: 0, left: -dragConstraints }}
            dragElastic={0.15}
            onDragStart={() => {
              isDraggingRef.current = true;
            }}
            onDragEnd={() => {
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 80);
            }}
            className="flex gap-3.5 sm:gap-5 md:gap-6 pb-4 sm:pb-6 md:pb-8 cursor-grab active:cursor-grabbing w-fit pr-2"
          >
            {banners.map((banner) => {
              const targetLink = banner.target_link?.trim() || '#';
              const hasValidLink = targetLink !== '#';

              return (
                <motion.div
                  key={banner.id}
                  className="shrink-0 w-[82vw] sm:w-[380px] md:w-[460px] lg:w-[500px] aspect-[16/10] sm:aspect-[16/9] relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group bg-zinc-950 isolate translate-z-0 select-none"
                  whileHover={{ scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                >
                  <Link
                    href={targetLink}
                    onClick={(e) => {
                      if (isDraggingRef.current || !hasValidLink) {
                        e.preventDefault();
                      }
                    }}
                    className="absolute inset-0 z-20"
                    draggable={false}
                  >
                    <span className="sr-only">
                      {banner.title ? `View ${banner.title}` : 'مشاهده بوتیک'}
                    </span>
                  </Link>

                  {banner.image_url ? (
                    <img
                      src={banner.image_url}
                      alt={banner.title || 'Boutique'}
                      className="absolute inset-0 w-full h-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-45 pointer-events-none"
                      draggable={false}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900 text-white/15 pointer-events-none">
                      <Store size={36} strokeWidth={1.5} />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                  <div className="absolute inset-0 p-5 sm:p-6 md:p-8 flex flex-col justify-end pointer-events-none z-10">
                    <div className="transform translate-y-0 lg:translate-y-3 lg:group-hover:translate-y-0 transition-transform duration-500">
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2.5 sm:mb-4 uppercase tracking-tight leading-tight line-clamp-2">
                        {banner.title || 'Featured'}
                      </h3>
                      <span className="text-[11px] sm:text-xs text-white/90 group-hover:text-white uppercase tracking-widest inline-flex items-center gap-2 font-bold transition-colors">
                        <span>Enter Boutique</span>
                        <ArrowRight
                          size={14}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default HorizontalBrandRow;