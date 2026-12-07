import type { Permission } from './permissions';

export interface RoleTemplateDef {
  key: string;
  name: string;
  permissions: Permission[];
}

// Schreibgeschuetzte Vorlagen. Verein kopiert sie zu eigenen, aenderbaren Rollen.
// Vereins-Admin ist KEINE Rolle (siehe ClubAdmin).
export const ROLE_TEMPLATES: RoleTemplateDef[] = [
  {
    key: 'board',
    name: 'Vorstand',
    permissions: [
      'club.update', 'member.read', 'member.create', 'member.update', 'member.delete',
      'guardian.manage', 'function.manage',
      'division.read', 'division.create', 'division.update', 'division.delete', 'division.member.manage',
      'team.read', 'team.create', 'team.update', 'team.delete', 'team.member.manage',
      'venue.read', 'venue.create', 'venue.update', 'venue.delete', 'venue.assign',
      'training.read', 'training.manage', 'training.participation.manage',
      'event.read', 'event.manage', 'event.participation.manage', 'eventtype.manage',
      'role.manage', 'role.assign',
    ],
  },
  {
    key: 'division_lead',
    name: 'Spartenleiter',
    permissions: [
      'member.read', 'division.read', 'division.update', 'division.member.manage',
      'team.read', 'team.create', 'team.update', 'team.delete', 'team.member.manage',
      'venue.read', 'venue.assign',
      'training.read', 'training.manage', 'training.participation.manage',
      'event.read', 'event.manage', 'event.participation.manage',
    ],
  },
  {
    key: 'trainer',
    name: 'Trainer',
    permissions: [
      'member.read', 'team.read', 'team.member.manage', 'venue.read',
      'training.read', 'training.manage', 'training.participation.manage',
      'event.read', 'event.manage', 'event.participation.manage',
    ],
  },
  {
    key: 'assistant_trainer',
    name: 'Co-Trainer',
    permissions: [
      'member.read', 'team.read', 'venue.read',
      'training.read', 'training.participation.manage',
      'event.read', 'event.participation.manage',
    ],
  },
  {
    key: 'supervisor',
    name: 'Betreuer',
    permissions: ['member.read', 'team.read', 'venue.read', 'training.read', 'event.read'],
  },
  {
    key: 'member',
    name: 'Mitglied',
    permissions: ['team.read', 'venue.read', 'training.read', 'event.read'],
  },
];
