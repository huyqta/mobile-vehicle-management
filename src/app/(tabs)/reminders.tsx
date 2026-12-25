import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ReminderRow } from '../../components/ReminderRow';
import { Card, Chips, Empty, Rows, Screen, Txt } from '../../components/ui';
import { NoVehicle } from '../../components/vehicle';
import { today } from '../../lib/dates';
import { options, REMINDER } from '../../lib/labels';
import { notificationsSupported } from '../../lib/notifications';
import { sortReminders } from '../../lib/reminders';
import { useVehicle } from '../../lib/store';
import { currentOdo } from '../../lib/summary';
import type { ReminderKind } from '../../lib/types';

export default function Reminders() {
  const router = useRouter();
  const [filter, setFilter] = useState<ReminderKind | 'all'>('all');
  const { data, vehicle } = useVehicle();
  if (!vehicle) return <NoVehicle />;
  const list = sortReminders(data.reminders, today(), (id) => currentOdo(data, id)).filter(({ r }) => filter === 'all' || r.kind === filter);

  return (
    <Screen
      fab={{ label: 'Nhắc nhở', onPress: () => router.push({ pathname: '/reminder-form', params: filter === 'all' ? {} : { kind: filter } }) }}
    >
      <Chips value={filter} onChange={setFilter} options={[{ value: 'all', label: 'Tất cả' }, ...options(REMINDER)]} />
      {list.length ? (
        <Card><Rows>{list.map(({ r, s }) => <ReminderRow key={r.id} reminder={r} state={s} />)}</Rows></Card>
      ) : (
        <Empty icon="notifications-outline" text="Chưa có nhắc nhở nào ở mục này." />
      )}
      <Txt muted size={14}>
        {notificationsSupported
          ? 'Hạn theo ngày được báo lúc 9 giờ sáng. Hạn theo km được kiểm tra mỗi khi bạn cập nhật số km.'
          : 'Bản chạy thử này không gửi được thông báo. Hãy dùng bản cài đặt đầy đủ để nhận nhắc nhở.'}
      </Txt>
    </Screen>
  );
}
