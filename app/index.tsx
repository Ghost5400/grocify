// app/index.tsx
// Full Welcome screen per UIUX.md Section 5 and reference images.

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WelcomeFridge } from '@/components/welcome/WelcomeFridge';
import { COMPARTMENT_LIST } from '@/data/compartments';
import { playSound } from '@/effects/sound';
import { DesktopFridge } from '@/features/desktop/DesktopFridge';
import { useIsWide } from '@/hooks/useIsWide';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, compartmentTheme, motion, spacing } from '@/theme/tokens';

export default function WelcomeRoute() {
  const markWelcomeSeen = useFridgeStore((state) => state.markWelcomeSeen);
  const [isFirstVisit] = useState(() => !useFridgeStore.getState().settings.hasSeenWelcome);
  return useIsWide() ? (
    <DesktopFridge startClosed={isFirstVisit} onOpened={markWelcomeSeen} />
  ) : (
    <WelcomeScreen />
  );
}

function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const markWelcomeSeen = useFridgeStore((state) => state.markWelcomeSeen);

  const [isOpening, setIsOpening] = useState(false);
  const swing = useSharedValue(0); // 0 shut, 1 swung open
  const enter = useSharedValue(0); // then the camera moves inside

  const handleNavigate = () => {
    // Only now: the root layout leaves this screen as soon as it is marked as seen
    markWelcomeSeen();
    router.replace('/fridge');
  };

  const handleOpenFridge = () => {
    if (isOpening) return;
    setIsOpening(true);
    playSound('open');
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) runOnJS(handleNavigate)();
    };
    if (reduceMotion) {
      enter.value = withTiming(1, { duration: motion.base }, done);
      return;
    }
    swing.value = withTiming(1, { duration: 850, easing: Easing.bezier(0.5, 0, 0.2, 1) });
    enter.value = withDelay(620, withTiming(1, { duration: 480 }, done));
  };

  const doorStyle = useAnimatedStyle(() => ({
    opacity: swing.value > 0.96 ? 0 : 1,
    transform: [{ perspective: 1400 }, { rotateY: `${swing.value * 92}deg` }],
  }));
  const insideStyle = useAnimatedStyle(() => ({
    opacity: swing.value > 0 ? 1 : 0,
  }));
  const cameraStyle = useAnimatedStyle(() => ({
    opacity: 1 - enter.value,
    transform: [{ scale: 1 + enter.value * (reduceMotion ? 0 : 0.18) }],
  }));

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          {
            paddingTop: Math.max(insets.top + spacing.sm, spacing.xl),
            paddingBottom: Math.max(insets.bottom + spacing.lg, spacing.xxl),
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Animated.View style={[styles.fridgeWrapper, cameraStyle]}>
          <Animated.View style={[styles.inside, insideStyle]} pointerEvents="none">
            {COMPARTMENT_LIST.map(({ id }) => (
              <View
                key={id}
                style={[styles.insideShelf, { backgroundColor: compartmentTheme[id].tint }]}
              />
            ))}
          </Animated.View>
          <Animated.View style={[styles.door, doorStyle]}>
            <WelcomeFridge onOpenFridge={handleOpenFridge} testID="welcome-fridge" />
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  door: {
    width: '100%',
    transformOrigin: 'right center',
  },
  inside: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 12, // the feet
    padding: 10,
    gap: 8,
    borderRadius: 24,
    backgroundColor: colors.white,
    boxShadow: '0 0 60px 20px rgba(255, 252, 235, 0.95)',
  },
  insideShelf: {
    flex: 1,
    borderRadius: 16,
  },
  fridgeWrapper: {
    width: '100%',
    maxWidth: 393,
    alignItems: 'center',
  },
});
