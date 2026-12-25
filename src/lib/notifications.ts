import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { fromISO, today } from './dates';
import { planNotifications } from './reminders';
import type { AppData } from './types';

// Trên Android, chỉ riêng việc import expo-notifications trong Expo Go đã ném lỗi (từ SDK 53),
// nên chỉ nạp thư viện khi chắc chắn dùng được.
export const notificationsSupported =
  Platform.OS !== 'web' && !(Platform.OS === 'android' && isRunningInExpoGo());

const HOUR = 9; // báo lúc 9 giờ sáng
const CHANNEL = 'reminders';
const lib = () => require('expo-notifications') as typeof import('expo-notifications');

export function initNotifications(): void {
  if (!notificationsSupported) return;
  lib().setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
    }),
  });
}

/** Xin quyền - gọi khi người dùng lưu nhắc nhở, lúc họ hiểu rõ vì sao app cần quyền. */
export async function askPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  const N = lib();
  if (Platform.OS === 'android') {
    // Android 13+ chỉ hiện hộp thoại xin quyền khi đã có kênh thông báo.
    await N.setNotificationChannelAsync(CHANNEL, { name: 'Nhắc nhở xe', importance: N.AndroidImportance.HIGH });
  }
  if ((await N.getPermissionsAsync()).granted) return true;
  return (await N.requestPermissionsAsync()).granted;
}

let queue: Promise<void> = Promise.resolve();

/** Đặt lại toàn bộ lịch từ dữ liệu hiện tại: đơn giản và không bao giờ sót thông báo cũ. */
export function syncNotifications(d: Pick<AppData, 'reminders' | 'vehicles'>): Promise<void> {
  if (!notificationsSupported) return Promise.resolve();
  queue = queue
    .then(async () => {
      const N = lib();
      if (!(await N.getPermissionsAsync()).granted) return;
      await N.cancelAllScheduledNotificationsAsync();
      const name = (id: string) => d.vehicles.find((v) => v.id === id)?.name ?? '';
      for (const n of planNotifications(d.reminders, today(), name)) {
        const at = fromISO(n.date);
        at.setHours(HOUR);
        if (at.getTime() <= Date.now()) continue;
        await N.scheduleNotificationAsync({
          content: { title: n.title, body: n.body },
          trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
        });
      }
    })
    .catch((e) => console.warn('Không đặt được lịch thông báo', e));
  return queue;
}
