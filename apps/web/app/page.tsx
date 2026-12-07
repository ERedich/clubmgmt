'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import type { ClubListItem } from '@vm/api-client';
import { Button, H1, Input, Label, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../src/lib/api';
import { clearTokens, getAccessToken } from '../src/lib/auth';

export default function HomePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [clubs, setClubs] = useState<ClubListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace('/login');
      return;
    }
    setReady(true);
    let cancelled = false;
    api.clubs
      .list()
      .then((data) => {
        if (!cancelled) setClubs(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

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

  function logout() {
    clearTokens();
    router.replace('/login');
  }

  if (!ready) {
    return (
      <YStack padding="$4" maxWidth={720} width="100%" marginHorizontal="auto" gap="$3">
        <Paragraph>{t('common.loading')}</Paragraph>
      </YStack>
    );
  }

  return (
    <YStack padding="$4" maxWidth={720} width="100%" marginHorizontal="auto" gap="$3">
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
          <Label htmlFor="club-name">{t('clubs.name')}</Label>
          <Input id="club-name" value={name} onChangeText={setName} />
          <Button disabled={creating || !name.trim()} onPress={createClub}>
            {t('clubs.createSubmit')}
          </Button>
        </YStack>
      </Section>
    </YStack>
  );
}
