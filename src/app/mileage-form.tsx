import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Chips, confirmDelete, Field, Screen } from '../components/ui';
import { NoVehicle } from '../components/vehicle';
import { today } from '../lib/dates';
import { formatKm, formatNumber, parseIntVN } from '../lib/format';
import { newId, remove, save, useVehicle } from '../lib/store';
import type { MileagePurpose } from '../lib/types';

export default function MileageForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, vehicle, odo } = useVehicle();
  const old = data.mileage.find((m) => m.id === id);
  const vehicleId = old?.vehicleId ?? vehicle?.id;
  const [date, setDate] = useState(old?.date ?? today());
  const [start, setStart] = useState(formatNumber(old?.startOdo ?? odo));
  const [end, setEnd] = useState(old ? formatNumber(old.endOdo) : '');
  const [purpose, setPurpose] = useState<MileagePurpose>(old?.purpose ?? 'personal');
  const [note, setNote] = useState(old?.note ?? '');
  const [tried, setTried] = useState(false);
  if (!vehicleId) return <NoVehicle />;

  const a = parseIntVN(start), b = parseIntVN(end);
  const valid = a !== null && b !== null && b > a;
  const submit = () => {
    setTried(true);
    if (!valid) return;
    save('mileage', { id: old?.id ?? newId(), vehicleId, date, startOdo: a, endOdo: b, purpose, note: note.trim() });
    router.back();
  };
  return (
    <Screen>
      <DateField label="Ngày" value={date} onChange={setDate} />
      <Field label="Số km lúc đi" value={start} onChange={setStart} kind="int" unit="km" error={tried && a === null ? 'Nhập số km lúc đi' : null} />
      <Field label="Số km lúc đến" value={end} onChange={setEnd} kind="int" unit="km" hint={valid ? `Quãng đường: ${formatKm(b - a)}` : undefined} error={tried && a !== null && !valid ? 'Phải lớn hơn số km lúc đi' : null} />
      <Chips label="Mục đích" value={purpose} onChange={setPurpose} options={[{ value: 'personal', label: 'Việc riêng' }, { value: 'work', label: 'Công việc' }]} />
      <Field label="Ghi chú" value={note} onChange={setNote} placeholder="Ví dụ: Gặp khách ở Biên Hoà" />
      <Button title="Lưu quãng đường" onPress={submit} />
      {old && <Button title="Xoá" kind="danger" onPress={() => confirmDelete('Xoá quãng đường này?', () => { remove('mileage', old.id); router.back(); })} />}
    </Screen>
  );
}
