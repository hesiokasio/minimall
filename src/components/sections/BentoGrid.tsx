import React from 'react';
import { ArrowRight } from 'lucide-react';
import Container from '../layout/Container';
import { createClient } from '../../utils/supabase/client';
import Link from 'next/link';

type BentoGridProps = {
  sectionId?: string;
};

export default async function BentoGrid({ sectionId }: BentoGridProps) {
  if (!sectionId) return null;

  const supabase = createClient();

  const { data: banners } = await supabase
    .from('home_section_items')
    .select('id, image_url, target_link, title')
    .eq('section_id', sectionId);

  if (!banners || banners.length === 0) return null;

  const banner1 = banners[0];
  const banner2 = banners[1];
  const banner3 = banners[2];
  const banner4 = banners[3];

  return (
    <section className="w-full py-10 sm:py-16 md:py-24 relative z-20 overflow-hidden">
      <Container>
        <div className="flex flex-col gap-6 sm:gap-8 md:gap-12">
          {/* هدر */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 px-1 sm:px-2">
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter text-black uppercase leading-[0.95]">
                CURATED <br />
                <span className="text-black/30">EDITIONS</span>
              </h2>
            </div>
            <p className="max-w-sm text-xs sm:text-sm text-black/60 leading-relaxed font-medium">
              Discover our meticulously selected editorial pieces. Interact with the canvas to
              explore hidden details and exclusive collections.
            </p>
          </div>

          {/* گرید نامتقارن: در موبایل و تبلت ۲ ستونه (حفظ حس Bento)، در دسکتاپ ۳ ستونه */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:auto-rows-[320px]">
            {/* ۱. کارت عمودی بلند (در موبایل تمام‌عرض، در دسکتاپ ستون چپ ۲ ردیفه) */}
            {banner1 && (
              <Link
                href={banner1.target_link || '#'}
                className={`${
                  !banner2 ? 'col-span-2 lg:col-span-3' : 'col-span-2 lg:col-span-1 lg:row-span-2'
                } h-[290px] sm:h-[360px] lg:h-auto relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group cursor-pointer block bg-[#f4f3f0] active:scale-[0.99] transition-transform`}
              >
                <img
                  src={banner1.image_url}
                  alt={banner1.title || 'Banner 1'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute bottom-5 sm:bottom-8 left-4 right-4 flex justify-center">
                  <span className="px-5 py-2.5 sm:px-6 sm:py-3 bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-full text-xs sm:text-sm transition-colors hover:bg-white/30">
                    + Explore Collection
                  </span>
                </div>
              </Link>
            )}

            {/* ۲. کارت کوچک (در موبایل کنار کارت ۳، در دسکتاپ بالا وسط) */}
            {banner2 && (
              <Link
                href={banner2.target_link || '#'}
                className={`${
                  !banner3 ? 'col-span-2 lg:col-span-2 h-[220px] sm:h-[260px]' : 'col-span-1 aspect-square sm:aspect-[4/3]'
                } lg:aspect-auto lg:h-auto relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group bg-[#f4f3f0] cursor-pointer block active:scale-[0.99] transition-transform`}
              >
                <img
                  src={banner2.image_url}
                  alt={banner2.title || 'Banner 2'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>
            )}

            {/* ۳. کارت کوچک (در موبایل کنار کارت ۲، در دسکتاپ بالا راست) */}
            {banner3 && (
              <Link
                href={banner3.target_link || '#'}
                className="col-span-1 aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-auto relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group bg-[#f4f3f0] cursor-pointer block active:scale-[0.99] transition-transform"
              >
                <img
                  src={banner3.image_url}
                  alt={banner3.title || 'Banner 3'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>
            )}

            {/* ۴. بنر عریض (در موبایل تمام‌عرض، در دسکتاپ پایین راست ۲ ستونه) */}
            {banner4 && (
              <Link
                href={banner4.target_link || '#'}
                className="col-span-2 lg:col-span-2 h-[230px] sm:h-[280px] lg:h-auto relative rounded-[1.25rem] sm:rounded-[1.5rem] md:rounded-[2rem] overflow-hidden group bg-[#111] flex flex-col justify-end cursor-pointer active:scale-[0.99] transition-transform"
              >
                <img
                  src={banner4.image_url}
                  alt={banner4.title || 'Banner 4'}
                  className="absolute inset-0 w-full h-full object-cover opacity-65 transition-transform duration-1000 group-hover:scale-105 group-hover:opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-black/30 to-transparent opacity-85" />
                <div className="relative z-10 p-5 sm:p-8 md:p-10">
                  <span className="uppercase text-[9px] md:text-[10px] tracking-widest text-white/65 mb-1.5 sm:mb-2 block font-bold">
                    Featured Campaign
                  </span>
                  <h3 className="text-2xl sm:text-3xl md:text-5xl font-black text-white mb-4 sm:mb-6 tracking-tighter leading-[0.95]">
                    NEW <br /> COLLECTION
                  </h3>
                  <span className="text-[10px] md:text-xs text-white uppercase tracking-widest flex items-center gap-2 hover:text-white/75 transition-colors border-b border-white/30 pb-1.5 w-fit font-bold">
                    Discover <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}