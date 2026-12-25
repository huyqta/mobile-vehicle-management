import { useRouter } from 'expo-router';
import { Button, Card, Field, Row, Rows, Screen, Stat, Stats, Toggle, Txt } from '../../components/ui';
import { tripCost } from '../../lib/calc';
import { decimalText, formatMoney, formatNumber, parseDecimal, parseIntVN } from '../../lib/format';
import { fuelStats } from '../../lib/fuel';
import { update, useVehicle } from '../../lib/store';
import { emptyDraft, type TripCostDraft } from '../../lib/types';

export default function TripCost() {
  const router = useRouter();
  const { data, vehicle } = useVehicle();
  const t = data.tripDraft;
  const set = (change: Partial<TripCostDraft>) => update((d) => ({ ...d, tripDraft: { ...d.tripDraft, ...change } }));

  // Lấy số liệu thật từ nhật ký đổ xăng làm mặc định.
  const logs = data.fuel.filter((f) => f.vehicleId === vehicle?.id).sort((a, b) => b.date.localeCompare(a.date));
  const average = fuelStats(logs).average;
  const fromLogs = {
    consumption: average ? decimalText(average, 1) : '',
    price: logs[0] ? formatNumber(logs[0].total / logs[0].liters) : '',
  };
  const consumption = t.consumption || fromLogs.consumption;
  const price = t.price || fromLogs.price;

  const r = tripCost({
    distanceKm: parseDecimal(t.distance) ?? 0,
    roundTrip: t.roundTrip,
    consumption: parseDecimal(consumption) ?? 0,
    fuelPrice: parseIntVN(price) ?? 0,
    toll: parseIntVN(t.toll) ?? 0,
    parking: parseIntVN(t.parking) ?? 0,
    other: parseIntVN(t.other) ?? 0,
    people: parseIntVN(t.people) ?? 1,
  });
  const ready = r.km > 0 && !!parseDecimal(consumption) && !!parseIntVN(price);

  return (
    <Screen>
      <Card>
        <Stats>
          <Stat big label="Tổng chi phí" value={ready ? formatMoney(r.total) : '–'} />
          <Stat label="Mỗi người" value={ready ? formatMoney(r.perPerson) : '–'} />
          <Stat label="Tiền xăng" value={ready ? formatMoney(r.fuel) : '–'} />
          <Stat label="Lượng xăng" value={ready ? `${formatNumber(r.liters, 1)} L` : '–'} />
          <Stat label="Mỗi km" value={ready ? formatMoney(r.perKm) : '–'} />
        </Stats>
        {!ready && <Txt muted size={14}>Nhập quãng đường, mức tiêu thụ và giá xăng để xem kết quả.</Txt>}
      </Card>
      <Field label="Quãng đường một chiều" value={t.distance} onChange={(distance) => set({ distance })} kind="decimal" unit="km" />
      <Toggle label="Khứ hồi" hint="Nhân đôi quãng đường tính xăng" value={t.roundTrip} onChange={(roundTrip) => set({ roundTrip })} />
      <Field label="Mức tiêu thụ" value={t.consumption} onChange={(v) => set({ consumption: v })} kind="decimal" unit="L/100km" placeholder={fromLogs.consumption} hint={fromLogs.consumption ? 'Để trống sẽ dùng mức trung bình của xe' : undefined} />
      <Field label="Giá xăng" value={t.price} onChange={(v) => set({ price: v })} kind="int" unit="đ/L" placeholder={fromLogs.price} hint={fromLogs.price ? 'Để trống sẽ dùng giá lần đổ gần nhất' : undefined} />
      <Field label="Phí đường bộ cả chuyến" value={t.toll} onChange={(toll) => set({ toll })} kind="int" unit="đ" />
      <Field label="Đỗ xe cả chuyến" value={t.parking} onChange={(parking) => set({ parking })} kind="int" unit="đ" />
      <Card>
        <Rows>
          <Row icon="git-commit-outline" title="Tính phí đường bộ" onPress={() => router.push('/tools/toll')} />
          <Row icon="time-outline" title="Tính phí đỗ xe" onPress={() => router.push('/tools/parking')} />
        </Rows>
      </Card>
      <Field label="Chi phí khác" value={t.other} onChange={(other) => set({ other })} kind="int" unit="đ" />
      <Field label="Số người chia tiền" value={t.people} onChange={(people) => set({ people })} kind="int" unit="người" />
      <Button title="Nhập lại từ đầu" kind="secondary" onPress={() => set(emptyDraft)} />
    </Screen>
  );
}
