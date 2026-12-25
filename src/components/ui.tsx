import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maskInt } from '../lib/format';
import type { IconName } from '../lib/labels';
import { useTheme } from './theme';

export function Screen({ children, fab }: { children: ReactNode; fab?: { label: string; onPress: () => void } }) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.bg }}
      enabled={Platform.OS === 'android'}
      behavior="padding"
      keyboardVerticalOffset={90}
    >
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.screen, { paddingBottom: bottom + (fab ? 96 : 32) }]}
      >
        {children}
      </ScrollView>
      {fab && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={fab.label}
          onPress={fab.onPress}
          style={({ pressed }) => [s.fab, { backgroundColor: t.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Ionicons name="add" size={22} color={t.onPrimary} />
          <Text style={{ color: t.onPrimary, fontSize: 16, fontWeight: '600' }}>{fab.label}</Text>
        </Pressable>
      )}
    </KeyboardAvoidingView>
  );
}

export function Txt({ children, muted, size = 16, bold, color, style, lines }: {
  children: ReactNode; muted?: boolean; size?: number; bold?: boolean; color?: string; style?: TextStyle; lines?: number;
}) {
  const t = useTheme();
  return (
    <Text
      numberOfLines={lines}
      style={[{ color: color ?? (muted ? t.muted : t.text), fontSize: size, fontWeight: bold ? '600' : '400' }, style]}
    >
      {children}
    </Text>
  );
}

export function Card({ children, title, style }: { children: ReactNode; title?: string; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[s.card, { backgroundColor: t.card, borderColor: t.line }, style]}>
      {title && <Txt bold size={17}>{title}</Txt>}
      {children}
    </View>
  );
}

/** Số liệu lớn kèm nhãn. */
export function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: big ? '100%' : '40%', gap: 2 }}>
      <Txt muted size={14}>{label}</Txt>
      <Txt bold size={big ? 30 : 19} style={{ fontVariant: ['tabular-nums'] }}>{value}</Txt>
    </View>
  );
}
export const Stats = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>{children}</View>
);

export function Row({ icon, title, subtitle, right, rightSub, rightColor, onPress }: {
  icon?: IconName; title: string; subtitle?: string; right?: string; rightSub?: string; rightColor?: string; onPress?: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [s.row, { opacity: pressed ? 0.6 : 1 }]}
    >
      {icon && <Ionicons name={icon} size={22} color={t.primary} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt>{title}</Txt>
        {!!subtitle && <Txt muted size={14}>{subtitle}</Txt>}
      </View>
      {!!right && (
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Txt bold color={rightColor} style={{ fontVariant: ['tabular-nums'] }}>{right}</Txt>
          {!!rightSub && <Txt muted size={14}>{rightSub}</Txt>}
        </View>
      )}
      {onPress && !right && <Ionicons name="chevron-forward" size={18} color={t.muted} />}
    </Pressable>
  );
}

/** Danh sách dòng có vạch ngăn. */
export function Rows({ children }: { children: ReactNode[] }) {
  const t = useTheme();
  return (
    <View>
      {children.map((c, i) => (
        <View key={i} style={i ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.line } : null}>{c}</View>
      ))}
    </View>
  );
}

export function Field({ label, value, onChange, kind = 'text', unit, error, hint, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; kind?: 'text' | 'int' | 'decimal';
  unit?: string; error?: string | null; hint?: string; placeholder?: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Txt size={14} muted>{label}</Txt>
      <View style={[s.input, { backgroundColor: t.input, borderColor: error ? t.danger : t.line }]}>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={(v) => onChange(kind === 'int' ? maskInt(v) : v)}
          keyboardType={kind === 'int' ? 'number-pad' : kind === 'decimal' ? 'decimal-pad' : 'default'}
          placeholder={placeholder}
          placeholderTextColor={t.muted}
          style={{ flex: 1, minWidth: 0, fontSize: 16, color: t.text, paddingVertical: 12 }}
        />
        {unit && <Txt muted>{unit}</Txt>}
      </View>
      {error ? <Txt size={14} color={t.danger}>{error}</Txt> : hint ? <Txt size={14} muted>{hint}</Txt> : null}
    </View>
  );
}

export function Chips<T extends string>({ label, value, options, onChange }: {
  label?: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label && <Txt size={14} muted>{label}</Txt>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(o.value)}
              style={[s.chip, { backgroundColor: on ? t.primary : t.card, borderColor: on ? t.primary : t.line }]}
            >
              <Text style={{ color: on ? t.onPrimary : t.text, fontSize: 15 }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Toggle({ label, hint, value, onChange }: {
  label: string; hint?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  const t = useTheme();
  return (
    <View style={s.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt>{label}</Txt>
        {hint && <Txt muted size={14}>{hint}</Txt>}
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: t.primary, false: t.line }} thumbColor="#fff" />
    </View>
  );
}

export function Button({ title, onPress, kind = 'primary' }: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger';
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.primary : kind === 'secondary' ? t.tint : 'transparent';
  const fg = kind === 'primary' ? t.onPrimary : kind === 'secondary' ? t.text : t.danger;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={{ color: fg, fontSize: 16, fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}

export function Empty({ icon, text, action }: { icon: IconName; text: string; action?: { title: string; onPress: () => void } }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 14, paddingVertical: 40, paddingHorizontal: 16 }}>
      <Ionicons name={icon} size={44} color={t.muted} />
      <Txt muted style={{ textAlign: 'center' }}>{text}</Txt>
      {action && <Button {...action} />}
    </View>
  );
}

export function Bar({ ratio, color }: { ratio: number; color?: string }) {
  const t = useTheme();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.tint, overflow: 'hidden' }}>
      <View style={{ height: 8, borderRadius: 4, width: `${Math.min(1, Math.max(0, ratio)) * 100}%`, backgroundColor: color ?? t.primary }} />
    </View>
  );
}

/** Hộp xác nhận; Alert của React Native không chạy trên web. */
export function confirmDelete(message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onOk();
    return;
  }
  Alert.alert('Xác nhận xoá', message, [
    { text: 'Huỷ', style: 'cancel' },
    { text: 'Xoá', style: 'destructive', onPress: onOk },
  ]);
}

const s = StyleSheet.create({
  screen: { padding: 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 8 },
  input: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, minHeight: 48 },
  chip: { borderWidth: 1, borderRadius: 22, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  button: { borderRadius: 12, minHeight: 50, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute', right: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: 28, minHeight: 56, paddingHorizontal: 20,
  },
});
