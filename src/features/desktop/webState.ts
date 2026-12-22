// src/features/desktop/webState.ts
import { PressableStateCallbackType, StyleProp, TextStyle, ViewStyle } from 'react-native';

interface WebPressableState extends PressableStateCallbackType {
  hovered?: boolean;
  focused?: boolean;
}

/** Pressable style callback, typed with the hover and focus states web provides. */
export function webState(
  style: (state: WebPressableState) => StyleProp<ViewStyle>
): (state: PressableStateCallbackType) => StyleProp<ViewStyle> {
  return style as (state: PressableStateCallbackType) => StyleProp<ViewStyle>;
}

/** For inputs whose container draws the focus ring instead of the browser. */
export const NO_OUTLINE = { outlineStyle: 'none' } as unknown as TextStyle;
