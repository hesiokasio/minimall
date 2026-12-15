'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Plus,
  Image as ImageIcon,
  Store as StoreIcon,
} from 'lucide-react';
import { Store, Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { StoreStatusResult } from '../../utils/storeStatus';

interface StoreRowProps {
  store: Store & { status?: StoreStatusResult };
}

function ProductCard({
  product,
  isDraggingRef,
}: {
  product: Product & {
    discount_percent?: number;
    discount_price?: number | null;
    image_url?: string;
  };
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const { addToCart, openCart } = useCart();

  const imgSrc = product.image || product.image_url || '';

  // محاسبه تخفیف
  const originalPrice = Number(product.price) || 0;
  const discountPercent = Number(product.discount_percent) || 0;
  const hasDiscount =
    discountPercent > 0 ||
    Boolean(product.discount_price && Number(product.discount_price) < originalPrice);

  const finalPrice = product.discount_price
    ? Number(product.discount_price)
    : discountPercent > 0
      ? Math.round(originalPrice * (1 - discountPercent / 100))
      : originalPrice;

  const calculatedPercent =
    discountPercent > 0
      ? discountPercent
      : hasDiscount && originalPrice > 0
        ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
        : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: `${product.id}-default`,
      productId: product.id,
      name: product.name,
      price: String(finalPrice),
      image: imgSrc,
      size: 'Free Size',
      quantity: 1,
    });
    openCart();
  };

  return (
    <Link
      href={`/product/${product.id}`}
      draggable={false}
      onClick={(e) => {
        if (isDraggingRef.current) e.preventDefault();
      }}
      className="shrink-0 w-[138px] sm:w-[155px] md:w-[170px] flex flex-col group select-none cursor-pointer"
    >
      <div className="w-full flex flex-col">
        {/* قاب عکس با نسبت مربع فشرده */}
        <div className="w-full aspect-square relative rounded-xl md:rounded-2xl overflow-hidden bg-[#EAE8E3] border border-black/[0.04] transition-all duration-500 ease-out group-hover:shadow-[0_12px_24px_-10px_rgba(0,0,0,0.08)] isolate">
          {/* بج درصد تخفیف روی عکس */}
          {hasDiscount && calculatedPercent > 0 && (
            <div className="absolute top-2 left-2 z-20 bg-rose-600 text-white text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm tracking-tight tabular-nums">
              -{calculatedPercent}%
            </div>
          )}

          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 pointer-events-none will-change-transform transform-gpu"
              draggable={false}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#EAE8E3] opacity-50 group-hover:opacity-80 transition-opacity duration-500">
              <ImageIcon size={28} strokeWidth={1.5} className="text-black/20" />
            </div>
          )}

          {/* دکمه اکشن سریع: در موبایل و تبلت همیشه قابل لمس، در دسکتاپ روی هاور */}
          <div className="absolute bottom-2 right-2 z-20">
            <button
              type="button"
              onClick={handleQuickAdd}
              title="Quick Add"
              aria-label={`Quick add ${product.name}`}
              className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center shadow-md hover:bg-black/85 active:scale-90 transition-all duration-200 opacity-100 scale-100 lg:opacity-0 lg:scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 pointer-events-auto cursor-pointer"
            >
              <Plus size={13} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* اطلاعات محصول و قیمت با تخفیف */}
        <div className="mt-2 px-0.5 flex flex-col gap-0.5 min-w-0">
          <h4 className="text-black/90 text-[11px] sm:text-xs font-medium tracking-tight truncate group-hover:text-black transition-colors">
            {product.name}
          </h4>

          <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
            <span
              className={`font-semibold text-xs leading-tight ${
                hasDiscount ? 'text-rose-600' : 'text-black/85'
              }`}
            >
              {finalPrice.toLocaleString()} تومان
            </span>
            {hasDiscount && (
              <span className="text-black/35 line-through text-[10px] leading-tight">
                {originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function StoreRow({ store }: StoreRowProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const [dragConstraints, setDragConstraints] = useState(0);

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
  }, [store]);

  const status = store.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="w-full py-4 pl-4 sm:pl-6 md:py-5 md:pl-12 lg:pl-20 border-b border-black/[0.05] relative z-10 overflow-hidden"
    >
      {/* هدر فشرده و شیک فروشگاه */}
      <div className="mb-3 pr-4 sm:pr-6 md:pr-12 lg:pr-20 flex justify-between items-center gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
          <Link href={`/store/${store.id}`} className="flex items-center gap-3 group min-w-0">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="h-7 md:h-9 w-auto object-contain mix-blend-multiply shrink-0"
                draggable={false}
              />
            ) : (
              <div className="flex flex-col justify-center min-w-0">
                <h3 className="text-base md:text-xl font-bold uppercase tracking-tighter text-black leading-none mb-1.5 truncate group-hover:opacity-75 transition-opacity">
                  {store.name}
                </h3>
                <p className="text-black/45 text-[8px] md:text-[8.5px] tracking-[0.2em] uppercase leading-none truncate">
                  {store.tagline || 'Verified Store'}
                </p>
              </div>
            )}
          </Link>

          {/* وضعیت باز/بسته بودن و ساعت کاری کنار اسم و لوگو */}
          {status && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-mono uppercase font-semibold border shrink-0 ${
                  status.isOpen
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    : 'bg-rose-50 text-rose-700 border-rose-200/80'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    status.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span>{status.label}</span>
              </span>

              {status.hoursText && (
                <span className="inline-flex items-center gap-1 text-[10px] md:text-[11px] text-black/50 font-medium truncate">
                  <Clock className="w-3 h-3 text-black/35 shrink-0" />
                  <span className="truncate">{status.hoursText}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <Link
          href={`/store/${store.id}`}
          className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[9px] text-black/45 hover:text-black uppercase tracking-[0.16em] transition-colors shrink-0 py-1"
        >
          <span>View All</span>
          <ArrowRight size={11} />
        </Link>
      </div>

      {/* اسکرولر افقی */}
      <div ref={carouselRef} className="overflow-hidden touch-pan-y" dir="ltr">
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
          className="flex gap-3 sm:gap-3.5 md:gap-4 pb-2 pr-4 sm:pr-6 md:pr-12 lg:pr-20 items-start w-fit cursor-grab active:cursor-grabbing"
        >
          {/* ۱. کاور ورودی برند */}
          <Link
            href={`/store/${store.id}`}
            draggable={false}
            onClick={(e) => {
              if (isDraggingRef.current) e.preventDefault();
            }}
            className="shrink-0 w-[150px] sm:w-[180px] md:w-[200px] aspect-square relative rounded-xl md:rounded-2xl overflow-hidden group isolate bg-black shadow-[0_8px_20px_-8px_rgba(0,0,0,0.18)] flex items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] select-none"
          >
            {store.coverImage ? (
              <>
                <img
                  src={store.coverImage}
                  alt={store.name}
                  className="w-full h-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105 pointer-events-none will-change-transform transform-gpu"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-40 group-hover:opacity-60 transition-opacity duration-300 px-3 text-center">
                <StoreIcon size={30} strokeWidth={1} className="text-white mb-2" />
                <span className="text-[10px] text-white/70 font-mono uppercase tracking-widest truncate max-w-full">
                  {store.name}
                </span>
              </div>
            )}

            <div className="absolute inset-0 p-3 md:p-3.5 flex flex-col justify-end pointer-events-none z-10">
              <span className="text-[7px] md:text-[8px] uppercase tracking-[0.2em] text-white/60 mb-1 font-medium">
                Showcase
              </span>
              <span className="px-3 py-1.5 bg-white text-black text-[8px] md:text-[9px] tracking-widest uppercase rounded-full font-semibold inline-flex items-center justify-center gap-1.5 transition-all group-hover:bg-white/90 w-fit shadow-sm">
                Enter
              </span>
            </div>
          </Link>

          {/* ۲. کارت‌های محصولات */}
          {store.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isDraggingRef={isDraggingRef}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}