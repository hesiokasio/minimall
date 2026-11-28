'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, X, Plus, ArrowUp, ArrowDown, Trash2, Utensils, Layers } from 'lucide-react';

interface FloorItem {
  id: string;
  code: string;
  title: string;
  type: 'retail' | 'food_court';
}

const MALL_ZONES = [
  'North (شمال شهر)',
  'Center / Bazaar (مرکز و بازار)',
  'West (غرب)',
  'East (شرق)',
  'South (جنوب)',
];

const MALL_CATEGORIES = [
  'Mixed Luxury & Retail (مرکز خرید جامع)',
  'Apparel & Fashion (بورس پوشاک و مد)',
  'Electronics & Mobile (بورس دیجیتال و موبایل)',
  'Construction & Interior (بورس ساختمان و دکوراسیون)',
  'Jewelry & Gold (بورس طلا و جواهر)',
  'Home & Kitchen (بورس لوازم خانگی)',
];

const DEFAULT_FLOORS: FloorItem[] = [
  { id: 'f-2', code: '2', title: 'طبقه ۲', type: 'retail' },
  { id: 'f-1', code: '1', title: 'طبقه ۱', type: 'retail' },
  { id: 'f-gf', code: 'GF', title: 'همکف', type: 'retail' },
];

const getInitialFloors = (editingMall: any): FloorItem[] => {
  if (Array.isArray(editingMall?.floors_layout) && editingMall.floors_layout.length > 0) {
    return editingMall.floors_layout.map((f: any, idx: number) => ({
      id: `existing-${idx}-${Date.now()}`,
      code: String(f.code ?? idx + 1),
      title: String(f.title ?? `طبقه ${f.code ?? idx + 1}`),
      type: f.type === 'food_court' ? 'food_court' : 'retail',
    }));
  }

  if (editingMall?.floors && Number(editingMall.floors) > 0) {
    return Array.from({ length: Number(editingMall.floors) }, (_, idx) => ({
      id: `legacy-${idx}-${Date.now()}`,
      code: String(idx + 1),
      title: `طبقه ${idx + 1}`,
      type: 'retail' as const,
    })).reverse();
  }

  return DEFAULT_FLOORS;
};

export default function AddMallModal({ supabase, editingMall = null, onClose, onSuccess }: any) {
  const isEditing = Boolean(editingMall);

  const [isVisible, setIsVisible] = useState(false);

  const [form, setForm] = useState({
    name: editingMall?.name || '',
    city: editingMall?.city || 'Tehran',
    zone: editingMall?.zone || MALL_ZONES[0],
    category: editingMall?.category || MALL_CATEGORIES[0],
    address: editingMall?.address || '',
    status: editingMall?.status || 'active',
    image:
      editingMall?.image_url ||
      editingMall?.cover_image ||
      'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=600&q=80',
    description: editingMall?.description || '',
  });
  const [floorsLayout, setFloorsLayout] = useState<FloorItem[]>(() => getInitialFloors(editingMall));
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<any>({});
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

  const addUpperFloor = () => {
    const positiveNumbers = floorsLayout
      .map((f) => Number(f.code))
      .filter((n) => !Number.isNaN(n) && n > 0);
    const nextNum = positiveNumbers.length > 0 ? Math.max(...positiveNumbers) + 1 : 1;

    setFloorsLayout((prev) => [
      {
        id: `f-${Date.now()}`,
        code: String(nextNum),
        title: `طبقه ${nextNum}`,
        type: 'retail',
      },
      ...prev,
    ]);
  };

  const addFoodCourt = () => {
    const fcCount = floorsLayout.filter((f) => f.type === 'food_court').length;
    const code = fcCount === 0 ? 'FC' : `FC${fcCount + 1}`;
    const title = fcCount === 0 ? 'فودکورت' : `فودکورت ${fcCount + 1}`;

    setFloorsLayout((prev) => [
      {
        id: `fc-${Date.now()}`,
        code,
        title,
        type: 'food_court',
      },
      ...prev,
    ]);
  };

  const addBasementFloor = () => {
    const negativeNumbers = floorsLayout
      .map((f) => Number(f.code))
      .filter((n) => !Number.isNaN(n) && n < 0);
    const nextNum = negativeNumbers.length > 0 ? Math.min(...negativeNumbers) - 1 : -1;

    setFloorsLayout((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        code: String(nextNum),
        title: `منفی ${Math.abs(nextNum)}`,
        type: 'retail',
      },
    ]);
  };

  const moveFloor = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= floorsLayout.length) return;
    setFloorsLayout((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const updateFloor = (id: string, field: keyof FloorItem, value: string) => {
    setFloorsLayout((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const toggleFloorType = (id: string) => {
    setFloorsLayout((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, type: item.type === 'food_court' ? 'retail' : 'food_court' }
          : item
      )
    );
  };

  const removeFloor = (id: string) => {
    if (floorsLayout.length <= 1) return;
    setFloorsLayout((prev) => prev.filter((item) => item.id !== id));
  };

  const validate = () => {
    const errs: any = {};
    if (!form.name.trim()) errs.name = 'Mall name is required.';
    if (!form.city.trim()) errs.city = 'City is required.';
    if (!form.address.trim()) errs.address = 'Address is required.';
    if (floorsLayout.length === 0) errs.floors = 'At least one floor is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);

    try {
      let finalImageUrl = form.image;

      if (uploadFile) {
        const ext = uploadFile.name.split('.').pop();
        const fileName = `mall-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('banners')
          .upload(fileName, uploadFile);
        if (!upErr) {
          const { data } = supabase.storage.from('banners').getPublicUrl(fileName);
          finalImageUrl = data.publicUrl;
        }
      }

      const cleanLayout = floorsLayout.map(({ code, title, type }) => ({
        code: code.trim() || '1',
        title: title.trim() || code.trim(),
        type,
      }));

      const payload = {
        name: form.name,
        city: form.city,
        zone: form.zone,
        category: form.category,
        address: form.address,
        floors: cleanLayout.length,
        floors_layout: cleanLayout,
        status: form.status,
        image_url: finalImageUrl,
        description: form.description,
      };

      if (isEditing) {
        const { error } = await supabase
          .from('malls')
          .update(payload)
          .eq('id', editingMall.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('malls').insert([payload]);
        if (error) {
          const retry = await supabase
            .from('malls')
            .insert([{ name: form.name, image_url: finalImageUrl }]);
          if (retry.error) throw retry.error;
        }
      }

      setIsVisible(false);
      setTimeout(() => {
        if (onSuccess) onSuccess(form.name);
        else if (onClose) onClose();
      }, 220);
    } catch (err: any) {
      alert('Error saving mall: ' + (err?.message || 'Check database permissions'));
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
        className={`w-full max-w-xl bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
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
              {isEditing ? 'Edit Shopping Mall' : 'Add New Shopping Mall'}
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              {isEditing
                ? 'Update mall details, floor layout, and category'
                : 'Define location, floor layout, and specialty category'}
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
          id="add-mall-form"
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Mall Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Palladium Mall / پاساژ پالادیوم"
                className={inputClass}
              />
              {errors.name && <p className="text-rose-600 text-[11px] mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className={labelClass}>
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Tehran"
                className={inputClass}
              />
              {errors.city && <p className="text-rose-600 text-[11px] mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className={labelClass}>
                Zone / District (منطقه) <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                {MALL_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Primary Category (بورس / کاربری پاساژ) <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                {MALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Street Address (آدرس دقیق) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Moghaddas Ardebili St, Zafaraniyeh"
                className={inputClass}
              />
              {errors.address && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.address}</p>
              )}
            </div>

            {/* Building Floors Editor */}
            <div className="sm:col-span-2 space-y-2.5 p-3 sm:p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <Layers className="w-3.5 h-3.5 text-zinc-700" />
                  <span className="font-semibold text-zinc-800">
                    Building Floors ({floorsLayout.length})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={addUpperFloor}
                    className="px-2.5 py-1.5 sm:py-1 rounded-md bg-white border border-zinc-200 hover:border-zinc-400 text-[11px] font-medium text-zinc-700 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Upper Floor
                  </button>
                  <button
                    type="button"
                    onClick={addFoodCourt}
                    className="px-2.5 py-1.5 sm:py-1 rounded-md bg-amber-50 border border-amber-200 hover:bg-amber-100 text-[11px] font-medium text-amber-800 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Utensils className="w-3 h-3" /> Food Court
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                {floorsLayout.map((floor, idx) => (
                  <div
                    key={floor.id}
                    className={`flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-lg border bg-white transition-colors ${
                      floor.type === 'food_court'
                        ? 'border-amber-200/90 bg-amber-50/30'
                        : 'border-zinc-200/80'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveFloor(idx, 'up')}
                        disabled={idx === 0}
                        className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-25 cursor-pointer"
                        title="Move Up"
                        aria-label="Move floor up"
                      >
                        <ArrowUp className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFloor(idx, 'down')}
                        disabled={idx === floorsLayout.length - 1}
                        className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-25 cursor-pointer"
                        title="Move Down"
                        aria-label="Move floor down"
                      >
                        <ArrowDown className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={floor.code}
                      onChange={(e) => updateFloor(floor.id, 'code', e.target.value)}
                      placeholder="Code"
                      className="w-12 sm:w-14 h-8 px-1.5 sm:px-2 text-center font-mono font-semibold text-xs sm:text-[11px] border border-zinc-200 rounded-md bg-zinc-50 focus:bg-white focus:outline-none focus:border-zinc-900 shrink-0"
                    />

                    <input
                      type="text"
                      value={floor.title}
                      onChange={(e) => updateFloor(floor.id, 'title', e.target.value)}
                      placeholder="Floor title..."
                      className="flex-1 min-w-0 h-8 px-2.5 text-xs sm:text-[11px] border border-zinc-200 rounded-md focus:outline-none focus:border-zinc-900"
                    />

                    <button
                      type="button"
                      onClick={() => toggleFloorType(floor.id)}
                      title={floor.type === 'food_court' ? 'Food Court' : 'Switch to Food Court'}
                      aria-label="Toggle food court"
                      className={`p-1.5 rounded-md border transition-colors cursor-pointer shrink-0 ${
                        floor.type === 'food_court'
                          ? 'bg-amber-100 border-amber-300 text-amber-800'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-400 hover:text-zinc-700'
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFloor(floor.id)}
                      disabled={floorsLayout.length <= 1}
                      title="Remove Floor"
                      aria-label="Remove floor"
                      className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-25 cursor-pointer transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-400">
                  Top to bottom matches elevator order
                </span>
                <button
                  type="button"
                  onClick={addBasementFloor}
                  className="px-2.5 py-1.5 sm:py-1 rounded-md bg-white border border-zinc-200 hover:border-zinc-400 text-[11px] font-medium text-zinc-700 inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" /> Basement (-1, -2...)
                </button>
              </div>
              {errors.floors && <p className="text-rose-600 text-[11px]">{errors.floors}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-2.5">
              <label className="block text-xs font-medium text-zinc-700">
                Cover Image (Upload or URL)
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={previewUrl || form.image}
                  alt="Preview"
                  className="w-12 h-12 rounded-lg object-cover border border-zinc-200 shrink-0"
                />
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-zinc-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-100 file:text-zinc-700 hover:file:bg-zinc-200 cursor-pointer"
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Short Description (Optional)</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief summary about this shopping center..."
                className="w-full p-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 transition-colors resize-none"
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
            form="add-mall-form"
            disabled={submitting}
            className="w-full sm:w-auto h-11 sm:h-9 px-5 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Mall'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}