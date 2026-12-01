'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Menu, User, LogOut, X, Home, Store } from 'lucide-react';
import CartDrawer from './CartDrawer';
import Container from './Container';

import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { createClient } from '../../utils/supabase/client';

const Navbar = () => {
  const supabase = createClient();
  const { isCartOpen, openCart, closeCart, cartItems } = useCart();

  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user || null);
      setLoadingUser(false);
    };
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  // قفل کردن اسکرول صفحه هنگام باز بودن منوی موبایل
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await supabase.auth.signOut();
    setUser(null);
    window.location.reload();
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <nav className="w-full h-16 sm:h-20 border-b border-black/5 bg-white/85 backdrop-blur-md sticky top-0 z-50 flex items-center">
        <Container className="flex items-center justify-between gap-2 w-full">
          {/* سمت چپ: منو + آیکون سرچ موبایل */}
          <div className="flex items-center gap-1 sm:gap-4 flex-1 min-w-0">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-9 h-9 sm:w-auto sm:h-auto -ml-1.5 sm:ml-0 flex items-center justify-center sm:justify-start gap-2 rounded-full sm:rounded-none hover:bg-black/5 sm:hover:bg-transparent sm:hover:opacity-70 transition-all cursor-pointer"
            >
              <Menu size={20} />
              <span className="text-sm font-semibold tracking-widest uppercase hidden md:block">
                Menu
              </span>
            </button>

            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors cursor-pointer text-zinc-700"
            >
              {isSearchOpen ? <X size={18} /> : <Search size={18} />}
            </button>
          </div>

          {/* وسط: لوگو */}
          <div className="shrink-0 flex justify-center">
            <Link
              href="/"
              className="text-xl sm:text-2xl font-black tracking-tighter text-zinc-950 select-none"
            >
              MINIMALL
            </Link>
          </div>

          {/* سمت راست: سرچ دسکتاپ، پروفایل/ورود و سبد خرید */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-1 justify-end min-w-0">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsSearchOpen((prev) => !prev)}
              className="hidden md:flex items-center gap-3 bg-black/[0.03] hover:bg-black/[0.06] border border-black/5 px-4 py-2 rounded-full transition-colors cursor-pointer"
            >
              <Search size={16} />
              <span className="text-[10px] font-mono text-black/40">Search...</span>
            </button>

            {/* بخش مدیریت ورود مشتری در هدر */}
            {!loadingUser &&
              (user ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 px-3 py-1.5 rounded-full border border-zinc-200/60">
                    <User size={14} className="text-zinc-500" />
                    <span className="max-w-[100px] truncate">{user.email?.split('@')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="w-9 h-9 flex items-center justify-center hover:bg-black/5 rounded-full transition-colors text-zinc-600 hover:text-rose-600 cursor-pointer"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login/storefront"
                  className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase px-3 sm:px-4 py-1.5 sm:py-2 bg-black text-white hover:bg-zinc-800 rounded-full transition-colors shrink-0 whitespace-nowrap"
                >
                  Sign In
                </Link>
              ))}

            {/* دکمه سبد خریدِ داینامیک و انیمیشن‌دار */}
            <button
              type="button"
              suppressHydrationWarning
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center hover:bg-black/5 rounded-full transition-colors cursor-pointer group shrink-0"
            >
              <ShoppingBag
                size={20}
                className="text-[#222222] group-hover:scale-110 transition-transform"
              />

              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full tabular-nums"
                  >
                    {totalItems > 99 ? '99+' : totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </Container>
      </nav>

      {/* نوار جستجوی کشویی زیر هدر */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            className="w-full bg-white/95 backdrop-blur-md border-b border-black/5 sticky top-16 sm:top-20 z-40 overflow-hidden"
          >
            <Container className="py-3">
              <div className="relative flex items-center max-w-2xl mx-auto">
                <Search size={16} className="absolute left-3.5 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search malls, boutiques, or products..."
                  className="w-full h-10 pl-10 pr-10 text-sm bg-zinc-100/80 border border-zinc-200/80 rounded-full focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>

      {/* منوی کشویی موبایل و دسکتاپ */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-[100] flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className="relative w-72 max-w-[82vw] bg-white h-full z-10 shadow-2xl flex flex-col justify-between"
            >
              {/* هدر منو */}
              <div className="h-16 sm:h-20 px-5 border-b border-zinc-100 flex items-center justify-between shrink-0">
                <span className="text-lg font-black tracking-tighter text-zinc-950">
                  MINIMALL
                </span>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 -mr-2 rounded-full text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* لینک‌های منو */}
              <div className="flex-1 overflow-y-auto py-5 px-4 space-y-1.5">
                <Link
                  href="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors"
                >
                  <Home size={18} className="text-zinc-500" />
                  <span>Home</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    openCart();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag size={18} className="text-zinc-500" />
                    <span>Shopping Bag</span>
                  </span>
                  {totalItems > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold bg-zinc-900 text-white rounded-full tabular-nums">
                      {totalItems}
                    </span>
                  )}
                </button>

                <Link
                  href="/dashboard"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors"
                >
                  <Store size={18} className="text-zinc-500" />
                  <span>Vendor Portal</span>
                </Link>
              </div>

              {/* فوتر حساب کاربری */}
              <div className="p-4 border-t border-zinc-100 bg-zinc-50/60 shrink-0">
                {!loadingUser &&
                  (user ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 px-2">
                        <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                          {user.email?.[0]?.toUpperCase() || <User size={14} />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate">
                            {user.email?.split('@')[0]}
                          </div>
                          <div className="text-[11px] text-zinc-500 truncate">{user.email}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full h-10 flex items-center justify-center gap-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100/80 transition-colors cursor-pointer"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  ) : (
                    <Link
                      href="/login/storefront"
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full h-10 flex items-center justify-center rounded-xl bg-zinc-900 text-white text-xs font-semibold tracking-wider uppercase hover:bg-zinc-800 transition-colors"
                    >
                      Sign In
                    </Link>
                  ))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </>
  );
};

export default Navbar;