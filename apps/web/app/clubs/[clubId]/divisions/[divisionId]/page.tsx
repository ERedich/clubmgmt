'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import type { DivisionDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../../../src/lib/api';
import { getAccessToken } from '../../../../../src/lib/auth';

export default function DivisionDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams<{ clubId: string; divisionId: string }>();
  const [division, setDivision] = useState<DivisionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace('/login');
      return;
    }
    let cancelled = false;
    api.divisions
      .get(params.clubId, params.divisionId)
      .then((data) => {
        if (!cancelled) setDivision(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      });
    return () => {
      cancelled = true;
    };
  }, [params.clubId, params.divisionId, router]);

  return (
    <YStack padding="$4" maxWidth={720} width="100%" marginHorizontal="auto" gap="$3">
      <ListRow
        title={`← ${t('clubs.detailTitle')}`}
        onPress={() => router.push(`/clubs/${params.clubId}`)}
      />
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
                  router.push(`/clubs/${params.clubId}/divisions/${division.id}/teams/${team.id}`)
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
