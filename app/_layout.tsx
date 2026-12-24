// app/_layout.tsx
// Root layout: font loading, splash screen management, store hydration, and stack configuration.

import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Head from 'expo-router/head';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import { setMuted } from '@/effects/sound';
import { StageLayer } from '@/effects/StageLayer';
import { useIsWide } from '@/hooks/useIsWide';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, layout } from '@/theme/tokens';

// Keep the splash screen visible while loading fonts and rehydrating persisted store
SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore */
});

export default function RootLayout() {
  return (
    <>
      {Platform.OS === 'web' && (
        <Head>
          <title>GROCIFY</title>
        </Head>
      )}
      <AppShell />
    </>
  );
}

function AppShell() {
  const router = useRouter();
  const segments = useSegments();
  const isWide = useIsWide();
  const pathname = usePathname();
  const hydrated = useFridgeStore((state) => state.hydrated);
  const hasSeenWelcome = useFridgeStore((state) => state.settings.hasSeenWelcome);
  const soundOff = useFridgeStore((state) => Boolean(state.settings.soundOff));
  const reconcileNotifications = useFridgeStore((state) => state.reconcileNotifications);

  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
  });

  const isReady = fontsLoaded && hydrated;

  useEffect(() => setMuted(soundOff), [soundOff]);

  // On Web, automatically blur focused descendants when routes change or when ancestors receive aria-hidden="true"
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'aria-hidden') {
          const target = mutation.target as HTMLElement;
          if (
            target &&
            target.getAttribute('aria-hidden') === 'true' &&
            document.activeElement &&
            target.contains(document.activeElement)
          ) {
            (document.activeElement as HTMLElement)?.blur?.();
          }
        }
      }
    });

    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ['aria-hidden'],
    });

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {
        /* ignore */
      });
      // Reconcile reminders on launch after store hydration per TRD section 8
      reconcileNotifications().catch(() => {
        /* ignore */
      });
    }
  }, [isReady, reconcileNotifications]);

  // Notification tap interaction & deep linking (TRD section 8 & Kickoff Task 3)
  useEffect(() => {
    if (Platform.OS === 'web') return;

    function handleNotificationResponse(response: Notifications.NotificationResponse) {
      const compartment = response?.notification?.request?.content?.data?.compartment;
      if (compartment === 'freezer' || compartment === 'packed' || compartment === 'veggies') {
        router.push(`/compartment/${compartment}`);
        Notifications.clearLastNotificationResponseAsync().catch(() => {});
      }
    }

    // 1. Initial notification response (app opened from closed state via notification tap)
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
        }
      })
      .catch(() => {});

    // 2. Active notification response listener
    const subscription = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse
    );

    return () => {
      subscription?.remove?.();
    };
  }, [router]);

  // Launch routing logic
  useEffect(() => {
    if (!isReady) return;

    const firstSegment = (segments as string[])[0];
    const inWelcome = !firstSegment || firstSegment === 'index';
    // On laptops the open fridge lives on the welcome route, so nothing reloads
    if (hasSeenWelcome && inWelcome && !isWide) {
      // User has already seen welcome screen, direct to fridge
      router.replace('/fridge');
    }
  }, [isReady, hasSeenWelcome, isWide, segments, router]);

  // On laptops adding and browsing happen inside the open fridge
  const section = (segments as string[])[0];
  useEffect(() => {
    if (!isReady || !isWide) return;
    if (section === 'add') router.replace('/fridge?panel=add');
    if (section === 'compartment') router.replace('/fridge');
    if (section === 'recipes') router.replace('/fridge?panel=recipes');
  }, [isReady, isWide, section, router]);

  if (!isReady) {
    return <View style={styles.splashFill} />;
  }

  return (
    <GestureHandlerRootView style={styles.rootView}>
      <View style={[styles.column, isWide && styles.columnWide]}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.canvas },
            animation: 'fade',
            animationDuration: 280,
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'fade', animationDuration: 300 }} />
          <Stack.Screen name="fridge" options={{ animation: 'fade', animationDuration: 300 }} />
          <Stack.Screen
            name="compartment/[id]"
            options={{ animation: 'slide_from_right', animationDuration: 260 }}
          />
          <Stack.Screen
            name="recipes"
            options={{ animation: 'slide_from_right', animationDuration: 260 }}
          />
          <Stack.Screen
            name="add/pick"
            options={{ animation: 'slide_from_right', animationDuration: 260 }}
          />
          <Stack.Screen
            name="add/details"
            options={{ animation: 'slide_from_right', animationDuration: 260 }}
          />
          <Stack.Screen
            name="add/review"
            options={{ animation: 'slide_from_right', animationDuration: 260 }}
          />
          <Stack.Screen
            name="_dev/gallery"
            options={{ animation: 'slide_from_bottom', animationDuration: 280 }}
          />
        </Stack>
      </View>
      <StageLayer />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splashFill: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  rootView: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  columnWide: {
    maxWidth: '100%',
  },
});
