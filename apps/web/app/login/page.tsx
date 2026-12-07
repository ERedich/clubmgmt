'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, H1, Input, Label, Paragraph, YStack } from '@vm/ui';
import { api } from '../../src/lib/api';
import { setTokens } from '../../src/lib/auth';

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setBusy(true);
    setError(null);
    try {
      const result = await api.auth.login(email.trim(), password);
      setTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
      router.replace('/');
    } catch {
      setError(t('auth.invalid'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <YStack padding="$4" maxWidth={420} width="100%" marginHorizontal="auto" gap="$3">
      <H1>{t('app.name')}</H1>
      <Paragraph>{t('auth.login')}</Paragraph>
      <YStack gap="$2">
        <Label htmlFor="email">{t('auth.email')}</Label>
        <Input
          id="email"
          autoCapitalize="none"
          autoComplete="username"
          value={email}
          onChangeText={setEmail}
        />
      </YStack>
      <YStack gap="$2">
        <Label htmlFor="password">{t('auth.password')}</Label>
        <Input
          id="password"
          secureTextEntry
          autoComplete="current-password"
          value={password}
          onChangeText={setPassword}
        />
      </YStack>
      {error ? <Paragraph>{error}</Paragraph> : null}
      <Button disabled={busy} onPress={onSubmit}>
        {t('auth.submit')}
      </Button>
    </YStack>
  );
}
