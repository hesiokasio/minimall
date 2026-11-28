'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home, Building2, Store, Package, ShoppingCart, CreditCard,
  LayoutTemplate, Image as ImageIcon, Menu, X,
  ChevronRight, ExternalLink, BarChart, Ticket, Bell, LogOut, CheckCircle2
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
      const { data: { session } } = await supabase.auth.getSession();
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
      <body className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col md:flex-row font-sans antialiased selection:bg-zinc-900 selection:text-white overflow-hidden">
        <AdminSidebar navGroups={navGroups} />

        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
          <header className="h-16 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 shrink-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 -ml-2 rounded-lg text-zinc-600 hover:bg-zinc-100"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-500 truncate">
                <span>Admin</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="text-zinc-900 font-semibold truncate">{getBreadcrumbTitle()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  title="Notifications"
                  className="relative w-9 h-9 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 flex items-center justify-center text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer shadow-2xs"
                >
                  <Bell className="w-4 h-4" />
                  {counts.unreadTickets > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {counts.unreadTickets > 9 ? '9+' : counts.unreadTickets}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-zinc-200/80 rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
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
                          <p className="text-[11px] text-zinc-400 mt-0.5">No unread support tickets.</p>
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 h-9 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-all shadow-2xs"
              >
                <span className="hidden sm:inline">Live Storefront</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
              </Link>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 max-w-[80vw] bg-white h-full p-4 flex flex-col justify-between z-10 overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                  <span className="font-semibold text-sm">MINIMALL OS</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-zinc-500">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="mt-4 space-y-4">
                  {navGroups.map((group, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 px-2">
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
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium ${
                              active ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4" />
                              <span>{item.label}</span>
                            </div>
                            {item.count !== undefined && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${active ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
                                {item.count}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  router.replace('/login/admin');
                }}
                className="mt-6 w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors border-t border-zinc-100 pt-4"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </body>
    </html>
  );
}