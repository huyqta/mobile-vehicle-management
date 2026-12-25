// Ngày luôn lưu dạng chuỗi 'YYYY-MM-DD' (giờ địa phương) để không bị lệch múi giờ.
export type ISODate = string;

export type VehicleKind = 'car' | 'motorbike';
export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  kind: VehicleKind;
  initialOdo: number;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  date: ISODate;
  odo: number;
  liters: number;
  total: number;
  /** Đổ đầy bình - mốc để tính mức tiêu thụ. */
  full: boolean;
  /** Đã quên ghi (các) lần đổ trước lần này => không tính được đoạn này. */
  missedPrevious: boolean;
  station: string;
}

export type ExpenseCategory =
  | 'repair' | 'maintenance' | 'insurance' | 'registration' | 'toll' | 'parking' | 'other';
export interface Expense {
  id: string;
  vehicleId: string;
  date: ISODate;
  category: ExpenseCategory;
  amount: number;
  odo: number | null;
  note: string;
}

export type ReminderKind = 'maintenance' | 'insurance' | 'registration';
export interface Reminder {
  id: string;
  vehicleId: string;
  kind: ReminderKind;
  title: string;
  dueDate: ISODate | null;
  dueOdo: number | null;
  /** Chu kỳ lặp; null = không lặp theo tiêu chí đó. */
  everyMonths: number | null;
  everyKm: number | null;
  /** Báo trước bao nhiêu ngày / km. */
  leadDays: number;
  leadKm: number;
}

export type MileagePurpose = 'personal' | 'work';
export interface MileageLog {
  id: string;
  vehicleId: string;
  date: ISODate;
  startOdo: number;
  endOdo: number;
  purpose: MileagePurpose;
  note: string;
}

export type BudgetCategory = 'transport' | 'stay' | 'food' | 'fun' | 'shopping' | 'other';
export interface TripExpense {
  id: string;
  date: ISODate;
  category: BudgetCategory;
  amount: number;
  note: string;
}
export interface PackingItem {
  id: string;
  group: string;
  name: string;
  packed: boolean;
}
export interface Trip {
  id: string;
  name: string;
  startDate: ISODate;
  endDate: ISODate;
  people: number;
  budget: Partial<Record<BudgetCategory, number>>;
  expenses: TripExpense[];
  packing: PackingItem[];
}

/** Bản nháp dùng chung để máy tính phí đường bộ / đỗ xe đẩy kết quả sang chi phí chuyến đi. */
export interface TripCostDraft {
  distance: string;
  consumption: string;
  price: string;
  toll: string;
  parking: string;
  other: string;
  people: string;
  roundTrip: boolean;
}

export interface AppData {
  version: 1;
  selectedVehicleId: string | null;
  vehicles: Vehicle[];
  fuel: FuelLog[];
  expenses: Expense[];
  reminders: Reminder[];
  mileage: MileageLog[];
  trips: Trip[];
  tripDraft: TripCostDraft;
}

export const emptyDraft: TripCostDraft = {
  distance: '', consumption: '', price: '', toll: '', parking: '', other: '', people: '1', roundTrip: true,
};

export const emptyData: AppData = {
  version: 1, selectedVehicleId: null, vehicles: [], fuel: [], expenses: [],
  reminders: [], mileage: [], trips: [], tripDraft: emptyDraft,
};
