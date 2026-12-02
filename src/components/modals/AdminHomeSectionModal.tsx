'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Image as ImageIcon,
  X,
  Link as LinkIcon,
  DollarSign,
  Type,
  Upload,
  Loader2,
} from 'lucide-react';

export const SECTION_TYPES = [
  { label: 'بنر تمام‌عرض (Full Banner)', value: 'full_banner' },
  { label: 'بنرهای شبکه‌ای (Bento Grid)', value: 'bento_grid' },
  { label: 'اسلایدر محصولات (Products)', value: 'product_carousel' },
  { label: 'بوتیک‌های ویژه (Boutiques)', value: 'store_carousel' },
];

interface AdminHomeSectionModalProps {
  isOpen: boolean;
  supabase: any;
  onClose: () => void;
  onSave: (savedSection: any) => Promise<void>;
  editData: any;
}

export default function AdminHomeSectionModal({
  isOpen,
  supabase,
  onClose,
  onSave,
  editData,
}: AdminHomeSectionModalProps) {
  const [form, setForm] = useState({
    id: '',
    name: '',
    type: SECTION_TYPES[0].value,
    isVisible: true,
  });

  const [items, setItems] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingId, setUploadingId] = useState<any>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editData) {
      setForm({
        id: editData.id,
        name: editData.name,
        type: editData.type,
        isVisible: editData.isVisible,
      });
      setItems(editData.items || []);
    } else {
      setForm({
        id: '',
        name: '',
        type: SECTION_TYPES[0].value,
        isVisible: true,
      });
      setItems([{ id: Date.now(), image: '', title: '', price: '', link: '' }]);
    }
  }, [editData, isOpen]);

  const handleItemChange = (id: number, field: string, value: string) => {
    setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const addItem = () => {
    setItems([...items, { id: Date.now(), image: '', title: '', price: '', link: '' }]);
  };

  const removeItem = (id: number) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleUploadImage = async (id: number, file: File) => {
    setUploadingId(id);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('banners')
        .upload(fileName, file);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('banners').getPublicUrl(fileName);
      handleItemChange(id, 'image', publicUrl);
    } catch (error) {
      console.error(error);
      alert('خطا در آپلود تصویر در سرور');
    }
    setUploadingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setIsSubmitting(true);
    await onSave({ ...form, items });
    setIsSubmitting(false);
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className={`w-full max-w-xl bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-2xl flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen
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
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
            {editData ? 'Edit Layout Section' : 'Add New Layout Section'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 -mr-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <form id="section-form" onSubmit={handleSubmit} className="space-y-5 text-sm">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Internal Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Winter Collection Banner"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Section Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer"
                  >
                    {SECTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Initial Status
                  </label>
                  <select
                    value={form.isVisible ? 'visible' : 'hidden'}
                    onChange={(e) =>
                      setForm({ ...form, isVisible: e.target.value === 'visible' })
                    }
                    className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] cursor-pointer"
                  >
                    <option value="visible">Visible (Active)</option>
                    <option value="hidden">Hidden (Draft)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <label className="block text-xs font-medium text-zinc-700">
                  Section Content (Images & Details)
                </label>
                <button
                  type="button"
                  onClick={addItem}
                  className="text-[11px] font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="space-y-4">
                {items.length === 0 && (
                  <div className="text-center text-xs text-zinc-400 py-5 border border-dashed border-zinc-200 rounded-lg">
                    No items added. Click &quot;Add Item&quot; to start.
                  </div>
                )}

                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3.5 sm:p-4 bg-zinc-50 border border-zinc-200 rounded-xl relative group"
                  >
                    <div className="flex items-center justify-between mb-2.5 sm:hidden">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Item #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove item"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 px-2 py-1 rounded-md bg-rose-50 active:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                      className="hidden sm:flex absolute -top-2.5 -right-2.5 bg-white border border-zinc-200 text-rose-500 p-1.5 rounded-full shadow-sm hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all z-10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="w-10 h-10 rounded-lg border border-zinc-200 shrink-0 flex items-center justify-center bg-white overflow-hidden shadow-xs">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt="Preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-zinc-300" />
                          )}
                        </div>
                        <div className="relative flex-1 min-w-0">
                          <input
                            type="text"
                            placeholder="Image URL or Upload..."
                            value={item.image}
                            onChange={(e) => handleItemChange(item.id, 'image', e.target.value)}
                            className="w-full h-10 sm:h-[38px] px-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                          />
                        </div>
                        <div className="relative shrink-0">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage(item.id, file);
                            }}
                            disabled={uploadingId === item.id}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                          />
                          <button
                            type="button"
                            disabled={uploadingId === item.id}
                            className="h-10 sm:h-[38px] px-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {uploadingId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span className="hidden sm:inline">
                              {uploadingId === item.id ? 'Uploading...' : 'Upload'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="relative">
                          <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input
                            type="text"
                            placeholder="Title or Description"
                            value={item.title}
                            onChange={(e) => handleItemChange(item.id, 'title', e.target.value)}
                            className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                          />
                        </div>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input
                            type="text"
                            placeholder="Price (Optional)"
                            value={item.price}
                            onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                            className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          type="text"
                          placeholder="Target Link URL (/category/...)"
                          value={item.link}
                          onChange={(e) => handleItemChange(item.id, 'link', e.target.value)}
                          className="w-full h-10 sm:h-[38px] pl-9 pr-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 text-sm sm:text-[13px] bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-zinc-100 bg-zinc-50/70 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto h-10 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-xs sm:text-[13px] font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="section-form"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-11 sm:h-auto px-5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[13px] font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : editData ? (
              'Save Changes'
            ) : (
              'Add Section'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}