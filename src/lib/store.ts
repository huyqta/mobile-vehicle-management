import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { currentOdo } from './summary';
import { emptyData, emptyDraft, type AppData } from './types';

// Toàn bộ dữ liệu nằm trong một object JSON: vài nghìn bản ghi vẫn chỉ cỡ vài trăm KB,
// đổi lại không cần migration SQL. Mọi thay đổi đi qua update().
const KEY = 'soxe:data';

let data: AppData = emptyData;
let writes: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const errorHandlers = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const getData = () => data;
export const onSaveError = (h: () => void) => {
  errorHandlers.add(h);
  return () => void errorHandlers.delete(h);
};

/** Đọc dữ liệu lúc mở app. Lỗi đọc được ném ra ngoài để app KHÔNG ghi đè lên dữ liệu cũ. */
export async function loadData(): Promise<void> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) {
    const saved = JSON.parse(raw) as Partial<AppData>;
    data = { ...emptyData, ...saved, tripDraft: { ...emptyDraft, ...saved.tripDraft } };
  }
  emit();
}

export function update(change: (d: AppData) => AppData): void {
  data = change(data);
  emit();
  const snapshot = JSON.stringify(data);
  // Xếp hàng các lần ghi để bản cũ không bao giờ đè bản mới.
  writes = writes
    .then(() => AsyncStorage.setItem(KEY, snapshot))
    .catch(() => errorHandlers.forEach((h) => h()));
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

type Lists = Pick<AppData, 'vehicles' | 'fuel' | 'expenses' | 'reminders' | 'mileage' | 'trips'>;

const withItem = <T extends { id: string }>(list: T[], item: T): T[] =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

export function save<K extends keyof Lists>(key: K, item: Lists[K][number]): void {
  update((d) => ({ ...d, [key]: withItem(d[key] as { id: string }[], item) }));
}

export function remove(key: keyof Lists, id: string): void {
  update((d) => ({ ...d, [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) }));
}

/** Xoá xe kèm toàn bộ dữ liệu thuộc xe đó. */
export function removeVehicle(id: string): void {
  update((d) => {
    const vehicles = d.vehicles.filter((v) => v.id !== id);
    const keep = (x: { vehicleId: string }) => x.vehicleId !== id;
    return {
      ...d,
      vehicles,
      selectedVehicleId: d.selectedVehicleId === id ? vehicles[0]?.id ?? null : d.selectedVehicleId,
      fuel: d.fuel.filter(keep),
      expenses: d.expenses.filter(keep),
      reminders: d.reminders.filter(keep),
      mileage: d.mileage.filter(keep),
    };
  });
}

export const useData = () => useSyncExternalStore(subscribe, getData, getData);

/** Xe đang chọn cùng số km hiện tại. */
export function useVehicle() {
  const d = useData();
  const vehicle = d.vehicles.find((v) => v.id === d.selectedVehicleId) ?? d.vehicles[0] ?? null;
  return { data: d, vehicle, odo: vehicle ? currentOdo(d, vehicle.id) : 0 };
}
