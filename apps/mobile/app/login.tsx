import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, H1, Input, Label, Paragraph, YStack } from '@vm/ui';
import { api } from '../lib/api';
import { setTokens } from '../lib/auth';

export default function LoginScreen() {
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
      await setTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
      router.replace('/');
    } catch {
      setError(t('auth.invalid'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <H1>{t('app.name')}</H1>
        <Paragraph>{t('auth.login')}</Paragraph>
        <YStack gap="$2">
          <Label>{t('auth.email')}</Label>
          <Input
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
        </YStack>
        <YStack gap="$2">
          <Label>{t('auth.password')}</Label>
          <Input secureTextEntry value={password} onChangeText={setPassword} />
        </YStack>
        {error ? <Paragraph>{error}</Paragraph> : null}
        <Button disabled={busy} onPress={onSubmit}>
          {t('auth.submit')}
        </Button>
      </YStack>
    </SafeAreaView>
  );
}
