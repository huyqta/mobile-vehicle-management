import type { AppData, Expense, ExpenseCategory, FuelLog, Trip } from './types';

/** Số km hiện tại = số lớn nhất từng được ghi ở bất kỳ đâu. */
export function currentOdo(d: AppData, vehicleId: string): number {
  const v = d.vehicles.find((x) => x.id === vehicleId);
  let odo = v?.initialOdo ?? 0;
  for (const f of d.fuel) if (f.vehicleId === vehicleId) odo = Math.max(odo, f.odo);
  for (const e of d.expenses) if (e.vehicleId === vehicleId) odo = Math.max(odo, e.odo ?? 0);
  for (const m of d.mileage) if (m.vehicleId === vehicleId) odo = Math.max(odo, m.endOdo);
  return odo;
}

export type CostCategory = ExpenseCategory | 'fuel';
export interface CostItem { id: string; date: string; category: CostCategory; amount: number; note: string }

/** Gộp nhiên liệu (từ nhật ký đổ xăng) với các khoản chi khác, mới nhất trước. */
export function allCosts(fuel: FuelLog[], expenses: Expense[]): CostItem[] {
  return [
    ...fuel.map((f) => ({ id: f.id, date: f.date, category: 'fuel' as const, amount: f.total, note: f.station })),
    ...expenses.map((e) => ({ id: e.id, date: e.date, category: e.category, amount: e.amount, note: e.note })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function byCategory(items: CostItem[]): [CostCategory, number][] {
  const m = new Map<CostCategory, number>();
  for (const i of items) m.set(i.category, (m.get(i.category) ?? 0) + i.amount);
  return [...m].sort((a, b) => b[1] - a[1]);
}

export function tripTotals(t: Trip) {
  const planned = sum(Object.values(t.budget));
  const spent = sum(t.expenses.map((e) => e.amount));
  return { planned, spent, left: planned - spent, perPerson: spent / Math.max(1, t.people) };
}
