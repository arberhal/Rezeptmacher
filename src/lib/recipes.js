// Reine Funktionen rund um Rezepte, ohne Browser-Abhängigkeiten.

export function searchRecipes(recipes, query) {
  const q = query.trim().toLowerCase()
  return recipes
    .filter((r) => [r.title, r.category, ...(r.ingredients ?? [])].join('\n').toLowerCase().includes(q))
    .sort((a, b) => a.title.localeCompare(b.title, 'de'))
}
