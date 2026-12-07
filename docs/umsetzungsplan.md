# Umsetzungsplan (mit KI)

## Phase 0: Grundlagen (erledigt)

- Entscheidungen, Datenmodell, Rechte-Katalog, Guidelines
- Gerüst: Monorepo, Prisma-Schema, API, Web, Mobile, Docker

## Phase 1: Gerüst absichern

- `pnpm install`, Versionen prüfen/anpassen (Expo, Tamagui, Next)
- Erste Migration + Raw-SQL-Constraints
- Seed: Rollenvorlagen aus `ROLE_TEMPLATES`
- CI: Typecheck, Lint, Tests
- Web/Mobile starten, Tamagui-Setup verifizieren

## Phase 2: Auth und Mandanten

- Registrierung, Login (JWT + Refresh), Passwort-Reset
- `request.user` für `PermissionsGuard`
- Verein anlegen (Ersteller = erster `ClubAdmin`)
- Vereinsliste des Users
- Beitritt/Verknüpfung Member ↔ User (Einladung: Entscheidung offen)

## Phase 3: Rollen und Rechte

- Rollen-CRUD, Kopie aus Vorlage, Zuweisung mit Scope
- Admin-Verwaltung (`LAST_ADMIN`)
- Tests: jede Rechte-Kombination, Vererbung
- Client-Hook `useCan()`

## Phase 4: Stammdaten

- Members (CRUD, Guardian, Consent, Foto-Upload via `StorageService`)
- Funktionslisten (3 Ebenen)
- Sparten und Teams inkl. Mitgliedschaften, Invarianten, Kaskade + Dry-Run
- Sportstätten, Bereiche, Sparten-Zuweisung

## Phase 5: Termine und Trainerfunktionen

- Serien, Terminerzeugung, Einzelabsage/-verschiebung, Serienänderung mit Scope
- Teilnahmen (Pflichtkommentar, Eltern-Aktionen, aktiv→passiv-Bereinigung)
- Events inkl. Typen, Frist-/Min-Teilnehmer-Hinweise
- Überschneidungswarnung je Bereich
- Push-Benachrichtigungen (Termin neu/geändert/abgesagt)

## Phase 6: Audit und DSGVO

- Audit-Interceptor/Prisma-Extension
- Audit-Log-Ansicht (nur Admin)
- Anonymisierungs-Service (inkl. Audit-Diffs, Fotos)
- Datenexport pro Member

## Phase 7: Betrieb und Release

- Backups (Postgres + Upload-Volume)
- HTTPS/Domain über Caddy
- E2E-Tests, Beta (TestFlight / Play Internal)

## KI-Workflow pro Feature

- Spec in Stichpunkten (Daten, Rechte, Screens, Edge Cases)
- KI-Plan → Freigabe
- Datenmodell/Migration zuerst
- Backend + Tests
- UI + Tests
- Review-Prompt: Rechte, Sicherheit, Guideline-Verstöße
- Ein Feature pro Session, kleine Commits, keine ungefragten Refactorings
- `app_guidelines.md` und `docs/` jeder Session als Kontext mitgeben
