'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  Eye,
  Clock,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Loader2,
  Phone,
  Calendar,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import TablePagination from '../../../../components/layout/TablePagination';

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
    <span className={`inline-flex items-center gap-1.5 font-medium border rounded-full px-2.5 py-1 text-[11px] whitespace-nowrap ${cfg.bg}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
};

export default function SellerOrdersPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;

      if (!user) {
        setOrders([]);
        return;
      }

      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1)
        .maybeSingle();

      if (storeError) {
        console.error('Error fetching store:', storeError.message);
      }

      if (storeData) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('store_id', storeData.id)
          .order('created_at', { ascending: false });

        if (data) setOrders(data);
        if (error) console.error('Error fetching orders:', error.message);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    const originalOrders = [...orders];
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      alert('خطا در بروزرسانی وضعیت سفارش');
      setOrders(originalOrders);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      (o.order_number?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (o.customer_name?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const currentOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Orders Management
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200/80">
              {orders.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Track, manage, and fulfill your customer orders.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order number or customer..."
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:bg-white transition-colors cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[320px]">
            <Loader2 className="w-8 h-8 text-zinc-400 animate-spin mb-3" />
            <p className="text-xs font-medium text-zinc-500">Loading orders from database...</p>
          </div>
        ) : currentOrders.length === 0 ? (
          <div className="py-14 px-5 text-center">
            <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No orders found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              When customers place orders, they will appear here.
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List (فقط در موبایل) */}
            <div className="md:hidden divide-y divide-zinc-100">
              {currentOrders.map((order) => (
                <div key={order.id} className="p-4 space-y-3.5 bg-white">
                  {/* Top Row: Order Number + Date | Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-semibold text-zinc-900 truncate">
                        {order.order_number}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-500 mt-0.5">
                        <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                        <span>
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  {/* Middle Box: Customer & Total */}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-zinc-50/80 border border-zinc-100">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-900 truncate">
                        {order.customer_name}
                      </div>
                      {order.customer_phone ? (
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 mt-0.5"
                          dir="ltr"
                        >
                          <Phone className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>{order.customer_phone}</span>
                        </a>
                      ) : (
                        <div className="text-[11px] text-zinc-400 mt-0.5">No phone</div>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                        Total
                      </div>
                      <div className="text-sm font-bold text-zinc-900 tabular-nums mt-0.5">
                        {Number(order.total_price).toLocaleString()} تومان
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Touch-Friendly Actions */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                      aria-label="Update order status"
                      className="flex-1 h-10 bg-white border border-zinc-200 text-zinc-800 text-xs font-medium rounded-lg px-3 focus:outline-none focus:border-zinc-400 cursor-pointer shadow-2xs"
                    >
                      <option value="pending">Status: Pending</option>
                      <option value="processing">Status: Processing</option>
                      <option value="shipped">Status: Shipped</option>
                      <option value="delivered">Status: Delivered</option>
                      <option value="cancelled">Status: Cancelled</option>
                    </select>

                    <button
                      type="button"
                      className="h-10 px-3.5 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4 text-zinc-500" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (فقط در تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-3.5 px-5">Order ID</th>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5">Customer</th>
                    <th className="py-3.5 px-5">Total</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {currentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-50/80 transition-colors group">
                      <td className="py-4 px-5">
                        <span className="font-mono font-semibold text-zinc-900">
                          {order.order_number}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-zinc-500">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-semibold text-zinc-900">{order.customer_name}</div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">
                          {order.customer_phone || 'No phone'}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-semibold text-zinc-900 tabular-nums">
                        {Number(order.total_price).toLocaleString()} تومان
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                          className="bg-white border border-zinc-200 text-zinc-700 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-zinc-400 cursor-pointer shadow-2xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          className="ml-2 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors inline-flex align-middle cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!isLoading && (
          <TablePagination
            totalItems={filteredOrders.length}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>
    </div>
  );
}