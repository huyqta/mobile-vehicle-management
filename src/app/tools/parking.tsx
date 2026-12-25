import { useState } from 'react';
import { View } from 'react-native';
import { CalcActions } from '../../components/CalcActions';
import { Card, Field, Screen, Stat, Stats, Txt } from '../../components/ui';
import { parkingCost } from '../../lib/calc';
import { formatMoney, parseIntVN } from '../../lib/format';

export default function Parking() {
  const [days, setDays] = useState('');
  const [hours, setHours] = useState('3');
  const [mins, setMins] = useState('');
  const [firstHours, setFirstHours] = useState('2');
  const [firstPrice, setFirstPrice] = useState('30.000');
  const [nextPrice, setNextPrice] = useState('10.000');
  const [cap, setCap] = useState('');

  const n = (v: string) => parseIntVN(v) ?? 0;
  const minutes = n(days) * 1440 + n(hours) * 60 + n(mins);
  const total = parkingCost({
    minutes, firstHours: Math.max(1, n(firstHours)), firstPrice: n(firstPrice), nextHourPrice: n(nextPrice), dailyCap: parseIntVN(cap) || null,
  });

  return (
    <Screen>
      <Card>
        <Stats><Stat big label="Phí đỗ xe" value={formatMoney(total)} /></Stats>
        <Txt muted size={14}>Giờ lẻ được làm tròn lên.</Txt>
      </Card>
      <Card title="Thời gian đỗ">
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Ngày" value={days} onChange={setDays} kind="int" placeholder="0" /></View>
          <View style={{ flex: 1 }}><Field label="Giờ" value={hours} onChange={setHours} kind="int" placeholder="0" /></View>
          <View style={{ flex: 1 }}><Field label="Phút" value={mins} onChange={setMins} kind="int" placeholder="0" /></View>
        </View>
      </Card>
      <Card title="Bảng giá của bãi">
        <Txt muted size={14}>Các mức dưới đây là ví dụ, hãy sửa theo bảng giá tại bãi.</Txt>
        <Field label="Số giờ đầu" value={firstHours} onChange={setFirstHours} kind="int" unit="giờ" />
        <Field label="Giá cho các giờ đầu" value={firstPrice} onChange={setFirstPrice} kind="int" unit="đ" />
        <Field label="Mỗi giờ tiếp theo" value={nextPrice} onChange={setNextPrice} kind="int" unit="đ" />
        <Field label="Tối đa mỗi 24 giờ (không bắt buộc)" value={cap} onChange={setCap} kind="int" unit="đ" />
      </Card>
      <CalcActions kind="parking" amount={total} />
    </Screen>
  );
}
