'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Package,
  ShoppingCart,
  Settings,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  CreditCard,
  LogOut,
  ChevronUp,
  X,
} from 'lucide-react';
import { createClient } from '../../utils/supabase/client';

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  count?: number;
  exact?: boolean;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

interface VendorSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function VendorSidebar({
  mobileOpen = false,
  onCloseMobile,
}: VendorSidebarProps) {
  const supabase = createClient();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [storeName, setStoreName] = useState('Vendor Shop');
  const [vendorEmail, setVendorEmail] = useState('');

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSidebarData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setVendorEmail(user.email || '');

        const { data: storeData } = await supabase
          .from('stores')
          .select('name')
          .eq('owner_id', user.id)
          .limit(1)
          .maybeSingle();

        if (storeData && storeData.name) {
          setStoreName(storeData.name);
        } else {
          const { data: newStore, error } = await supabase
            .from('stores')
            .insert([
              {
                owner_id: user.id,
                name: 'فروشگاه جدید',
                status: 'inactive',
              },
            ])
            .select('name')
            .single();

          if (newStore && !error) {
            setStoreName(newStore.name);
          }
        }
      }
    };

    fetchSidebarData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // بستن خودکار منوی موبایل هنگام تغییر مسیر
  useEffect(() => {
    if (mobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  }, [pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/login/vendor');
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Store Management',
      items: [
        { href: '/dashboard', label: 'Overview', icon: Home, exact: true },
        { href: '/dashboard/products', label: 'Products', icon: Package, count: 2 },
        { href: '/dashboard/orders', label: 'Orders', icon: ShoppingCart, count: 4 },
      ],
    },
    {
      title: 'Configuration & Support',
      items: [
        { href: '/dashboard/settings', label: 'Store Settings', icon: Settings },
        { href: '/dashboard/billing', label: 'Billing & Plans', icon: CreditCard },
        { href: '/dashboard/support', label: 'Help & Support', icon: HelpCircle },
      ],
    },
  ];

  const isActiveLink = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Desktop Sidebar (فقط در تبلت و دسکتاپ) */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-white border-r border-zinc-200/80 transition-all duration-200 select-none z-30 h-screen ${
          sidebarCollapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-200/70">
          <Link href="/dashboard" className="flex items-center gap-2.5 text-left focus:outline-none group">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-xs group-hover:bg-zinc-800 transition-colors shrink-0">
              {storeName.charAt(0).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden">
                <div className="text-sm font-semibold tracking-tight text-zinc-900 leading-none">
                  VENDOR PANEL
                </div>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-6 overflow-y-auto">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 px-2.5 mb-1.5">
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActiveLink(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? 'bg-zinc-900 text-white shadow-2xs'
                        : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-zinc-500'}`} />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!sidebarCollapsed && item.count !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] rounded-md tabular-nums ${
                          active ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-2.5 border-t border-zinc-200/70 space-y-2">
          <div className="relative" ref={profileMenuRef}>
            {profileMenuOpen && (
              <div
                className={`absolute bottom-full mb-2 bg-white border border-zinc-200/80 rounded-xl shadow-lg p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                  sidebarCollapsed ? 'left-0 w-48' : 'left-0 right-0'
                }`}
              >
                {sidebarCollapsed && (
                  <div className="px-2.5 py-2 border-b border-zinc-100 mb-1">
                    <p className="text-xs font-medium text-zinc-900 truncate">{storeName}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{vendorEmail}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full flex items-center gap-2 py-2 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              title={sidebarCollapsed ? storeName : undefined}
              className={`w-full rounded-lg border transition-colors cursor-pointer flex items-center ${
                profileMenuOpen
                  ? 'bg-zinc-100/80 border-zinc-300/80'
                  : 'bg-zinc-50 border-zinc-200/60 hover:bg-zinc-100/70 hover:border-zinc-300/70'
              } ${sidebarCollapsed ? 'p-1.5 justify-center' : 'p-2.5 gap-3 text-left'}`}
            >
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {storeName.charAt(0).toUpperCase()}
              </div>

              {!sidebarCollapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-zinc-900 truncate">{storeName}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{vendorEmail}</p>
                  </div>
                  <ChevronUp
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="w-full flex items-center justify-center gap-2 py-2 px-2.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!sidebarCollapsed && <span>Collapse Sidebar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer (فقط در موبایل) */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 md:hidden flex transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* پس‌زمینه تیره با محو شدن نرم */}
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          onClick={onCloseMobile}
        />

        {/* پنل منو با حرکت نرم و کشویی */}
        <div
          className={`relative w-72 max-w-[82vw] bg-white h-full flex flex-col justify-between z-10 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-200/70 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-sm">
                {storeName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold tracking-tight text-zinc-900">
                VENDOR PANEL
              </span>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-2 -mr-1 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Links با سایز لمسی استاندارد */}
          <nav className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 px-3 mb-2">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveLink(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? 'bg-zinc-900 text-white shadow-xs'
                          : 'text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-zinc-500'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.count !== undefined && (
                        <span
                          className={`px-2 py-0.5 text-[11px] rounded-md tabular-nums ${
                            active ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Footer: پروفایل و دکمه خروج */}
          <div className="p-3 border-t border-zinc-200/70 space-y-2 shrink-0 bg-zinc-50/50">
            <div className="flex items-center gap-3 px-2 py-1.5">
              <div className="w-9 h-9 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {storeName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-zinc-900 truncate">{storeName}</p>
                <p className="text-[11px] text-zinc-500 truncate">{vendorEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                handleSignOut();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100/80 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}