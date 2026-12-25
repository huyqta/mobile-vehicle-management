import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../components/theme';
import { today } from '../../lib/dates';
import type { IconName } from '../../lib/labels';
import { reminderState } from '../../lib/reminders';
import { useData } from '../../lib/store';
import { currentOdo } from '../../lib/summary';

const icon = (name: IconName) => ({ color, size }: { color: any; size: number }) =>
  <Ionicons name={name} color={color} size={size} />;

export default function TabsLayout() {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  const d = useData();
  const due = d.reminders.filter((r) => reminderState(r, today(), currentOdo(d, r.vehicleId)).status !== 'ok').length;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.primary, tabBarInactiveTintColor: t.muted, headerTitleAlign: 'left',
        // Cao hơn mặc định một chút để dấu tiếng Việt và chân chữ không bị cắt.
        tabBarStyle: { height: 58 + bottom }, tabBarLabelStyle: { fontSize: 11, lineHeight: 16 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: icon('speedometer-outline') }} />
      <Tabs.Screen name="fuel" options={{ title: 'Đổ xăng', tabBarIcon: icon('water-outline') }} />
      <Tabs.Screen name="expenses" options={{ title: 'Chi phí', tabBarIcon: icon('wallet-outline') }} />
      <Tabs.Screen name="reminders" options={{ title: 'Nhắc nhở', tabBarIcon: icon('notifications-outline'), tabBarBadge: due || undefined }} />
      <Tabs.Screen name="more" options={{ title: 'Tiện ích', tabBarIcon: icon('grid-outline') }} />
    </Tabs>
  );
}
