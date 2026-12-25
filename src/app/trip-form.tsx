import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Card, confirmDelete, Field, Screen, Txt } from '../components/ui';
import { today } from '../lib/dates';
import { formatMoney, formatNumber, parseIntVN } from '../lib/format';
import { BUDGET, keysOf } from '../lib/labels';
import { getData, newId, remove, save } from '../lib/store';
import { sum } from '../lib/summary';
import type { BudgetCategory } from '../lib/types';

const CATS = keysOf(BUDGET);

export default function TripForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const old = getData().trips.find((t) => t.id === id);
  const [name, setName] = useState(old?.name ?? '');
  const [start, setStart] = useState(old?.startDate ?? today());
  const [end, setEnd] = useState(old?.endDate ?? today());
  const [people, setPeople] = useState(String(old?.people ?? 1));
  const [budget, setBudget] = useState<Partial<Record<BudgetCategory, string>>>(
    Object.fromEntries(Object.entries(old?.budget ?? {}).map(([k, v]) => [k, formatNumber(v)])),
  );
  const [tried, setTried] = useState(false);

  const amounts = CATS.map((c) => [c, parseIntVN(budget[c] ?? '') ?? 0] as const).filter(([, v]) => v > 0);
  const submit = () => {
    setTried(true);
    if (!name.trim() || end < start) return;
    const tripId = old?.id ?? newId();
    save('trips', {
      id: tripId, name: name.trim(), startDate: start, endDate: end, people: Math.max(1, parseIntVN(people) ?? 1),
      budget: Object.fromEntries(amounts), expenses: old?.expenses ?? [], packing: old?.packing ?? [],
    });
    if (old) router.back();
    else router.replace({ pathname: '/trip', params: { id: tripId } });
  };
  return (
    <Screen>
      <Field label="Tên chuyến đi" value={name} onChange={setName} placeholder="Ví dụ: Đà Lạt cuối tuần" error={tried && !name.trim() ? 'Nhập tên chuyến đi' : null} />
      <DateField label="Ngày đi" value={start} onChange={(d) => { setStart(d); if (end < d) setEnd(d); }} />
      <DateField label="Ngày về" value={end} onChange={setEnd} error={end < start ? 'Phải sau ngày đi' : null} />
      <Field label="Số người" value={people} onChange={setPeople} kind="int" unit="người" />
      <Card title="Ngân sách dự kiến">
        <Txt muted size={14}>{`Tổng: ${formatMoney(sum(amounts.map(([, v]) => v)))}`}</Txt>
        {CATS.map((c) => (
          <Field key={c} label={BUDGET[c].label} value={budget[c] ?? ''} onChange={(v) => setBudget({ ...budget, [c]: v })} kind="int" unit="đ" />
        ))}
      </Card>
      <Button title="Lưu chuyến đi" onPress={submit} />
      {old && <Button title="Xoá chuyến đi" kind="danger" onPress={() => confirmDelete(`Xoá "${old.name}" cùng ngân sách và danh sách đồ?`, () => { remove('trips', old.id); router.dismissTo('/trips'); })} />}
    </Screen>
  );
}
