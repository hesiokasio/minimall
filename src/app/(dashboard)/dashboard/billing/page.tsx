'use client';

import React, { useState, useEffect } from 'react';
import { Check, Loader2, Zap } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

const plans = [
  {
    id: 'monthly',
    name: '1 Month Plan',
    price: '۵۰۰,۰۰۰',
    durationLabel: '30 days',
    durationDays: 30,
    description: 'Perfect for testing the platform.',
    features: ['Full Dashboard Access', 'Unlimited Products', 'Basic Analytics', 'Standard Support'],
    isPopular: false,
  },
  {
    id: 'quarterly',
    name: '3 Months Plan',
    price: '۱,۳۵۰,۰۰۰',
    durationLabel: '90 days',
    durationDays: 90,
    description: 'Save 10% with our quarterly plan.',
    features: ['Full Dashboard Access', 'Unlimited Products', 'Advanced Analytics', 'Priority Support'],
    isPopular: true,
  },
  {
    id: 'yearly',
    name: '1 Year Plan',
    price: '۴,۸۰۰,۰۰۰',
    durationLabel: '365 days',
    durationDays: 365,
    description: 'Best value for serious businesses.',
    features: ['Full Dashboard Access', 'Unlimited Products', 'Custom Domain Support', '24/7 Dedicated Support'],
    isPopular: false,
  },
];

export default function BillingPage() {
  const supabase = createClient();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, [supabase]);

  const handleSubscribe = async (plan: (typeof plans)[0]) => {
    if (!user || loadingId) return;
    setLoadingId(plan.id);

    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + plan.durationDays);

      const { error: subError } = await supabase
        .from('subscriptions')
        .insert([
          {
            vendor_id: user.id,
            plan_name: plan.name,
            status: 'active',
            start_date: startDate.toISOString(),
            end_date: endDate.toISOString(),
          },
        ]);

      if (subError) throw subError;

      const { error: storeError } = await supabase
        .from('stores')
        .update({ status: 'active' })
        .eq('owner_id', user.id);

      if (storeError) {
        console.error('Error updating store status:', storeError);
      }

      window.location.href = '/dashboard';
    } catch (error: any) {
      console.error('Error activating subscription:', error.message);
      alert('خطایی در فعال‌سازی رخ داد.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-12">
        <h1 className="text-2xl sm:text-4xl font-bold text-zinc-900 tracking-tight">
          Choose Your Plan
        </h1>
        <p className="mt-2.5 sm:mt-4 text-zinc-500 text-xs sm:text-base leading-relaxed">
          Activate your store to make it visible to customers and start receiving orders today.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 xl:gap-8 items-stretch max-w-md mx-auto lg:max-w-none">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative flex flex-col p-5 xl:p-7 bg-white rounded-2xl border transition-shadow ${
              plan.isPopular
                ? 'border-zinc-900 shadow-lg shadow-zinc-200/80 mt-2 lg:mt-0'
                : 'border-zinc-200/90 shadow-sm'
            }`}
          >
            {plan.isPopular && (
              <div className="absolute -top-3.5 left-0 right-0 mx-auto w-fit px-3 py-1 rounded-full bg-zinc-900 text-white text-[11px] font-semibold flex items-center gap-1 shadow-sm whitespace-nowrap">
                <Zap className="w-3 h-3 fill-current" />
                Most Popular
              </div>
            )}

            <div className="mb-5 xl:mb-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base xl:text-lg font-semibold text-zinc-900">{plan.name}</h3>
                <span className="text-[11px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                  {plan.durationLabel}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 lg:min-h-[40px] leading-relaxed">
                {plan.description}
              </p>
              <div className="mt-4 xl:mt-6 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
                <span className="text-2xl xl:text-3xl font-bold text-zinc-900 tracking-tight">
                  {plan.price}
                </span>
                <span className="text-xs sm:text-sm font-medium text-zinc-500">Toman</span>
              </div>
            </div>

            <ul className="flex-1 space-y-2.5 xl:space-y-3.5 mb-6 xl:mb-8 pt-4 border-t border-zinc-100">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-zinc-900 shrink-0 mt-0.5" />
                  <span className="text-xs xl:text-sm text-zinc-600">{feature}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => handleSubscribe(plan)}
              disabled={loadingId !== null}
              className={`w-full h-11 px-4 rounded-xl text-xs sm:text-sm font-medium transition-colors flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                plan.isPopular
                  ? 'bg-zinc-900 text-white hover:bg-zinc-800 active:bg-zinc-950 shadow-sm'
                  : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 active:bg-zinc-300/70'
              }`}
            >
              {loadingId === plan.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Activate Now'
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}