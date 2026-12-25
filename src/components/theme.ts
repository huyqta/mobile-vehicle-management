import { useColorScheme } from 'react-native';

const light = {
  bg: '#F3F5F4', card: '#FFFFFF', input: '#FFFFFF', text: '#14211E', muted: '#5A6966', line: '#D9E0DE',
  primary: '#0B6E5F', onPrimary: '#FFFFFF', tint: '#DDEFEB', danger: '#B3261E', warn: '#8A5300', dangerBg: '#FBE6E4', warnBg: '#FCEFD6',
};
const dark: typeof light = {
  bg: '#0F1615', card: '#1A2422', input: '#121B19', text: '#E8EFED', muted: '#9DAEAA', line: '#2E3B38',
  primary: '#4CC2AC', onPrimary: '#06201B', tint: '#1D3A34', danger: '#FFB4AB', warn: '#F5C26B', dangerBg: '#4A1F1C', warnBg: '#42310F',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
