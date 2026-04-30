import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

void SplashScreen.preventAutoHideAsync().catch((error) => {
  console.warn('Failed to prevent splash screen auto-hide:', error);
});

export default function RootLayout() {
  useEffect(() => {
    const timer = setTimeout(() => {
      void SplashScreen.hideAsync().catch((error) => {
        console.warn('Failed to hide splash screen:', error);
      });
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
