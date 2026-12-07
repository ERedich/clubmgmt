# Datenmodell

- Quelle der Wahrheit: `apps/api/prisma/schema.prisma`

## Entitäten

- `User`: Login, Locale
- `Club`: Verein, `minorAccountAge`
- `ClubAdmin`: Admin-Zuordnung (User ↔ Club)
- `Member`: Vereinsmitgliedschaft mit Stammdaten, Status, Funktion, optional `userId`
- `Guardian`: Erziehungsberechtigter (User) ↔ Kind (Member)
- `Consent`: Einwilligungen (z. B. Erziehungsberechtigte)
- `ClubFunction`: Label-Liste, `level` = CLUB | DIVISION | TEAM
- `Division`, `DivisionMembership` (Status, Funktion)
- `Team`, `TeamMembership` (Funktion, Status geerbt)
- `Venue`, `VenueArea`, `DivisionVenue`
- `Role`, `RolePermission`, `RoleAssignment` (Scope), `RoleTemplate`, `RoleTemplatePermission`
- `TrainingSchedule`, `Training`, `TrainingParticipation`
- `EventType`, `Event`, `EventParticipation`
- `AuditLog`: ohne Relationen

## Invarianten (im Service erzwingen)

- `TeamMembership` ⇒ aktive `DivisionMembership` ⇒ `Member` im selben Verein
- Entfernen aus Verein ⇒ Soft-Delete aller Sparten- und Teammitgliedschaften (eine Transaktion)
- Entfernen aus Sparte ⇒ Soft-Delete aller Teammitgliedschaften dieser Sparte
- Status aktiv → passiv (Sparte) ⇒ zukünftige Teilnahmen des Members in dieser Sparte entfernen
- Teilnahme-Listen: nur aktive Mitglieder
- `DECLINED` nur mit Kommentar
- Rücknahme von `DECLINED` ⇒ Kommentar leeren
- Letzter `ClubAdmin` nicht entfernbar
- Member mit eigenem Konto nur ab `Club.minorAccountAge` (Minderjährige darunter: nur Guardian-Zugang)
- `Event.typeId` Pflicht
- `FunctionLevel` der zugewiesenen Funktion passt zur Ebene der Mitgliedschaft

## Raw-SQL (nach erster Migration ergänzen)

- Partieller Unique-Index: `DivisionMembership(divisionId, memberId) WHERE deletedAt IS NULL`
- Partieller Unique-Index: `TeamMembership(teamId, memberId) WHERE deletedAt IS NULL`
- CHECK auf `DivisionVenue`: genau eines von `venueId` / `venueAreaId` gesetzt
- CHECK auf `TrainingSchedule.weekday` zwischen 1 und 7

## Offene Modellpunkte

- Einladungs-/Beitrittssystem (nicht entschieden, nicht modelliert)
- Auth-Tabellen (Refresh-Tokens, Passwort-Reset): Phase 2
- Benachrichtigungen/Push-Tokens: Phase 5
