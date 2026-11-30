import { Chewy_400Regular } from '@expo-google-fonts/chewy';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  useFonts({
    GreatVibes: GreatVibes_400Regular,
    Chewy: Chewy_400Regular,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#8B1E1B' },
          animation: 'fade_from_bottom',
          animationDuration: 420,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="regalo" />
      </Stack>
    </SafeAreaProvider>
  );
}
