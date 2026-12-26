# Rezeptmacher

Persönliche Rezept-App mit Svelte. Die Seite zeigt Rezepte nur an, ohne Datenbank.

Jedes Rezept ist eine Datei in `src/rezepte/`, z. B. `tomatensuppe.json`:

```json
{ "title": "Tomatensuppe", "category": "Suppe", "ingredients": ["1 kg Tomaten"], "steps": ["Kochen"] }
```

```sh
npm install
npm run dev     # lokal starten
npm test        # Tests
npm run build   # Ausgabe in dist/
```

Veröffentlichung: Jeder Push auf `main` baut die Seite und lädt sie auf GitHub Pages
(Settings → Pages → Source: «GitHub Actions»).
