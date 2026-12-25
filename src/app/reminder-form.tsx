import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { DateField } from '../components/DateField';
import { Button, Card, Chips, confirmDelete, Field, Screen, Txt } from '../components/ui';
import { NoVehicle } from '../components/vehicle';
import { addMonths, today } from '../lib/dates';
import { formatKm, formatNumber, parseIntVN } from '../lib/format';
import { options, REMINDER } from '../lib/labels';
import { askPermission } from '../lib/notifications';
import { PRESETS, type Preset } from '../lib/reminders';
import { getData, newId, remove, save, update, useVehicle } from '../lib/store';
import type { ReminderKind } from '../lib/types';

const text = (n: number | null | undefined) => (n ? formatNumber(n) : '');

export default function ReminderForm() {
  const router = useRouter();
  const p = useLocalSearchParams<{ id?: string; kind?: ReminderKind }>();
  const { data, vehicle: selected, odo: current } = useVehicle();
  const old = data.reminders.find((r) => r.id === p.id);
  const vehicle = old ? data.vehicles.find((v) => v.id === old.vehicleId) : selected;
  const [kind, setKind] = useState<ReminderKind>(old?.kind ?? p.kind ?? 'maintenance');
  const [title, setTitle] = useState(old?.title ?? '');
  const [dueDate, setDueDate] = useState(old?.dueDate ?? null);
  const [dueOdo, setDueOdo] = useState(old && old.dueOdo !== null ? formatNumber(old.dueOdo) : '');
  const [months, setMonths] = useState(text(old?.everyMonths));
  const [km, setKm] = useState(text(old?.everyKm));
  const [leadDays, setLeadDays] = useState(formatNumber(old?.leadDays ?? (p.kind && p.kind !== 'maintenance' ? 30 : 7)));
  const [leadKm, setLeadKm] = useState(formatNumber(old?.leadKm ?? 300));
  const [tried, setTried] = useState(false);
  if (!vehicle) return <NoVehicle />;

  const changeKind = (k: ReminderKind) => {
    setKind(k);
    if (old) return;
    // Giấy tờ cần thời gian chuẩn bị nên báo sớm hơn bảo dưỡng.
    setLeadDays(k === 'maintenance' ? '7' : '30');
    setTitle(''); setDueDate(null); setDueOdo(''); setMonths(''); setKm('');
  };
  const applyPreset = (preset: Preset) => {
    setTitle(preset.title);
    setMonths(text(preset.everyMonths));
    setKm(text(preset.everyKm));
    if (kind === 'maintenance') { // giấy tờ phải nhập đúng ngày ghi trên giấy
      setDueDate(preset.everyMonths ? addMonths(today(), preset.everyMonths) : null);
      setDueOdo(preset.everyKm ? formatNumber(current + preset.everyKm) : '');
    }
  };

  const isMaintenance = kind === 'maintenance';
  const dueOdoN = isMaintenance ? parseIntVN(dueOdo) : null;
  const noDue = !dueDate && dueOdoN === null;

  const submit = async () => {
    setTried(true);
    if (!title.trim() || noDue) return;
    save('reminders', {
      id: old?.id ?? newId(), vehicleId: vehicle.id, kind, title: title.trim(), dueDate, dueOdo: dueOdoN,
      everyMonths: parseIntVN(months) || null, everyKm: isMaintenance ? parseIntVN(km) || null : null,
      leadDays: parseIntVN(leadDays) ?? 0, leadKm: parseIntVN(leadKm) ?? 0,
    });
    router.back();
    // Vừa được cấp quyền thì tạo mảng mới để _layout đặt lại lịch thông báo.
    if (await askPermission().catch(() => false)) update((d) => ({ ...d, reminders: [...getData().reminders] }));
  };

  return (
    <Screen>
      {old && <Button title="Đã làm xong" onPress={() => router.replace({ pathname: '/reminder-done', params: { id: old.id } })} />}
      <Chips label="Loại nhắc nhở" value={kind} onChange={changeKind} options={options(REMINDER)} />
      {!old && (
        <Chips
          label="Chọn nhanh"
          value={title}
          options={PRESETS[kind](vehicle.kind).map((x) => ({ value: x.title, label: x.title }))}
          onChange={(v) => applyPreset(PRESETS[kind](vehicle.kind).find((x) => x.title === v)!)}
        />
      )}
      <Field label="Tên nhắc nhở" value={title} onChange={setTitle} error={tried && !title.trim() ? 'Nhập tên nhắc nhở' : null} />

      <Card title="Đến hạn">
        {isMaintenance && <Txt muted size={14}>Điều kiện nào đến trước sẽ được nhắc.</Txt>}
        <DateField label={isMaintenance ? 'Ngày' : 'Ngày hết hạn ghi trên giấy'} value={dueDate} onChange={setDueDate} error={tried && noDue ? (isMaintenance ? 'Chọn ngày hoặc nhập số km' : 'Chọn ngày hết hạn') : null} />
        {isMaintenance && dueDate && <Button title="Bỏ hạn theo ngày" kind="secondary" onPress={() => setDueDate(null)} />}
        {isMaintenance && <Field label="Khi đồng hồ đạt" value={dueOdo} onChange={setDueOdo} kind="int" unit="km" hint={old ? undefined : `Hiện tại: ${formatKm(current)}`} />}
      </Card>

      <Card title="Lặp lại sau khi hoàn thành">
        <Field label="Mỗi" value={months} onChange={setMonths} kind="int" unit="tháng" hint="Để trống nếu không lặp" />
        {isMaintenance && <Field label="Hoặc mỗi" value={km} onChange={setKm} kind="int" unit="km" hint="Mức gợi ý chung, nên chỉnh theo sổ tay của xe" />}
      </Card>

      <Card title="Báo trước">
        <Field label="Số ngày" value={leadDays} onChange={setLeadDays} kind="int" unit="ngày" />
        {isMaintenance && <Field label="Số km" value={leadKm} onChange={setLeadKm} kind="int" unit="km" />}
      </Card>

      <Button title="Lưu nhắc nhở" kind={old ? 'secondary' : 'primary'} onPress={submit} />
      {old && <Button title="Xoá nhắc nhở" kind="danger" onPress={() => confirmDelete(`Xoá nhắc nhở "${old.title}"?`, () => { remove('reminders', old.id); router.back(); })} />}
    </Screen>
  );
}
