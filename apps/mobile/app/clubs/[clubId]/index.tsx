import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ClubDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../lib/api';
import { getAccessToken } from '../../../lib/auth';

export default function ClubDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { clubId } = useLocalSearchParams<{ clubId: string }>();
  const [club, setClub] = useState<ClubDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clubId) return;
    let cancelled = false;
    (async () => {
      const token = await getAccessToken();
      if (!token) {
        router.replace('/login');
        return;
      }
      try {
        const data = await api.clubs.get(clubId);
        if (!cancelled) setClub(data);
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clubId, router]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <ListRow title={`← ${t('clubs.title')}`} onPress={() => router.back()} />
        {error ? <Paragraph>{t('errors.LOAD_FAILED')}</Paragraph> : null}
        {!error && !club ? <Paragraph>{t('common.loading')}</Paragraph> : null}
        {club ? (
          <>
            <H1>{club.name}</H1>
            <Section title={t('clubs.divisions')}>
              {club.divisions.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {club.divisions.map((division) => (
                <YStack key={division.id} gap="$2">
                  <ListRow
                    title={division.name}
                    subtitle={t('clubs.membersCount', { count: division._count.memberships })}
                    onPress={() => router.push(`/clubs/${club.id}/divisions/${division.id}`)}
                  />
                  <Section title={t('clubs.teams')}>
                    {division.teams.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
                    {division.teams.map((team) => (
                      <ListRow
                        key={team.id}
                        title={team.name}
                        subtitle={t('clubs.teamMembersCount', { count: team._count.memberships })}
                        onPress={() =>
                          router.push(`/clubs/${club.id}/divisions/${division.id}/teams/${team.id}`)
                        }
                      />
                    ))}
                  </Section>
                </YStack>
              ))}
            </Section>
            <Section title={t('clubs.members')}>
              {club.members.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {club.members.map((member) => (
                <ListRow
                  key={member.id}
                  title={`${member.lastName}, ${member.firstName}`}
                  subtitle={member.email ?? t(`members.${member.status}`)}
                  onPress={() => router.push(`/clubs/${club.id}/members/${member.id}`)}
                />
              ))}
            </Section>
          </>
        ) : null}
      </YStack>
    </SafeAreaView>
  );
}
