import type { ISODate } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = (): ISODate => toISO(new Date());

/** Tạo Date lúc nửa đêm giờ địa phương (new Date('YYYY-MM-DD') sẽ ra giờ UTC). */
export function fromISO(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Số ngày từ a đến b. Tính qua UTC để không lệch khi đổi giờ mùa hè. */
export function daysBetween(a: ISODate, b: ISODate): number {
  const utc = (s: ISODate) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(b) - utc(a)) / 86_400_000);
}

export function addDays(iso: ISODate, n: number): ISODate {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

/** Cộng tháng, kẹp về ngày cuối tháng: 31/01 + 1 tháng = 28/02 chứ không phải 03/03. */
export function addMonths(iso: ISODate, n: number): ISODate {
  const [y, m, d] = iso.split('-').map(Number);
  const lastDay = new Date(y, m - 1 + n + 1, 0).getDate();
  return toISO(new Date(y, m - 1 + n, Math.min(d, lastDay)));
}

export const formatDate = (iso: ISODate): string => iso.split('-').reverse().join('/');

/** Đọc 'DD/MM/YYYY'; trả null nếu không phải ngày có thật (vd 31/02). */
export function parseVNDate(text: string): ISODate | null {
  const m = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const iso = `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  return toISO(fromISO(iso)) === iso ? iso : null;
}

/** n tháng gần nhất dạng 'YYYY-MM', cũ -> mới. */
export function lastMonths(n: number, ref: ISODate): string[] {
  const first = ref.slice(0, 7) + '-01';
  return Array.from({ length: n }, (_, i) => addMonths(first, i - n + 1).slice(0, 7));
}
