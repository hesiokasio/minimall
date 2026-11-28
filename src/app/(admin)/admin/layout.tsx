'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Building2,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  LayoutTemplate,
  Image as ImageIcon,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
  BarChart,
  Ticket,
  Bell,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '../../../utils/supabase/client';
import '../../globals.css';
import AdminSidebar from '../../../components/layout/AdminSidebar';

interface NavItem {
  href: string;
  label: string;
  icon: any;
  exact?: boolean;
  count?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const [counts, setCounts] = useState({
    malls: 0,
    stores: 0,
    products: 0,
    sections: 0,
    openTickets: 0,
    unreadTickets: 0,
  });
  const [unreadTicketsList, setUnreadTicketsList] = useState<any[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/login/admin');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile?.role !== 'admin') {
        router.replace('/login/admin');
      }
    };
    checkAuth();
  }, [router, supabase]);

  const fetchCountsAndAlerts = async () => {
    const [mallsRes, storesRes, productsRes, sectionsRes, openTicketsRes, unreadTicketsRes] =
      await Promise.all([
        supabase.from('malls').select('*', { count: 'exact', head: true }),
        supabase.from('stores').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('home_sections').select('*', { count: 'exact', head: true }),
        supabase
          .from('support_tickets')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'open'),
        supabase
          .from('support_tickets')
          .select('id, subject, reference, created_at', { count: 'exact' })
          .eq('is_read_by_admin', false)
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

    setCounts({
      malls: mallsRes.count || 0,
      stores: storesRes.count || 0,
      products: productsRes.count || 0,
      sections: sectionsRes.count || 0,
      openTickets: openTicketsRes.count || 0,
      unreadTickets: unreadTicketsRes.count || 0,
    });
    setUnreadTicketsList(unreadTicketsRes.data || []);
  };

  useEffect(() => {
    fetchCountsAndAlerts();

    const handleRefresh = () => fetchCountsAndAlerts();
    window.addEventListener('tickets-updated', handleRefresh);
    return () => window.removeEventListener('tickets-updated', handleRefresh);
  }, [pathname, supabase]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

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
    setUnreadTicketsList((prev) => prev.filter((t) => t.id !== ticketId));
    setCounts((prev) => ({ ...prev, unreadTickets: Math.max(0, prev.unreadTickets - 1) }));

    await supabase
      .from('support_tickets')
      .update({ is_read_by_admin: true })
      .eq('id', ticketId);
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Directory',
      items: [
        { href: '/admin', label: 'Overview', icon: Home, exact: true },
        { href: '/admin/malls', label: 'Malls', icon: Building2, count: counts.malls },
        { href: '/admin/stores', label: 'Stores & Vendors', icon: Store, count: counts.stores },
        { href: '/admin/analytics', label: 'Sales & Analytics', icon: BarChart },
        { href: '/admin/products', label: 'Products Catalog', icon: Package, count: counts.products },
        {
          href: '/admin/tickets',
          label: 'Support Tickets',
          icon: Ticket,
          count: counts.openTickets > 0 ? counts.openTickets : undefined,
        },
      ],
    },
    {
      title: 'Storefront CMS',
      items: [
        { href: '/admin/home-builder', label: 'Home Page Builder', icon: LayoutTemplate, count: counts.sections },
        { href: '/admin/banners', label: 'Campaign Banners', icon: ImageIcon },
      ],
    },
    {
      title: 'Commerce & Finance',
      items: [
        { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
        { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
      ],
    },
  ];

  const isActiveLink = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const getBreadcrumbTitle = () => {
    if (pathname === '/admin') return 'Overview';
    if (pathname.includes('/malls')) return 'Malls Directory';
    if (pathname.includes('/stores')) return 'Stores & Vendors';
    if (pathname.includes('/products')) return 'Products Catalog';
    if (pathname.includes('/home-builder')) return 'Home Page Builder';
    if (pathname.includes('/banners')) return 'Campaign Banners';
    if (pathname.includes('/orders')) return 'Orders';
    if (pathname.includes('/subscriptions')) return 'Subscriptions';
    if (pathname.includes('/analytics')) return 'Sales & Performance Analytics';
    if (pathname.includes('/tickets')) return 'Support Tickets';
    return 'Workspace';
  };

  return (
    <html lang="en" dir="ltr">
      <body className="h-[100dvh] bg-[#FAFAFA] text-zinc-900 flex flex-col md:flex-row font-sans antialiased selection:bg-zinc-900 selection:text-white overflow-hidden">
        <AdminSidebar navGroups={navGroups} />

        <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
          <header className="h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 shrink-0 z-20">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="md:hidden p-2 -ml-2 rounded-lg text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200/70 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-500 truncate">
                <span className="hidden sm:inline">Admin</span>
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
                  {counts.unreadTickets > 0 && (
                    <span
                      style={{ top: '-5px', right: '-5px' }}
                      className="absolute min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs"
                    >
                      {counts.unreadTickets > 9 ? '9+' : counts.unreadTickets}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-[-48px] sm:right-0 mt-2 w-[calc(100vw-2rem)] max-w-[340px] sm:w-80 bg-white border border-zinc-200/80 rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-900">Notifications</span>
                      {counts.unreadTickets > 0 && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/60">
                          {counts.unreadTickets} Unread
                        </span>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100">
                      {unreadTicketsList.length === 0 ? (
                        <div className="p-6 text-center">
                          <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                          <p className="text-xs font-medium text-zinc-700">All caught up!</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            No unread support tickets.
                          </p>
                        </div>
                      ) : (
                        unreadTicketsList.map((ticket) => (
                          <Link
                            key={ticket.id}
                            href="/admin/tickets"
                            onClick={() => markTicketAsRead(ticket.id)}
                            className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50 transition-colors"
                          >
                            <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                              <Ticket className="w-3.5 h-3.5 text-zinc-700" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-zinc-900 truncate">
                                {ticket.subject}
                              </p>
                              <p className="text-[10px] text-zinc-500 mt-0.5">
                                New ticket •{' '}
                                {new Date(ticket.created_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </p>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>

                    <Link
                      href="/admin/tickets"
                      onClick={() => setNotifOpen(false)}
                      className="block text-center py-2.5 text-[11px] font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-50 border-t border-zinc-100 transition-colors"
                    >
                      View all support tickets
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/"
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

        {/* Mobile Slide-Over Drawer با موشن نرم استاندارد */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-0 z-50 md:hidden flex transition-opacity duration-300 ${
            mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div
            className={`relative w-72 max-w-[82vw] bg-white h-full flex flex-col justify-between z-10 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {/* Header */}
            <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-200/70 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-sm">
                  M
                </div>
                <span className="text-sm font-semibold tracking-tight text-zinc-900">
                  MINIMALL OS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 -mr-1 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Links با سایز لمسی استاندارد */}
            <nav className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
              {navGroups.map((group, idx) => (
                <div key={idx} className="space-y-1">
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
                        onClick={() => setMobileMenuOpen(false)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          active
                            ? 'bg-zinc-900 text-white shadow-xs'
                            : 'text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-white' : 'text-zinc-500'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.count !== undefined && (
                          <span
                            className={`px-2 py-0.5 text-[11px] rounded-md tabular-nums ${
                              active
                                ? 'bg-zinc-800 text-zinc-200'
                                : 'bg-zinc-100 text-zinc-600'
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

            {/* Footer */}
            <div className="p-3 border-t border-zinc-200/70 shrink-0 bg-zinc-50/50">
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await supabase.auth.signOut();
                  router.replace('/login/admin');
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100/80 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}