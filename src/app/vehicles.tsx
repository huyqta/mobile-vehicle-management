import { useRouter } from 'expo-router';
import { Card, Empty, Row, Rows, Screen } from '../components/ui';
import { formatKm } from '../lib/format';
import { useData } from '../lib/store';
import { currentOdo } from '../lib/summary';

export default function Vehicles() {
  const router = useRouter();
  const d = useData();
  return (
    <Screen fab={{ label: 'Thêm xe', onPress: () => router.push('/vehicle-form') }}>
      {d.vehicles.length ? (
        <Card>
          <Rows>
            {d.vehicles.map((v) => (
              <Row
                key={v.id}
                icon={v.kind === 'car' ? 'car-outline' : 'bicycle-outline'}
                title={v.name}
                subtitle={[v.plate, formatKm(currentOdo(d, v.id))].filter(Boolean).join(' · ')}
                onPress={() => router.push({ pathname: '/vehicle-form', params: { id: v.id } })}
              />
            ))}
          </Rows>
        </Card>
      ) : <Empty icon="car-sport-outline" text="Chưa có xe nào." />}
    </Screen>
  );
}
