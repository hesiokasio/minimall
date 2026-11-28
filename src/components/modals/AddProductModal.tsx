'use client';

import React, { useState, useEffect } from 'react';
import { Package, X, Loader2 } from 'lucide-react';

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

export default function AddProductModal({ supabase, stores = [], onClose, onSuccess }: any) {
  const [isVisible, setIsVisible] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    storeId: stores?.[0]?.id || '',
    category: CATEGORIES[0],
    price: '',
    stock: 25,
    status: 'active',
    image: '',
    description: '',
  });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!uploadFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile]);

  const handleClose = () => {
    if (submitting) return;
    setIsVisible(false);
    setTimeout(() => {
      if (onClose) onClose();
    }, 280);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !form.name.trim() || !form.price) return;
    setSubmitting(true);

    try {
      let finalImageUrl = form.image;

      if (uploadFile) {
        const ext = uploadFile.name.split('.').pop();
        const fileName = `prod-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('banners')
          .upload(fileName, uploadFile);
        if (!upErr) {
          const { data } = supabase.storage.from('banners').getPublicUrl(fileName);
          finalImageUrl = data.publicUrl;
        }
      }

      const fullPayload: any = {
        name: form.name,
        sku: form.sku,
        store_id: form.storeId || null,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
        image_url: finalImageUrl,
        description: form.description,
      };

      const { error } = await supabase.from('products').insert([fullPayload]);

      if (error) {
        const retry = await supabase.from('products').insert([
          { name: form.name, price: Number(form.price), image_url: finalImageUrl },
        ]);
        if (retry.error) throw retry.error;
      }

      setIsVisible(false);
      setTimeout(() => {
        if (onSuccess) onSuccess(form.name);
        else if (onClose) onClose();
      }, 220);
    } catch (err: any) {
      alert('Error adding product: ' + (err?.message || 'Database error'));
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
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
              Add Catalog Product
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              Register a new SKU and assign it to a tenant store.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-product-form"
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Product Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Lumina Reference Monitor"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>SKU Code</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                placeholder="PRM-001"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>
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

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Assigned Store <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.storeId}
                onChange={(e) => setForm({ ...form, storeId: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">Select Store...</option>
                {stores.map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className={labelClass}>
                  Price <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Stock Quantity</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="active">Active & Visible</option>
                <option value="inactive">Hidden (Draft)</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-2.5 pt-1">
              <label className="block text-xs font-medium text-zinc-700">
                Product Image (Upload or URL)
              </label>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center shrink-0 overflow-hidden mt-0.5">
                  {previewUrl || form.image ? (
                    <img
                      src={previewUrl || form.image}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-5 h-5 text-zinc-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-zinc-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-100 file:text-zinc-700 hover:file:bg-zinc-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Or paste an image URL..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Product Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors resize-none"
                placeholder="Product details, material, dimensions..."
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
            form="add-product-form"
            disabled={submitting}
            className="w-full sm:w-auto h-11 sm:h-9 px-5 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{submitting ? 'Saving...' : 'Add Product'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}