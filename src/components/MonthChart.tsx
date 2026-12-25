import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { formatCompact, formatMoney } from '../lib/format';
import { useTheme } from './theme';
import { Txt } from './ui';

const monthLabel = (m: string) => `Th${Number(m.slice(5))}`;

/** Cột chi phí theo tháng, một chuỗi số liệu nên chỉ một màu. Chạm vào cột để xem số chính xác. */
export function MonthChart({ data }: { data: { month: string; value: number }[] }) {
  const t = useTheme();
  const [picked, setPicked] = useState<string | null>(null);
  const active = data.find((d) => d.month === picked) ?? data[data.length - 1];
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ gap: 12 }}>
      <View>
        <Txt muted size={14}>{`Tháng ${Number(active.month.slice(5))}/${active.month.slice(0, 4)}`}</Txt>
        <Txt bold size={30}>{formatMoney(active.value)}</Txt>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {data.map((d) => (
          <Pressable
            key={d.month}
            accessibilityRole="button"
            accessibilityLabel={`${monthLabel(d.month)}: ${formatMoney(d.value)}`}
            onPress={() => setPicked(d.month)}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
          >
            <View style={{ height: 130, justifyContent: 'flex-end', alignItems: 'center', gap: 4, alignSelf: 'stretch', borderBottomWidth: 1, borderColor: t.line }}>
              <Txt muted size={12}>{d.value ? formatCompact(d.value) : ''}</Txt>
              <View
                style={{
                  width: 24, height: (d.value / max) * 104, minHeight: d.value ? 2 : 0, backgroundColor: t.primary,
                  borderTopLeftRadius: 4, borderTopRightRadius: 4, opacity: d === active ? 1 : 0.55,
                }}
              />
            </View>
            <Txt size={13} muted={d !== active} bold={d === active}>{monthLabel(d.month)}</Txt>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
