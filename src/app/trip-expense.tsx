import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Chips, confirmDelete, Empty, Field, Screen } from '../components/ui';
import { today } from '../lib/dates';
import { formatNumber, parseIntVN } from '../lib/format';
import { BUDGET, options } from '../lib/labels';
import { newId, save, useData } from '../lib/store';
import type { BudgetCategory } from '../lib/types';

export default function TripExpenseForm() {
  const router = useRouter();
  const { tripId, id } = useLocalSearchParams<{ tripId: string; id?: string }>();
  const trip = useData().trips.find((t) => t.id === tripId);
  const old = trip?.expenses.find((e) => e.id === id);
  const [category, setCategory] = useState<BudgetCategory>(old?.category ?? 'food');
  const [amount, setAmount] = useState(old ? formatNumber(old.amount) : '');
  const [date, setDate] = useState(old?.date ?? today());
  const [note, setNote] = useState(old?.note ?? '');
  const [tried, setTried] = useState(false);
  if (!trip) return <Screen><Empty icon="map-outline" text="Chuyến đi này không còn nữa." /></Screen>;

  const amountN = parseIntVN(amount);
  const submit = () => {
    setTried(true);
    if (!amountN) return;
    const item = { id: old?.id ?? newId(), date, category, amount: amountN, note: note.trim() };
    save('trips', { ...trip, expenses: old ? trip.expenses.map((e) => (e.id === old.id ? item : e)) : [...trip.expenses, item] });
    router.back();
  };
  return (
    <Screen>
      <Chips label="Hạng mục" value={category} onChange={setCategory} options={options(BUDGET)} />
      <Field label="Số tiền" value={amount} onChange={setAmount} kind="int" unit="đ" error={tried && !amountN ? 'Nhập số tiền' : null} />
      <DateField label="Ngày" value={date} onChange={setDate} />
      <Field label="Nội dung" value={note} onChange={setNote} placeholder="Ví dụ: Ăn tối" />
      <Button title="Lưu khoản chi" onPress={submit} />
      {old && (
        <Button title="Xoá khoản chi" kind="danger" onPress={() => confirmDelete('Xoá khoản chi này?', () => {
          save('trips', { ...trip, expenses: trip.expenses.filter((e) => e.id !== old.id) });
          router.back();
        })} />
      )}
    </Screen>
  );
}
