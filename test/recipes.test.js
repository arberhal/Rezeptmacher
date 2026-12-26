import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { searchRecipes } from '../src/lib/recipes.js'

test('Suche findet Zutaten und sortiert', () => {
  const all = ['Zopf', 'Apfelmus'].map((title) => ({ title, ingredients: ['Zucker'] }))
  assert.deepEqual(searchRecipes(all, 'zucker').map((r) => r.title), ['Apfelmus', 'Zopf'])
  assert.deepEqual(searchRecipes(all, 'salz'), [])
})

test('alle Rezeptdateien sind gültig', () => {
  const dir = new URL('../src/rezepte/', import.meta.url)
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const recipe = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))
    assert.ok(typeof recipe.title === 'string' && recipe.title.trim(), `${file}: title fehlt`)
    for (const key of ['ingredients', 'steps']) {
      assert.ok(Array.isArray(recipe[key]), `${file}: ${key} muss eine Liste sein`)
    }
  }
})
