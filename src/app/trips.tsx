import { useRouter } from 'expo-router';
import { Card, Empty, Row, Rows, Screen } from '../components/ui';
import { formatDate } from '../lib/dates';
import { formatMoney } from '../lib/format';
import { useData } from '../lib/store';
import { tripTotals } from '../lib/summary';

export default function Trips() {
  const router = useRouter();
  const trips = [...useData().trips].sort((a, b) => b.startDate.localeCompare(a.startDate));
  return (
    <Screen fab={{ label: 'Chuyến đi', onPress: () => router.push('/trip-form') }}>
      {trips.length ? (
        <Card>
          <Rows>
            {trips.map((t) => (
              <Row
                key={t.id}
                icon="map-outline"
                title={t.name}
                subtitle={`${formatDate(t.startDate)} – ${formatDate(t.endDate)}\nĐồ đã xếp: ${t.packing.filter((p) => p.packed).length}/${t.packing.length}`}
                right={formatMoney(tripTotals(t).spent)}
                rightSub="đã chi"
                onPress={() => router.push({ pathname: '/trip', params: { id: t.id } })}
              />
            ))}
          </Rows>
        </Card>
      ) : <Empty icon="map-outline" text="Tạo chuyến đi để lập ngân sách và danh sách đồ cần mang theo." />}
    </Screen>
  );
}
