import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MonthChart } from '../../components/MonthChart';
import { Bar, Card, Chips, Empty, Row, Rows, Screen, Txt } from '../../components/ui';
import { NoVehicle, VehiclePicker } from '../../components/vehicle';
import { formatDate, lastMonths, today } from '../../lib/dates';
import { formatMoney } from '../../lib/format';
import { COST } from '../../lib/labels';
import { useVehicle } from '../../lib/store';
import { allCosts, byCategory, sum } from '../../lib/summary';

type Period = 'month' | 'year' | 'all';

export default function Expenses() {
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('year');
  const { data, vehicle } = useVehicle();
  if (!vehicle) return <NoVehicle />;

  const all = allCosts(
    data.fuel.filter((f) => f.vehicleId === vehicle.id),
    data.expenses.filter((e) => e.vehicleId === vehicle.id),
  );
  const prefix = period === 'month' ? today().slice(0, 7) : period === 'year' ? today().slice(0, 4) : '';
  const items = all.filter((c) => c.date.startsWith(prefix));
  const total = sum(items.map((i) => i.amount));
  const months = lastMonths(6, today()).map((month) => ({
    month, value: sum(all.filter((c) => c.date.startsWith(month)).map((c) => c.amount)),
  }));

  return (
    <Screen fab={{ label: 'Chi phí', onPress: () => router.push('/expense-form') }}>
      <VehiclePicker />
      {!all.length ? (
        <Empty icon="wallet-outline" text="Chưa có khoản chi nào. Tiền xăng bạn ghi ở mục Đổ xăng sẽ tự cộng vào đây." />
      ) : (
        <>
          <Card title="6 tháng gần nhất"><MonthChart data={months} /></Card>
          <Chips value={period} onChange={setPeriod} options={[{ value: 'month', label: 'Tháng này' }, { value: 'year', label: 'Năm nay' }, { value: 'all', label: 'Tất cả' }]} />
          {items.length ? (
            <>
              <Card title={`Theo loại: ${formatMoney(total)}`}>
                {byCategory(items).map(([cat, amount]) => (
                  <View key={cat} style={{ gap: 6 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Txt>{COST[cat].label}</Txt>
                      <Txt bold>{`${formatMoney(amount)} · ${Math.round((amount / (total || 1)) * 100)}%`}</Txt>
                    </View>
                    <Bar ratio={amount / (total || 1)} />
                  </View>
                ))}
              </Card>
              <Card title="Các khoản chi">
                <Rows>
                  {items.map((c) => (
                    <Row
                      key={c.id}
                      icon={COST[c.category].icon}
                      title={c.note || COST[c.category].label}
                      subtitle={formatDate(c.date)}
                      right={formatMoney(c.amount)}
                      onPress={() => router.push({ pathname: c.category === 'fuel' ? '/fuel-form' : '/expense-form', params: { id: c.id } })}
                    />
                  ))}
                </Rows>
              </Card>
            </>
          ) : <Txt muted>Không có khoản chi nào trong khoảng thời gian này.</Txt>}
        </>
      )}
    </Screen>
  );
}
