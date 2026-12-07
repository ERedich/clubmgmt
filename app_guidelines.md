# app_guidelines

- Keine Änderungen ohne ausdrückliche Anfrage
- Keine Cards in der UI (stattdessen Listen, Tabellen, Sektionen, Trennlinien)
- Bei jeder Unklarheit zuerst nachfragen, nicht annehmen
- Pläne und Erklärungen nur als Stichpunkte, keine Fließtexte
- Scope-Creep vermeiden: Zusatzfunktionen nur als Vorschlag, nicht implementiert
- Rechteprüfung immer serverseitig, Client-Prüfung nur für UI
- Alle UI-Texte über i18n-Schlüssel (Standard `de`)
- Löschen = Soft-Delete (`deletedAt`), DSGVO-Löschung = Anonymisierung
