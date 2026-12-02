'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import VendorSidebar from '../../components/layout/VendorSidebar';
import {
  ExternalLink,
  ChevronRight,
  Menu,
  AlertCircle,
  Bell,
  CheckCircle2,
  MessageSquareReply,
} from 'lucide-react';
import '../globals.css';
import { createClient } from '../../utils/supabase/client';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [isSubscribed, setIsSubscribed] = useState<boolean | null>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [repliedTickets, setRepliedTickets] = useState<any[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const initVendorSession = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace('/login/vendor');
      return;
    }

    const [subRes, ticketsRes, storeRes] = await Promise.all([
      supabase
        .from('subscriptions')
        .select('status')
        .eq('vendor_id', user.id)
        .eq('status', 'active')
        .maybeSingle(),
      supabase
        .from('support_tickets')
        .select('id, subject, status, admin_reply, created_at')
        .eq('vendor_id', user.id)
        .not('admin_reply', 'is', null)
        .eq('is_read_by_vendor', false)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    setIsSubscribed(Boolean(subRes.data));
    setRepliedTickets(ticketsRes.data || []);
    setStoreId(storeRes.data?.id || null);
  };

  useEffect(() => {
    initVendorSession();

    const handleRefresh = () => initVendorSession();
    window.addEventListener('vendor-tickets-updated', handleRefresh);
    return () => window.removeEventListener('vendor-tickets-updated', handleRefresh);
  }, [pathname, router, supabase]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markTicketAsRead = async (ticketId: string) => {
    setNotifOpen(false);
    setRepliedTickets((prev) => prev.filter((t) => t.id !== ticketId));

    await supabase
      .from('support_tickets')
      .update({ is_read_by_vendor: true })
      .eq('id', ticketId);
  };

  const getBreadcrumbTitle = () => {
    if (!pathname || pathname === '/dashboard') return 'Overview';
    if (pathname.includes('/home-builder')) return 'Home Page Builder';
    if (pathname.includes('/products')) return 'Products';
    if (pathname.includes('/orders')) return 'Orders';
    if (pathname.includes('/inventory')) return 'Inventory';
    if (pathname.includes('/analytics')) return 'Sales & Analytics';
    if (pathname.includes('/earnings')) return 'Earnings & Payouts';
    if (pathname.includes('/settings')) return 'Store Settings';
    if (pathname.includes('/billing')) return 'Billing & Plans';
    if (pathname.includes('/support') || pathname.includes('/tickets')) return 'Help & Support';
    if (pathname.includes('/kyc')) return 'KYC Verification';
    return 'Overview';
  };

  return (
    <html lang="en">
      <body>
        <div className="flex h-[100dvh] bg-[#FAFAFA] overflow-hidden font-sans antialiased text-zinc-900">
          <VendorSidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
            {isSubscribed === false && (
              <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 sm:px-6 sm:py-2.5 flex items-center justify-center gap-2 z-30 shrink-0 transition-all duration-300">
                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
                <p className="text-amber-800 text-[11px] sm:text-xs font-medium text-center leading-snug">
                  <span className="hidden sm:inline">
                    Your store is currently offline and hidden from customers. To activate and start selling,{' '}
                  </span>
                  <span className="sm:hidden">Store offline. </span>
                  <Link
                    href="/dashboard/billing"
                    className="font-bold underline text-amber-900 hover:text-amber-700 transition-colors"
                  >
                    upgrade your subscription
                  </Link>
                  .
                </p>
              </div>
            )}

            <header className="h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 shrink-0 z-20">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open menu"
                  className="md:hidden p-2 -ml-2 rounded-lg text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200/70 transition-colors"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-500 truncate">
                  <span className="hidden sm:inline">Dashboard</span>
                  <ChevronRight className="hidden sm:block w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="text-zinc-900 font-semibold truncate text-sm">
                    {getBreadcrumbTitle()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setNotifOpen((prev) => !prev)}
                    title="Notifications"
                    aria-label="Notifications"
                    className="relative w-9 h-9 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 flex items-center justify-center text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Bell className="w-4 h-4 shrink-0" />
                    {repliedTickets.length > 0 && (
                      <span
                        style={{ top: '-5px', right: '-5px' }}
                        className="absolute min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs"
                      >
                        {repliedTickets.length > 9 ? '9+' : repliedTickets.length}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-[-48px] sm:right-0 mt-2 w-[calc(100vw-2rem)] max-w-[340px] sm:w-80 bg-white border border-zinc-200/80 rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">Notifications</span>
                        {repliedTickets.length > 0 && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/60">
                            {repliedTickets.length}{' '}
                            {repliedTickets.length === 1 ? 'Reply' : 'Replies'}
                          </span>
                        )}
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100">
                        {repliedTickets.length === 0 ? (
                          <div className="p-6 text-center">
                            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                            <p className="text-xs font-medium text-zinc-700">All caught up!</p>
                            <p className="text-[11px] text-zinc-400 mt-0.5">
                              No new support replies.
                            </p>
                          </div>
                        ) : (
                          repliedTickets.map((ticket) => (
                            <Link
                              key={ticket.id}
                              href="/dashboard/support"
                              onClick={() => markTicketAsRead(ticket.id)}
                              className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50 transition-colors"
                            >
                              <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                                <MessageSquareReply className="w-3.5 h-3.5 text-zinc-700" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-zinc-900 truncate">
                                  {ticket.subject}
                                </p>
                                <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                                  Admin replied: {ticket.admin_reply}
                                </p>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>

                      <Link
                        href="/dashboard/support"
                        onClick={() => setNotifOpen(false)}
                        className="block text-center py-2.5 text-[11px] font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-50 border-t border-zinc-100 transition-colors"
                      >
                        View all support tickets
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href={storeId ? `/store/${storeId}` : '/'}
                  target="_blank"
                  title="Live Storefront"
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-all shadow-2xs"
                >
                  <span className="hidden sm:inline">Live Storefront</span>
                  <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-zinc-500" />
                </Link>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}