import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '../components/theme';
import { Button, Txt } from '../components/ui';
import { initNotifications, syncNotifications } from '../lib/notifications';
import { loadData, onSaveError, useData } from '../lib/store';

initNotifications();

export default function RootLayout() {
  const t = useTheme();
  const isDark = useColorScheme() === 'dark';
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const { reminders, vehicles } = useData();

  const load = () => loadData().then(() => setState('ready'), () => setState('error'));
  useEffect(() => { load(); }, []);
  useEffect(() => onSaveError(() => Alert.alert('Chưa lưu được', 'Không ghi được dữ liệu xuống máy. Kiểm tra dung lượng trống rồi thử lại.')), []);

  // Nhắc nhở hoặc tên xe đổi => đặt lại lịch thông báo.
  useEffect(() => {
    if (state === 'ready') syncNotifications({ reminders, vehicles });
  }, [state, reminders, vehicles]);

  if (state !== 'ready') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: t.bg }}>
        {state === 'loading' ? <ActivityIndicator color={t.primary} /> : (
          <>
            <Txt style={{ textAlign: 'center' }}>Không đọc được dữ liệu đã lưu. Dữ liệu cũ vẫn được giữ nguyên trên máy.</Txt>
            <Button title="Thử lại" onPress={() => { setState('loading'); load(); }} />
          </>
        )}
      </View>
    );
  }

  const base = isDark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: t.primary, background: t.bg, card: t.card, text: t.text, border: t.line } };
  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTintColor: t.primary, headerTitleStyle: { color: t.text } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="vehicles" options={{ title: 'Xe của tôi' }} />
          <Stack.Screen name="vehicle-form" options={{ title: 'Thông tin xe' }} />
          <Stack.Screen name="fuel-form" options={{ title: 'Ghi đổ xăng' }} />
          <Stack.Screen name="expense-form" options={{ title: 'Ghi chi phí' }} />
          <Stack.Screen name="reminder-form" options={{ title: 'Nhắc nhở' }} />
          <Stack.Screen name="reminder-done" options={{ title: 'Đã hoàn thành' }} />
          <Stack.Screen name="mileage" options={{ title: 'Quãng đường' }} />
          <Stack.Screen name="mileage-form" options={{ title: 'Ghi quãng đường' }} />
          <Stack.Screen name="trips" options={{ title: 'Chuyến đi' }} />
          <Stack.Screen name="trip-form" options={{ title: 'Thông tin chuyến đi' }} />
          <Stack.Screen name="trip" options={{ title: 'Chuyến đi' }} />
          <Stack.Screen name="trip-expense" options={{ title: 'Khoản chi' }} />
          <Stack.Screen name="tools/trip-cost" options={{ title: 'Chi phí chuyến đi' }} />
          <Stack.Screen name="tools/toll" options={{ title: 'Phí đường bộ' }} />
          <Stack.Screen name="tools/parking" options={{ title: 'Phí đỗ xe' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
