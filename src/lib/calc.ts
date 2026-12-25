// ---- Chi phí chuyến đi ----
export interface TripCostInput {
  distanceKm: number; // một chiều
  roundTrip: boolean;
  consumption: number; // L/100km
  fuelPrice: number;
  toll: number;
  parking: number;
  other: number;
  people: number;
}
export function tripCost(i: TripCostInput) {
  const km = i.distanceKm * (i.roundTrip ? 2 : 1);
  const liters = (km * i.consumption) / 100;
  const fuel = liters * i.fuelPrice;
  const total = fuel + i.toll + i.parking + i.other;
  return { km, liters, fuel, total, perPerson: total / Math.max(1, i.people), perKm: km ? total / km : 0 };
}

// ---- Phí đường bộ ----
export const TOLL_GROUPS = [
  { label: 'Nhóm 1', hint: 'Xe dưới 12 chỗ, tải dưới 2 tấn' },
  { label: 'Nhóm 2', hint: 'Xe 12–30 chỗ, tải 2 đến dưới 4 tấn' },
  { label: 'Nhóm 3', hint: 'Xe từ 31 chỗ, tải 4 đến dưới 10 tấn' },
  { label: 'Nhóm 4', hint: 'Tải 10 đến dưới 18 tấn, container 20 feet' },
  { label: 'Nhóm 5', hint: 'Tải từ 18 tấn, container 40 feet' },
] as const;

/**
 * Đơn giá (đồng/km) theo nhóm xe của 5 đoạn cao tốc Bắc - Nam do Nhà nước đầu tư, từ 03/2026.
 * Tuyến BOT / VEC có biểu giá riêng => dùng đơn giá tự nhập.
 */
export const TOLL_RATES = {
  level1: [1300, 1950, 2600, 3250, 5200],
  level2: [900, 1350, 1800, 2250, 3600],
} as const;
export type TollLevel = keyof typeof TOLL_RATES | 'custom';

export interface TollLeg { km: number; level: TollLevel; customRate: number }
export const legRate = (leg: TollLeg, group: number) =>
  leg.level === 'custom' ? leg.customRate : TOLL_RATES[leg.level][group];

export function tollTotal(legs: TollLeg[], group: number, stationFees: number, roundTrip: boolean): number {
  const oneWay = legs.reduce((sum, l) => sum + l.km * legRate(l, group), 0) + stationFees;
  return Math.round(oneWay * (roundTrip ? 2 : 1));
}

// ---- Phí đỗ xe ----
export interface ParkingInput {
  minutes: number;
  firstHours: number; // số giờ của block đầu
  firstPrice: number;
  nextHourPrice: number;
  /** Trần mỗi 24 giờ; null = không có. */
  dailyCap: number | null;
}
export function parkingCost(i: ParkingInput): number {
  if (i.minutes <= 0) return 0;
  const block = (hours: number) =>
    hours <= 0 ? 0 : i.firstPrice + Math.max(0, hours - i.firstHours) * i.nextHourPrice;
  const hours = Math.ceil(i.minutes / 60); // giờ lẻ làm tròn lên
  if (i.dailyCap === null) return block(hours);
  // Có giá trần: mỗi chu kỳ 24 giờ tính lại từ đầu và không vượt trần.
  const cap = i.dailyCap;
  return Math.floor(hours / 24) * Math.min(cap, block(24)) + Math.min(cap, block(hours % 24));
}
