import type { ReactNode } from 'react';
import { Paragraph, Separator, XStack, YStack } from 'tamagui';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}

export function ListRow({ title, subtitle, right, onPress }: ListRowProps) {
  return (
    <YStack>
      <XStack
        paddingVertical="$3"
        alignItems="center"
        justifyContent="space-between"
        pressStyle={onPress ? { opacity: 0.6 } : undefined}
        onPress={onPress}
        role={onPress ? 'button' : undefined}
      >
        <YStack flex={1}>
          <Paragraph fontWeight="600">{title}</Paragraph>
          {subtitle ? <Paragraph size="$3" opacity={0.7}>{subtitle}</Paragraph> : null}
        </YStack>
        {right}
      </XStack>
      <Separator />
    </YStack>
  );
}
