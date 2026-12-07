import type { ReactNode } from 'react';
import { H4, Separator, YStack } from 'tamagui';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <YStack gap="$2" paddingVertical="$3">
      <H4>{title}</H4>
      <Separator />
      {children}
    </YStack>
  );
}
