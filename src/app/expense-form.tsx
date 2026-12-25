import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Chips, confirmDelete, Field, Screen } from '../components/ui';
import { NoVehicle } from '../components/vehicle';
import { today } from '../lib/dates';
import { formatNumber, maskInt, parseIntVN } from '../lib/format';
import { COST, options } from '../lib/labels';
import { newId, remove, save, useVehicle } from '../lib/store';
import type { ExpenseCategory } from '../lib/types';

const { fuel: _fuel, ...CATEGORIES } = COST; // nhiên liệu được ghi ở màn Đổ xăng

export default function ExpenseForm() {
  const router = useRouter();
  const p = useLocalSearchParams<{ id?: string; category?: ExpenseCategory; amount?: string }>();
  const { data, vehicle } = useVehicle();
  const old = data.expenses.find((e) => e.id === p.id);
  const vehicleId = old?.vehicleId ?? vehicle?.id;
  const [category, setCategory] = useState<ExpenseCategory>(old?.category ?? p.category ?? 'repair');
  const [date, setDate] = useState(old?.date ?? today());
  const [amount, setAmount] = useState(old ? formatNumber(old.amount) : maskInt(p.amount ?? ''));
  const [odo, setOdo] = useState(old?.odo ? formatNumber(old.odo) : '');
  const [note, setNote] = useState(old?.note ?? '');
  const [tried, setTried] = useState(false);
  if (!vehicleId) return <NoVehicle />;

  const amountN = parseIntVN(amount);
  const submit = () => {
    setTried(true);
    if (!amountN) return;
    save('expenses', { id: old?.id ?? newId(), vehicleId, date, category, amount: amountN, odo: parseIntVN(odo), note: note.trim() });
    router.back();
  };
  return (
    <Screen>
      <Chips label="Loại chi phí" value={category} onChange={setCategory} options={options(CATEGORIES)} />
      <Field label="Số tiền" value={amount} onChange={setAmount} kind="int" unit="đ" error={tried && !amountN ? 'Nhập số tiền' : null} />
      <DateField label="Ngày" value={date} onChange={setDate} />
      <Field label="Nội dung" value={note} onChange={setNote} placeholder="Ví dụ: Thay má phanh trước" />
      <Field label="Số km trên đồng hồ (không bắt buộc)" value={odo} onChange={setOdo} kind="int" unit="km" />
      <Button title="Lưu chi phí" onPress={submit} />
      {old && <Button title="Xoá khoản chi" kind="danger" onPress={() => confirmDelete('Xoá khoản chi này?', () => { remove('expenses', old.id); router.back(); })} />}
    </Screen>
  );
}
