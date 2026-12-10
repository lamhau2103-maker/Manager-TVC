import type { AppLang } from '../i18n/translations';

/**
 * Bilingual locale formatting (Vietnamese / Thai) for currency (VNĐ), compact amounts, dates, and km.
 */

function getNumberLocale(lang: AppLang = 'vi'): string {
  return lang === 'th' ? 'en-US' : 'vi-VN';
}

export function formatVND(amount: number, lang: AppLang = 'vi'): string {
  const rounded = Math.round(amount || 0);
  const unit = lang === 'th' ? 'ดอง' : 'đ';
  return `${rounded.toLocaleString(getNumberLocale(lang))} ${unit}`;
}

export function formatCompactVND(amount: number, lang: AppLang = 'vi'): string {
  const val = Math.round(amount || 0);
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  const locale = getNumberLocale(lang);

  if (abs >= 1_000_000_000) {
    const billions = abs / 1_000_000_000;
    const unit = lang === 'th' ? 'พันล้าน' : 'tỷ';
    return `${sign}${billions.toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${unit}`;
  }
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    const unit = lang === 'th' ? 'ล้าน' : 'tr';
    return `${sign}${millions.toLocaleString(locale, {
      minimumFractionDigits: millions >= 100 ? 0 : 1,
      maximumFractionDigits: 1,
    })} ${unit}`;
  }
  if (abs >= 1_000) {
    const unit = lang === 'th' ? 'พัน' : 'nghìn';
    return `${sign}${Math.round(abs / 1_000).toLocaleString(locale)} ${unit}`;
  }
  const smallUnit = lang === 'th' ? 'ดอง' : 'đ';
  return `${sign}${abs.toLocaleString(locale)} ${smallUnit}`;
}

export function formatKm(km: number, lang: AppLang = 'vi'): string {
  const unit = lang === 'th' ? 'กม.' : 'km';
  if (!Number.isFinite(km)) return `0 ${unit}`;
  return `${Math.round(km).toLocaleString(getNumberLocale(lang))} ${unit}`;
}

export function formatNumber(n: number, decimals = 0, lang: AppLang = 'vi'): string {
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString(getNumberLocale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatFuelNorm(norm: number | null | undefined): string {
  if (norm === null || norm === undefined || !Number.isFinite(norm) || norm < 0) return '—';
  return (Math.round(norm * 10) / 10).toFixed(1);
}

export function formatDateVN(isoDate: string): string {
  if (!isoDate) return '—';
  const clean = isoDate.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateTimeVN(isoDateTime: string | Date): string {
  const d = typeof isoDateTime === 'string' ? new Date(isoDateTime) : isoDateTime;
  if (Number.isNaN(d.getTime())) return '—';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${hh}:${mm} ${dd}/${mo}/${yyyy}`;
}

export function formatMonthLabel(yearMonth: string, lang: AppLang = 'vi'): string {
  const [y, m] = yearMonth.split('-');
  if (!y || !m) return yearMonth;
  return lang === 'th' ? `เดือน ${Number(m)}/${y}` : `Tháng ${Number(m)}/${y}`;
}

export function formatShortMonth(yearMonth: string, lang: AppLang = 'vi'): string {
  const [y, m] = yearMonth.split('-');
  if (!y || !m) return yearMonth;
  return lang === 'th' ? `ด.${Number(m)}/${y.slice(2)}` : `T${Number(m)}/${y.slice(2)}`;
}

export function getMonthDateRange(yearMonth: string): { start: string; end: string } {
  const [yStr, mStr] = yearMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const lastDay = new Date(y, m, 0).getDate();
  return {
    start: `${yStr}-${mStr.padStart(2, '0')}-01`,
    end: `${yStr}-${mStr.padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function getPreviousMonth(yearMonth: string, offset = 1): string {
  const [yStr, mStr] = yearMonth.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 - offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(`${dateA.slice(0, 10)}T00:00:00`);
  const b = new Date(`${dateB.slice(0, 10)}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function addDaysISO(isoDate: string, days: number): string {
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calcPctChange(current: number, previous: number): number | null {
  if (previous === 0) {
    if (current === 0) return 0;
    return null;
  }
  return ((current - previous) / previous) * 100;
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getLocalISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentYearMonth(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getDaysRemainingInCurrentMonth(d: Date = new Date()): number {
  const year = d.getFullYear();
  const monthIndex = d.getMonth(); // 0-indexed
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
  return Math.max(0, lastDayOfMonth - d.getDate());
}

export function getCurrentMonthStatusTitle(
  d: Date = new Date(),
  lang: AppLang = 'vi'
): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const daysLeft = getDaysRemainingInCurrentMonth(d);
  if (lang === 'th') {
    return `ข้อมูลสถานะประจำเดือน ${month}/${year} ( เหลืออีก ${daysLeft} วัน )`;
  }
  return `THÔNG TIN DỮ LIỆU TRONG THÁNG ${month}/${year} ( còn ${daysLeft} ngày )`;
}

export const REFERENCE_TODAY = getLocalISODate();

