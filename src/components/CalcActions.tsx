import { useRouter } from 'expo-router';
import { formatNumber } from '../lib/format';
import { update } from '../lib/store';
import { Button } from './ui';

/** Hai nút dùng kết quả của máy tính phí đường bộ / đỗ xe. */
export function CalcActions({ kind, amount }: { kind: 'toll' | 'parking'; amount: number }) {
  const router = useRouter();
  if (amount <= 0) return null;
  return (
    <>
      <Button
        title="Đưa vào chi phí chuyến đi"
        onPress={() => {
          update((d) => ({ ...d, tripDraft: { ...d.tripDraft, [kind]: formatNumber(amount) } }));
          router.dismissTo('/tools/trip-cost');
        }}
      />
      <Button
        title="Ghi thành khoản chi"
        kind="secondary"
        onPress={() => router.push({ pathname: '/expense-form', params: { category: kind, amount: String(amount) } })}
      />
    </>
  );
}
