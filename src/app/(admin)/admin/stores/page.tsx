'use client';

import React, { Suspense, useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Plus,
  Search,
  Store,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  Package,
  ChevronDown,
  Clock,
  MapPin,
  User,
  Phone,
  Calendar,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import AddStoreModal from '../../../../components/modals/AddStoreModal';
import TablePagination from '../../../../components/layout/TablePagination';

function StoresDirectorySkeleton() {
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

function StoresDirectoryContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const preselectedMallId = searchParams.get('mall');

  const [stores, setStores] = useState<any[]>([]);
  const [malls, setMalls] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    pending: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mallFilter, setMallFilter] = useState(preselectedMallId || 'all');
  const [sortOption, setSortOption] = useState('name-asc');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [
        storesRes,
        mallsRes,
        productsRes,
        activeCountRes,
        inactiveCountRes,
        pendingCountRes,
      ] = await Promise.all([
        supabase
          .from('stores')
          .select('*', { count: 'exact' })
          .order('created_at', { ascending: false }),
        supabase.from('malls').select('id, name'),
        supabase.from('products').select('id, store_id, status'),
        supabase
          .from('stores')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active'),
        supabase
          .from('stores')
          .select('id', { count: 'exact', head: true })
          .in('status', ['inactive', 'suspended']),
        supabase
          .from('stores')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
      ]);

      setStats({
        total: storesRes.count || 0,
        active: activeCountRes.count || 0,
        inactive: inactiveCountRes.count || 0,
        pending: pendingCountRes.count || 0,
      });

      setStores(storesRes.data || []);
      setMalls(mallsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error('Error fetching stores data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, mallFilter, sortOption, itemsPerPage]);

  const updateStoreStatus = async (storeId: string, newStatus: string) => {
    const { error } = await supabase
      .from('stores')
      .update({ status: newStatus })
      .eq('id', storeId);
    if (!error) {
      setStores(stores.map((s) => (s.id === storeId ? { ...s, status: newStatus } : s)));
      fetchData();
    }
  };

  const deleteStore = async (storeId: string, storeName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${storeName}"? All its products must be deleted first.`
      )
    ) {
      const { error } = await supabase.from('stores').delete().eq('id', storeId);
      if (!error) {
        setStores(stores.filter((s) => s.id !== storeId));
        fetchData();
      } else {
        alert('Error deleting store. Please delete its assigned products first.');
      }
    }
  };

  const filteredStores = useMemo(() => {
    const result = stores.filter((store) => {
      const matchesSearch =
        (store.name?.toLowerCase() || store.brand_name?.toLowerCase() || '').includes(
          searchQuery.toLowerCase()
        ) ||
        store.owner?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        store.phone?.includes(searchQuery);

      const matchesStatus = statusFilter === 'all' || store.status === statusFilter;
      const matchesMall = mallFilter === 'all' || store.mall_id === mallFilter;

      return matchesSearch && matchesStatus && matchesMall;
    });

    switch (sortOption) {
      case 'newest':
        return result.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case 'oldest':
        return result.sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      case 'name-desc':
        return result.sort((a, b) =>
          (b.name || b.brand_name || '').localeCompare(a.name || a.brand_name || '')
        );
      case 'name-asc':
      default:
        return result.sort((a, b) =>
          (a.name || a.brand_name || '').localeCompare(b.name || b.brand_name || '')
        );
    }
  }, [stores, searchQuery, statusFilter, mallFilter, sortOption]);

  const paginatedStores = filteredStores.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (isLoading) {
    return <StoresDirectorySkeleton />;
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
            Stores Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Monitor store approvals, mall floor assignments, primary contacts, and product assortments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register Store</span>
        </button>
      </div>

      {/* KPI Filter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          className="text-left p-3.5 sm:p-5 bg-zinc-900 text-white rounded-xl shadow-sm cursor-pointer hover:bg-zinc-800 transition-colors"
          onClick={() => setStatusFilter('all')}
        >
          <div className="text-[11px] font-medium text-zinc-400 mb-1">Total Stores</div>
          <div className="text-xl sm:text-2xl font-semibold tabular-nums">{stats.total}</div>
        </button>
        <button
          type="button"
          className={`text-left p-3.5 sm:p-5 bg-white border ${
            statusFilter === 'active'
              ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500'
              : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm'
          } rounded-xl transition-all cursor-pointer`}
          onClick={() => setStatusFilter(statusFilter === 'active' ? 'all' : 'active')}
        >
          <div className="text-[11px] font-medium text-zinc-500 mb-1">Active Stores</div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.active}
          </div>
        </button>
        <button
          type="button"
          className={`text-left p-3.5 sm:p-5 bg-white border ${
            statusFilter === 'inactive'
              ? 'border-rose-500 shadow-md ring-1 ring-rose-500'
              : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm'
          } rounded-xl transition-all cursor-pointer`}
          onClick={() => setStatusFilter(statusFilter === 'inactive' ? 'all' : 'inactive')}
        >
          <div className="text-[11px] font-medium text-zinc-500 mb-1 truncate">
            Inactive / Suspended
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.inactive}
          </div>
        </button>
        <button
          type="button"
          className={`text-left p-3.5 sm:p-5 bg-white border ${
            statusFilter === 'pending'
              ? 'border-amber-500 shadow-md ring-1 ring-amber-500'
              : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm'
          } rounded-xl transition-all cursor-pointer`}
          onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
        >
          <div className="text-[11px] font-medium text-zinc-500 mb-1 truncate">
            Pending Approval
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-amber-600 tabular-nums">
            {stats.pending}
          </div>
        </button>
      </div>

      {/* Filters & Sort */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-col gap-3.5 sm:gap-4">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
          <div className="relative col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search store name, owner, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 text-sm sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors bg-zinc-50/60"
            />
          </div>

          <div className="relative">
            <select
              value={mallFilter}
              onChange={(e) => setMallFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 truncate cursor-pointer"
            >
              <option value="all">All Malls</option>
              {malls.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>

          <div className="relative hidden lg:block">
            <select
              className="w-full h-[38px] appearance-none pl-3 pr-8 text-[13px] border border-zinc-200 rounded-lg focus:outline-none bg-white text-zinc-700 opacity-60 cursor-not-allowed"
              disabled
            >
              <option value="all">Any Product Count</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-zinc-100">
          <span className="text-xs sm:text-[13px] text-zinc-500">
            Showing <strong className="text-zinc-900 font-semibold">{filteredStores.length}</strong>{' '}
            of <strong className="text-zinc-900 font-semibold">{stats.total}</strong> stores
          </span>

          <div className="relative w-full sm:w-48">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full h-9 sm:h-auto appearance-none pl-3 pr-8 py-1.5 text-xs sm:text-[13px] border border-zinc-200 rounded-lg sm:rounded-md focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 font-medium cursor-pointer"
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="name-desc">Sort: Name (Z–A)</option>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {paginatedStores.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Store className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No stores found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              No stores found matching your criteria.
            </p>
            {(searchQuery || statusFilter !== 'all' || mallFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setMallFilter('all');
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
              {paginatedStores.map((store) => {
                const storeName = store.name || store.brand_name || 'Unnamed Store';
                const mallName = malls.find((m) => m.id === store.mall_id)?.name || 'Unassigned';

                const storeProducts = products.filter((p) => p.store_id === store.id);
                const activeProductsCount = storeProducts.filter(
                  (p) => p.status === 'active'
                ).length;
                const totalProductsCount = storeProducts.length;
                const regDate = new Date(store.created_at).toISOString().split('T')[0];

                return (
                  <div key={store.id} className="p-4 space-y-3.5 bg-white">
                    {/* Top Row: Logo + Store Info + Status */}
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-xl bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {store.logo_url || store.cover_image_url ? (
                          <img
                            src={store.logo_url || store.cover_image_url}
                            alt={storeName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Store className="w-6 h-6 text-zinc-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-zinc-900 truncate">
                            {storeName}
                          </h3>
                          {store.status === 'active' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-medium shrink-0">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          ) : store.status === 'pending' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-medium shrink-0">
                              <Clock className="w-3 h-3" /> Pending
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[10px] font-medium shrink-0">
                              <XCircle className="w-3 h-3" />{' '}
                              {store.status === 'suspended' ? 'Suspended' : 'Inactive'}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mt-0.5 truncate">
                          <span className="font-mono">
                            STR-{store.id.split('-')[0].toUpperCase()}
                          </span>
                          <span>•</span>
                          <span className="truncate">
                            {store.category || store.tagline || 'Retail'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-[11px] text-zinc-500 mt-1 truncate">
                          <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span className="truncate">
                            {mallName} • Fl {store.floor || store.floor_level || 1} • Unit{' '}
                            {store.unit || store.unit_number || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Middle Box: Owner, Contact & Products */}
                    <div className="px-3 py-2.5 rounded-lg bg-zinc-50/80 border border-zinc-100 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-800 truncate">
                          <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="truncate">{store.owner || 'N/A'}</span>
                        </div>
                        {store.phone ? (
                          <a
                            href={`tel:${store.phone}`}
                            className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 hover:text-zinc-900"
                            dir="ltr"
                          >
                            <Phone className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span>{store.phone}</span>
                          </a>
                        ) : (
                          <div className="text-[11px] text-amber-600">Missing phone</div>
                        )}
                      </div>

                      <div className="text-right shrink-0 tabular-nums space-y-1">
                        <div>
                          <span className="text-xs font-bold text-zinc-900">
                            {activeProductsCount}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            /{totalProductsCount} SKUs
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                          <Calendar className="w-3 h-3" />
                          <span>{regDate}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="flex items-center gap-2 pt-0.5">
                      {store.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => updateStoreStatus(store.id, 'active')}
                          className="flex-1 h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}

                      <Link
                        href={`/admin/products?store=${store.id}`}
                        className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Products</span>
                      </Link>

                      <Link
                        href={`/store/${store.id}`}
                        target="_blank"
                        aria-label="View storefront"
                        className="h-9 w-9 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 active:bg-zinc-100 inline-flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          updateStoreStatus(
                            store.id,
                            store.status === 'active' ? 'inactive' : 'active'
                          )
                        }
                        aria-label={store.status === 'active' ? 'Deactivate store' : 'Activate store'}
                        className="h-9 w-9 rounded-lg border border-zinc-200 bg-white text-amber-600 hover:bg-amber-50 active:bg-amber-100 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        {store.status === 'active' ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteStore(store.id, storeName)}
                        aria-label="Delete store"
                        className="h-9 w-9 rounded-lg border border-rose-200/70 bg-rose-50/50 text-rose-600 hover:bg-rose-50 active:bg-rose-100 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (فقط در تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="bg-zinc-50/80 border-b border-zinc-200 text-[10px] uppercase tracking-wider font-semibold text-zinc-500">
                    <th className="px-5 py-4 w-[280px]">Store</th>
                    <th className="px-5 py-4">Mall & Location</th>
                    <th className="px-5 py-4">Products (Active/Total)</th>
                    <th className="px-5 py-4">Owner & Contact</th>
                    <th className="px-5 py-4">Registered / Updated</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {paginatedStores.map((store) => {
                    const storeName = store.name || store.brand_name || 'Unnamed Store';
                    const mallName =
                      malls.find((m) => m.id === store.mall_id)?.name || 'Unassigned';

                    const storeProducts = products.filter((p) => p.store_id === store.id);
                    const activeProductsCount = storeProducts.filter(
                      (p) => p.status === 'active'
                    ).length;
                    const totalProductsCount = storeProducts.length;

                    const regDate = new Date(store.created_at).toISOString().split('T')[0];
                    const updDate = store.updated_at
                      ? new Date(store.updated_at).toISOString().split('T')[0]
                      : regDate;

                    return (
                      <tr key={store.id} className="hover:bg-zinc-50/50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center">
                              {store.logo_url || store.cover_image_url ? (
                                <img
                                  src={store.logo_url || store.cover_image_url}
                                  alt={storeName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Store className="w-4 h-4 text-zinc-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-zinc-900 truncate">
                                {storeName}
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5 truncate flex items-center gap-1">
                                <span className="font-mono">
                                  STR-{store.id.split('-')[0].toUpperCase()}
                                </span>
                                <span>•</span>
                                <span>{store.category || store.tagline || 'Retail'}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-zinc-900 font-medium text-[13px] truncate">
                            {mallName}
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            Floor {store.floor || store.floor_level || 1} • Unit{' '}
                            {store.unit || store.unit_number || 'N/A'}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-[13px] tabular-nums">
                            <span
                              className={`font-semibold ${
                                activeProductsCount > 0 ? 'text-zinc-900' : 'text-zinc-400'
                              }`}
                            >
                              {activeProductsCount}
                            </span>
                            <span className="text-zinc-400 text-[11px]">
                              / {totalProductsCount} SKUs
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-zinc-800 text-[13px] font-medium truncate">
                            {store.owner || 'N/A'}
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            {store.phone ? (
                              store.phone
                            ) : (
                              <span className="text-amber-600">Missing phone</span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-[11px] text-zinc-500 space-y-0.5 tabular-nums">
                            <div>
                              <span className="text-zinc-400">Reg:</span> {regDate}
                            </div>
                            <div>
                              <span className="text-zinc-400">Upd:</span> {updDate}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {store.status === 'active' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Active
                            </span>
                          ) : store.status === 'pending' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-medium">
                              <Clock className="w-3.5 h-3.5" /> Pending Approval
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[11px] font-medium">
                              <XCircle className="w-3.5 h-3.5" />{' '}
                              {store.status === 'suspended' ? 'Suspended' : 'Inactive'}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {store.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => updateStoreStatus(store.id, 'active')}
                                className="mr-2 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium rounded shadow-sm transition-colors cursor-pointer"
                              >
                                Approve
                              </button>
                            )}

                            <div className="flex lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                              <Link
                                href={`/store/${store.id}`}
                                target="_blank"
                                title="View Storefront"
                                className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <Link
                                href={`/admin/products?store=${store.id}`}
                                title="Manage Products"
                                className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                              >
                                <Package className="w-4 h-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  updateStoreStatus(
                                    store.id,
                                    store.status === 'active' ? 'inactive' : 'active'
                                  )
                                }
                                title={store.status === 'active' ? 'Deactivate' : 'Activate'}
                                className="p-1.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                              >
                                {store.status === 'active' ? (
                                  <XCircle className="w-4 h-4" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteStore(store.id, storeName)}
                                title="Delete Store"
                                className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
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
          totalItems={filteredStores.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      {isAddModalOpen && (
        <AddStoreModal
          supabase={supabase}
          malls={malls}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            setIsAddModalOpen(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}

export default function StoresDirectoryPage() {
  return (
    <Suspense fallback={<StoresDirectorySkeleton />}>
      <StoresDirectoryContent />
    </Suspense>
  );
}