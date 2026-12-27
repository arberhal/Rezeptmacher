// Holt alle Rezepte aus Supabase und legt sie als src/rezepte.json ab.
// Bricht ab, wenn etwas fehlt, damit nie eine leere Seite veröffentlicht wird.
import { writeFileSync } from 'node:fs'
import { toRecipe } from '../src/lib/recipes.js'

const URL_BASE = 'https://adwydoawuyvdhpetouhf.supabase.co/rest/v1'
// Öffentlicher Schlüssel: darf nur lesen, die Zugriffsregeln stehen in supabase/migrations.
const KEY = 'sb_publishable__URBw93HDw6Ef5UncVntdA_wBMVQ1se'

const select = 'slug,title,category,recipe_versions(version,note,info,steps,hints,nutrition,video_url,created_at,version_ingredients(position,label))'
const res = await fetch(`${URL_BASE}/recipes?select=${select}`, { headers: { apikey: KEY } })
if (!res.ok) throw new Error(`Supabase antwortet mit ${res.status}: ${await res.text()}`)

const recipes = (await res.json()).map(toRecipe).filter((r) => r.versions.length)
if (!recipes.length) throw new Error('Supabase hat keine Rezepte geliefert.')

writeFileSync(new URL('../src/rezepte.json', import.meta.url), JSON.stringify(recipes, null, 2) + '\n')
console.log(`${recipes.length} Rezept(e) geladen.`)
