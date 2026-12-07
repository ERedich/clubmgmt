'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import type { ClubDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../src/lib/api';
import { getAccessToken } from '../../../src/lib/auth';

export default function ClubDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams<{ clubId: string }>();
  const [club, setClub] = useState<ClubDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace('/login');
      return;
    }
    let cancelled = false;
    api.clubs
      .get(params.clubId)
      .then((data) => {
        if (!cancelled) setClub(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      });
    return () => {
      cancelled = true;
    };
  }, [params.clubId, router]);

  return (
    <YStack padding="$4" maxWidth={720} width="100%" marginHorizontal="auto" gap="$3">
      <ListRow title={`← ${t('clubs.title')}`} onPress={() => router.push('/')} />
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
  );
}
