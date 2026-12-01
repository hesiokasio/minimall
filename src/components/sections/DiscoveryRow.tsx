'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Package } from 'lucide-react';
import Link from 'next/link';
import Container from '../layout/Container';
import { createClient } from '../../utils/supabase/client';

interface DiscoveryRowProps {
  title?: string;
  subtitle?: string;
  sectionId?: string;
  viewAllHref?: string;
}

interface CarouselItem {
  id: string;
  name: string;
  image: string;
  href: string;
  price?: number | null;
  originalPrice?: number | null;
  discountPercent?: number | null;
  isCustom?: boolean;
}

const DiscoveryRow = ({
  title = 'Fresh Drops',
  subtitle = 'CURATED SELECTION',
  sectionId,
  viewAllHref,
}: DiscoveryRowProps) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const [dragConstraints, setDragConstraints] = useState(0);
  const [items, setItems] = useState<CarouselItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchItems() {
      setIsLoading(true);
      try {
        // ۱. اگر sectionId داریم، اول آیتم‌های دستی ثبت‌شده در Home Page Builder را چک می‌کنیم
        if (sectionId) {
          const { data: sectionItems } = await supabase
            .from('home_section_items')
            .select('id, title, image_url, target_link, price')
            .eq('section_id', sectionId);

          if (sectionItems && sectionItems.length > 0) {
            const formattedCustom: CarouselItem[] = sectionItems.map((item: any) => {
              const numericPrice =
                item.price !== null &&
                item.price !== undefined &&
                String(item.price).trim() !== ''
                  ? Number(String(item.price).replace(/[^0-9.]/g, ''))
                  : null;

              return {
                id: String(item.id),
                name: item.title || '',
                image: item.image_url || '',
                href: item.target_link?.trim() || '#',
                price:
                  numericPrice !== null && !Number.isNaN(numericPrice)
                    ? numericPrice
                    : null,
                originalPrice: null,
                discountPercent: null,
                isCustom: true,
              };
            });
            setItems(formattedCustom);
            setIsLoading(false);
            return;
          }
        }

        // ۲. اگر آیتم دستی ثبت نشده بود، آخرین محصولات واقعی دیتابیس را می‌آوریم
        const { data: productsData } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        if (productsData) {
          const formattedProducts: CarouselItem[] = productsData.map((product: any) => {
            const basePrice =
              product.price !== null && product.price !== undefined
                ? Number(product.price)
                : null;
            const comparePrice =
              product.compare_at_price || product.original_price
                ? Number(product.compare_at_price || product.original_price)
                : null;
            const explicitDiscount =
              product.discount_percent || product.discount
                ? Number(product.discount_percent || product.discount)
                : null;

            let finalPrice = basePrice;
            let originalPrice: number | null = null;
            let discountPercent: number | null = null;

            if (comparePrice && basePrice && comparePrice > basePrice) {
              originalPrice = comparePrice;
              discountPercent = Math.round(((comparePrice - basePrice) / comparePrice) * 100);
            } else if (explicitDiscount && explicitDiscount > 0 && basePrice) {
              originalPrice = basePrice;
              finalPrice = Math.round(basePrice * (1 - explicitDiscount / 100));
              discountPercent = explicitDiscount;
            }

            return {
              id: String(product.id),
              name: product.name || 'Unnamed Product',
              image: product.image_url || product.image || product.images?.[0] || '',
              href: `/product/${product.id}`,
              price: finalPrice,
              originalPrice,
              discountPercent,
              isCustom: false,
            };
          });
          setItems(formattedProducts);
        }
      } catch (err) {
        console.error('Error fetching DiscoveryRow items:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchItems();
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
  }, [items]);

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-10 sm:py-12">
        <Loader2 className="animate-spin text-zinc-300" size={28} />
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="w-full py-7 sm:py-9 md:py-11 border-b border-black/[0.06] relative z-20 overflow-hidden">
      <Container>
        {/* هدر هماهنگ با ردیف فروشگاه‌ها در صفحه مال */}
        <div className="mb-4 sm:mb-5 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-black uppercase tracking-tight text-black truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-black/40 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>

          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-black/45 hover:text-black transition-colors shrink-0 pb-0.5"
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>

        {/* ردیف اسکرول افقی کارت‌ها */}
        <div ref={carouselRef} className="w-full overflow-hidden touch-pan-y" dir="ltr">
          <motion.div
            ref={trackRef}
            drag={dragConstraints > 0 ? 'x' : false}
            dragConstraints={{ right: 0, left: -dragConstraints }}
            dragElastic={0.12}
            onDragStart={() => {
              isDraggingRef.current = true;
            }}
            onDragEnd={() => {
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 80);
            }}
            className="flex gap-3 sm:gap-4 md:gap-5 pb-2 cursor-grab active:cursor-grabbing w-fit pr-2"
          >
            {items.map((item) => {
              const hasDiscount = Boolean(
                item.discountPercent && item.discountPercent > 0 && item.originalPrice
              );

              return (
                <Link
                  href={item.href}
                  key={item.id}
                  onClick={(e) => {
                    if (isDraggingRef.current || item.href === '#') {
                      e.preventDefault();
                    }
                  }}
                  draggable={false}
                  className="shrink-0 w-[160px] sm:w-[185px] md:w-[210px] block cursor-pointer group select-none"
                >
                  <div className="flex flex-col">
                    {/* باکس تصویر با پس‌زمینه کرم-سنگی مشابه صفحه مال */}
                    <div className="relative w-full aspect-square rounded-[1.25rem] overflow-hidden bg-[#EAE8E3] border border-black/[0.04] mb-2.5 isolate">
                      {hasDiscount && (
                        <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold tracking-tight tabular-nums shadow-xs">
                          -{item.discountPercent}%
                        </span>
                      )}

                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-black/20">
                          <Package size={28} strokeWidth={1.5} />
                        </div>
                      )}
                    </div>

                    {/* اطلاعات محصول: چپ‌چین، تمیز و مینیمال مشابه صفحه مال */}
                    <div className="px-0.5 space-y-0.5 text-left" dir="ltr">
                      {item.name && (
                        <h3 className="text-xs sm:text-[13px] font-semibold text-zinc-900 truncate leading-snug group-hover:text-black">
                          {item.name}
                        </h3>
                      )}

                      {item.price !== null &&
                        item.price !== undefined &&
                        !Number.isNaN(item.price) && (
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span
                              className={`text-xs sm:text-[13px] font-bold ${
                                hasDiscount ? 'text-rose-600' : 'text-zinc-900'
                              }`}
                            >
                              {item.price.toLocaleString('en-US')} تومان
                            </span>

                            {hasDiscount && item.originalPrice && (
                              <span className="text-[11px] text-zinc-400 line-through">
                                {item.originalPrice.toLocaleString('en-US')}
                              </span>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default DiscoveryRow;