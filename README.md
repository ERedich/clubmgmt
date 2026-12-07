# Vereinsmanager

- Monorepo: pnpm + Turborepo
- `apps/api`: NestJS (Fastify), Prisma, Postgres
- `apps/web`: Next.js, Tamagui
- `apps/mobile`: Expo (React Native), Expo Router, Tamagui
- `packages/shared`: Typen, Rechte-Katalog, `can()`, Rollenvorlagen, i18n (de)
- `packages/ui`: Tamagui-Config, Section, ListRow (keine Cards)
- `packages/api-client`: Fetch-Client (später aus OpenAPI generiert)
- `docs/`: Entscheidungen, Datenmodell, Rechte-Katalog, Umsetzungsplan
- `app_guidelines.md`: verbindliche Regeln

## Start (lokal)

- Voraussetzung: Node 22, pnpm 9, Docker
- `cp .env.example .env`, Werte anpassen
- `docker compose up -d db`
- `pnpm install`
- `pnpm --filter @vm/shared build`
- `pnpm db:generate`
- `pnpm db:migrate` (erste Migration, Name z. B. `init`)
- `pnpm dev` (shared watch, API :3000, Web :3001, Expo)
- API-Doku: `http://localhost:3000/api/docs`
- Health: `http://localhost:3000/api/health`

## Betrieb (Docker Compose)

- `docker compose up -d --build`
- Caddy auf Port 80/443, `/api/*` → API, Rest → Web
- Domain/HTTPS später: `SITE_ADDRESS` in `.env` auf Domain setzen
- Uploads (Fotos): Volume `uploads`, Backup nötig (Postgres + Volume)

## Status

- Gerüst, nicht verifiziert gegen frische `pnpm install`-Läufe
- Nach Migration prüfen: Raw-SQL-Constraints aus `docs/datenmodell.md` ergänzen
- Auth, Domänenmodule, Audit-Interceptor: Phase 2 ff. (siehe `docs/umsetzungsplan.md`)
