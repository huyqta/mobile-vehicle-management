import { describe, expect, it } from 'vitest';
import { parkingCost, tollTotal, tripCost } from '../src/lib/calc';
import { addMonths, daysBetween, lastMonths, parseVNDate } from '../src/lib/dates';
import { decimalText, formatCompact, formatMoney, formatNumber, maskInt, parseDecimal } from '../src/lib/format';
import { checkOdo, fuelStats } from '../src/lib/fuel';
import { nextDue, planNotifications, reminderState } from '../src/lib/reminders';
import { allCosts, byCategory, currentOdo } from '../src/lib/summary';
import { emptyData, type FuelLog, type Reminder } from '../src/lib/types';

const log = (id: string, odo: number, liters: number, o: Partial<FuelLog> = {}): FuelLog => ({
  id, vehicleId: 'v', date: '2026-01-01', odo, liters, total: liters * 20000, full: true,
  missedPrevious: false, station: '', ...o,
});
const rem = (o: Partial<Reminder> = {}): Reminder => ({
  id: 'r', vehicleId: 'v', kind: 'maintenance', title: 'Dầu', dueDate: null, dueOdo: null,
  everyMonths: null, everyKm: null, leadDays: 7, leadKm: 500, ...o,
});

describe('mức tiêu thụ', () => {
  it('cộng dồn lần đổ lẻ giữa hai lần đầy bình', () => {
    const s = fuelStats([log('a', 1000, 40), log('b', 1300, 10, { full: false }), log('c', 1500, 25)]);
    expect(Object.keys(s.perLog)).toEqual(['c']);
    expect(s.perLog.c).toBeCloseTo(7); // 35 L / 500 km
    expect(s.costPerKm).toBe(1400);
  });
  it('trung bình có trọng số theo km, không phải trung bình cộng', () => {
    const s = fuelStats([log('a', 0, 5), log('b', 100, 10), log('c', 1000, 45)]);
    expect(s.average).toBeCloseTo(5.5);
    expect(s.last).toBeCloseTo(5);
  });
  it('bỏ đoạn bị quên ghi nhưng tính tiếp đoạn sau', () => {
    const s = fuelStats([log('a', 0, 5), log('b', 1000, 10, { missedPrevious: true }), log('c', 1100, 6)]);
    expect(s.perLog.b).toBeUndefined();
    expect(s.perLog.c).toBeCloseTo(6);
  });
  it('quên ghi ở lần đổ lẻ cũng huỷ đoạn', () => {
    const s = fuelStats([log('a', 0, 5), log('b', 500, 10, { full: false, missedPrevious: true }), log('c', 1000, 6)]);
    expect(s.average).toBeNull();
  });
  it('một lần đổ thì chưa có số liệu', () => expect(fuelStats([log('a', 0, 5)]).average).toBeNull());
  it('kiểm tra số km theo ngày', () => {
    const logs = [log('a', 1000, 1, { date: '2026-01-01' }), log('b', 2000, 1, { date: '2026-02-01' })];
    expect(checkOdo({ date: '2026-01-15', odo: 900 }, logs)).toMatch(/Thấp/);
    expect(checkOdo({ date: '2026-01-15', odo: 2100 }, logs)).toMatch(/Cao/);
    expect(checkOdo({ date: '2026-01-15', odo: 1500 }, logs)).toBeNull();
    expect(checkOdo({ id: 'b', date: '2026-02-01', odo: 2000 }, logs)).toBeNull();
  });
});

describe('máy tính chi phí', () => {
  it('chuyến đi khứ hồi', () => {
    const r = tripCost({ distanceKm: 100, roundTrip: true, consumption: 7, fuelPrice: 20000, toll: 100000, parking: 20000, other: 0, people: 4 });
    expect(r.liters).toBeCloseTo(14);
    expect(r.total).toBeCloseTo(400000);
    expect(r.perPerson).toBeCloseTo(100000);
  });
  it('phí đường bộ khớp mức công bố: Phan Thiết - Dầu Giây 99 km = 128.700đ', () => {
    expect(tollTotal([{ km: 99, level: 'level1', customRate: 0 }], 0, 0, false)).toBe(128700);
    expect(tollTotal([{ km: 10, level: 'custom', customRate: 1500 }], 3, 35000, true)).toBe(100000);
  });
  it('phí đỗ xe', () => {
    const p = { firstHours: 2, firstPrice: 30000, nextHourPrice: 10000, dailyCap: null };
    expect(parkingCost({ ...p, minutes: 0 })).toBe(0);
    expect(parkingCost({ ...p, minutes: 90 })).toBe(30000);
    expect(parkingCost({ ...p, minutes: 121 })).toBe(40000);
    expect(parkingCost({ ...p, minutes: 24 * 60, dailyCap: 150000 })).toBe(150000);
    expect(parkingCost({ ...p, minutes: 25 * 60, dailyCap: 150000 })).toBe(180000);
  });
});

describe('nhắc nhở', () => {
  it('điều kiện nào đến trước thì báo', () => {
    const r = rem({ dueDate: '2026-12-31', dueOdo: 10000 });
    expect(reminderState(r, '2026-01-01', 5000).status).toBe('ok');
    expect(reminderState(r, '2026-01-01', 9600).status).toBe('soon');
    expect(reminderState(r, '2026-01-01', 10001).status).toBe('overdue');
    expect(reminderState(r, '2026-12-31', 0).status).toBe('soon');
    expect(reminderState(r, '2027-01-01', 0).status).toBe('overdue');
  });
  it('hạn kế tiếp', () => {
    expect(nextDue(rem({ everyMonths: 6, everyKm: 5000 }), '2026-08-31', 12000)).toEqual({ dueDate: '2027-02-28', dueOdo: 17000 });
    expect(nextDue(rem({ kind: 'insurance', dueDate: '2026-03-10', everyMonths: 12 }), '2026-03-01', 0)?.dueDate).toBe('2027-03-10');
    expect(nextDue(rem(), '2026-01-01', 0)).toBeNull();
  });
  it('lên lịch: bỏ ngày đã qua, tối đa 60', () => {
    expect(planNotifications([rem({ dueDate: '2026-01-05' })], '2026-01-01', () => 'X').map((n) => n.date)).toEqual(['2026-01-05']);
    const many = Array.from({ length: 50 }, () => rem({ dueDate: '2026-06-01' }));
    expect(planNotifications(many, '2026-01-01', () => 'X')).toHaveLength(60);
  });
});

describe('ngày và số', () => {
  it('ngày', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1);
    expect(parseVNDate('31/02/2026')).toBeNull();
    expect(parseVNDate('5/3/2026')).toBe('2026-03-05');
    expect(lastMonths(3, '2026-01-31')).toEqual(['2025-11', '2025-12', '2026-01']);
  });
  it('số', () => {
    expect(formatMoney(1234567)).toBe('1.234.567 đ');
    expect(formatNumber(-0.2)).toBe('0');
    expect(formatNumber(7.05, 2)).toBe('7,05');
    expect(maskInt('12.3456')).toBe('123.456');
    expect(parseDecimal('12,5')).toBe(12.5);
    expect(parseDecimal('1,2,3')).toBeNull();
    expect(decimalText(1234.5)).toBe('1234,5');
    expect(formatCompact(999_600)).toBe('1 tr');
  });
});

it('tổng hợp: nhiên liệu gộp vào chi phí, km lấy số lớn nhất', () => {
  const e = { id: 'e', vehicleId: 'v', date: '2026-02-01', category: 'repair' as const, amount: 100, odo: 5000, note: '' };
  const f = log('a', 4000, 1);
  expect(byCategory(allCosts([f], [e]))).toEqual([['fuel', 20000], ['repair', 100]]);
  const d = { ...emptyData, vehicles: [{ id: 'v', name: '', plate: '', kind: 'car' as const, initialOdo: 10 }], fuel: [f], expenses: [e] };
  expect(currentOdo(d, 'v')).toBe(5000);
});
