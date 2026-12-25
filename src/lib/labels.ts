import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import type { CostCategory } from './summary';
import type { BudgetCategory, ReminderKind } from './types';

export type IconName = ComponentProps<typeof Ionicons>['name'];
type Label = { label: string; icon: IconName };

export const COST: Record<CostCategory, Label> = {
  fuel: { label: 'Nhiên liệu', icon: 'water-outline' },
  repair: { label: 'Sửa chữa', icon: 'hammer-outline' },
  maintenance: { label: 'Bảo dưỡng', icon: 'build-outline' },
  insurance: { label: 'Bảo hiểm', icon: 'shield-checkmark-outline' },
  registration: { label: 'Đăng kiểm, giấy tờ', icon: 'document-text-outline' },
  toll: { label: 'Phí đường bộ', icon: 'git-commit-outline' },
  parking: { label: 'Đỗ xe', icon: 'car-outline' },
  other: { label: 'Khác', icon: 'ellipsis-horizontal' },
};
export const REMINDER: Record<ReminderKind, Label> = {
  maintenance: COST.maintenance,
  insurance: COST.insurance,
  registration: COST.registration,
};
export const BUDGET: Record<BudgetCategory, Label> = {
  transport: { label: 'Di chuyển', icon: 'car-outline' },
  stay: { label: 'Lưu trú', icon: 'bed-outline' },
  food: { label: 'Ăn uống', icon: 'restaurant-outline' },
  fun: { label: 'Vui chơi', icon: 'ticket-outline' },
  shopping: { label: 'Mua sắm', icon: 'bag-outline' },
  other: { label: 'Khác', icon: 'ellipsis-horizontal' },
};
export const keysOf = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];
export const options = <K extends string>(o: Record<K, Label>) => keysOf(o).map((k) => ({ value: k, label: o[k].label }));
