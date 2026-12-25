import { useRouter } from 'expo-router';
import { formatDate } from '../lib/dates';
import { formatNumber } from '../lib/format';
import { REMINDER } from '../lib/labels';
import type { reminderState } from '../lib/reminders';
import { useData } from '../lib/store';
import type { Reminder } from '../lib/types';
import { useTheme } from './theme';
import { Row } from './ui';

const STATUS = { overdue: 'Quá hạn', soon: 'Sắp đến hạn', ok: 'Còn hạn' };

export function ReminderRow({ reminder: r, state }: { reminder: Reminder; state: ReturnType<typeof reminderState> }) {
  const t = useTheme();
  const router = useRouter();
  const { vehicles } = useData();
  const due = [r.dueDate && formatDate(r.dueDate), r.dueOdo !== null && `${formatNumber(r.dueOdo)} km`].filter(Boolean).join(' hoặc ');
  const vehicle = vehicles.length > 1 ? `${vehicles.find((v) => v.id === r.vehicleId)?.name} · ` : '';
  const color = state.status === 'overdue' ? t.danger : state.status === 'soon' ? t.warn : t.muted;
  return (
    <Row
      icon={REMINDER[r.kind].icon}
      title={r.title}
      subtitle={`${vehicle}${due}\n${state.text}`}
      right={STATUS[state.status]}
      rightColor={color}
      onPress={() => router.push({ pathname: '/reminder-form', params: { id: r.id } })}
    />
  );
}
