// Reine Funktionen rund um Rezepte, ohne Browser-Abhängigkeiten.

/** Formt eine Zeile aus Supabase um; die neueste Version steht zuerst. */
export function toRecipe({ slug, title, category, recipe_versions }) {
  return {
    slug,
    title,
    category,
    versions: recipe_versions
      .map(({ version_ingredients, ...version }) => ({
        ...version,
        ingredients: version_ingredients.sort((a, b) => a.position - b.position).map((i) => i.label),
      }))
      .sort((a, b) => b.version - a.version),
  }
}

/** Findet zur Adresse #/slug oder #/slug/2 das Rezept und die Version. */
export function findByHash(recipes, hash) {
  const [, slug, number] = hash.split('/')
  const recipe = recipes.find((r) => r.slug === slug)
  if (!recipe) return null
  return { recipe, version: recipe.versions.find((v) => String(v.version) === number) ?? recipe.versions[0] }
}

export function searchRecipes(recipes, query) {
  const q = query.trim().toLowerCase()
  return recipes
    .filter((r) => [r.title, r.category, ...r.versions[0].ingredients].join('\n').toLowerCase().includes(q))
    .sort((a, b) => a.title.localeCompare(b.title, 'de'))
}
