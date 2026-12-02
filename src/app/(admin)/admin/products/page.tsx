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
  AlertTriangle,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

import AddProductModal from '../../../../components/modals/AddProductModal';
import TablePagination from '../../../../components/layout/TablePagination';

const CATEGORIES = [
  'Apparel & Fashion',
  'Beauty & Personal Care',
  'Electronics',
  'Food & Beverage',
  'Home & Living',
  'Jewelry & Watches',
  'Construction & Materials',
  'Sports & Outdoors',
];

function ProductsDirectorySkeleton() {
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

function ProductsDirectoryContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const preselectedStoreId = searchParams.get('store');

  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState(preselectedStoreId || 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOption, setSortOption] = useState('newest');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [
        productsRes,
        storesRes,
        activeCountRes,
        lowStockCountRes,
        outOfStockCountRes,
      ] = await Promise.all([
        supabase
          .from('products')
          .select('*', { count: 'exact' })
          .order('created_at', { ascending: false }),
        supabase.from('stores').select('id, name'),
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active'),
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .lt('stock', 10)
          .gt('stock', 0),
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('stock', 0),
      ]);

      setStats({
        total: productsRes.count || 0,
        active: activeCountRes.count || 0,
        lowStock: lowStockCountRes.count || 0,
        outOfStock: outOfStockCountRes.count || 0,
      });

      setProducts(productsRes.data || []);
      setStores(storesRes.data || []);
    } catch (error) {
      console.error('Error fetching products data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, storeFilter, categoryFilter, sortOption, itemsPerPage]);

  const updateProductStatus = async (productId: string, newStatus: string) => {
    const { error } = await supabase
      .from('products')
      .update({ status: newStatus })
      .eq('id', productId);
    if (!error) {
      setProducts(products.map((p) => (p.id === productId ? { ...p, status: newStatus } : p)));
      fetchData();
    }
  };

  const deleteProduct = async (productId: string, productName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${productName}"? This action cannot be undone.`
      )
    ) {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (!error) {
        setProducts(products.filter((p) => p.id !== productId));
        fetchData();
      } else {
        alert('Error deleting product. Check database permissions.');
      }
    }
  };

  const filteredProducts = useMemo(() => {
    const result = products.filter((prod) => {
      const matchesSearch =
        (prod.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (prod.sku?.toLowerCase() || '').includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || prod.status === statusFilter;
      const matchesStore = storeFilter === 'all' || prod.store_id === storeFilter;
      const matchesCategory = categoryFilter === 'all' || prod.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesStore && matchesCategory;
    });

    switch (sortOption) {
      case 'price-desc':
        return result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
      case 'price-asc':
        return result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
      case 'stock-asc':
        return result.sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0));
      case 'oldest':
        return result.sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      case 'newest':
      default:
        return result.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  }, [products, searchQuery, statusFilter, storeFilter, categoryFilter, sortOption]);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (isLoading) {
    return <ProductsDirectorySkeleton />;
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
            Catalog & Products
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Manage global inventory, pricing, SKUs, and product visibility across all stores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          className="text-left p-3.5 sm:p-5 bg-zinc-900 text-white rounded-xl shadow-sm cursor-pointer hover:bg-zinc-800 transition-colors"
          onClick={() => setStatusFilter('all')}
        >
          <div className="text-[11px] font-medium text-zinc-400 mb-1">Total Products</div>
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
          <div className="text-[11px] font-medium text-zinc-500 mb-1 truncate">
            Active & Visible
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.active}
          </div>
        </button>
        <div className="p-3.5 sm:p-5 bg-white border border-zinc-200/80 rounded-xl">
          <div className="text-[11px] font-medium text-amber-600 mb-1 flex items-center gap-1 truncate">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span className="truncate">Low Stock</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {stats.lowStock}
          </div>
        </div>
        <div className="p-3.5 sm:p-5 bg-white border border-zinc-200/80 rounded-xl">
          <div className="text-[11px] font-medium text-rose-600 mb-1 flex items-center gap-1 truncate">
            <XCircle className="w-3 h-3 shrink-0" />
            <span className="truncate">Out of Stock</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-rose-600 tabular-nums">
            {stats.outOfStock}
          </div>
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-col gap-3.5 sm:gap-4">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
          <div className="relative col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 text-sm sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors bg-zinc-50/60"
            />
          </div>

          <div className="relative">
            <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 truncate cursor-pointer"
            >
              <option value="all">All Stores</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 truncate cursor-pointer"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>

          <div className="relative col-span-2 lg:col-span-1">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-zinc-100">
          <span className="text-xs sm:text-[13px] text-zinc-500">
            Showing{' '}
            <strong className="text-zinc-900 font-semibold">{filteredProducts.length}</strong> of{' '}
            <strong className="text-zinc-900 font-semibold">{stats.total}</strong> products
          </span>

          <div className="relative w-full sm:w-48">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full h-9 sm:h-auto appearance-none pl-3 pr-8 py-1.5 text-xs sm:text-[13px] border border-zinc-200 rounded-lg sm:rounded-md focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 font-medium cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="price-desc">Sort: Price (High-Low)</option>
              <option value="price-asc">Sort: Price (Low-High)</option>
              <option value="stock-asc">Sort: Lowest Stock</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {paginatedProducts.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Package className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No products found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              No products found matching your criteria.
            </p>
            {(searchQuery ||
              statusFilter !== 'all' ||
              storeFilter !== 'all' ||
              categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setStoreFilter('all');
                  setCategoryFilter('all');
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
              {paginatedProducts.map((prod) => {
                const storeName =
                  stores.find((s) => s.id === prod.store_id)?.name || 'Unknown Store';
                const isLowStock = prod.stock > 0 && prod.stock < 10;
                const isOutOfStock = prod.stock === 0;
                const thumbUrl = prod.image_url || prod.image || prod.images?.[0];

                return (
                  <div key={prod.id} className="p-4 space-y-3.5 bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-xl bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package className="w-6 h-6 text-zinc-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-zinc-900 truncate">
                            {prod.name}
                          </h3>
                          {prod.status === 'active' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-medium shrink-0">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[10px] font-medium shrink-0">
                              <XCircle className="w-3 h-3" /> Inactive
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-zinc-400 font-mono mt-0.5 truncate">
                          SKU: {prod.sku || `PRD-${prod.id.split('-')[0].toUpperCase()}`}
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 mt-1 truncate">
                          <Store className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span className="font-medium text-zinc-700 truncate">{storeName}</span>
                          <span className="text-zinc-300">•</span>
                          <span className="truncate">{prod.category || 'Uncategorized'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-zinc-50/80 border border-zinc-100 tabular-nums">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Price
                        </div>
                        <div className="text-sm font-bold text-zinc-900 mt-0.5">
                          ${Number(prod.price || 0).toLocaleString()}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Stock
                        </div>
                        <div
                          className={`text-xs font-semibold mt-0.5 ${
                            isOutOfStock
                              ? 'text-rose-600'
                              : isLowStock
                                ? 'text-amber-600'
                                : 'text-zinc-800'
                          }`}
                        >
                          {prod.stock || 0} units
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <Link
                        href={`/product/${prod.id}`}
                        target="_blank"
                        className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-zinc-500" />
                        <span>View</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          updateProductStatus(
                            prod.id,
                            prod.status === 'active' ? 'inactive' : 'active'
                          )
                        }
                        className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {prod.status === 'active' ? (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-amber-600" />
                            <span>Deactivate</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Activate</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteProduct(prod.id, prod.name)}
                        aria-label="Delete product"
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
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="bg-zinc-50/80 border-b border-zinc-200 text-[10px] uppercase tracking-wider font-semibold text-zinc-500">
                    <th className="px-5 py-4 w-[320px]">Product & SKU</th>
                    <th className="px-5 py-4">Store & Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock Level</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {paginatedProducts.map((prod) => {
                    const storeName =
                      stores.find((s) => s.id === prod.store_id)?.name || 'Unknown Store';
                    const isLowStock = prod.stock > 0 && prod.stock < 10;
                    const isOutOfStock = prod.stock === 0;
                    const thumbUrl = prod.image_url || prod.image || prod.images?.[0];

                    return (
                      <tr key={prod.id} className="hover:bg-zinc-50/50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center">
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={prod.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Package className="w-4 h-4 text-zinc-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-zinc-900 truncate">
                                {prod.name}
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5 truncate font-mono">
                                SKU: {prod.sku || `PRD-${prod.id.split('-')[0].toUpperCase()}`}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-zinc-900 font-medium text-[13px] flex items-center gap-1.5 truncate">
                            <Store className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{storeName}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            {prod.category || 'Uncategorized'}
                          </div>
                        </td>

                        <td className="px-5 py-4 tabular-nums">
                          <div className="text-zinc-900 font-medium tracking-tight">
                            ${Number(prod.price || 0).toLocaleString()}
                          </div>
                        </td>

                        <td className="px-5 py-4 tabular-nums">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-semibold ${
                                isOutOfStock
                                  ? 'text-rose-600'
                                  : isLowStock
                                    ? 'text-amber-600'
                                    : 'text-zinc-900'
                              }`}
                            >
                              {prod.stock || 0}
                            </span>
                            <span className="text-[11px] text-zinc-500">units</span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {prod.status === 'active' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[11px] font-medium">
                              <XCircle className="w-3.5 h-3.5" /> Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                            <Link
                              href={`/product/${prod.id}`}
                              target="_blank"
                              title="View in Storefront"
                              className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                updateProductStatus(
                                  prod.id,
                                  prod.status === 'active' ? 'inactive' : 'active'
                                )
                              }
                              title={prod.status === 'active' ? 'Deactivate' : 'Activate'}
                              className="p-1.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                            >
                              {prod.status === 'active' ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(prod.id, prod.name)}
                              title="Delete Product"
                              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
          totalItems={filteredProducts.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      {isAddModalOpen && (
        <AddProductModal
          supabase={supabase}
          stores={stores}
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

export default function ProductsDirectoryPage() {
  return (
    <Suspense fallback={<ProductsDirectorySkeleton />}>
      <ProductsDirectoryContent />
    </Suspense>
  );
}