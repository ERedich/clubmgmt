# Rechte-Katalog

- Quelle: `packages/shared/src/permissions.ts` und `roleTemplates.ts`
- Prüfung: `can(ctx, permission, target)` in `packages/shared/src/can.ts`

## Regeln

- `ClubAdmin`: immer erlaubt innerhalb des Vereins
- Scope CLUB: gilt für den ganzen Verein
- Scope DIVISION: gilt für die Sparte und deren Teams
- Scope TEAM: gilt nur für das Team
- Vereinsweite Aktionen ohne `divisionId`/`teamId`: nur CLUB-Scope oder Admin
- Teilnahmen: Eltern über `Guardian`-Relation (kein Rollen-Scope)
- Audit-Log lesen: nur `ClubAdmin`

## Berechtigungen

- Verein: `club.update`
- Mitglieder: `member.read`, `member.create`, `member.update`, `member.delete`, `guardian.manage`
- Funktionen: `function.manage`
- Sparten: `division.read`, `division.create`, `division.update`, `division.delete`, `division.member.manage`
- Teams: `team.read`, `team.create`, `team.update`, `team.delete`, `team.member.manage`
- Sportstätten: `venue.read`, `venue.create`, `venue.update`, `venue.delete`, `venue.assign`
- Trainings: `training.read`, `training.manage`, `training.participation.manage`
- Events: `event.read`, `event.manage`, `event.participation.manage`, `eventtype.manage`
- Rollen: `role.manage`, `role.assign`

## Vorlagen (Kurzüberblick)

- Vorstand: alles außer Admin-Funktionen
- Spartenleiter: Sparte, Teams, Mitglieder lesen, Trainings, Events
- Trainer: Team-Mitglieder verwalten, Trainings, Events, Teilnahmen
- Co-Trainer: Lesen, Teilnahmen verwalten
- Betreuer: nur Lesen
- Mitglied: Team, Sportstätten, Trainings, Events lesen
