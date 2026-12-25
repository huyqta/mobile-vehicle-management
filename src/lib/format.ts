// Tự định dạng số kiểu Việt Nam (1.234.567,8) để kết quả giống nhau trên mọi máy.
export function formatNumber(n: number, maxDecimals = 0): string {
  const [int, dec] = Math.abs(n).toFixed(maxDecimals).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const d = dec?.replace(/0+$/, '');
  const text = d ? `${grouped},${d}` : grouped;
  return n < 0 && /[1-9]/.test(text) ? `-${text}` : text;
}

export const formatMoney = (n: number) => `${formatNumber(Math.round(n))} đ`;
export const formatKm = (n: number) => `${formatNumber(n, 1)} km`;

/** Rút gọn cho nhãn biểu đồ: 1,2 tr / 350k. */
export function formatCompact(n: number): string {
  if (n >= 999_500_000) return `${formatNumber(n / 1e9, 1)} tỷ`;
  if (n >= 999_500) return `${formatNumber(n / 1e6, 1)} tr`;
  if (n >= 1000) return `${formatNumber(n / 1000)}k`;
  return formatNumber(n);
}

/** Số nguyên (tiền, km đồng hồ): bỏ mọi dấu phân cách. */
export function parseIntVN(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Số thập phân (lít, km lẻ): chấp nhận cả '12,5' lẫn '12.5'. */
export function parseDecimal(text: string): number | null {
  const t = text.trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : null;
}

/** Thêm dấu chấm hàng nghìn ngay khi đang gõ. */
export function maskInt(text: string): string {
  const n = parseIntVN(text.slice(0, 18));
  return n === null ? '' : formatNumber(n);
}

/** Đưa số thập phân về chuỗi cho ô nhập. */
export const decimalText = (n: number, d = 2) => formatNumber(n, d).replace(/\./g, '');
