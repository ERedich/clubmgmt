import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ClubListItem } from '@vm/api-client';
import { Button, H1, Input, Label, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../lib/api';
import { clearTokens, getAccessToken } from '../lib/auth';

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [clubs, setClubs] = useState<ClubListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const token = await getAccessToken();
        if (!token) {
          router.replace('/login');
          return;
        }
        if (!cancelled) setReady(true);
        try {
          const data = await api.clubs.list();
          if (!cancelled) {
            setClubs(data);
            setError(null);
          }
        } catch (err: unknown) {
          if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [router]),
  );

  async function createClub() {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCreating(true);
    setError(null);
    try {
      const club = await api.clubs.create(trimmed);
      router.push(`/clubs/${club.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'ERROR');
      setCreating(false);
    }
  }

  async function logout() {
    await clearTokens();
    router.replace('/login');
  }

  if (!ready) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <YStack padding="$4" gap="$3">
          <Paragraph>{t('common.loading')}</Paragraph>
        </YStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <H1>{t('app.name')}</H1>
        <Button chromeless onPress={logout}>
          {t('auth.logout')}
        </Button>
        <Section title={t('clubs.title')}>
          {error ? <Paragraph>{t('errors.LOAD_FAILED')}</Paragraph> : null}
          {!error && clubs === null ? <Paragraph>{t('common.loading')}</Paragraph> : null}
          {!error && clubs && clubs.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
          {!error &&
            clubs?.map((club) => (
              <ListRow
                key={club.id}
                title={club.name}
                subtitle={`${t('clubs.membersCount', { count: club._count.members })} · ${t('clubs.divisionsCount', { count: club._count.divisions })}`}
                onPress={() => router.push(`/clubs/${club.id}`)}
              />
            ))}
        </Section>
        <Section title={t('clubs.create')}>
          <YStack gap="$2">
            <Label>{t('clubs.name')}</Label>
            <Input value={name} onChangeText={setName} />
            <Button disabled={creating || !name.trim()} onPress={createClub}>
              {t('clubs.createSubmit')}
            </Button>
          </YStack>
        </Section>
      </YStack>
    </SafeAreaView>
  );
}
