// src/features/desktop/gradient.ts
import { Platform, ViewStyle } from 'react-native';

/** CSS gradient background; web and native spell the property differently. */
export function gradient(css: string): ViewStyle {
  return Platform.OS === 'web'
    ? ({ backgroundImage: css } as ViewStyle)
    : { experimental_backgroundImage: css };
}
