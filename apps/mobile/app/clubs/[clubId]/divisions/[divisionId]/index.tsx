import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DivisionDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../../../lib/api';
import { getAccessToken } from '../../../../../lib/auth';

export default function DivisionDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { clubId, divisionId } = useLocalSearchParams<{ clubId: string; divisionId: string }>();
  const [division, setDivision] = useState<DivisionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clubId || !divisionId) return;
    let cancelled = false;
    (async () => {
      const token = await getAccessToken();
      if (!token) {
        router.replace('/login');
        return;
      }
      try {
        const data = await api.divisions.get(clubId, divisionId);
        if (!cancelled) setDivision(data);
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clubId, divisionId, router]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <ListRow title={`← ${t('clubs.detailTitle')}`} onPress={() => router.back()} />
        {error ? <Paragraph>{t('errors.LOAD_FAILED')}</Paragraph> : null}
        {!error && !division ? <Paragraph>{t('common.loading')}</Paragraph> : null}
        {division ? (
          <>
            <H1>{division.name}</H1>
            <Section title={t('divisions.teams')}>
              {division.teams.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {division.teams.map((team) => (
                <ListRow
                  key={team.id}
                  title={team.name}
                  subtitle={t('clubs.teamMembersCount', { count: team._count.memberships })}
                  onPress={() =>
                    router.push(`/clubs/${clubId}/divisions/${division.id}/teams/${team.id}`)
                  }
                />
              ))}
            </Section>
            <Section title={t('divisions.members')}>
              {division.memberships.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {division.memberships.map((membership) => (
                <ListRow
                  key={membership.id}
                  title={`${membership.member.lastName}, ${membership.member.firstName}`}
                  subtitle={membership.function?.name ?? t(`members.${membership.status}`)}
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
