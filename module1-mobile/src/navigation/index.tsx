/**
 * TBGenSurv — Navigation (all Module 1 screens wired)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator }         from '@react-navigation/native-stack';
import { createBottomTabNavigator }           from '@react-navigation/bottom-tabs';
import { Colors }      from '../theme';
import { useAuthStore, useSampleStore } from '../store';

import { LoginScreen }             from '../screens/LoginScreen';
import { DashboardScreen }         from '../screens/DashboardScreen';
import { RegisterSampleScreen }    from '../screens/RegisterSampleScreen';
import { ScannerScreen }           from '../screens/ScannerScreen';
import { SampleDetailScreen }      from '../screens/SampleDetailScreen';
import { SampleListScreen }        from '../screens/SampleListScreen';
import { AlertsScreen, MapScreen } from '../screens/AlertsAndMapScreens';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Colors.surface, card: Colors.surfaceCard, text: Colors.textPrimary, border: Colors.surfaceBorder, primary: Colors.primaryLight },
};

const TabIcon: React.FC<{ icon: string; focused: boolean; label: string; badge?: number }> = ({ icon, focused, label, badge }) => (
  <View style={[tabStyles.tabItem]}>
    <View>
      <Text style={[tabStyles.tabIcon, { opacity: focused ? 1 : 0.55 }]}>{icon}</Text>
      {badge && badge > 0 ? (
        <View style={tabStyles.badge}><Text style={tabStyles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>
      ) : null}
    </View>
    <Text style={[tabStyles.tabLabel, { color: focused ? Colors.primaryLight : Colors.textTertiary }]}>{label}</Text>
    {focused && <View style={tabStyles.tabDot} />}
  </View>
);

const tabStyles = StyleSheet.create({
  tabItem:   { alignItems: 'center', paddingTop: 6, paddingBottom: 2, minWidth: 56 },
  tabIcon:   { fontSize: 20, marginBottom: 2 },
  tabLabel:  { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },
  tabDot:    { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.primaryLight, marginTop: 3 },
  badge:     { position: 'absolute', top: -4, right: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.red, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 9, color: Colors.white, fontWeight: '800' },
});

const MainTabs: React.FC = () => {
  const { overdue } = useSampleStore();
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: Colors.surfaceCard, borderTopColor: Colors.surfaceBorder, borderTopWidth: 1, height: 72, paddingBottom: 8 }, tabBarShowLabel: false }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} label="Home" /> }} />
      <Tab.Screen name="Samples" component={SampleListScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📋" focused={focused} label="Samples" /> }} />
      <Tab.Screen name="Scanner" component={ScannerScreen}
        options={{ tabBarIcon: ({ focused }) => (
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 20, shadowColor: Colors.primaryLight, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 10 }}>
            <Text style={{ fontSize: 22 }}>📷</Text>
          </View>
        )}} />
      <Tab.Screen name="Alerts" component={AlertsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🔔" focused={focused} label="Alerts" badge={overdue?.length} /> }} />
      <Tab.Screen name="Map" component={MapScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🗺️" focused={focused} label="Map" /> }} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { isLoggedIn } = useAuthStore();
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!isLoggedIn ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main"         component={MainTabs} />
            <Stack.Screen name="SampleDetail" component={SampleDetailScreen} options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="Register"     component={RegisterSampleScreen} options={{ animation: 'slide_from_bottom' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
