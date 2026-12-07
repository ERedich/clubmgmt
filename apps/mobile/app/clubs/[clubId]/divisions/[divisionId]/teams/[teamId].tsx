import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { TeamDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../../../../lib/api';
import { getAccessToken } from '../../../../../../lib/auth';

export default function TeamDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { clubId, divisionId, teamId } = useLocalSearchParams<{
    clubId: string;
    divisionId: string;
    teamId: string;
  }>();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clubId || !divisionId || !teamId) return;
    let cancelled = false;
    (async () => {
      const token = await getAccessToken();
      if (!token) {
        router.replace('/login');
        return;
      }
      try {
        const data = await api.teams.get(clubId, divisionId, teamId);
        if (!cancelled) setTeam(data);
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clubId, divisionId, teamId, router]);

  const birthYears =
    team && team.birthYearFrom != null && team.birthYearTo != null
      ? t('teams.birthYears', { from: team.birthYearFrom, to: team.birthYearTo })
      : t('teams.birthYearsOpen');

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <ListRow title={`← ${t('divisions.detailTitle')}`} onPress={() => router.back()} />
        {error ? <Paragraph>{t('errors.LOAD_FAILED')}</Paragraph> : null}
        {!error && !team ? <Paragraph>{t('common.loading')}</Paragraph> : null}
        {team ? (
          <>
            <H1>{team.name}</H1>
            <Paragraph opacity={0.7}>{birthYears}</Paragraph>
            <Section title={t('teams.members')}>
              {team.memberships.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {team.memberships.map((membership) => (
                <ListRow
                  key={membership.id}
                  title={`${membership.member.lastName}, ${membership.member.firstName}`}
                  subtitle={membership.function?.name ?? t(`members.${membership.member.status}`)}
                  onPress={() => router.push(`/clubs/${clubId}/members/${membership.member.id}`)}
                />
              ))}
            </Section>
          </>
        ) : null}
      </YStack>
    </SafeAreaView>
  );
}
