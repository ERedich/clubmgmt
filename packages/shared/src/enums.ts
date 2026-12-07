export const SCOPE_TYPES = ['CLUB', 'DIVISION', 'TEAM'] as const;
export type ScopeType = (typeof SCOPE_TYPES)[number];

export const MEMBERSHIP_STATUS = ['ACTIVE', 'PASSIVE'] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUS)[number];

export const PARTICIPATION_STATUS = ['OPEN', 'ACCEPTED', 'DECLINED'] as const;
export type ParticipationStatus = (typeof PARTICIPATION_STATUS)[number];

export const FUNCTION_LEVELS = ['CLUB', 'DIVISION', 'TEAM'] as const;
export type FunctionLevel = (typeof FUNCTION_LEVELS)[number];

export const DEFAULT_MINOR_ACCOUNT_AGE = 12;
