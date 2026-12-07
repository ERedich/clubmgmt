# Entscheidungen

## Technik

- Datenbank: lokal gehostetes Postgres (Docker Compose)
- Backend: NestJS mit Fastify-Adapter
- Datenzugriff: Prisma (gepinnt auf 6.x)
- Mobile: React Native (Expo)
- Web: Next.js, separate App mit geteilten Paketen
- UI: Tamagui (gemeinsam), keine Cards
- Monorepo: pnpm + Turborepo
- Reverse Proxy: Caddy
- Dateispeicher: lokales Dateisystem, hinter `StorageService`-Interface
- Sprache: Deutsch, i18n-Struktur vorbereitet
- Erreichbarkeit (öffentlich/VPN): offen

## Konten und Mitglieder

- `User` (Login) getrennt von `Member` (Vereinsstammdaten)
- Mitglieder ohne Konto möglich, Verein legt an, Verknüpfung später
- Eltern-Konten von Anfang an (`Guardian`, n:m)
- Eltern sehen nur Daten des eigenen Kindes
- Eltern dürfen für das Kind zu-/absagen (Akteur wird gespeichert)
- Mindestalter eigenes Konto: pro Verein konfigurierbar, Standard 12 (rechtlich prüfen, DSGVO Art. 8)
- Personendaten: Vorname, Nachname, Geburtsdatum (Pflicht); E-Mail, Telefon, Adresse, Foto (optional)
- Keine Notfallkontakte, keine Gesundheitsdaten

## Hierarchie

- Verein → Sparte → Team
- Team-Mitgliedschaft setzt Sparten-Mitgliedschaft voraus, diese setzt Vereinsmitgliedschaft voraus
- Entfernen aus Verein/Sparte entfernt automatisch aus untergeordneten Ebenen (Kaskade)
- Vorab Hinweisdialog mit Anzahl betroffener Sparten/Teams (Dry-Run-Endpunkt)
- Aktiv/Passiv: Verein und Sparte eigenständig, Team erbt von der Sparte
- Wechsel aktiv → passiv: zukünftige Teilnahmen werden automatisch entfernt
- Passive Mitglieder erscheinen nicht in Teilnahmelisten
- Member kann in beliebig vielen Teams sein
- Keine Saisons

## Funktionen und Rollen

- Funktion: rein kosmetisches Label, pflegbare Auswahlliste pro Verein, getrennt je Ebene (Verein/Sparte/Team)
- Rolle: bestimmt Berechtigungen, frei definierbar pro Verein
- Rollenzuweisung mit Scope (Verein/Sparte/Team), Rechte vererben sich nach unten
- Systemvorlagen: Vorstand, Spartenleiter, Trainer, Co-Trainer, Betreuer, Mitglied (schreibgeschützt, nur kopierbar)
- Vereins-Admin: eigene Tabelle `ClubAdmin`, keine Rolle, implizit alle Rechte im Verein
- Ersteller wird erster Admin, ist entfernbar, solange ein anderer Admin existiert
- Letzter Admin kann nicht entfernt/degradiert werden (`LAST_ADMIN`)
- Trainer-Vorlage darf Teammitglieder hinzufügen/entfernen (nur aus Sparten-Mitgliedern)

## Sportstätten

- `Venue` (Anlage) mit `VenueArea` (Bereiche)
- Sparten-Zuweisung auf Anlage oder einzelnen Bereich
- Geteilte Flächen erlaubt, nur Warnung bei Überschneidung
- Keine externen Sportstätten, Freitext-Ort am Event

## Trainings

- Serie (`TrainingSchedule`) erzeugt Einzeltermine (`Training`)
- Einzeltermine einzeln absagbar/verschiebbar
- Serienänderung: Nutzer wählt bei jeder Änderung den Umfang
- Keine Ferien-/Feiertagslogik, Trainer sagt manuell ab

## Events

- Typen (`EventType`) pro Verein frei anlegbar, keine Vorbefüllung, Typ ist Pflicht am Event
- Felder: Titel, Typ, Start/Ende, Ort (Freitext) + Adresse (Freitext), Gegner, Ergebnis, Anmeldefrist, Min-Teilnehmer, Treffpunkt, Treffzeit
- Anmeldefrist abgelaufen: nur Warnung, Zu-/Absage bleibt möglich
- Min-Teilnehmer unterschritten: nur Anzeige

## Teilnahme

- Status: `OPEN` (Standard), `ACCEPTED`, `DECLINED`
- Pflichtkommentar bei Absage (Training und Event), serverseitig validiert
- Rücknahme der Absage: Kommentarfeld wird geleert, alter Wert bleibt im Audit-Log

## Daten und Compliance

- Soft-Delete auf Kernentitäten
- DSGVO-Löschung auf Anfrage = Anonymisierung (inkl. Audit-Diffs)
- Audit-Log von Anfang an, einsehbar nur für Vereins-Admins

## Abgeleitet (bitte bestätigen)

- `Member` ist pro Verein angelegt und IST die Vereinsmitgliedschaft (Status und Funktion liegen am `Member`), kein separates `ClubMembership`
- `Event` hat optional `divisionId`/`teamId` (vereinsweit, spartenweit oder teambezogen)
- Rechte-Check für Team-Ziele braucht `divisionId` + `teamId`
