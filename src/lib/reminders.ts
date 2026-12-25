import { addDays, addMonths, daysBetween, formatDate } from './dates';
import { formatNumber } from './format';
import type { ISODate, Reminder, ReminderKind, VehicleKind } from './types';

export type ReminderStatus = 'overdue' | 'soon' | 'ok';

export function reminderState(r: Reminder, today: ISODate, odo: number) {
  const days = r.dueDate ? daysBetween(today, r.dueDate) : null;
  const km = r.dueOdo !== null ? r.dueOdo - odo : null;
  // Bảo dưỡng tính theo điều kiện nào đến trước.
  const status: ReminderStatus =
    (days !== null && days < 0) || (km !== null && km <= 0) ? 'overdue'
    : (days !== null && days <= r.leadDays) || (km !== null && km <= r.leadKm) ? 'soon'
    : 'ok';
  const parts: string[] = [];
  if (days !== null) parts.push(days < 0 ? `Quá ${-days} ngày` : days === 0 ? 'Hôm nay' : `Còn ${formatNumber(days)} ngày`);
  if (km !== null) parts.push(km < 0 ? `Quá ${formatNumber(-km)} km` : `Còn ${formatNumber(km)} km`);
  return { status, days, km, text: parts.join(' · ') };
}

const rank = { overdue: 0, soon: 1, ok: 2 };
export const sortReminders = (list: Reminder[], today: ISODate, odoOf: (vehicleId: string) => number) =>
  list
    .map((r) => ({ r, s: reminderState(r, today, odoOf(r.vehicleId)) }))
    .sort((a, b) => rank[a.s.status] - rank[b.s.status] || (a.s.days ?? 99999) - (b.s.days ?? 99999));

/** Hạn kế tiếp sau khi hoàn thành; null nếu nhắc nhở không lặp. */
export function nextDue(r: Reminder, doneDate: ISODate, doneOdo: number) {
  if (!r.everyMonths && !r.everyKm) return null;
  // Gia hạn bảo hiểm sớm thì kỳ mới nối tiếp ngày hết hạn cũ, không mất những ngày còn lại.
  const base = r.kind === 'insurance' && r.dueDate && r.dueDate > doneDate ? r.dueDate : doneDate;
  return {
    dueDate: r.everyMonths ? addMonths(base, r.everyMonths) : null,
    dueOdo: r.everyKm ? doneOdo + r.everyKm : null,
  };
}

export interface PlannedNotification { date: ISODate; title: string; body: string }
/** iOS chỉ giữ tối đa 64 thông báo chờ, nên chỉ lấy 60 cái gần nhất. */
export function planNotifications(list: Reminder[], today: ISODate, vehicleName: (id: string) => string): PlannedNotification[] {
  return list
    .flatMap((r) => {
      if (!r.dueDate) return [];
      const title = `${r.title} – ${vehicleName(r.vehicleId)}`;
      const plan = [{ date: r.dueDate, title, body: 'Đến hạn hôm nay' }];
      if (r.leadDays > 0) {
        plan.push({ date: addDays(r.dueDate, -r.leadDays), title, body: `Còn ${r.leadDays} ngày, hạn ${formatDate(r.dueDate)}` });
      }
      return plan;
    })
    .filter((n) => n.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 60);
}

export interface Preset { title: string; everyMonths: number | null; everyKm: number | null }
/** Chu kỳ gợi ý phổ biến; người dùng nên chỉnh theo sổ tay của xe. */
export const PRESETS: Record<ReminderKind, (v: VehicleKind) => Preset[]> = {
  maintenance: (v) => v === 'car'
    ? [
        { title: 'Thay dầu máy', everyMonths: 6, everyKm: 5000 },
        { title: 'Thay lọc gió', everyMonths: 12, everyKm: 20000 },
        { title: 'Đảo lốp', everyMonths: null, everyKm: 10000 },
        { title: 'Thay lốp', everyMonths: 60, everyKm: 50000 },
        { title: 'Kiểm tra phanh', everyMonths: 12, everyKm: 20000 },
      ]
    : [
        { title: 'Thay dầu máy', everyMonths: 3, everyKm: 2000 },
        { title: 'Thay lọc gió', everyMonths: 12, everyKm: 10000 },
        { title: 'Thay lốp', everyMonths: 36, everyKm: 20000 },
        { title: 'Kiểm tra phanh', everyMonths: 6, everyKm: 5000 },
      ],
  insurance: (v) => [
    { title: 'Bảo hiểm TNDS bắt buộc', everyMonths: 12, everyKm: null },
    { title: v === 'car' ? 'Bảo hiểm thân vỏ' : 'Bảo hiểm vật chất xe', everyMonths: 12, everyKm: null },
  ],
  registration: (v) => [
    ...(v === 'car' ? [{ title: 'Đăng kiểm', everyMonths: 12, everyKm: null }] : []),
    { title: 'Giấy phép lái xe', everyMonths: null, everyKm: null },
  ],
};
