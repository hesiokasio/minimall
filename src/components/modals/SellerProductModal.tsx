'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, UploadCloud, Trash2, Loader2 } from 'lucide-react';
import { createClient } from '../../utils/supabase/client';

interface SellerProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: any) => void;
  initialData?: any;
}

const CATEGORIES = [
  'Construction & Tools',
  'Home & Living',
  'Apparel & Fashion',
  'Beauty & Personal Care',
];

export default function SellerProductModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: SellerProductModalProps) {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: CATEGORIES[0],
    price: '',
    discount_percent: '',
    stock: 25,
    size: '',
    color: '',
    description: '',
  });

  const [images, setImages] = useState<{ file?: File; preview: string }[]>([]);

  useEffect(() => {
    if (initialData && isOpen) {
      setForm({
        name: initialData.name || '',
        sku: initialData.sku || '',
        category: initialData.category || CATEGORIES[0],
        price: initialData.price !== undefined ? String(initialData.price) : '',
        discount_percent: initialData.discount_percent ? String(initialData.discount_percent) : '',
        stock: initialData.stock !== undefined ? Number(initialData.stock) : 25,
        size: initialData.size || '',
        color: initialData.color || '',
        description: initialData.description || '',
      });

      if (Array.isArray(initialData.images) && initialData.images.length > 0) {
        setImages(initialData.images.map((url: string) => ({ preview: url })));
      } else {
        setImages([]);
      }
    } else if (!initialData && isOpen) {
      setForm({
        name: '',
        sku: '',
        category: CATEGORIES[0],
        price: '',
        discount_percent: '',
        stock: 25,
        size: '',
        color: '',
        description: '',
      });
      setImages([]);
    }
  }, [initialData, isOpen]);


  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (images.length >= 5) return;
      const file = e.target.files[0];
      const newImageUrl = URL.createObjectURL(file);
      setImages([...images, { file, preview: newImageUrl }]);
      e.target.value = '';
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImages(images.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent, targetStatus: string) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      return alert('Please fill in the required fields (Name & SKU).');
    }

    setIsUploading(true);

    try {
      let finalImageUrl = '';

      if (images.length > 0) {
        if (images[0].file) {
          const file = images[0].file;
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('products')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage.from('products').getPublicUrl(fileName);
          finalImageUrl = urlData.publicUrl;
        } else {
          finalImageUrl = images[0].preview;
        }
      }

      onSave({
        id: initialData?.id || `PRD-${Date.now().toString().slice(-4)}`,
        name: form.name,
        sku: form.sku.toUpperCase(),
        category: form.category,
        price: Number(form.price) || 0,
        discount_percent: Number(form.discount_percent) || 0,
        stock: Number(form.stock),
        size: form.size,
        color: form.color,
        description: form.description,
        status: targetStatus,
        image: finalImageUrl,
      });

      setForm({
        name: '',
        sku: '',
        category: CATEGORIES[0],
        price: '',
        discount_percent: '',
        stock: 25,
        size: '',
        color: '',
        description: '',
      });
      setImages([]);
    } catch (error: any) {
      alert('Error uploading image: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const inputClass =
    'w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none transition-colors';
  const labelClass = 'block text-xs font-medium text-zinc-700 mb-1.5';

  const numericPrice = Number(form.price) || 0;
  const numericDiscount = Math.min(99, Math.max(0, Number(form.discount_percent) || 0));
  const discountedPreviewPrice =
    numericDiscount > 0 ? Math.round(numericPrice * (1 - numericDiscount / 100)) : numericPrice;

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={() => !isUploading && onClose()}
    >
      <div
        className={`w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen
            ? 'translate-y-0 sm:scale-100 sm:opacity-100'
            : 'translate-y-full sm:translate-y-4 sm:scale-95 sm:opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* دستگیره بصری استاندارد Bottom Sheet (فقط در موبایل) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white">
          <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
            {initialData ? 'Edit Product & Discount' : 'Add Catalog Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Product Title *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="e.g. Promer Tile Adhesive 5kg"
              />
            </div>

            <div>
              <label className={labelClass}>Base SKU Code *</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="PRM-ADH-05"
              />
            </div>

            <div>
              <label className={labelClass}>Category *</label>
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

            {/* Price, Discount & Stock */}
            <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass}>Price (Toman) *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. 145000"
                />
              </div>

              <div>
                <label className={labelClass}>Discount (%)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="99"
                  value={form.discount_percent}
                  onChange={(e) => setForm({ ...form, discount_percent: e.target.value })}
                  className={inputClass}
                  placeholder="0–99"
                />
                {numericPrice > 0 && numericDiscount > 0 && (
                  <span className="block text-[10px] text-rose-600 font-semibold mt-1 tabular-nums">
                    Final: {discountedPreviewPrice.toLocaleString()} Toman (-{numericDiscount}%)
                  </span>
                )}
              </div>

              <div>
                <label className={labelClass}>Stock Quantity</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Size & Color */}
            <div className="sm:col-span-2 grid grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className={labelClass}>Size / Dimensions</label>
                <input
                  type="text"
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. 5kg pack"
                />
              </div>

              <div>
                <label className={labelClass}>Color / Finish</label>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. White"
                />
              </div>
            </div>

            {/* Product Description (خارج از دیو رنگ و با عرض کامل) */}
            <div className="sm:col-span-2">
              <label className={labelClass}>Product Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none transition-colors resize-none"
                placeholder="Write product details and specifications..."
              />
            </div>
          </div>

          {/* Product Images */}
          <div className="pt-3 border-t border-zinc-100">
            <div className="flex items-center justify-between mb-2.5">
              <label className="block text-xs font-medium text-zinc-700">Product Images</label>
              <span className="text-[11px] text-zinc-400">{images.length}/5 images</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3">
              {images.length < 5 && (
                <div
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                  className={`aspect-square rounded-xl border border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center gap-1.5 transition-colors ${
                    isUploading
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-zinc-400 active:bg-zinc-100 cursor-pointer'
                  }`}
                >
                  <UploadCloud className="w-5 h-5 sm:w-4 sm:h-4 text-zinc-400" />
                  <span className="text-[11px] sm:text-[10px] text-zinc-500 font-medium">
                    Upload
                  </span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                    disabled={isUploading}
                  />
                </div>
              )}

              {images.map((img, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-xl border border-zinc-200 relative group overflow-hidden bg-zinc-100"
                >
                  <img
                    src={img.preview}
                    alt={`upload-${index}`}
                    className="w-full h-full object-cover"
                  />

                  {/* دکمه حذف همیشه در دسترس روی موبایل */}
                  <button
                    type="button"
                    onClick={() => !isUploading && removeImage(index)}
                    disabled={isUploading}
                    aria-label="Remove image"
                    className="sm:hidden absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center backdrop-blur-xs active:bg-rose-600 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* حالت Hover روی دسکتاپ */}
                  <div className="hidden sm:flex absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center">
                    <button
                      type="button"
                      onClick={() => !isUploading && removeImage(index)}
                      disabled={isUploading}
                      className="p-1.5 bg-white/20 hover:bg-rose-500 text-white rounded backdrop-blur-sm transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 shrink-0 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2">
          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="h-10 sm:h-9 px-4 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => handleSubmit(e, 'draft')}
              disabled={isUploading}
              className="h-10 sm:h-9 px-4 rounded-xl sm:rounded-lg bg-white border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Save as Draft
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'active')}
            disabled={isUploading}
            className="w-full sm:w-auto h-11 sm:h-9 inline-flex items-center justify-center gap-2 px-5 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-70 sm:min-w-[130px] cursor-pointer shadow-sm"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>
              {isUploading ? 'Saving...' : initialData ? 'Save Changes' : 'Publish Product'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}