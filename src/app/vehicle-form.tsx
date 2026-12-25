import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Button, Chips, confirmDelete, Field, Screen } from '../components/ui';
import { formatNumber, parseIntVN } from '../lib/format';
import { getData, newId, removeVehicle, save, update } from '../lib/store';
import type { VehicleKind } from '../lib/types';

export default function VehicleForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const old = getData().vehicles.find((v) => v.id === id);
  const [name, setName] = useState(old?.name ?? '');
  const [plate, setPlate] = useState(old?.plate ?? '');
  const [kind, setKind] = useState<VehicleKind>(old?.kind ?? 'car');
  const [odo, setOdo] = useState(old ? formatNumber(old.initialOdo) : '');
  const [tried, setTried] = useState(false);

  const initialOdo = parseIntVN(odo);
  const submit = () => {
    setTried(true);
    if (!name.trim() || initialOdo === null) return;
    const vid = old?.id ?? newId();
    save('vehicles', { id: vid, name: name.trim(), plate: plate.trim().toUpperCase(), kind, initialOdo });
    if (!old) update((d) => ({ ...d, selectedVehicleId: vid }));
    router.back();
  };

  return (
    <Screen>
      <Chips label="Loại xe" value={kind} onChange={setKind} options={[{ value: 'car', label: 'Ô tô' }, { value: 'motorbike', label: 'Xe máy' }]} />
      <Field label="Tên xe" value={name} onChange={setName} placeholder="Ví dụ: Mazda 3" error={tried && !name.trim() ? 'Nhập tên xe' : null} />
      <Field label="Biển số (không bắt buộc)" value={plate} onChange={setPlate} placeholder="51K-123.45" />
      <Field label="Số km khi bắt đầu theo dõi" value={odo} onChange={setOdo} kind="int" unit="km" error={tried && initialOdo === null ? 'Nhập số km trên đồng hồ' : null} />
      <Button title="Lưu xe" onPress={submit} />
      {old && (
        <Button
          title="Xoá xe"
          kind="danger"
          onPress={() => confirmDelete(`Xoá ${old.name} cùng toàn bộ nhật ký xăng, chi phí, nhắc nhở và quãng đường của xe này?`, () => { removeVehicle(old.id); router.back(); })}
        />
      )}
    </Screen>
  );
}
