'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Store,
  User,
  Lock,
  UploadCloud,
  Save,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Loader2,
  MapPin,
  Trash2,
  Clock,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import { getStoreOpenStatus } from '../../../../utils/storeStatus';

interface MallFloor {
  code: string;
  title: string;
  type?: 'retail' | 'food_court';
}

const WEEK_DAYS = [
  { day: 6, short: 'Sat' },
  { day: 0, short: 'Sun' },
  { day: 1, short: 'Mon' },
  { day: 2, short: 'Tue' },
  { day: 3, short: 'Wed' },
  { day: 4, short: 'Thu' },
  { day: 5, short: 'Fri' },
] as const;

function buildWorkingHoursLabel(openDays: number[], openTime: string, closeTime: string) {
  const timeRange = `${openTime || '10:00'} – ${closeTime || '22:00'}`;
  if (!openDays.length) return 'Closed';

  const ordered = WEEK_DAYS.filter((d) => openDays.includes(d.day));
  if (ordered.length === 7) return `Every day: ${timeRange}`;

  // بررسی پیوسته بودن روزها (مثل شنبه تا پنج‌شنبه)
  const indices = ordered.map((d) => WEEK_DAYS.findIndex((w) => w.day === d.day));
  const isContiguous = indices.every((val, i) => i === 0 || val === indices[i - 1] + 1);

  if (isContiguous && ordered.length >= 3) {
    return `${ordered[0].short} – ${ordered[ordered.length - 1].short}: ${timeRange}`;
  }

  return `${ordered.map((d) => d.short).join(', ')}: ${timeRange}`;
}

export default function SellerSettingsPage() {
  const supabase = createClient();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const kycFileRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('store');

  const [storeId, setStoreId] = useState<string | null>(null);
  const [malls, setMalls] = useState<any[]>([]);
  const [storefrontConfig, setStorefrontConfig] = useState<any>({});

  const [storeForm, setStoreForm] = useState({
    storeName: '',
    phone: '',
    address: '',
    description: '',
    logo: '',
    mall_id: '',
    floor: '',
    unit_number: '',
  });

  const [hoursForm, setHoursForm] = useState({
    isOpen: true,
    openTime: '10:00',
    closeTime: '22:00',
    openDays: [6, 0, 1, 2, 3, 4] as number[],
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [accountForm, setAccountForm] = useState({
    ownerName: '',
    email: '',
    currentPassword: '',
    newPassword: '',
  });

  const [kycForm, setKycForm] = useState({
    legalName: '',
    nationalId: '',
    status: 'unverified',
    documentName: '',
    documentUrl: '',
  });
  const [kycFile, setKycFile] = useState<File | null>(null);

  useEffect(() => {
    fetchStoreData();
    fetchMalls();
  }, []);

  const fetchMalls = async () => {
    const { data, error } = await supabase
      .from('malls')
      .select('id, name, floors, floors_layout');
    if (!error && data) {
      setMalls(data);
    }
  };

  const fetchStoreData = async () => {
    setIsLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = '/login';
      return;
    }

    const { data } = await supabase
      .from('stores')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setStoreId(data.id);
      setStorefrontConfig(data.storefront_config || {});

      const footerCfg = data.storefront_config?.footer || {};
      setHoursForm({
        isOpen: footerCfg.isOpen !== false,
        openTime: footerCfg.openTime || '10:00',
        closeTime: footerCfg.closeTime || '22:00',
        openDays: Array.isArray(footerCfg.openDays)
          ? footerCfg.openDays
          : [6, 0, 1, 2, 3, 4],
      });

      const resolvedFloor = data.floor_level
        ? String(data.floor_level)
        : data.floor === 0
          ? 'GF'
          : data.floor != null
            ? String(data.floor)
            : '';

      setStoreForm({
        storeName: data.name || '',
        phone: data.phone || '',
        address: data.address || '',
        description: data.description || '',
        logo: data.logo_url || '',
        mall_id: data.mall_id || '',
        floor: resolvedFloor,
        unit_number: data.unit_number || '',
      });

      setAccountForm({
        ownerName: data.owner_name || '',
        email: user.email || '',
        currentPassword: '',
        newPassword: '',
      });

      setKycForm({
        legalName: data.owner_name || '',
        nationalId: data.national_id || '',
        status: data.kyc_status || 'unverified',
        documentName: data.kyc_document_url ? 'Document Uploaded' : '',
        documentUrl: data.kyc_document_url || '',
      });
    }
    setIsLoading(false);
  };

  const availableFloors: MallFloor[] = useMemo(() => {
    const selectedMall = malls.find((m) => m.id === storeForm.mall_id);
    if (!selectedMall) return [];

    if (Array.isArray(selectedMall.floors_layout) && selectedMall.floors_layout.length > 0) {
      return selectedMall.floors_layout.map((f: any, idx: number) => ({
        code: String(f.code ?? idx + 1),
        title: String(f.title ?? `Floor ${f.code ?? idx + 1}`),
        type: f.type === 'food_court' ? 'food_court' : 'retail',
      }));
    }

    const count = Number(selectedMall.floors || 0);
    if (count > 0) {
      return Array.from({ length: count }, (_, idx) => ({
        code: String(idx + 1),
        title: `Floor ${idx + 1}`,
        type: 'retail' as const,
      })).reverse();
    }

    return [];
  }, [malls, storeForm.mall_id]);

  const generatedHoursLabel = useMemo(
    () => buildWorkingHoursLabel(hoursForm.openDays, hoursForm.openTime, hoursForm.closeTime),
    [hoursForm.openDays, hoursForm.openTime, hoursForm.closeTime]
  );

  const liveStatusPreview = useMemo(
    () =>
      getStoreOpenStatus({
        isOpen: hoursForm.isOpen,
        openTime: hoursForm.openTime,
        closeTime: hoursForm.closeTime,
        openDays: hoursForm.openDays,
        workingHours: generatedHoursLabel,
      }),
    [hoursForm, generatedHoursLabel]
  );

  const toggleOpenDay = (day: number) => {
    setHoursForm((prev) => {
      const exists = prev.openDays.includes(day);
      return {
        ...prev,
        openDays: exists
          ? prev.openDays.filter((d) => d !== day)
          : [...prev.openDays, day],
      };
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setLogoFile(file);
      setStoreForm({ ...storeForm, logo: URL.createObjectURL(file) });
    }
  };

  const handleKycUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setKycFile(file);
      setKycForm({
        ...kycForm,
        documentName: file.name,
        status: 'pending',
      });
    }
  };

  const handleSave = async () => {
    if (!storeId) return alert('Store not found!');
    setIsSaving(true);

    try {
      let finalLogoUrl = storeForm.logo;
      let finalKycUrl = kycForm.documentUrl;

      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `logo-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('stores')
          .upload(fileName, logoFile);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('stores').getPublicUrl(fileName);
        finalLogoUrl = urlData.publicUrl;
      }

      if (kycFile) {
        const fileExt = kycFile.name.split('.').pop();
        const fileName = `kyc-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('stores')
          .upload(fileName, kycFile);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('stores').getPublicUrl(fileName);
        finalKycUrl = urlData.publicUrl;
      }

      const parsedFloor =
        storeForm.floor === 'GF'
          ? 0
          : storeForm.floor.trim() === ''
            ? null
            : Number(storeForm.floor);
      const numericFloor = parsedFloor !== null && !Number.isNaN(parsedFloor) ? parsedFloor : null;

      const updatedStorefrontConfig = {
        ...(storefrontConfig || {}),
        footer: {
          ...(storefrontConfig?.footer || {}),
          isOpen: hoursForm.isOpen,
          openTime: hoursForm.openTime,
          closeTime: hoursForm.closeTime,
          openDays: hoursForm.openDays,
          workingHours: generatedHoursLabel,
        },
      };

      const { error: updateError } = await supabase
        .from('stores')
        .update({
          name: storeForm.storeName,
          phone: storeForm.phone,
          address: storeForm.address,
          description: storeForm.description,
          logo_url: finalLogoUrl,
          owner_name: accountForm.ownerName,
          national_id: kycForm.nationalId,
          kyc_document_url: finalKycUrl,
          kyc_status: kycFile ? 'pending' : kycForm.status,
          mall_id: storeForm.mall_id || null,
          floor: numericFloor,
          floor_level: storeForm.floor || null,
          unit_number: storeForm.unit_number,
          storefront_config: updatedStorefrontConfig,
          status: 'active',
        })
        .eq('id', storeId);

      if (updateError) throw updateError;

      alert('تنظیمات با موفقیت ذخیره شد!');
      window.location.reload();
    } catch (error: any) {
      alert('خطا در ذخیره اطلاعات: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'w-full h-10 sm:h-[38px] px-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 transition-colors';
  const labelClass = 'block font-semibold text-zinc-800 mb-1.5 sm:mb-2 text-xs';

  if (isLoading) {
    return (
      <div className="flex-1 w-full h-[70dvh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-zinc-400 animate-spin mb-3" />
        <p className="text-xs sm:text-sm font-medium text-zinc-500">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 sm:py-8 space-y-5 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-zinc-900 tracking-tight">Settings</h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Manage your store details, operating hours, public profile, and account security.
          </p>
        </div>

        {/* Desktop Save Button */}
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors shrink-0 disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-5 sm:gap-8 border-b border-zinc-200 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className={`flex items-center gap-2 pb-3 text-xs sm:text-sm transition-colors border-b-2 whitespace-nowrap cursor-pointer shrink-0 ${
            activeTab === 'store'
              ? 'border-zinc-900 text-zinc-900 font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-700 font-semibold'
          }`}
        >
          <Store className="w-4 h-4" /> Store Profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('account')}
          className={`flex items-center gap-2 pb-3 text-xs sm:text-sm transition-colors border-b-2 whitespace-nowrap cursor-pointer shrink-0 ${
            activeTab === 'account'
              ? 'border-zinc-900 text-zinc-900 font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-700 font-semibold'
          }`}
        >
          <User className="w-4 h-4" /> Account & Security
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('verification')}
          className={`flex items-center gap-2 pb-3 text-xs sm:text-sm transition-colors border-b-2 whitespace-nowrap cursor-pointer shrink-0 ${
            activeTab === 'verification'
              ? 'border-zinc-900 text-zinc-900 font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-700 font-semibold'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Verification
          {kycForm.status === 'unverified' && (
            <span className="w-2 h-2 rounded-full bg-rose-500 ml-0.5 shrink-0" />
          )}
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
        {activeTab === 'store' && (
          <div className="space-y-7 sm:space-y-10">
            {/* Store Logo */}
            <div className="space-y-3.5">
              <h2 className="text-sm font-bold text-zinc-900">Store Logo</h2>
              <div className="flex items-center gap-4 sm:gap-5">
                {storeForm.logo ? (
                  <img
                    src={storeForm.logo}
                    alt="Store Logo"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-zinc-200 shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border border-zinc-200 bg-zinc-100 flex items-center justify-center text-zinc-400 shrink-0">
                    <Store className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 sm:h-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 transition-colors cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5" /> Change Logo
                    </button>

                    {storeForm.logo && (
                      <button
                        type="button"
                        onClick={() => {
                          setStoreForm((prev) => ({ ...prev, logo: '' }));
                          setLogoFile(null);
                        }}
                        className="h-9 sm:h-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 active:bg-red-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-zinc-500 mt-2">
                    Recommended size: 400x400px (JPG or PNG).
                  </p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Public Store Details */}
            <div className="space-y-4 sm:space-y-5">
              <h2 className="text-sm font-bold text-zinc-900">Public Store Details</h2>
              <div className="space-y-4 sm:space-y-5 max-w-3xl">
                <div>
                  <label className={labelClass}>Store Display Name</label>
                  <input
                    type="text"
                    value={storeForm.storeName}
                    onChange={(e) => setStoreForm({ ...storeForm, storeName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Public Contact Phone</label>
                  <input
                    type="tel"
                    value={storeForm.phone}
                    onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>Store Address (Optional)</label>
                  <input
                    type="text"
                    value={storeForm.address}
                    onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                    className={inputClass}
                    dir="rtl"
                  />
                </div>

                {/* Store Location in Mall */}
                <div className="pt-4 border-t border-zinc-100">
                  <div className="flex items-center gap-2 mb-3.5 sm:mb-4">
                    <MapPin className="w-4 h-4 text-zinc-400" />
                    <h3 className="text-sm font-bold text-zinc-900">Store Location in Mall</h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
                    <div className="col-span-2 sm:col-span-1">
                      <label className={labelClass}>Shopping Mall</label>
                      <select
                        value={storeForm.mall_id}
                        onChange={(e) =>
                          setStoreForm({ ...storeForm, mall_id: e.target.value, floor: '' })
                        }
                        className={inputClass}
                      >
                        <option value="">Select a Mall...</option>
                        {malls.map((mall) => (
                          <option key={mall.id} value={mall.id}>
                            {mall.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Floor Level</label>
                      <select
                        value={storeForm.floor}
                        onChange={(e) => setStoreForm({ ...storeForm, floor: e.target.value })}
                        disabled={!storeForm.mall_id}
                        className={`${inputClass} disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed`}
                      >
                        <option value="">
                          {storeForm.mall_id ? 'Select Floor...' : 'Mall first...'}
                        </option>
                        {availableFloors.map((floor, idx) => (
                          <option key={`${floor.code}-${idx}`} value={floor.code}>
                            {floor.code}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Unit Number</label>
                      <input
                        type="text"
                        value={storeForm.unit_number}
                        onChange={(e) =>
                          setStoreForm({ ...storeForm, unit_number: e.target.value })
                        }
                        placeholder="e.g. 142"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Operating Hours & Availability */}
                <div className="pt-5 border-t border-zinc-100 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-zinc-400" />
                      <h3 className="text-sm font-bold text-zinc-900">
                        Operating Hours & Availability
                      </h3>
                    </div>

                    {/* Live Customer Preview Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase font-semibold border ${
                        liveStatusPreview.isOpen
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          liveStatusPreview.isOpen
                            ? 'bg-emerald-500 animate-pulse'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span>{liveStatusPreview.label}</span>
                      {liveStatusPreview.sublabel && (
                        <span className="opacity-70 normal-case font-sans">
                          • {liveStatusPreview.sublabel}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Manual Status Toggle */}
                  <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-900">
                        Store Availability (Manual Override)
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Turn off to temporarily mark your store as closed regardless of schedule.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={hoursForm.isOpen}
                      onClick={() =>
                        setHoursForm((prev) => ({ ...prev, isOpen: !prev.isOpen }))
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                        hoursForm.isOpen ? 'bg-emerald-500' : 'bg-rose-400'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                          hoursForm.isOpen ? 'translate-x-5.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Working Days */}
                  <div>
                    <label className={labelClass}>Working Days</label>
                    <div className="flex flex-wrap gap-2">
                      {WEEK_DAYS.map(({ day, short }) => {
                        const active = hoursForm.openDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleOpenDay(day)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-zinc-900 text-white border-zinc-900'
                                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                            }`}
                          >
                            {short}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Open / Close Times */}
                  <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                    <div>
                      <label className={labelClass}>Opening Time (Tehran)</label>
                      <input
                        type="time"
                        value={hoursForm.openTime}
                        onChange={(e) =>
                          setHoursForm((prev) => ({ ...prev, openTime: e.target.value }))
                        }
                        className={inputClass}
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Closing Time (Tehran)</label>
                      <input
                        type="time"
                        value={hoursForm.closeTime}
                        onChange={(e) =>
                          setHoursForm((prev) => ({ ...prev, closeTime: e.target.value }))
                        }
                        className={inputClass}
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-zinc-500">
                    Displayed to customers:{' '}
                    <span className="font-semibold text-zinc-700">{generatedHoursLabel}</span>
                  </p>
                </div>

                <div className="pt-2">
                  <label className={labelClass}>Store Description</label>
                  <textarea
                    rows={4}
                    value={storeForm.description}
                    onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
                    className="w-full p-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 transition-colors resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'account' && (
          <div className="space-y-8 sm:space-y-10 max-w-3xl">
            <div className="space-y-4 sm:space-y-5">
              <h2 className="text-sm font-bold text-zinc-900">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className={labelClass}>Owner Name</label>
                  <input
                    type="text"
                    value={accountForm.ownerName}
                    onChange={(e) => setAccountForm({ ...accountForm, ownerName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Login Email</label>
                  <input
                    type="email"
                    value={accountForm.email}
                    disabled
                    className="w-full h-10 sm:h-[38px] px-3 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-5 pt-2 border-t border-zinc-100">
              <div className="flex items-center gap-2 pt-2">
                <Lock className="w-4 h-4 text-zinc-900" />
                <h2 className="text-sm font-bold text-zinc-900">Change Password</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className={labelClass}>Current Password</label>
                  <input
                    type="password"
                    value={accountForm.currentPassword}
                    onChange={(e) =>
                      setAccountForm({ ...accountForm, currentPassword: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>New Password</label>
                  <input
                    type="password"
                    value={accountForm.newPassword}
                    onChange={(e) =>
                      setAccountForm({ ...accountForm, newPassword: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'verification' && (
          <div className="space-y-6 sm:space-y-8 max-w-3xl">
            <div
              className={`p-3.5 sm:p-4 rounded-xl border flex items-start gap-3 ${
                kycForm.status === 'unverified'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : kycForm.status === 'pending'
                    ? 'bg-blue-50 border-blue-200 text-blue-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold">
                  {kycForm.status === 'unverified' && 'Verification Required'}
                  {kycForm.status === 'pending' && 'Under Review'}
                  {kycForm.status === 'verified' && 'Verified Successfully'}
                </h3>
                <p className="text-xs mt-1 opacity-90 leading-relaxed">
                  {kycForm.status === 'unverified' &&
                    'Please upload your business license or national ID to verify your store and activate all features.'}
                  {kycForm.status === 'pending' &&
                    'Your documents have been submitted and are currently being reviewed by our team.'}
                  {kycForm.status === 'verified' &&
                    'Your store identity has been successfully verified.'}
                </p>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <h2 className="text-sm font-bold text-zinc-900">Legal Business Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className={labelClass}>Full Name / Business Name</label>
                  <input
                    type="text"
                    value={accountForm.ownerName}
                    disabled
                    className={`${inputClass} bg-zinc-50 text-zinc-500 cursor-not-allowed`}
                  />
                </div>
                <div>
                  <label className={labelClass}>National ID / Registration No.</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={kycForm.nationalId}
                    onChange={(e) => setKycForm({ ...kycForm, nationalId: e.target.value })}
                    className={inputClass}
                    placeholder="e.g. 0012345678"
                    disabled={kycForm.status === 'verified'}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-5 pt-2">
              <h2 className="text-sm font-bold text-zinc-900">Document Upload</h2>

              {!kycForm.documentName ? (
                <div
                  onClick={() => kycFileRef.current?.click()}
                  className="border-2 border-dashed border-zinc-300 rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-100 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-8 h-8 text-zinc-400" />
                  <div className="text-center">
                    <p className="text-xs sm:text-sm font-semibold text-zinc-700">
                      Tap to upload document
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-500 mt-1">
                      Business License, Shop Lease, or National ID (PDF, JPG, PNG)
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={kycFileRef}
                    onChange={handleKycUpload}
                    accept=".pdf,image/*"
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 border border-zinc-200 rounded-xl bg-white">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-500 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-semibold text-zinc-900 truncate">
                        {kycForm.documentName}
                      </p>
                      <p className="text-[11px] sm:text-xs text-zinc-500">Document ready</p>
                    </div>
                  </div>
                  {kycForm.status !== 'verified' && (
                    <button
                      type="button"
                      onClick={() => {
                        setKycForm({ ...kycForm, documentName: '', status: 'unverified' });
                        setKycFile(null);
                      }}
                      className="h-9 sm:h-auto shrink-0 text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Save Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200/80 px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
}