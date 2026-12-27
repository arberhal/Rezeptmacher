import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toRecipe, findByHash, searchRecipes } from '../src/lib/recipes.js'

const row = (title, versions) => ({
  slug: title.toLowerCase(),
  title,
  category: null,
  recipe_versions: versions.map((labels, i) => ({
    version: i + 1,
    // absichtlich verkehrt herum, wie es die Datenbank liefern kann
    version_ingredients: labels.map((label, position) => ({ position, label })).reverse(),
  })),
})
const recipes = [row('Zopf', [['Mehl', 'Butter']]), row('Apfelmus', [['Zucker'], ['Äpfel', 'Zimt']])].map(toRecipe)

test('neueste Version zuerst, Zutaten in Reihenfolge', () => {
  assert.deepEqual(recipes[1].versions.map((v) => v.version), [2, 1])
  assert.deepEqual(recipes[1].versions[0].ingredients, ['Äpfel', 'Zimt'])
})

test('Adresse wählt Rezept und Version', () => {
  assert.equal(findByHash(recipes, '#/apfelmus').version.version, 2)
  assert.equal(findByHash(recipes, '#/apfelmus/1').version.version, 1)
  assert.equal(findByHash(recipes, '#/apfelmus/99').version.version, 2)
  assert.equal(findByHash(recipes, ''), null)
  assert.equal(findByHash(recipes, '#/gibtsnicht'), null)
})

test('Suche sortiert und nutzt die neueste Version', () => {
  assert.deepEqual(searchRecipes(recipes, '').map((r) => r.title), ['Apfelmus', 'Zopf'])
  assert.deepEqual(searchRecipes(recipes, 'zimt').map((r) => r.title), ['Apfelmus'])
  assert.deepEqual(searchRecipes(recipes, 'zucker'), [])
})
