'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Eye,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CreditCard,
  Calendar,
  Building2,
} from 'lucide-react';
import TablePagination from '../../../../components/layout/TablePagination';

const MOCK_SUBSCRIPTIONS = [
  {
    id: 1,
    storeName: 'Promer',
    mall: 'پاساژ رویال',
    plan: 'Annual Pro',
    amount: '$1,200',
    expiryDate: 'Oct 25, 2027',
    status: 'Active',
  },
  {
    id: 2,
    storeName: 'Promer2',
    mall: 'Doll Mall',
    plan: 'Quarterly Plus',
    amount: '$350',
    expiryDate: 'Dec 15, 2026',
    status: 'Expiring',
  },
  {
    id: 3,
    storeName: 'Brand X',
    mall: 'Doll Mall',
    plan: 'Monthly Starter',
    amount: '$150',
    expiryDate: 'Oct 10, 2026',
    status: 'Expired',
  },
];

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Active
      </span>
    );
  }
  if (status === 'Expiring') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-medium whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Expiring
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" />
      Expired
    </span>
  );
};

export default function SubscriptionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOption, setSortOption] = useState('newest');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, planFilter, statusFilter, sortOption, itemsPerPage]);

  const filteredSubscriptions = useMemo(() => {
    const result = MOCK_SUBSCRIPTIONS.filter((sub) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        sub.storeName.toLowerCase().includes(q) || sub.mall.toLowerCase().includes(q);
      const matchesPlan = planFilter === 'all' || sub.plan === planFilter;
      const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
      return matchesSearch && matchesPlan && matchesStatus;
    });

    switch (sortOption) {
      case 'oldest':
        return [...result].sort((a, b) => a.id - b.id);
      case 'name-asc':
        return [...result].sort((a, b) => a.storeName.localeCompare(b.storeName));
      case 'newest':
      default:
        return [...result].sort((a, b) => b.id - a.id);
    }
  }, [searchQuery, planFilter, statusFilter, sortOption]);

  const paginatedSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeCount = MOCK_SUBSCRIPTIONS.filter((s) => s.status === 'Active').length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 text-zinc-900 font-sans">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-zinc-900">
              Subscriptions
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[11px] font-medium text-zinc-600">
              {activeCount} Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Vendor subscription plans, billing cycles, and platform revenue tracking.
          </p>
        </div>

        <button
          type="button"
          className="w-full sm:w-auto h-10 sm:h-auto bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Subscription</span>
        </button>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-xl border border-zinc-200/80 p-3.5 sm:p-4 shadow-sm flex flex-col gap-3.5 sm:gap-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {/* Search Input */}
          <div className="relative col-span-2">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by store name or mall..."
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg text-sm sm:text-[13px] text-zinc-700 bg-zinc-50/60 focus:bg-white outline-none focus:border-zinc-400 transition-colors"
            />
          </div>

          {/* All Plans Dropdown */}
          <div className="relative">
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none border border-zinc-200 rounded-lg pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] text-zinc-700 outline-none focus:border-zinc-400 bg-white cursor-pointer truncate"
            >
              <option value="all">All Plans</option>
              <option value="Annual Pro">Annual Pro</option>
              <option value="Quarterly Plus">Quarterly Plus</option>
              <option value="Monthly Starter">Monthly Starter</option>
            </select>
            <ChevronDown className="w-4 h-4 text-zinc-400 pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* All Statuses Dropdown */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 sm:h-[38px] appearance-none border border-zinc-200 rounded-lg pl-2.5 sm:pl-3 pr-7 sm:pr-8 text-xs sm:text-[13px] text-zinc-700 outline-none focus:border-zinc-400 bg-white cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expiring">Expiring</option>
              <option value="Expired">Expired</option>
            </select>
            <ChevronDown className="w-4 h-4 text-zinc-400 pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Bottom Row: Results Count & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-zinc-100">
          <div className="text-xs sm:text-[13px] text-zinc-500">
            Showing{' '}
            <strong className="font-semibold text-zinc-900">{filteredSubscriptions.length}</strong>{' '}
            of{' '}
            <strong className="font-semibold text-zinc-900">{MOCK_SUBSCRIPTIONS.length}</strong>{' '}
            subscriptions
          </div>

          <div className="relative w-full sm:w-48">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full h-9 sm:h-auto appearance-none border border-zinc-200 rounded-lg sm:rounded-md pl-3 pr-8 py-1.5 text-xs sm:text-[13px] font-medium text-zinc-700 outline-none focus:border-zinc-400 bg-white cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="name-asc">Sort: A–Z</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-sm overflow-hidden flex flex-col">
        {paginatedSubscriptions.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <CreditCard className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No subscriptions found</h3>
            <p className="text-xs text-zinc-500 mt-1">
              No subscriptions found matching your criteria.
            </p>
            {(searchQuery || planFilter !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPlanFilter('all');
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
              {paginatedSubscriptions.map((sub) => (
                <div key={sub.id} className="p-4 space-y-3.5 bg-white">
                  {/* Top Row: Store & Mall | Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-zinc-900 truncate">
                        {sub.storeName}
                      </h3>
                      <div className="inline-flex items-center gap-1 text-[11px] text-zinc-500 mt-0.5 truncate">
                        <Building2 className="w-3 h-3 text-zinc-400 shrink-0" />
                        <span className="truncate">{sub.mall}</span>
                      </div>
                    </div>
                    <StatusBadge status={sub.status} />
                  </div>

                  {/* Middle Box: Plan, Expiry & Amount */}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-zinc-50/80 border border-zinc-100">
                    <div className="min-w-0 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
                        <CreditCard className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{sub.plan}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                        <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                        <span>Expires {sub.expiryDate}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                        Amount
                      </div>
                      <div className="text-sm font-bold text-zinc-900 mt-0.5">{sub.amount}</div>
                    </div>
                  </div>

                  {/* Bottom Action */}
                  <button
                    type="button"
                    className="w-full h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-zinc-500" />
                    <span>View Details</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table (فقط در تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-zinc-50/80 border-b border-zinc-200">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">
                      Store & Mall
                    </th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">
                      Plan Tier
                    </th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">
                      Expiry Date
                    </th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">
                      Status
                    </th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {paginatedSubscriptions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-zinc-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-zinc-900">{sub.storeName}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">{sub.mall}</div>
                      </td>
                      <td className="px-6 py-4 text-zinc-600">{sub.plan}</td>
                      <td className="px-6 py-4 font-semibold text-zinc-900 tabular-nums">
                        {sub.amount}
                      </td>
                      <td className="px-6 py-4 text-zinc-600">{sub.expiryDate}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={sub.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-zinc-500 hover:text-zinc-900 transition-colors rounded-lg hover:bg-zinc-100 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="text-xs font-medium">View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <TablePagination
          totalItems={filteredSubscriptions.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
}