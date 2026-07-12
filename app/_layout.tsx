import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { COLORS } from '@/constants/colors';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="notifications"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Notifications',
            headerTintColor: COLORS.dark,
          }}
        />
        <Stack.Screen
          name="class/[id]"
          options={{
            headerShown: true,
            title: 'Class Details',
            headerTintColor: COLORS.dark,
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </AuthProvider>
  );
}
