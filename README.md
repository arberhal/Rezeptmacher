# Rezeptmacher

Persönliche Rezept-App mit Svelte und shadcn-svelte: https://arberhal.github.io/Rezeptmacher/

Die Rezepte liegen in Supabase (Schema in `supabase/migrations/`). Beim Bauen holt
`scripts/rezepte-laden.js` sie ab und baut sie fest in die Seite ein. Die Seite läuft
deshalb auch, wenn das Supabase-Projekt pausiert.

```sh
npm install
npm run dev     # Rezepte laden und lokal starten
npm test        # Tests
npm run build   # Rezepte laden, Ausgabe in dist/
```

Veröffentlicht wird bei jedem Push auf `main`. Nach einer Änderung in Supabase den
Workflow «GitHub Pages» von Hand starten.
