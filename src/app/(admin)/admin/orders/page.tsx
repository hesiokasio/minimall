'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  X,
  MapPin,
  Phone,
  ShoppingBag,
  DollarSign,
  AlertCircle,
  Trash2,
  Calendar,
  Plus,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import TablePagination from '../../../../components/layout/TablePagination';

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { value: 'processing', label: 'Processing', icon: Package, color: 'text-blue-700 bg-blue-50 border-blue-200' },
  { value: 'shipped', label: 'Shipped', icon: Truck, color: 'text-purple-700 bg-purple-50 border-purple-200' },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'cancelled', label: 'Cancelled', icon: X, color: 'text-rose-700 bg-rose-50 border-rose-200' },
];

export default function OrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    delivered: 0,
    revenue: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, pendingRes, deliveredRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*, items:order_items(*)', { count: 'exact' })
          .order('created_at', { ascending: false }),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'delivered'),
      ]);

      const fetchedOrders = ordersRes.data || [];

      const totalRevenue = fetchedOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);

      setStats({
        total: ordersRes.count || 0,
        pending: pendingRes.count || 0,
        delivered: deliveredRes.count || 0,
        revenue: totalRevenue,
      });

      setOrders(fetchedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  const openOrderDetails = (order: any) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
    fetchOrders();
  };

  const updateTrackingCode = async (orderId: string, code: string) => {
    await supabase.from('orders').update({ tracking_code: code }).eq('id', orderId);
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, tracking_code: code } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, tracking_code: code });
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to delete this order from database?')) return;
    await supabase.from('order_items').delete().eq('order_id', orderId);
    await supabase.from('orders').delete().eq('id', orderId);
    setIsModalOpen(false);
    setSelectedOrder(null);
    fetchOrders();
  };

  const createOrderFromDB = async () => {
    const { data: dbProducts } = await supabase
      .from('products')
      .select('id, name, price')
      .limit(10);

    const chosenProduct =
      dbProducts && dbProducts.length > 0
        ? dbProducts[Math.floor(Math.random() * dbProducts.length)]
        : { name: 'Catalog Product', price: 1200 };

    const qty = Math.floor(Math.random() * 3) + 1;
    const unitPrice = Number(chosenProduct.price) || 1200;
    const totalAmount = qty * unitPrice;

    const { data: newOrder } = await supabase
      .from('orders')
      .insert([
        {
          order_number: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          customer_name: `Customer #${Math.floor(100 + Math.random() * 900)}`,
          customer_phone: `0912${Math.floor(1000000 + Math.random() * 9000000)}`,
          shipping_address: 'Tehran, Commercial District',
          total_amount: totalAmount,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (newOrder) {
      await supabase.from('order_items').insert([
        {
          order_id: newOrder.id,
          product_name: chosenProduct.name,
          quantity: qty,
          price: unitPrice,
        },
      ]);
      fetchOrders();
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (isLoading) {
    return (
      <div className="p-4 sm:p-8 flex flex-col gap-5 sm:gap-6 animate-pulse">
        <div className="h-10 w-52 sm:w-64 bg-zinc-200 rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="h-24 bg-white border border-zinc-200 rounded-xl" />
          <div className="h-24 bg-white border border-zinc-200 rounded-xl" />
          <div className="h-24 bg-white border border-zinc-200 rounded-xl" />
          <div className="h-24 bg-white border border-zinc-200 rounded-xl" />
        </div>
        <div className="h-96 w-full bg-white border border-zinc-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 text-zinc-900"
      dir="ltr"
    >
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-2xl font-semibold tracking-tight">
              Orders Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[11px] font-semibold text-zinc-600">
              {stats.total} Orders
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Track, process, and manage customer shipments.
          </p>
        </div>

        <button
          type="button"
          onClick={createOrderFromDB}
          className="w-full sm:w-auto h-10 sm:h-auto bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Test Order</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          className="text-left p-3.5 sm:p-5 bg-zinc-900 text-white rounded-xl shadow-sm cursor-pointer hover:bg-zinc-800 transition-colors"
          onClick={() => setStatusFilter('All')}
        >
          <div className="text-[11px] font-medium text-zinc-400 mb-1 flex items-center gap-1 truncate">
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Total Orders</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold tabular-nums">{stats.total}</div>
        </button>

        <button
          type="button"
          className={`text-left p-3.5 sm:p-5 bg-white border ${
            statusFilter === 'pending'
              ? 'border-amber-500 shadow-md ring-1 ring-amber-500'
              : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm'
          } rounded-xl transition-all cursor-pointer`}
          onClick={() => setStatusFilter(statusFilter === 'pending' ? 'All' : 'pending')}
        >
          <div className="text-[11px] font-medium text-zinc-500 mb-1 flex items-center gap-1 truncate">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">Pending</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.pending}
          </div>
        </button>

        <button
          type="button"
          className={`text-left p-3.5 sm:p-5 bg-white border ${
            statusFilter === 'delivered'
              ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500'
              : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm'
          } rounded-xl transition-all cursor-pointer`}
          onClick={() => setStatusFilter(statusFilter === 'delivered' ? 'All' : 'delivered')}
        >
          <div className="text-[11px] font-medium text-zinc-500 mb-1 flex items-center gap-1 truncate">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">Delivered</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.delivered}
          </div>
        </button>

        <div className="p-3.5 sm:p-5 bg-white border border-zinc-200/80 rounded-xl">
          <div className="text-[11px] font-medium text-zinc-500 mb-1 flex items-center gap-1 truncate">
            <DollarSign className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate">Gross Revenue</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight tabular-nums truncate">
            ${stats.revenue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="sm:col-span-2 lg:col-span-3 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by order number or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 bg-zinc-50/70 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 text-sm sm:text-xs transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 sm:h-[38px] px-3 bg-zinc-50/70 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 text-sm sm:text-xs text-zinc-700 cursor-pointer transition-colors"
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm flex flex-col">
        {paginatedOrders.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No orders found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              No orders found matching your criteria.
            </p>
            {(searchQuery || statusFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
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
              {paginatedOrders.map((order) => {
                const statusInfo =
                  ORDER_STATUSES.find((s) => s.value === order.status) || ORDER_STATUSES[0];
                const StatusIcon = statusInfo.icon;

                return (
                  <div key={order.id} className="p-4 space-y-3.5 bg-white">
                    {/* Top Row: Order Number + Date | Status */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="font-mono text-sm font-semibold text-zinc-900 truncate">
                          {order.order_number}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] text-zinc-500 mt-0.5">
                          <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>
                            {new Date(order.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border shrink-0 ${statusInfo.color}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Middle Box: Customer & Amount */}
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

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Total
                        </div>
                        <div className="text-sm font-bold text-zinc-900 mt-0.5">
                          ${Number(order.total_amount || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        aria-label="Update order status"
                        className="flex-1 h-9 bg-white border border-zinc-200 text-zinc-800 text-xs font-medium rounded-lg px-2.5 focus:outline-none focus:border-zinc-400 cursor-pointer shadow-2xs"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            Status: {s.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => openOrderDetails(order)}
                        className="h-9 px-3.5 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (فقط در تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase tracking-wider font-semibold text-zinc-500">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Total Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {paginatedOrders.map((order) => {
                    const statusInfo =
                      ORDER_STATUSES.find((s) => s.value === order.status) || ORDER_STATUSES[0];
                    const StatusIcon = statusInfo.icon;

                    return (
                      <tr key={order.id} className="hover:bg-zinc-50/80 transition-colors">
                        <td className="px-6 py-4 font-mono font-semibold text-zinc-900">
                          {order.order_number}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-zinc-900">{order.customer_name}</div>
                          <div className="text-xs text-zinc-500 mt-0.5">{order.customer_phone}</div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-zinc-900 tabular-nums">
                          ${Number(order.total_amount || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusInfo.color}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-500">
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openOrderDetails(order)}
                            title="View Order Details"
                            className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors inline-flex cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <TablePagination
          totalItems={filteredOrders.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      {/* Order Details Modal (Bottom Sheet در موبایل + موشن نرم استاندارد) */}
      <div
        aria-hidden={!isModalOpen}
        className={`fixed inset-0 z-50 bg-zinc-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
          isModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsModalOpen(false)}
      >
        <div
          className={`w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            isModalOpen
              ? 'translate-y-0 sm:scale-100 sm:opacity-100'
              : 'translate-y-full sm:translate-y-4 sm:scale-95 sm:opacity-0'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* دستگیره بصری Bottom Sheet (فقط در موبایل) */}
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
            <div className="w-10 h-1 rounded-full bg-zinc-200" />
          </div>

          {selectedOrder && (
            <>
              <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-2 bg-white shrink-0">
                <h2 className="text-sm sm:text-lg font-semibold text-zinc-900 flex items-center gap-2 min-w-0">
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-400 shrink-0" />
                  <span className="truncate font-mono">{selectedOrder.order_number}</span>
                </h2>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => deleteOrder(selectedOrder.id)}
                    title="Delete Order"
                    className="text-zinc-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    aria-label="Close modal"
                    className="text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 p-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 sm:space-y-8 bg-zinc-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {/* Customer Info */}
                  <div className="space-y-2.5 sm:space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Phone className="w-4 h-4" /> Customer Information
                    </h3>
                    <div className="bg-white rounded-xl p-4 text-xs sm:text-sm border border-zinc-200 shadow-xs space-y-2.5">
                      <p className="flex justify-between gap-2">
                        <span className="text-zinc-500">Name:</span>
                        <span className="font-medium text-zinc-900 text-right">
                          {selectedOrder.customer_name}
                        </span>
                      </p>
                      <p className="flex justify-between gap-2">
                        <span className="text-zinc-500">Phone:</span>
                        <a
                          href={`tel:${selectedOrder.customer_phone}`}
                          className="font-medium text-zinc-900 hover:underline"
                          dir="ltr"
                        >
                          {selectedOrder.customer_phone}
                        </a>
                      </p>
                      <div className="flex items-start gap-2 pt-3 border-t border-zinc-100">
                        <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                        <p className="text-zinc-700 leading-relaxed">
                          {selectedOrder.shipping_address}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Fulfillment Status */}
                  <div className="space-y-2.5 sm:space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Truck className="w-4 h-4" /> Fulfillment
                    </h3>
                    <div className="bg-white rounded-xl p-4 text-sm border border-zinc-200 shadow-xs space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                          Order Status
                        </label>
                        <select
                          value={selectedOrder.status}
                          onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                          className="w-full h-10 sm:h-auto px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 bg-white cursor-pointer"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                          Tracking Number
                        </label>
                        <input
                          key={selectedOrder.id}
                          type="text"
                          placeholder="e.g. TRK-987654321"
                          defaultValue={selectedOrder.tracking_code || ''}
                          onBlur={(e) => updateTrackingCode(selectedOrder.id, e.target.value)}
                          className="w-full h-10 sm:h-auto px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items List */}
                <div className="space-y-2.5 sm:space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Purchased Items
                  </h3>
                  <div className="border border-zinc-200 rounded-xl overflow-hidden bg-white shadow-xs">
                    {/* Mobile Compact Items List */}
                    <div className="sm:hidden divide-y divide-zinc-100">
                      {selectedOrder.items?.map((item: any) => (
                        <div key={item.id} className="p-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-zinc-900 truncate">
                              {item.product_name}
                            </div>
                            <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                              {item.quantity} × ${Number(item.price || 0).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-xs font-bold text-zinc-900 tabular-nums shrink-0">
                            ${(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Items Table */}
                    <table className="hidden sm:table w-full text-sm">
                      <thead className="bg-zinc-50 border-b border-zinc-200 text-xs font-medium text-zinc-500">
                        <tr>
                          <th className="px-4 py-3 text-left">Product</th>
                          <th className="px-4 py-3 text-center">QTY</th>
                          <th className="px-4 py-3 text-right">Unit Price</th>
                          <th className="px-4 py-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 tabular-nums">
                        {selectedOrder.items?.map((item: any) => (
                          <tr key={item.id}>
                            <td className="px-4 py-3 text-zinc-900 font-medium">
                              {item.product_name}
                            </td>
                            <td className="px-4 py-3 text-center text-zinc-600">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-3 text-right text-zinc-600">
                              ${Number(item.price || 0).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-zinc-900">
                              ${(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="bg-zinc-50 px-4 py-3.5 border-t border-zinc-200 flex items-center justify-between tabular-nums">
                      <span className="text-xs sm:text-sm font-semibold text-zinc-500">
                        Total Amount:
                      </span>
                      <span className="text-lg sm:text-xl font-bold text-zinc-900">
                        ${Number(selectedOrder.total_amount || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}