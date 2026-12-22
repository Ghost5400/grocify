// src/hooks/useGoBack.ts
import { useCallback } from 'react';
import { useRouter } from 'expo-router';

/** Goes back, or to the fridge when the screen was opened directly (refresh, link). */
export function useGoBack(): () => void {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/fridge');
    }
  }, [router]);
}
