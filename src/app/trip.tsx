import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../components/theme';
import { Bar, Button, Card, Chips, Empty, Field, Row, Rows, Screen, Stat, Stats, Txt } from '../components/ui';
import { formatDate } from '../lib/dates';
import { formatMoney } from '../lib/format';
import { BUDGET, keysOf } from '../lib/labels';
import { PACKING_TEMPLATES } from '../lib/packing';
import { newId, save, useData } from '../lib/store';
import { sum, tripTotals } from '../lib/summary';
import type { PackingItem, Trip } from '../lib/types';

export default function TripScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useData().trips.find((t) => t.id === id);
  const [tab, setTab] = useState<'budget' | 'packing'>('budget');
  if (!trip) return <Screen><Empty icon="map-outline" text="Chuyến đi này không còn nữa." /></Screen>;
  return (
    <Screen fab={tab === 'budget' ? { label: 'Khoản chi', onPress: () => router.push({ pathname: '/trip-expense', params: { tripId: trip.id } }) } : undefined}>
      <Stack.Screen options={{ title: trip.name }} />
      <Chips value={tab} onChange={setTab} options={[{ value: 'budget', label: 'Ngân sách' }, { value: 'packing', label: 'Đồ mang theo' }]} />
      {tab === 'budget' ? <Budget trip={trip} /> : <Packing trip={trip} />}
    </Screen>
  );
}

function Budget({ trip }: { trip: Trip }) {
  const t = useTheme();
  const router = useRouter();
  const { planned, spent, left, perPerson } = tripTotals(trip);
  const rows = keysOf(BUDGET)
    .map((c) => ({ c, plan: trip.budget[c] ?? 0, used: sum(trip.expenses.filter((e) => e.category === c).map((e) => e.amount)) }))
    .filter((r) => r.plan || r.used);
  return (
    <>
      <Card>
        <Stats>
          <Stat big label={left < 0 ? 'Vượt ngân sách' : 'Còn lại'} value={formatMoney(Math.abs(left))} />
          <Stat label="Đã chi" value={formatMoney(spent)} />
          <Stat label="Ngân sách" value={formatMoney(planned)} />
          <Stat label="Mỗi người đã chi" value={formatMoney(perPerson)} />
        </Stats>
        {rows.map(({ c, plan, used }) => (
          <View key={c} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 8 }}>
              <Txt>{BUDGET[c].label}</Txt>
              <Txt color={used > plan ? t.danger : undefined}>
                {`${formatMoney(used)} / ${formatMoney(plan)}${used > plan ? ' · vượt' : ''}`}
              </Txt>
            </View>
            <Bar ratio={plan ? used / plan : 1} color={used > plan ? t.danger : undefined} />
          </View>
        ))}
        <Button title="Sửa chuyến đi và ngân sách" kind="secondary" onPress={() => router.push({ pathname: '/trip-form', params: { id: trip.id } })} />
      </Card>
      {trip.expenses.length > 0 && (
        <Card title="Các khoản đã chi">
          <Rows>
            {[...trip.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
              <Row
                key={e.id}
                icon={BUDGET[e.category].icon}
                title={e.note || BUDGET[e.category].label}
                subtitle={formatDate(e.date)}
                right={formatMoney(e.amount)}
                onPress={() => router.push({ pathname: '/trip-expense', params: { tripId: trip.id, id: e.id } })}
              />
            ))}
          </Rows>
        </Card>
      )}
    </>
  );
}

function Packing({ trip }: { trip: Trip }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const setPacking = (packing: PackingItem[]) => save('trips', { ...trip, packing });

  const addMany = (items: { group: string; name: string }[]) => {
    const have = new Set(trip.packing.map((p) => p.name.toLowerCase())); // không thêm trùng
    const fresh = items.filter((i) => !have.has(i.name.toLowerCase()));
    if (fresh.length) setPacking([...trip.packing, ...fresh.map((i) => ({ ...i, id: newId(), packed: false }))]);
  };
  const addOne = () => {
    if (!name.trim()) return;
    addMany([{ group: 'Khác', name: name.trim() }]);
    setName('');
  };
  const done = trip.packing.filter((p) => p.packed).length;
  const groups = [...new Set(trip.packing.map((p) => p.group))];

  return (
    <>
      {trip.packing.length > 0 && (
        <Card title={`Đã xếp ${done}/${trip.packing.length}`}><Bar ratio={done / trip.packing.length} /></Card>
      )}
      <Chips
        label="Thêm theo mẫu"
        value=""
        options={Object.keys(PACKING_TEMPLATES).map((k) => ({ value: k, label: k }))}
        onChange={(k) => addMany(PACKING_TEMPLATES[k].flatMap(([group, items]) => items.map((i) => ({ group, name: i }))))}
      />
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
        <View style={{ flex: 1 }}><Field label="Thêm món khác" value={name} onChange={setName} /></View>
        <Button title="Thêm" onPress={addOne} />
      </View>
      {groups.map((g) => (
        <Card key={g} title={g}>
          <Rows>
            {trip.packing.filter((p) => p.group === g).map((p) => (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: p.packed }}
                  accessibilityLabel={p.name}
                  onPress={() => setPacking(trip.packing.map((x) => (x.id === p.id ? { ...x, packed: !x.packed } : x)))}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
                >
                  <Ionicons name={p.packed ? 'checkbox' : 'square-outline'} size={24} color={p.packed ? t.primary : t.muted} />
                  <Txt muted={p.packed} style={{ flex: 1, textDecorationLine: p.packed ? 'line-through' : 'none' }}>{p.name}</Txt>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Xoá ${p.name}`}
                  onPress={() => setPacking(trip.packing.filter((x) => x.id !== p.id))}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="close" size={20} color={t.muted} />
                </Pressable>
              </View>
            ))}
          </Rows>
        </Card>
      ))}
      {done > 0 && (
        <Button title="Bỏ đánh dấu tất cả" kind="secondary" onPress={() => setPacking(trip.packing.map((p) => ({ ...p, packed: false })))} />
      )}
    </>
  );
}
