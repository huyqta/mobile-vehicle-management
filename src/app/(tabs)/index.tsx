import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { ReminderRow } from '../../components/ReminderRow';
import { Button, Card, Row, Rows, Screen, Stat, Stats, Txt } from '../../components/ui';
import { NoVehicle, VehiclePicker } from '../../components/vehicle';
import { formatDate, today } from '../../lib/dates';
import { formatKm, formatMoney, formatNumber } from '../../lib/format';
import { fuelStats } from '../../lib/fuel';
import { COST } from '../../lib/labels';
import { sortReminders } from '../../lib/reminders';
import { useVehicle } from '../../lib/store';
import { allCosts, currentOdo, sum } from '../../lib/summary';

export default function Overview() {
  const router = useRouter();
  const { data, vehicle, odo } = useVehicle();
  if (!vehicle) return <NoVehicle />;

  const fuel = data.fuel.filter((f) => f.vehicleId === vehicle.id);
  const costs = allCosts(fuel, data.expenses.filter((e) => e.vehicleId === vehicle.id));
  const month = today().slice(0, 7);
  const thisMonth = sum(costs.filter((c) => c.date.startsWith(month)).map((c) => c.amount));
  const { average } = fuelStats(fuel);
  const due = sortReminders(data.reminders, today(), (id) => currentOdo(data, id)).slice(0, 3);

  return (
    <Screen>
      <VehiclePicker />
      <Card title={vehicle.plate ? `${vehicle.name} · ${vehicle.plate}` : vehicle.name}>
        <Stats>
          <Stat big label="Chi phí tháng này" value={formatMoney(thisMonth)} />
          <Stat label="Số km hiện tại" value={formatKm(odo)} />
          <Stat label="Tiêu thụ trung bình" value={average ? `${formatNumber(average, 1)} L/100km` : 'Chưa đủ dữ liệu'} />
        </Stats>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Ghi đổ xăng" onPress={() => router.push('/fuel-form')} /></View>
        <View style={{ flex: 1 }}><Button title="Ghi chi phí" kind="secondary" onPress={() => router.push('/expense-form')} /></View>
      </View>

      <Card title="Sắp đến hạn">
        {due.length ? (
          <Rows>{due.map(({ r, s }) => <ReminderRow key={r.id} reminder={r} state={s} />)}</Rows>
        ) : (
          <>
            <Txt muted>Chưa có nhắc nhở. Đặt lịch thay dầu, bảo hiểm, đăng kiểm để không quên hạn.</Txt>
            <Button title="Thêm nhắc nhở" kind="secondary" onPress={() => router.push('/reminder-form')} />
          </>
        )}
      </Card>

      {costs.length > 0 && (
        <Card title="Chi gần đây">
          <Rows>
            {costs.slice(0, 5).map((c) => (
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
      )}
    </Screen>
  );
}
