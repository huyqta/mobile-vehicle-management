import { useRouter } from 'expo-router';
import { Card, Empty, Row, Rows, Screen, Stat, Stats, Txt } from '../../components/ui';
import { NoVehicle, VehiclePicker } from '../../components/vehicle';
import { formatDate } from '../../lib/dates';
import { formatMoney, formatNumber } from '../../lib/format';
import { fuelStats } from '../../lib/fuel';
import { useVehicle } from '../../lib/store';
import { sum } from '../../lib/summary';

const eco = (n: number | null) => (n === null ? '–' : `${formatNumber(n, 1)} L/100km`);

export default function Fuel() {
  const router = useRouter();
  const { data, vehicle } = useVehicle();
  if (!vehicle) return <NoVehicle />;
  const logs = data.fuel.filter((f) => f.vehicleId === vehicle.id).sort((a, b) => b.date.localeCompare(a.date) || b.odo - a.odo);
  const st = fuelStats(logs);

  return (
    <Screen fab={{ label: 'Đổ xăng', onPress: () => router.push('/fuel-form') }}>
      <VehiclePicker />
      {!logs.length ? (
        <Empty icon="water-outline" text="Chưa có lần đổ xăng nào. Ghi lần đầu khi đổ đầy bình để làm mốc tính mức tiêu thụ." />
      ) : (
        <>
          <Card title="Mức tiêu thụ">
            <Stats>
              <Stat big label="Trung bình" value={eco(st.average)} />
              <Stat label="Lần gần nhất" value={eco(st.last)} />
              <Stat label="Tiền xăng mỗi km" value={st.costPerKm === null ? '–' : formatMoney(st.costPerKm)} />
              <Stat label="Tổng đã đổ" value={`${formatNumber(sum(logs.map((l) => l.liters)), 1)} L`} />
              <Stat label="Tổng tiền" value={formatMoney(sum(logs.map((l) => l.total)))} />
            </Stats>
            {st.average === null && <Txt muted size={14}>Cần ít nhất hai lần đổ đầy bình để tính mức tiêu thụ.</Txt>}
          </Card>
          <Card title="Nhật ký">
            <Rows>
              {logs.map((l) => (
                <Row
                  key={l.id}
                  title={`${formatNumber(l.odo)} km`}
                  subtitle={`${formatDate(l.date)} · ${formatNumber(l.liters, 2)} L${l.full ? '' : ' · chưa đầy'}${l.station ? `\n${l.station}` : ''}`}
                  right={formatMoney(l.total)}
                  rightSub={st.perLog[l.id] ? eco(st.perLog[l.id]) : undefined}
                  onPress={() => router.push({ pathname: '/fuel-form', params: { id: l.id } })}
                />
              ))}
            </Rows>
          </Card>
        </>
      )}
    </Screen>
  );
}
