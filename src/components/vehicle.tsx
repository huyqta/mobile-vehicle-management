import { useRouter } from 'expo-router';
import { update, useVehicle } from '../lib/store';
import { Chips, Empty, Screen } from './ui';

/** Hàng nút chuyển xe, chỉ hiện khi có từ hai xe. */
export function VehiclePicker() {
  const { data, vehicle } = useVehicle();
  if (data.vehicles.length < 2 || !vehicle) return null;
  return (
    <Chips
      value={vehicle.id}
      options={data.vehicles.map((v) => ({ value: v.id, label: v.name }))}
      onChange={(id) => update((d) => ({ ...d, selectedVehicleId: id }))}
    />
  );
}

export function NoVehicle() {
  const router = useRouter();
  return (
    <Screen>
      <Empty
        icon="car-sport-outline"
        text="Thêm xe của bạn để ghi xăng, chi phí và đặt nhắc nhở."
        action={{ title: 'Thêm xe', onPress: () => router.push('/vehicle-form') }}
      />
    </Screen>
  );
}
