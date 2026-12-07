import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { MemberDetail } from '@vm/api-client';
import { H1, ListRow, Paragraph, Section, YStack } from '@vm/ui';
import { api } from '../../../../lib/api';
import { getAccessToken } from '../../../../lib/auth';

export default function MemberDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { clubId, memberId } = useLocalSearchParams<{ clubId: string; memberId: string }>();
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clubId || !memberId) return;
    let cancelled = false;
    (async () => {
      const token = await getAccessToken();
      if (!token) {
        router.replace('/login');
        return;
      }
      try {
        const data = await api.members.get(clubId, memberId);
        if (!cancelled) setMember(data);
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'ERROR');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clubId, memberId, router]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack padding="$4" gap="$3">
        <ListRow title={`← ${t('clubs.detailTitle')}`} onPress={() => router.back()} />
        {error ? <Paragraph>{t('errors.LOAD_FAILED')}</Paragraph> : null}
        {!error && !member ? <Paragraph>{t('common.loading')}</Paragraph> : null}
        {member ? (
          <>
            <H1>
              {member.lastName}, {member.firstName}
            </H1>
            <ListRow title={t('members.status')} subtitle={t(`members.${member.status}`)} />
            {member.function ? (
              <ListRow title={t('members.function')} subtitle={member.function.name} />
            ) : null}
            {member.email ? <ListRow title={t('auth.email')} subtitle={member.email} /> : null}
            <Section title={t('members.divisions')}>
              {member.divisionMemberships.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {member.divisionMemberships.map((membership) => (
                <ListRow
                  key={membership.id}
                  title={membership.division.name}
                  subtitle={membership.function?.name ?? t(`members.${membership.status}`)}
                  onPress={() =>
                    router.push(`/clubs/${clubId}/divisions/${membership.division.id}`)
                  }
                />
              ))}
            </Section>
            <Section title={t('members.teams')}>
              {member.teamMemberships.length === 0 ? <ListRow title={t('clubs.empty')} /> : null}
              {member.teamMemberships.map((membership) => (
                <ListRow
                  key={membership.id}
                  title={membership.team.name}
                  subtitle={membership.team.division.name}
                  onPress={() =>
                    router.push(
                      `/clubs/${clubId}/divisions/${membership.team.divisionId}/teams/${membership.team.id}`,
                    )
                  }
                />
              ))}
            </Section>
          </>
        ) : null}
      </YStack>
    </SafeAreaView>
  );
}
