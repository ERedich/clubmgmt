import { Stack } from 'expo-router';
import { TamaguiProvider, tamaguiConfig } from '@vm/ui';
import '../i18n';

export default function RootLayout() {
  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
      <Stack screenOptions={{ headerShown: false }} />
    </TamaguiProvider>
  );
}
