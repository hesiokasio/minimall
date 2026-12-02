'use client';

import React, { useState, useEffect } from 'react';
import {
  LayoutTemplate,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Loader2,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import AdminHomeSectionModal, {
  SECTION_TYPES,
} from '../../../../components/modals/AdminHomeSectionModal';

export default function HomePageBuilder() {
  const supabase = createClient();
  const [sections, setSections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<any>(null);

  const fetchSections = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from('home_sections')
      .select(`
        id, title, type, sort_order, is_active, is_published,
        items:home_section_items(id, image_url, title, target_link, price)
      `)
      .order('sort_order', { ascending: true });

    if (data) {
      const formattedData = data.map((sec) => ({
        id: sec.id,
        name: sec.title || '',
        type: sec.type || 'full_banner',
        order: sec.sort_order || 1,
        isVisible: sec.is_active !== false,
        isPublished: sec.is_published === true,
        updatedAt: new Date().toISOString().split('T')[0],
        items: (sec.items || []).map((item: any) => ({
          id: item.id,
          image: item.image_url || '',
          title: item.title || '',
          price: item.price ?? '',
          link: item.target_link || '',
        })),
      }));
      setSections(formattedData);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const updateOrderInDb = async (newSections: any[]) => {
    const updates = newSections.map((sec, i) => ({
      id: sec.id,
      sort_order: i + 1,
    }));
    await supabase.from('home_sections').upsert(updates);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...sections];
    [newSections[index - 1], newSections[index]] = [
      newSections[index],
      newSections[index - 1],
    ];
    newSections.forEach((sec, i) => (sec.order = i + 1));
    setSections(newSections);
    updateOrderInDb(newSections);
  };

  const moveDown = (index: number) => {
    if (index === sections.length - 1) return;
    const newSections = [...sections];
    [newSections[index + 1], newSections[index]] = [
      newSections[index],
      newSections[index + 1],
    ];
    newSections.forEach((sec, i) => (sec.order = i + 1));
    setSections(newSections);
    updateOrderInDb(newSections);
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setSections(sections.map((s) => (s.id === id ? { ...s, isPublished: newStatus } : s)));
    await supabase.from('home_sections').update({ is_published: newStatus }).eq('id', id);
  };

  const deleteSection = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this section?')) {
      setSections(sections.filter((s) => s.id !== id));
      await supabase.from('home_section_items').delete().eq('section_id', id);
      await supabase.from('home_sections').delete().eq('id', id);
    }
  };

  const handleAddNew = () => {
    setEditingSection(null);
    setIsModalOpen(true);
  };

  const handleEdit = (section: any) => {
    setEditingSection(section);
    setIsModalOpen(true);
  };

  const handleSaveSection = async (savedSection: any) => {
    const isEdit = !!editingSection;
    let sectionId = savedSection.id;

    const sectionPayload = {
      title: savedSection.name,
      type: savedSection.type,
      is_active: savedSection.isVisible,
      sort_order: isEdit ? savedSection.order : sections.length + 1,
    };

    if (isEdit) {
      await supabase.from('home_sections').update(sectionPayload).eq('id', sectionId);
    } else {
      const { data } = await supabase
        .from('home_sections')
        .insert([sectionPayload])
        .select()
        .single();
      if (data) sectionId = data.id;
    }

    if (sectionId) {
      await supabase.from('home_section_items').delete().eq('section_id', sectionId);

      if (savedSection.items && savedSection.items.length > 0) {
        const itemsToInsert = savedSection.items.map((item: any) => ({
          section_id: sectionId,
          image_url: item.image,
          title: item.title,
          target_link: item.link,
          price: item.price?.toString().trim() || null,
        }));
        await supabase.from('home_section_items').insert(itemsToInsert);
      }
    }

    fetchSections();
    setIsModalOpen(false);
  };

  const publishedCount = sections.filter((s) => s.isPublished).length;

  return (
    <div
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6"
      dir="ltr"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Home Page Builder
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] sm:text-[11px] font-semibold text-emerald-700 uppercase tracking-wide inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live CMS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Configure layout blocks, banners, and product grids for the customer storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Section</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Total Blocks
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              sections.length
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Published
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-zinc-900 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-zinc-200 rounded animate-pulse" />
            ) : (
              publishedCount
            )}
          </div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-medium text-zinc-500 mb-1 sm:mb-1.5 uppercase tracking-wider truncate">
            Drafts
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-amber-600 tabular-nums">
            {isLoading ? (
              <div className="w-8 h-7 bg-amber-200/50 rounded animate-pulse" />
            ) : (
              sections.length - publishedCount
            )}
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="bg-white border border-zinc-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[300px]">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <div className="text-xs sm:text-sm font-semibold text-zinc-800 flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Storefront Layout Structure</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-60">
            <Loader2 className="w-8 h-8 animate-spin text-zinc-400 mb-4" />
            <span className="text-xs sm:text-sm font-medium text-zinc-500">
              Loading layout blocks...
            </span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {sections.length === 0 ? (
              <div className="px-5 py-14 text-center text-zinc-500 text-xs sm:text-sm">
                No sections found. Add one to start building.
              </div>
            ) : (
              sections.map((section, index) => {
                const typeLabel =
                  SECTION_TYPES.find((t) => t.value === section.type)?.label || section.type;

                return (
                  <div
                    key={section.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4 p-4 hover:bg-zinc-50/70 transition-colors group"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div className="flex flex-col gap-0.5 lg:opacity-40 lg:group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                          aria-label="Move section up"
                          className="p-1 sm:p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDown(index)}
                          disabled={index === sections.length - 1}
                          aria-label="Move section down"
                          className="p-1 sm:p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-600 shrink-0 tabular-nums mt-0.5 sm:mt-0">
                        {section.order}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-zinc-900 text-sm flex flex-wrap items-center gap-2">
                          <span className="truncate">{section.name}</span>
                          {!section.isPublished && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Draft
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] sm:text-xs text-zinc-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="truncate max-w-full">Type: {typeLabel}</span>
                          <span className="text-zinc-300">•</span>
                          <span>Items: {section.items?.length || 0}</span>
                          <span className="hidden sm:inline text-zinc-300">•</span>
                          <span className="hidden sm:inline">Updated: {section.updatedAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 pt-3 md:pt-0 border-t border-zinc-100 md:border-t-0 shrink-0">
                      <div
                        className="flex items-center gap-2.5"
                        title={
                          section.isPublished
                            ? 'Currently published on site'
                            : 'Unpublished (Hidden)'
                        }
                      >
                        <button
                          type="button"
                          onClick={() => togglePublish(section.id, section.isPublished)}
                          aria-label={section.isPublished ? 'Unpublish section' : 'Publish section'}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            section.isPublished ? 'bg-emerald-500' : 'bg-zinc-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                              section.isPublished ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider min-w-[78px] ${
                            section.isPublished ? 'text-emerald-600' : 'text-zinc-400'
                          }`}
                        >
                          {section.isPublished ? 'Published' : 'Unpublished'}
                        </span>
                      </div>

                      <div className="hidden md:block w-px h-6 bg-zinc-200" />

                      <div className="flex items-center gap-1.5 sm:gap-1 lg:opacity-40 lg:group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleEdit(section)}
                          title="Edit Content"
                          className="h-9 md:h-auto px-3 md:p-1.5 rounded-lg md:rounded-md border border-zinc-200 md:border-transparent bg-white md:bg-transparent text-zinc-700 md:text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          <span className="md:hidden">Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSection(section.id)}
                          title="Delete Section"
                          aria-label="Delete section"
                          className="h-9 w-9 md:h-auto md:w-auto md:p-1.5 rounded-lg md:rounded-md border border-rose-200/70 md:border-transparent bg-rose-50/50 md:bg-transparent text-rose-600 md:text-zinc-500 hover:text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <AdminHomeSectionModal
        isOpen={isModalOpen}
        supabase={supabase}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSection}
        editData={editingSection}
      />
    </div>
  );
}