import { useRouter } from 'expo-router';
import { Card, Row, Rows, Screen } from '../../components/ui';

export default function More() {
  const router = useRouter();
  return (
    <Screen>
      <Card title="Máy tính">
        <Rows>
          <Row icon="calculator-outline" title="Chi phí chuyến đi" subtitle="Xăng, phí đường, đỗ xe, chia đầu người" onPress={() => router.push('/tools/trip-cost')} />
          <Row icon="git-commit-outline" title="Phí đường bộ" subtitle="Ước tính theo km cao tốc và nhóm xe" onPress={() => router.push('/tools/toll')} />
          <Row icon="time-outline" title="Phí đỗ xe" subtitle="Theo giờ, có giá trần mỗi ngày" onPress={() => router.push('/tools/parking')} />
        </Rows>
      </Card>
      <Card title="Du lịch">
        <Row icon="map-outline" title="Chuyến đi" subtitle="Ngân sách và đồ cần mang theo" onPress={() => router.push('/trips')} />
      </Card>
      <Card title="Xe">
        <Rows>
          <Row icon="trending-up-outline" title="Quãng đường" subtitle="Nhật ký km đi việc riêng, công việc" onPress={() => router.push('/mileage')} />
          <Row icon="car-sport-outline" title="Xe của tôi" subtitle="Thêm, sửa, chuyển xe" onPress={() => router.push('/vehicles')} />
        </Rows>
      </Card>
    </Screen>
  );
}
