import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Card, Empty, Field, Screen, Txt } from '../components/ui';
import { formatDate, today } from '../lib/dates';
import { formatKm, formatNumber, parseIntVN } from '../lib/format';
import { nextDue } from '../lib/reminders';
import { newId, remove, save, useData } from '../lib/store';
import { currentOdo } from '../lib/summary';

/** Đánh dấu hoàn thành: ghi chi phí (nếu có) và dời hạn sang chu kỳ kế tiếp. */
export default function ReminderDone() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const d = useData();
  const r = d.reminders.find((x) => x.id === id);
  const [date, setDate] = useState(today());
  const [odo, setOdo] = useState(r ? formatNumber(currentOdo(d, r.vehicleId)) : '');
  const [cost, setCost] = useState('');
  const [override, setOverride] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  if (!r) return <Screen><Empty icon="checkmark-circle-outline" text="Nhắc nhở này không còn nữa." /></Screen>;

  const odoN = parseIntVN(odo);
  const auto = nextDue(r, date, odoN ?? 0);
  const next = auto && { ...auto, dueDate: override ?? auto.dueDate };

  const submit = () => {
    setTried(true);
    if (odoN === null) return;
    const amount = parseIntVN(cost);
    if (amount) save('expenses', { id: newId(), vehicleId: r.vehicleId, date, category: r.kind, amount, odo: odoN, note: r.title });
    if (next) save('reminders', { ...r, ...next });
    else remove('reminders', r.id);
    router.back();
  };

  return (
    <Screen>
      <Txt bold size={20}>{r.title}</Txt>
      <DateField label="Ngày làm" value={date} onChange={setDate} />
      <Field label="Số km trên đồng hồ" value={odo} onChange={setOdo} kind="int" unit="km" error={tried && odoN === null ? 'Nhập số km' : null} />
      <Field label="Chi phí (không bắt buộc)" value={cost} onChange={setCost} kind="int" unit="đ" hint="Sẽ được ghi vào mục Chi phí" />
      <Card title="Lần kế tiếp">
        {next ? (
          <>
            <Txt>{[next.dueDate && formatDate(next.dueDate), next.dueOdo !== null && formatKm(next.dueOdo)].filter(Boolean).join(' hoặc ')}</Txt>
            {next.dueDate && <DateField label="Sửa ngày đến hạn nếu cần" value={next.dueDate} onChange={setOverride} />}
          </>
        ) : <Txt muted>Nhắc nhở không lặp, sẽ được xoá sau khi hoàn thành.</Txt>}
      </Card>
      <Button title="Hoàn thành" onPress={submit} />
    </Screen>
  );
}
