export interface StoreFooterStatusConfig {
  isOpen?: boolean;
  openTime?: string;
  closeTime?: string;
  openDays?: number[];
  workingHours?: string;
}

export interface StoreStatusResult {
  isOpen: boolean;
  label: 'Open Now' | 'Closed';
  sublabel: string;
  hoursText: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getTehranNow() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tehran',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());

    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value || 'Sat';
    const rawHour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const hour = rawHour === 24 ? 0 : rawHour;

    return {
      day: WEEKDAY_MAP[weekdayStr] ?? new Date().getDay(),
      minutes: hour * 60 + minute,
    };
  } catch {
    const d = new Date();
    return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
}

export function getStoreOpenStatus(
  footerCfg?: StoreFooterStatusConfig | null
): StoreStatusResult {
  const cfg = footerCfg || {};
  const openTime = cfg.openTime || '10:00';
  const closeTime = cfg.closeTime || '22:00';

  const hoursText =
    cfg.workingHours?.trim() ||
    (cfg.openTime && cfg.closeTime ? `${cfg.openTime} – ${cfg.closeTime}` : '');

  if (cfg.isOpen === false) {
    return {
      isOpen: false,
      label: 'Closed',
      sublabel: 'Temporarily closed',
      hoursText,
    };
  }

  const { day: currentDay, minutes: nowMin } = getTehranNow();
  const openDays = Array.isArray(cfg.openDays)
    ? cfg.openDays
    : [6, 0, 1, 2, 3, 4];

  if (openDays.length > 0 && !openDays.includes(currentDay)) {
    return {
      isOpen: false,
      label: 'Closed',
      sublabel: 'Closed today',
      hoursText,
    };
  }

  const parseMinutes = (t?: string) => {
    if (!t || !t.includes(':')) return null;
    const [h, m] = t.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  };

  const openMin = parseMinutes(openTime);
  const closeMin = parseMinutes(closeTime);

  if (openMin === null || closeMin === null) {
    return { isOpen: true, label: 'Open Now', sublabel: '', hoursText };
  }

  const withinHours =
    closeMin > openMin
      ? nowMin >= openMin && nowMin < closeMin
      : nowMin >= openMin || nowMin < closeMin;

  return withinHours
    ? {
        isOpen: true,
        label: 'Open Now',
        sublabel: `Until ${closeTime}`,
        hoursText,
      }
    : {
        isOpen: false,
        label: 'Closed',
        sublabel: `Opens ${openTime}`,
        hoursText,
      };
}