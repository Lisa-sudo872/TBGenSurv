/**
 * TBGenSurv — Main App Entry Point
 * Run: npx expo start
 */

import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider }       from 'react-native-safe-area-context';
import * as SplashScreen          from 'expo-splash-screen';
import { useFonts }               from 'expo-font';
import { StatusBar }              from 'expo-status-bar';

import { AppNavigator }  from './src/navigation';
import { useAuthStore }  from './src/store';
import { Colors }        from './src/theme';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

export default function App() {
  const { loadUser } = useAuthStore();

  const [fontsLoaded] = useFonts({
    'Inter-Regular':      require('./assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium':       require('./assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold':     require('./assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold':         require('./assets/fonts/Inter-Bold.ttf'),
    'Inter-ExtraBold':    require('./assets/fonts/Inter-ExtraBold.ttf'),
    'JetBrainsMono-Regular': require('./assets/fonts/JetBrainsMono-Regular.ttf'),
    'JetBrainsMono-Bold':    require('./assets/fonts/JetBrainsMono-Bold.ttf'),
  });

  useEffect(() => { loadUser(); }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={Colors.surface} />
        <View style={styles.root} onLayout={onLayoutRootView}>
          <AppNavigator />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#060E1A' },
});
