'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Building2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  Store,
  ChevronDown,
  Pencil,
  MapPin,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

import AddMallModal from '../../../../components/modals/AddMallModal';
import TablePagination from '../../../../components/layout/TablePagination';

const MALL_ZONES = [
  'North (شمال شهر)',
  'Center / Bazaar (مرکز و بازار)',
  'West (غرب)',
  'East (شرق)',
  'South (جنوب)',
];

export default function MallsDirectoryPage() {
  const supabase = createClient();
  const [malls, setMalls] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [totalMallsCount, setTotalMallsCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [sortOption, setSortOption] = useState('newest');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMall, setEditingMall] = useState<any | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [mallsRes, storesRes, productsRes] = await Promise.all([
        supabase
          .from('malls')
          .select('*', { count: 'exact' })
          .order('created_at', { ascending: false }),
        supabase.from('stores').select('id, mall_id, status'),
        supabase.from('products').select('id, store_id'),
      ]);

      setTotalMallsCount(mallsRes.count || 0);
      setMalls(mallsRes.data || []);
      setStores(storesRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error('Error fetching malls directory data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, zoneFilter, sortOption, itemsPerPage]);

  const toggleMallStatus = async (mallId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const { error } = await supabase
      .from('malls')
      .update({ status: newStatus })
      .eq('id', mallId);
    if (!error) {
      setMalls(malls.map((m) => (m.id === mallId ? { ...m, status: newStatus } : m)));
    }
  };

  const deleteMall = async (mallId: string, mallName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${mallName}"? This action cannot be undone.`
      )
    ) {
      const { error } = await supabase.from('malls').delete().eq('id', mallId);
      if (!error) {
        setMalls(malls.filter((m) => m.id !== mallId));
        setTotalMallsCount((prev) => prev - 1);
      } else {
        alert('Error deleting mall. Ensure no stores are attached to it first.');
      }
    }
  };

  const openCreateModal = () => {
    setEditingMall(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (mall: any) => {
    setEditingMall(mall);
    setIsAddModalOpen(true);
  };

  const closeModal = () => {
    setIsAddModalOpen(false);
    setEditingMall(null);
  };

  const filteredMalls = useMemo(() => {
    const result = malls.filter((mall) => {
      const matchesSearch =
        mall.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mall.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mall.city?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || mall.status === statusFilter;
      const matchesZone = zoneFilter === 'all' || mall.zone === zoneFilter;
      return matchesSearch && matchesStatus && matchesZone;
    });

    switch (sortOption) {
      case 'name-asc':
        return result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      case 'name-desc':
        return result.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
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
  }, [malls, searchQuery, statusFilter, zoneFilter, sortOption]);

  const paginatedMalls = filteredMalls.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (isLoading) {
    return (
      <div className="p-4 sm:p-8 flex flex-col gap-5 sm:gap-6 animate-pulse">
        <div className="h-10 w-52 sm:w-64 bg-zinc-200 rounded-lg" />
        <div className="h-24 sm:h-16 w-full bg-white border border-zinc-200 rounded-xl" />
        <div className="h-96 w-full bg-white border border-zinc-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Malls Directory
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[11px] font-medium text-zinc-600">
              {totalMallsCount} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Manage shopping malls, commercial floor structures, and tenant occupancy.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Mall</span>
        </button>
      </div>

      {/* Filters & Sort */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-col gap-3.5 sm:gap-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="relative col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by mall name, address, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 text-sm sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors bg-zinc-50/60"
            />
          </div>

          <div className="relative">
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 truncate cursor-pointer"
            >
              <option value="all">All Zones</option>
              {MALL_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z.split(' (')[0]}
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
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-zinc-100">
          <span className="text-xs sm:text-[13px] text-zinc-500">
            Showing <strong className="text-zinc-900 font-semibold">{filteredMalls.length}</strong>{' '}
            of <strong className="text-zinc-900 font-semibold">{totalMallsCount}</strong> malls
          </span>

          <div className="relative w-full sm:w-48">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full h-9 sm:h-auto appearance-none pl-3 pr-8 py-1.5 text-xs sm:text-[13px] border border-zinc-200 rounded-lg sm:rounded-md focus:outline-none focus:border-zinc-400 bg-white text-zinc-700 font-medium cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="name-desc">Sort: Name (Z–A)</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {paginatedMalls.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Building2 className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No malls found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              No malls found matching your criteria.
            </p>
            {(searchQuery || statusFilter !== 'all' || zoneFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setZoneFilter('all');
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
              {paginatedMalls.map((mall) => {
                const mallStores = stores.filter((s) => s.mall_id === mall.id);
                const activeStoresCount = mallStores.filter((s) => s.status === 'active').length;
                const totalStoresCount = mallStores.length;

                const storeIds = mallStores.map((s) => s.id);
                const mallProductsCount = products.filter((p) =>
                  storeIds.includes(p.store_id)
                ).length;
                const floorCount =
                  Array.isArray(mall.floors_layout) && mall.floors_layout.length > 0
                    ? mall.floors_layout.length
                    : mall.floors || 1;

                return (
                  <div key={mall.id} className="p-4 space-y-3.5 bg-white">
                    {/* Top Row: Thumbnail + Name/Code + Status */}
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-xl bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0">
                        {mall.image_url ? (
                          <img
                            src={mall.image_url}
                            alt={mall.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400">
                            <Building2 className="w-6 h-6" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-zinc-900 truncate">
                            {mall.name}
                          </h3>
                          {mall.status === 'active' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-medium shrink-0">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[10px] font-medium shrink-0">
                              <XCircle className="w-3 h-3" /> Inactive
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                          MALL-{mall.id.split('-')[0].toUpperCase()}
                        </div>

                        <div className="flex items-center gap-1 text-[11px] text-zinc-500 mt-1 truncate">
                          <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span className="truncate">
                            {mall.city || 'Tehran'} • {mall.zone?.split(' (')[0] || 'Unzoned'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Address Line */}
                    {mall.address && (
                      <p className="text-xs text-zinc-600 truncate px-0.5">{mall.address}</p>
                    )}

                    {/* Middle 3-Column Metrics */}
                    <div className="grid grid-cols-3 divide-x divide-zinc-200/70 rounded-lg bg-zinc-50/80 border border-zinc-100 py-2.5 text-center tabular-nums">
                      <div className="px-2">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Floors
                        </div>
                        <div className="text-xs font-bold text-zinc-900 mt-0.5">
                          {floorCount}
                        </div>
                      </div>
                      <div className="px-2">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Stores
                        </div>
                        <div className="text-xs font-bold text-zinc-900 mt-0.5">
                          {activeStoresCount}
                          <span className="text-zinc-400 font-normal">/{totalStoresCount}</span>
                        </div>
                      </div>
                      <div className="px-2">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Products
                        </div>
                        <div className="text-xs font-bold text-zinc-900 mt-0.5">
                          {mallProductsCount}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(mall)}
                        className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Edit</span>
                      </button>

                      <Link
                        href={`/admin/stores?mall=${mall.id}`}
                        className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Store className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Stores</span>
                      </Link>

                      <Link
                        href={`/mall/${mall.id}`}
                        target="_blank"
                        aria-label="View mall in storefront"
                        className="h-9 w-9 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 active:bg-zinc-100 inline-flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleMallStatus(mall.id, mall.status)}
                        aria-label={mall.status === 'active' ? 'Deactivate mall' : 'Activate mall'}
                        className="h-9 w-9 rounded-lg border border-zinc-200 bg-white text-amber-600 hover:bg-amber-50 active:bg-amber-100 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        {mall.status === 'active' ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMall(mall.id, mall.name)}
                        aria-label="Delete mall"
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
                    <th className="px-5 py-4 w-[280px]">Mall</th>
                    <th className="px-5 py-4 w-[240px]">Location & Zone</th>
                    <th className="px-5 py-4">Floors</th>
                    <th className="px-5 py-4">Stores (Active / Total)</th>
                    <th className="px-5 py-4">Products</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {paginatedMalls.map((mall) => {
                    const mallStores = stores.filter((s) => s.mall_id === mall.id);
                    const activeStoresCount = mallStores.filter(
                      (s) => s.status === 'active'
                    ).length;
                    const totalStoresCount = mallStores.length;

                    const storeIds = mallStores.map((s) => s.id);
                    const mallProductsCount = products.filter((p) =>
                      storeIds.includes(p.store_id)
                    ).length;
                    const floorCount =
                      Array.isArray(mall.floors_layout) && mall.floors_layout.length > 0
                        ? mall.floors_layout.length
                        : mall.floors || 1;

                    return (
                      <tr key={mall.id} className="hover:bg-zinc-50/50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0">
                              {mall.image_url ? (
                                <img
                                  src={mall.image_url}
                                  alt={mall.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                  <Building2 size={18} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-zinc-900 truncate">
                                {mall.name}
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5 truncate font-mono">
                                MALL-{mall.id.split('-')[0].toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-zinc-800 text-[13px] truncate">
                            {mall.address || 'Address not set'}
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            {mall.city || 'Tehran'} • {mall.zone?.split(' (')[0] || 'Unzoned'}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center justify-center px-2 py-1 bg-zinc-100 rounded text-xs font-medium text-zinc-700">
                            {floorCount} Floors
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-semibold ${
                                activeStoresCount > 0 ? 'text-zinc-900' : 'text-zinc-400'
                              }`}
                            >
                              {activeStoresCount}
                            </span>
                            <span className="text-zinc-400 text-[11px]">
                              / {totalStoresCount} registered
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-zinc-600 font-medium text-[13px]">
                            {mallProductsCount} SKUs
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {mall.status === 'active' ? (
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
                              href={`/mall/${mall.id}`}
                              target="_blank"
                              title="View Mall in Storefront"
                              className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(mall)}
                              title="Edit Mall & Floors"
                              className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <Link
                              href={`/admin/stores?mall=${mall.id}`}
                              title="Manage Stores in this Mall"
                              className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                            >
                              <Store className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleMallStatus(mall.id, mall.status)}
                              title={
                                mall.status === 'active' ? 'Deactivate Mall' : 'Activate Mall'
                              }
                              className="p-1.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                            >
                              {mall.status === 'active' ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMall(mall.id, mall.name)}
                              title="Delete Mall"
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
          totalItems={filteredMalls.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      {isAddModalOpen && (
        <AddMallModal
          supabase={supabase}
          editingMall={editingMall}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            fetchData();
          }}
        />
      )}
    </div>
  );
}