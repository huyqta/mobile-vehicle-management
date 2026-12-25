import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { formatDate, fromISO, toISO, today } from '../lib/dates';
import { useTheme } from './theme';
import { Txt } from './ui';

export interface DateFieldProps {
  label: string;
  value: string | null;
  onChange: (iso: string) => void;
  error?: string | null;
}

/** Android mở hộp thoại hệ thống; iOS mở lịch ngay bên dưới ô nhập. */
export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const date = fromISO(value ?? today());
  const press = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: date, mode: 'date', onValueChange: (_, d) => onChange(toISO(d)) });
    } else {
      if (!value) onChange(today());
      setOpen(!open);
    }
  };
  return (
    <View style={{ gap: 6 }}>
      <Txt size={14} muted>{label}</Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : 'chưa chọn'}`}
        onPress={press}
        style={{ borderWidth: 1, borderColor: error ? t.danger : t.line, backgroundColor: t.input, borderRadius: 10, minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' }}
      >
        <Txt muted={!value}>{value ? formatDate(value) : 'Chọn ngày'}</Txt>
      </Pressable>
      {open && (
        <DateTimePicker value={date} mode="date" display="inline" locale="vi-VN" accentColor={t.primary} onValueChange={(_, d) => onChange(toISO(d))} />
      )}
      {error && <Txt size={14} color={t.danger}>{error}</Txt>}
    </View>
  );
}
