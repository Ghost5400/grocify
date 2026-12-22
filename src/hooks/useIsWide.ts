// src/hooks/useIsWide.ts
import { useWindowDimensions } from 'react-native';
import { layout } from '@/theme/tokens';

/** True on laptop-sized windows, which get the open-fridge layout. */
export function useIsWide(): boolean {
  return useWindowDimensions().width >= layout.wideBreakpoint;
}
