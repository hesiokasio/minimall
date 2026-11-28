'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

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

export default function AddStoreModal({ supabase, malls = [], onClose, onSuccess }: any) {
  const [isVisible, setIsVisible] = useState(false);

  const [form, setForm] = useState({
    name: '',
    mallId: malls?.[0]?.id || '',
    floor: 1,
    unit: '101',
    category: CATEGORIES[0],
    status: 'active',
    owner: '',
    phone: '',
    email: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleClose = () => {
    if (submitting) return;
    setIsVisible(false);
    setTimeout(() => {
      if (onClose) onClose();
    }, 280);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !form.name.trim()) return;
    setSubmitting(true);

    try {
      const fullPayload: any = {
        name: form.name,
        brand_name: form.name,
        mall_id: form.mallId || null,
        floor: Number(form.floor),
        unit: form.unit,
        category: form.category,
        status: form.status,
        owner: form.owner,
        phone: form.phone,
        email: form.email,
        description: form.description,
      };

      const { error } = await supabase.from('stores').insert([fullPayload]);

      if (error) {
        const retry = await supabase
          .from('stores')
          .insert([{ name: form.name, category: form.category }]);
        if (retry.error) throw retry.error;
      }

      setIsVisible(false);
      setTimeout(() => {
        if (onSuccess) onSuccess(form.name);
        else if (onClose) onClose();
      }, 220);
    } catch (err: any) {
      alert('Error registering store: ' + (err?.message || 'Check database'));
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors';
  const labelClass = 'block text-xs font-medium text-zinc-700 mb-1.5';

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={handleClose}
    >
      <div
        className={`w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isVisible
            ? 'translate-y-0 sm:scale-100 sm:opacity-100'
            : 'translate-y-full sm:translate-y-4 sm:scale-95 sm:opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* دستگیره بصری Bottom Sheet (فقط در موبایل) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-zinc-900">Register Store</h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Assign a new tenant store to a shopping center
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-store-form"
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Store Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Promer Flagship Store"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Assigned Mall</label>
              <select
                value={form.mallId}
                onChange={(e) => setForm({ ...form, mallId: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Select Mall...</option>
                {malls.map((m: any) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-2">
              <div>
                <label className={labelClass}>Floor</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={form.floor}
                  onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Unit #</label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Business Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Operational Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="active">Active</option>
                <option value="pending">Pending Approval</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Owner / Manager</label>
              <input
                type="text"
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                placeholder="Manager Name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Contact Phone</label>
              <input
                type="tel"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0912..."
                className={inputClass}
              />
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 shrink-0 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-store-form"
            disabled={submitting}
            className="w-full sm:w-auto h-11 sm:h-9 px-5 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{submitting ? 'Saving...' : 'Register Store'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}