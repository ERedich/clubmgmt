'use client';
import type { ReactNode } from 'react';
import { TamaguiProvider, tamaguiConfig } from '@vm/ui';
import './i18n';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
      {children}
    </TamaguiProvider>
  );
}
