'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Loader2,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { createClient } from '../../../utils/supabase/client';

const StatusBadge = ({ status }: { status: string }) => {
  const configs: Record<string, any> = {
    pending: { bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, label: 'Pending' },
    processing: { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: Package, label: 'Processing' },
    shipped: { bg: 'bg-purple-50 text-purple-700 border-purple-200', icon: Truck, label: 'Shipped' },
    delivered: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: 'Delivered' },
    cancelled: { bg: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle, label: 'Cancelled' },
  };
  const cfg = configs[status] || configs.pending;
  const Icon = cfg.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium border rounded-full px-2 py-0.5 text-[10px] whitespace-nowrap ${cfg.bg}`}>
      <Icon className="w-3 h-3 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
};

export default function OverviewPage() {
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(true);

  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: storeData } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1)
        .maybeSingle();

      if (storeData) {
        const { count: productsCount } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', storeData.id);

        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .eq('store_id', storeData.id)
          .order('created_at', { ascending: false });

        if (ordersData) {
          const revenue = ordersData
            .filter((o: any) => o.status !== 'cancelled')
            .reduce((sum: number, order: any) => sum + Number(order.total_price), 0);

          setStats({
            totalRevenue: revenue,
            totalOrders: ordersData.length,
            totalProducts: productsCount || 0,
          });

          setRecentOrders(ordersData.slice(0, 5));
        }
      } else {
        setStats({ totalRevenue: 0, totalOrders: 0, totalProducts: 0 });
        setRecentOrders([]);
      }
    } catch (error) {
      console.error('Error fetching overview data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 w-full h-[70dvh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-zinc-400 animate-spin mb-3" />
        <p className="text-xs sm:text-sm font-medium text-zinc-500">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
          Overview
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 mt-1">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      {/* KPI Cards: در موبایل درآمد تمام‌عرض و دو کارت دیگر کنار هم ۲ ستونه */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        {/* Total Revenue */}
        <div className="col-span-2 lg:col-span-1 bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-medium text-zinc-500">Total Revenue</h3>
            <div className="p-2 bg-zinc-50 rounded-lg border border-zinc-100">
              <DollarSign className="w-4 h-4 text-zinc-700" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight tabular-nums">
            {stats.totalRevenue.toLocaleString()}{' '}
            <span className="text-xs sm:text-sm text-zinc-400 font-normal">تومان</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-medium text-zinc-500">Total Orders</h3>
            <div className="p-1.5 sm:p-2 bg-zinc-50 rounded-lg border border-zinc-100">
              <ShoppingBag className="w-4 h-4 text-zinc-700" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight tabular-nums">
            {stats.totalOrders}
          </div>
        </div>

        {/* Active Products */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-medium text-zinc-500">Active Products</h3>
            <div className="p-1.5 sm:p-2 bg-zinc-50 rounded-lg border border-zinc-100">
              <Package className="w-4 h-4 text-zinc-700" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight tabular-nums">
            {stats.totalProducts}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-200/80 flex items-center justify-between bg-zinc-50/50">
          <h2 className="text-sm font-semibold text-zinc-900">Recent Orders</h2>
          <Link
            href="/dashboard/orders"
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag className="w-9 h-9 text-zinc-300 mx-auto mb-2.5" />
            <p className="text-xs sm:text-sm text-zinc-500">No orders yet.</p>
          </div>
        ) : (
          <>
            {/* Mobile Compact Card List (فقط در موبایل) */}
            <div className="md:hidden divide-y divide-zinc-100">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href="/dashboard/orders"
                  className="block p-4 space-y-2 hover:bg-zinc-50/60 active:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-zinc-900 truncate">
                      {order.order_number}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-700 truncate">
                        {order.customer_name}
                      </div>
                      <div className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span>
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-bold text-zinc-900 tabular-nums shrink-0">
                      {Number(order.total_price).toLocaleString()} تومان
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table (تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-white text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-3 px-5">Order ID</th>
                    <th className="py-3 px-5">Customer</th>
                    <th className="py-3 px-5">Amount</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-mono font-semibold text-zinc-900">
                        {order.order_number}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-zinc-900">{order.customer_name}</div>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-zinc-900 tabular-nums">
                        {Number(order.total_price).toLocaleString()} تومان
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}