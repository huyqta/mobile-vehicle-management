import type { FuelLog } from './types';

export interface FuelStats {
  /** L/100km của đoạn kết thúc tại mỗi lần đổ đầy, theo id. */
  perLog: Record<string, number>;
  /** L/100km trung bình có trọng số theo quãng đường. */
  average: number | null;
  last: number | null;
  costPerKm: number | null;
}

/**
 * Phương pháp "đầy bình đến đầy bình": giữa hai lần đổ đầy, lượng xăng đã đốt đúng bằng
 * lượng đổ thêm sau mốc đầu. Các lần đổ lẻ ở giữa được cộng dồn; quên ghi thì bỏ cả đoạn.
 */
export function fuelStats(logs: FuelLog[]): FuelStats {
  const sorted = [...logs].sort((a, b) => a.odo - b.odo || a.date.localeCompare(b.date));
  const perLog: Record<string, number> = {};
  let anchorOdo: number | null = null;
  let liters = 0, cost = 0;
  let sumLiters = 0, sumKm = 0, sumCost = 0;
  let last: number | null = null;

  for (const log of sorted) {
    if (log.missedPrevious) anchorOdo = null;
    liters += log.liters;
    cost += log.total;
    if (!log.full) continue;
    if (anchorOdo !== null && log.odo > anchorOdo) {
      const km = log.odo - anchorOdo;
      last = perLog[log.id] = (liters / km) * 100;
      sumLiters += liters; sumKm += km; sumCost += cost;
    }
    anchorOdo = log.odo;
    liters = 0;
    cost = 0;
  }
  return {
    perLog, last,
    average: sumKm ? (sumLiters / sumKm) * 100 : null,
    costPerKm: sumKm ? sumCost / sumKm : null,
  };
}

/** Số km phải tăng theo ngày. Trả thông báo lỗi nếu mâu thuẫn với các lần ghi khác. */
export function checkOdo(entry: { id?: string; date: string; odo: number }, logs: FuelLog[]): string | null {
  const others = logs.filter((l) => l.id !== entry.id);
  const before = Math.max(-1, ...others.filter((l) => l.date < entry.date).map((l) => l.odo));
  const after = Math.min(Infinity, ...others.filter((l) => l.date > entry.date).map((l) => l.odo));
  if (entry.odo < before) return `Thấp hơn lần đổ trước đó (${before} km)`;
  if (entry.odo > after) return `Cao hơn lần đổ sau đó (${after} km)`;
  if (others.some((l) => l.date === entry.date && l.odo === entry.odo)) return 'Đã có lần đổ cùng ngày, cùng số km';
  return null;
}
