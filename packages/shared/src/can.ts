import type { Permission } from './permissions';
import type { ScopeType } from './enums';

export interface AccessAssignment {
  scope: ScopeType;
  divisionId?: string | null;
  teamId?: string | null;
  permissions: Permission[];
}

export interface AccessContext {
  isClubAdmin: boolean;
  assignments: AccessAssignment[];
}

// Ziel der Aktion. Fuer Team-Ziele muss divisionId mitgegeben werden.
export interface AccessTarget {
  divisionId?: string | null;
  teamId?: string | null;
}

// Rechte vererben sich nach unten: CLUB deckt alles, DIVISION deckt Sparte + ihre Teams, TEAM nur das Team.
// ClubAdmin hat implizit alle Rechte im Verein.
export function can(ctx: AccessContext, permission: Permission, target: AccessTarget = {}): boolean {
  if (ctx.isClubAdmin) return true;
  return ctx.assignments.some((a) => {
    if (!a.permissions.includes(permission)) return false;
    switch (a.scope) {
      case 'CLUB':
        return true;
      case 'DIVISION':
        return !!target.divisionId && a.divisionId === target.divisionId;
      case 'TEAM':
        return !!target.teamId && a.teamId === target.teamId;
      default:
        return false;
    }
  });
}
