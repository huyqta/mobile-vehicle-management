import { useRouter } from 'expo-router';
import { Card, Empty, Row, Rows, Screen, Stat, Stats } from '../components/ui';
import { NoVehicle, VehiclePicker } from '../components/vehicle';
import { formatDate, today } from '../lib/dates';
import { formatKm, formatNumber } from '../lib/format';
import { useVehicle } from '../lib/store';
import { sum } from '../lib/summary';

export const PURPOSE = { personal: 'Việc riêng', work: 'Công việc' };

export default function Mileage() {
  const router = useRouter();
  const { data, vehicle, odo } = useVehicle();
  if (!vehicle) return <NoVehicle />;
  const logs = data.mileage.filter((m) => m.vehicleId === vehicle.id).sort((a, b) => b.date.localeCompare(a.date) || b.endOdo - a.endOdo);
  const km = (list: typeof logs) => sum(list.map((l) => l.endOdo - l.startOdo));
  const month = logs.filter((l) => l.date.startsWith(today().slice(0, 7)));

  return (
    <Screen fab={{ label: 'Quãng đường', onPress: () => router.push('/mileage-form') }}>
      <VehiclePicker />
      <Card title="Tổng hợp">
        <Stats>
          <Stat label="Số km hiện tại" value={formatKm(odo)} />
          <Stat label="Từ khi theo dõi" value={formatKm(odo - vehicle.initialOdo)} />
          <Stat label="Việc riêng tháng này" value={formatKm(km(month.filter((l) => l.purpose === 'personal')))} />
          <Stat label="Công việc tháng này" value={formatKm(km(month.filter((l) => l.purpose === 'work')))} />
        </Stats>
      </Card>
      {logs.length ? (
        <Card title="Nhật ký">
          <Rows>
            {logs.map((l) => (
              <Row
                key={l.id}
                title={l.note || PURPOSE[l.purpose]}
                subtitle={`${formatDate(l.date)} · ${PURPOSE[l.purpose]}\n${formatNumber(l.startOdo)} → ${formatNumber(l.endOdo)}`}
                right={formatKm(l.endOdo - l.startOdo)}
                onPress={() => router.push({ pathname: '/mileage-form', params: { id: l.id } })}
              />
            ))}
          </Rows>
        </Card>
      ) : <Empty icon="trending-up-outline" text="Chưa ghi quãng đường nào." />}
    </Screen>
  );
}
