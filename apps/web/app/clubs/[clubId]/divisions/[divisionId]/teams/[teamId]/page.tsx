'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import type { TeamDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../../../../../src/lib/api';
import { getAccessToken } from '../../../../../../../src/lib/auth';

export default function TeamDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams<{ clubId: string; divisionId: string; teamId: string }>();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace('/login');
      return;
    }
    let cancelled = false;
    api.teams
      .get(params.clubId, params.divisionId, params.teamId)
      .then((data) => {
        if (!cancelled) setTeam(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      });
    return () => {
      cancelled = true;
    };
  }, [params.clubId, params.divisionId, params.teamId, router]);

  const birthYears =
    team && team.birthYearFrom != null && team.birthYearTo != null
      ? t('teams.birthYears', { from: team.birthYearFrom, to: team.birthYearTo })
      : t('teams.birthYearsOpen');

  return (
    <YStack padding="$4" maxWidth={720} width="100%" marginHorizontal="auto" gap="$3">
      <ListRow
        title={`← ${t('divisions.detailTitle')}`}
        onPress={() =>
          router.push(`/clubs/${params.clubId}/divisions/${params.divisionId}`)
        }
      />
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
                onPress={() =>
                  router.push(`/clubs/${params.clubId}/members/${membership.member.id}`)
                }
              />
            ))}
          </Section>
        </>
      ) : null}
    </YStack>
  );
}
