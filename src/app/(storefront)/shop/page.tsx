'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, ArrowLeft, Loader2, Tag, Eye } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '../../../utils/supabase/client';
import { useCart } from '../../../context/CartContext';
import CartDrawer from '../../../components/layout/CartDrawer';

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isCartOpen, openCart, closeCart, cartItems } = useCart();

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const fetchPublishedProducts = async () => {
      setIsLoading(true);
      const supabase = createClient();

      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (data) {
        setProducts(data);
      }
      setIsLoading(false);
    };

    fetchPublishedProducts();
  }, []);

  return (
    <main className="min-h-screen bg-[#f4f3f0] text-[#1a1a1a]">
      {/* هدر چسبان هماهنگ با موبایل و دسکتاپ */}
      <header className="bg-white/85 backdrop-blur-md sticky top-0 z-40 border-b border-black/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href="/"
              aria-label="Back to home"
              className="w-9 h-9 -ml-1.5 flex items-center justify-center hover:bg-black/5 active:bg-black/10 rounded-full transition-colors shrink-0"
            >
              <ArrowLeft size={20} />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold tracking-tight truncate">
                پرومر (Promer)
              </h1>
              <p className="text-[10px] sm:text-xs text-black/50 uppercase tracking-widest font-mono mt-0.5 truncate">
                Official Store
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-black/5 active:bg-black/10 rounded-full transition-colors shrink-0"
          >
            <ShoppingBag size={21} />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full tabular-nums">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
        <div className="mb-6 sm:mb-10 flex flex-col items-center md:items-start text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2 sm:mb-3">
            Latest Products
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-black/60 max-w-md leading-relaxed">
            با کیفیت‌ترین متریال‌های ساختمانی و پودرهای بندکشی الاستومری را مستقیماً از پرومر تهیه
            کنید.
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 sm:py-32">
            <Loader2 className="animate-spin text-black/20 mb-4" size={36} />
            <p className="text-xs sm:text-sm font-medium text-black/50 tracking-widest uppercase">
              Loading Storefront...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 sm:py-32 px-6 bg-white rounded-2xl sm:rounded-3xl border border-black/5 shadow-sm text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-black/5 rounded-full flex items-center justify-center mb-5 text-black/30">
              <Tag size={28} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">فروشگاه فعلاً خالی است</h3>
            <p className="text-xs sm:text-sm text-black/50 max-w-sm leading-relaxed">
              در حال حاضر محصولی برای نمایش وجود ندارد. لطفاً بعداً سر بزنید.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
            {products.map((product, index) => {
              const imgSrc =
                (Array.isArray(product.images) && product.images[0]) ||
                product.image_url ||
                product.image ||
                '';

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

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3) }}
                  className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-black/[0.04] shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] active:scale-[0.99] transition-all duration-300 group"
                >
                  <Link href={`/product/${product.id}`} className="flex flex-col h-full">
                    <div className="aspect-square sm:aspect-[4/5] w-full bg-[#EAE8E3]/60 relative overflow-hidden isolate">
                      {hasDiscount && calculatedPercent > 0 && (
                        <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-xs font-bold tabular-nums shadow-xs">
                          -{calculatedPercent}%
                        </span>
                      )}

                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={product.name}
                          className="w-full h-full object-cover mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-black/15">
                          <Tag size={36} />
                        </div>
                      )}

                      <div className="hidden lg:block absolute inset-x-4 bottom-4 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="w-full bg-black/90 backdrop-blur-md text-white py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl">
                          <Eye size={15} /> مشاهده جزئیات و خرید
                        </div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 md:p-5 flex-1 flex flex-col justify-between gap-2.5">
                      <h3
                        className="font-bold text-xs sm:text-sm md:text-base leading-snug group-hover:text-black/70 transition-colors line-clamp-2"
                        dir="rtl"
                      >
                        {product.name}
                      </h3>

                      <div
                        className="mt-auto flex flex-col items-end tabular-nums"
                        dir="rtl"
                      >
                        {hasDiscount && (
                          <span className="text-[10px] sm:text-xs text-black/35 line-through">
                            {originalPrice.toLocaleString()}
                          </span>
                        )}
                        <span
                          className={`font-black text-sm sm:text-base md:text-lg ${
                            hasDiscount ? 'text-rose-600' : 'text-black'
                          }`}
                        >
                          {finalPrice.toLocaleString()}{' '}
                          <span className="text-[10px] sm:text-xs text-black/50 font-medium mr-0.5">
                            تومان
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </main>
  );
}