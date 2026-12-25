import { useState } from 'react';
import { CalcActions } from '../../components/CalcActions';
import { Button, Card, Chips, Field, Screen, Stat, Stats, Toggle, Txt } from '../../components/ui';
import { legRate, TOLL_GROUPS, TOLL_RATES, tollTotal, type TollLevel } from '../../lib/calc';
import { formatMoney, formatNumber, parseDecimal, parseIntVN } from '../../lib/format';

interface LegForm { km: string; level: TollLevel; rate: string }
const newLeg: LegForm = { km: '', level: 'level2', rate: '' };

export default function Toll() {
  const [group, setGroup] = useState('0');
  const [legs, setLegs] = useState<LegForm[]>([newLeg]);
  const [station, setStation] = useState('');
  const [roundTrip, setRoundTrip] = useState(false);

  const g = Number(group);
  const parsed = legs.map((l) => ({ km: parseDecimal(l.km) ?? 0, level: l.level, customRate: parseIntVN(l.rate) ?? 0 }));
  const total = tollTotal(parsed, g, parseIntVN(station) ?? 0, roundTrip);
  const edit = (i: number, change: Partial<LegForm>) => setLegs(legs.map((l, j) => (j === i ? { ...l, ...change } : l)));

  return (
    <Screen>
      <Card>
        <Stats><Stat big label="Phí ước tính" value={formatMoney(total)} /></Stats>
        <Txt muted size={14}>Phí thực trừ theo ETC có thể khác do cách làm tròn và biểu giá từng tuyến.</Txt>
      </Card>
      <Chips label="Nhóm xe" value={group} onChange={setGroup} options={TOLL_GROUPS.map((x, i) => ({ value: String(i), label: x.label }))} />
      <Txt muted size={14}>{TOLL_GROUPS[g].hint}</Txt>

      {legs.map((leg, i) => (
        <Card key={i} title={`Đoạn cao tốc ${i + 1}`}>
          <Field label="Số km đi trên cao tốc" value={leg.km} onChange={(km) => edit(i, { km })} kind="decimal" unit="km" />
          <Chips
            label="Đơn giá mỗi km"
            value={leg.level}
            onChange={(level) => edit(i, { level })}
            options={[
              { value: 'level2', label: `${formatNumber(TOLL_RATES.level2[g])} đ` },
              { value: 'level1', label: `${formatNumber(TOLL_RATES.level1[g])} đ` },
              { value: 'custom', label: 'Tự nhập' },
            ]}
          />
          {leg.level === 'custom' ? (
            <Field label="Đơn giá" value={leg.rate} onChange={(rate) => edit(i, { rate })} kind="int" unit="đ/km" hint="Dùng cho tuyến BOT, VEC có biểu giá riêng" />
          ) : (
            <Txt muted size={14}>
              {leg.level === 'level2'
                ? 'Cao tốc Bắc – Nam do Nhà nước đầu tư, làn dừng khẩn cấp không liên tục.'
                : 'Cao tốc Nhà nước đầu tư đủ 4 làn và làn dừng khẩn cấp liên tục, như Phan Thiết – Dầu Giây.'}
            </Txt>
          )}
          {parsed[i].km > 0 && <Txt bold>{formatMoney(parsed[i].km * legRate(parsed[i], g))}</Txt>}
          {legs.length > 1 && <Button title="Bỏ đoạn này" kind="danger" onPress={() => setLegs(legs.filter((_, j) => j !== i))} />}
        </Card>
      ))}
      <Button title="Thêm đoạn cao tốc" kind="secondary" onPress={() => setLegs([...legs, newLeg])} />
      <Field label="Trạm thu phí theo lượt (tổng một chiều)" value={station} onChange={setStation} kind="int" unit="đ" />
      <Toggle label="Khứ hồi" value={roundTrip} onChange={setRoundTrip} />
      <CalcActions kind="toll" amount={total} />
    </Screen>
  );
}
