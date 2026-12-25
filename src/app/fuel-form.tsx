import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, confirmDelete, Field, Screen, Toggle } from '../components/ui';
import { NoVehicle } from '../components/vehicle';
import { today } from '../lib/dates';
import { decimalText, formatKm, formatNumber, parseDecimal, parseIntVN } from '../lib/format';
import { checkOdo } from '../lib/fuel';
import { newId, remove, save, useVehicle } from '../lib/store';

export default function FuelForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, vehicle, odo: current } = useVehicle();
  const old = data.fuel.find((f) => f.id === id);
  const vehicleId = old?.vehicleId ?? vehicle?.id;
  const logs = data.fuel.filter((f) => f.vehicleId === vehicleId);
  const latest = [...logs].sort((a, b) => b.date.localeCompare(a.date))[0];
  const priceOf = (f?: typeof old) => (f ? formatNumber(f.total / f.liters) : '');

  const [date, setDate] = useState(old?.date ?? today());
  const [odo, setOdo] = useState(old ? formatNumber(old.odo) : '');
  const [price, setPrice] = useState(priceOf(old ?? latest));
  const [total, setTotal] = useState(old ? formatNumber(old.total) : '');
  const [liters, setLiters] = useState(old ? decimalText(old.liters) : '');
  const [full, setFull] = useState(old?.full ?? true);
  const [missed, setMissed] = useState(old?.missedPrevious ?? false);
  const [station, setStation] = useState(old?.station ?? '');
  const [tried, setTried] = useState(false);
  if (!vehicleId) return <NoVehicle />;

  // Nhập hai trong ba số (giá, tiền, lít), số còn lại tự tính.
  const fillLiters = (p: string, m: string) => {
    const a = parseIntVN(p), b = parseIntVN(m);
    if (a && b) setLiters(decimalText(b / a));
  };
  const onTotal = (v: string) => { setTotal(v); fillLiters(price, v); };
  const onPrice = (v: string) => { setPrice(v); fillLiters(v, total); };
  const onLiters = (v: string) => {
    setLiters(v);
    const l = parseDecimal(v), p = parseIntVN(price);
    if (l && p) setTotal(formatNumber(l * p));
  };

  const odoN = parseIntVN(odo), litersN = parseDecimal(liters), totalN = parseIntVN(total);
  const odoError = odoN === null ? 'Nhập số km trên đồng hồ' : checkOdo({ id: old?.id, date, odo: odoN }, logs);

  const submit = () => {
    setTried(true);
    if (odoN === null || odoError || !litersN || !totalN) return;
    save('fuel', { id: old?.id ?? newId(), vehicleId, date, odo: odoN, liters: litersN, total: totalN, full, missedPrevious: missed, station: station.trim() });
    router.back();
  };

  return (
    <Screen>
      <DateField label="Ngày đổ" value={date} onChange={setDate} />
      <Field label="Số km trên đồng hồ" value={odo} onChange={setOdo} kind="int" unit="km" hint={`Hiện tại: ${formatKm(current)}`} error={tried ? odoError : null} />
      <Field label="Giá mỗi lít" value={price} onChange={onPrice} kind="int" unit="đ/L" />
      <Field label="Số tiền" value={total} onChange={onTotal} kind="int" unit="đ" error={tried && !totalN ? 'Nhập số tiền' : null} />
      <Field label="Số lít" value={liters} onChange={onLiters} kind="decimal" unit="L" hint="Tự tính từ giá và số tiền" error={tried && !litersN ? 'Nhập số lít' : null} />
      <Toggle label="Đổ đầy bình" hint="Cần để tính mức tiêu thụ" value={full} onChange={setFull} />
      <Toggle label="Quên ghi lần trước" hint="Bỏ qua đoạn này khi tính mức tiêu thụ" value={missed} onChange={setMissed} />
      <Field label="Cây xăng (không bắt buộc)" value={station} onChange={setStation} />
      <Button title="Lưu lần đổ" onPress={submit} />
      {old && <Button title="Xoá lần đổ" kind="danger" onPress={() => confirmDelete('Xoá lần đổ xăng này?', () => { remove('fuel', old.id); router.back(); })} />}
    </Screen>
  );
}
