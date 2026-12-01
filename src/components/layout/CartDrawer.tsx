'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartDrawer = ({ isOpen, onClose }: CartDrawerProps) => {
  const { cartItems, removeFromCart } = useCart();

  // قفل کردن اسکرول صفحه زیرین و بستن با دکمه Escape
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const calculateSubtotal = () => {
    const total = cartItems.reduce((acc, item) => {
      const priceNumber =
        typeof item.price === 'number'
          ? item.price
          : parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 0;

      return acc + priceNumber * item.quantity;
    }, 0);

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(total);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* پس‌زمینه تاریک */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-[100] cursor-pointer"
          />

          {/* پنل کشویی */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="fixed top-0 right-0 w-full max-w-[420px] h-[100dvh] bg-white z-[101] shadow-2xl flex flex-col"
          >
            {/* هدر کشو */}
            <div className="flex items-center justify-between px-5 sm:px-6 h-16 sm:h-20 border-b border-black/5 shrink-0">
              <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2 text-[#222222]">
                <ShoppingBag size={20} />
                <span>Your Cart</span>
                {totalItems > 0 && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 tabular-nums">
                    {totalItems}
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="w-9 h-9 -mr-1.5 flex items-center justify-center hover:bg-black/5 active:bg-black/10 rounded-full transition-colors text-[#222222] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* محتوای سبد خرید */}
            <div className="flex-1 px-5 sm:px-6 py-5 sm:py-6 overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#717171] text-center">
                  <ShoppingBag size={44} className="mb-3.5 opacity-20" />
                  <p className="text-sm font-medium">Your cart is empty.</p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-black/5">
                  <AnimatePresence>
                    {cartItems.map((item) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        key={item.id}
                        className="flex gap-3.5 sm:gap-4 py-4 first:pt-0 last:pb-0 group"
                      >
                        <div className="w-20 h-24 bg-[#f4f3f0] rounded-xl overflow-hidden shrink-0 border border-black/[0.04]">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover mix-blend-multiply"
                          />
                        </div>

                        <div className="flex flex-col justify-between flex-1 min-w-0 py-0.5">
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-semibold text-sm sm:text-[15px] text-[#222222] leading-snug line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="w-8 h-8 -mt-1 -mr-1.5 flex items-center justify-center rounded-lg text-black/40 hover:text-rose-600 hover:bg-rose-50 active:bg-rose-100 transition-all lg:opacity-0 lg:group-hover:opacity-100 shrink-0 cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="space-y-1 mt-1.5">
                            <div className="text-[#717171] text-xs sm:text-sm flex items-center gap-1.5">
                              {item.size && <span>Size: {item.size}</span>}
                              {item.quantity > 1 && (
                                <span className="font-semibold text-black tabular-nums">
                                  (x{item.quantity})
                                </span>
                              )}
                            </div>
                            <div className="font-semibold text-sm sm:text-base text-[#222222] tabular-nums">
                              {item.price}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* فوتر */}
            {cartItems.length > 0 && (
              <div className="px-5 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-black/5 bg-white shrink-0">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-sm font-medium text-[#717171]">Subtotal</span>
                  <span className="font-bold text-lg sm:text-xl text-[#222222] tabular-nums">
                    {calculateSubtotal()}
                  </span>
                </div>
                <button
                  type="button"
                  className="w-full h-12 sm:h-14 bg-black text-white rounded-full font-semibold text-sm sm:text-base hover:bg-black/90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;