'use client';

import React from 'react';
import { Download, MonitorX, TrendingUp, TrendingDown } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

const DEMO_MALL_SALES = [
  { name: 'Century City', volume: 590000 },
  { name: 'Aventura Mall', volume: 480000 },
  { name: 'Brookfield Pl', volume: 380000 },
];

const DEMO_TOP_PRODUCTS = [
  { name: 'Lumina Studio Reference Monitor 5K', sku: 'LUM-MON-27', units: 194, revenue: 290806 },
  { name: 'Chronos Calibre 89 Automatic', sku: 'CHR-CAL-89', units: 31, revenue: 260400 },
  { name: 'Double-Faced Cashmere Overcoat', sku: 'KKA-CT-09', units: 142, revenue: 177500 },
  { name: 'Resurrection Aromatique Hand Balm', sku: 'AES-HB-500', units: 1120, revenue: 108640 },
];

export default function SalesAnalyticsPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Sales & Performance Analytics
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] sm:text-[11px] font-semibold text-amber-700 uppercase tracking-wide whitespace-nowrap">
              Labeled Demo Dataset
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
            Transparent commercial reporting. Revenue is never derived or fabricated from static product catalog prices.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            className="h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-white border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 hover:border-zinc-300 text-zinc-700 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer"
          >
            <MonitorX className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Simulate Disconnected POS</span>
          </button>
          <button
            type="button"
            className="h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Gross Revenue */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] sm:text-[13px] font-medium text-zinc-500 mb-1.5 sm:mb-2 truncate">
              Gross Revenue (Demo)
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <div className="text-lg sm:text-2xl xl:text-3xl font-bold text-zinc-900 tracking-tight tabular-nums">
                $1,465,600
              </div>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] sm:text-[11px] font-semibold">
                <TrendingUp className="w-3 h-3" /> +9.8%
              </span>
            </div>
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-3 sm:mt-4 leading-snug">
            Last 30 days across 5 active stores
          </div>
        </div>

        {/* Card 2: Completed Orders */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] sm:text-[13px] font-medium text-zinc-500 mb-1.5 sm:mb-2 truncate">
              Completed Orders (Demo)
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <div className="text-lg sm:text-2xl xl:text-3xl font-bold text-zinc-900 tracking-tight tabular-nums">
                5,427
              </div>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] sm:text-[11px] font-semibold">
                <TrendingUp className="w-3 h-3" /> +7.4%
              </span>
            </div>
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-3 sm:mt-4 leading-snug">
            Verified POS receipts
          </div>
        </div>

        {/* Card 3: Average Order Value */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] sm:text-[13px] font-medium text-zinc-500 mb-1.5 sm:mb-2 truncate">
              Average Order Value
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <div className="text-lg sm:text-2xl xl:text-3xl font-bold text-zinc-900 tracking-tight tabular-nums">
                $270.05
              </div>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] sm:text-[11px] font-semibold">
                <TrendingUp className="w-3 h-3" /> +3.3%
              </span>
            </div>
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-3 sm:mt-4 leading-snug">
            Up from $261.40 prior period
          </div>
        </div>

        {/* Card 4: Refunds & Cancellations */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] sm:text-[13px] font-medium text-zinc-500 mb-1.5 sm:mb-2 truncate">
              Refunds & Cancellations
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <div className="text-lg sm:text-2xl xl:text-3xl font-bold text-zinc-900 tracking-tight tabular-nums">
                $32,340
              </div>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded bg-emerald-50/60 text-emerald-700 text-[10px] sm:text-[11px] font-semibold">
                <TrendingDown className="w-3 h-3" /> -0.4%
              </span>
            </div>
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-3 sm:mt-4 leading-snug">
            2.2% of gross volume
          </div>
        </div>
      </div>

      {/* Charts & Lists Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Bar Chart */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col">
          <div className="mb-5 sm:mb-8">
            <h2 className="text-sm font-semibold text-zinc-900">Sales by Shopping Mall (Demo)</h2>
            <p className="text-xs text-zinc-500 mt-1">
              Aggregated tenant POS volume per commercial center
            </p>
          </div>

          <div className="h-56 sm:h-64 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEMO_MALL_SALES}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                maxBarSize={64}
              >
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#71717a' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#71717a' }}
                  tickFormatter={(val) => `$${val / 1000}k`}
                />
                <RechartsTooltip
                  cursor={{ fill: '#f4f4f5' }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    color: '#fff',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '12px',
                  }}
                  formatter={(value: any) => [`$${Number(value || 0).toLocaleString()}`, 'Volume']}
                />
                <Bar dataKey="volume" fill="#18181b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Top Products List */}
        <div className="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-sm font-semibold text-zinc-900">Best-Selling Products (Demo)</h2>
            <p className="text-xs text-zinc-500 mt-1">
              Top velocity SKUs from connected store terminals
            </p>
          </div>

          <div className="flex flex-col divide-y divide-zinc-100">
            {DEMO_TOP_PRODUCTS.map((prod, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-[13px] font-semibold text-zinc-900 truncate">
                    {prod.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5 font-mono flex flex-wrap items-center gap-x-1.5">
                    <span>{prod.sku}</span>
                    <span>•</span>
                    <span>{prod.units} units sold</span>
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                  ${prod.revenue.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}