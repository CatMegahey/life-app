import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { StoreProvider, useStore } from './src/store';
import { NavProvider } from './src/nav';
import { ToastProvider } from './src/ui/Toast';
import { OnboardingProvider } from './src/screens/Onboarding';
import Shell from './src/Shell';
import { C } from './src/theme';

const Loading = () => (
  <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
    <ActivityIndicator color={C.green} />
  </View>
);

function Root() {
  const { state } = useStore();
  return (
    <NavProvider initialStack={state.onboarded ? [] : [{ name: 'welcome' }]}>
      <OnboardingProvider>
        <Shell />
      </OnboardingProvider>
    </NavProvider>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold,
  });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fontsLoaded ? (
        <StoreProvider fallback={<Loading />}>
          <ToastProvider>
            <Root />
          </ToastProvider>
        </StoreProvider>
      ) : <Loading />}
    </SafeAreaProvider>
  );
}
