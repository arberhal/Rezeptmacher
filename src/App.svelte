<script>
  import { searchRecipes } from './lib/recipes.js'

  // Jede JSON-Datei in src/rezepte/ ist ein Rezept.
  const files = import.meta.glob('./rezepte/*.json', { eager: true, import: 'default' })
  const recipes = Object.entries(files).map(([path, recipe]) => ({
    ...recipe,
    id: path.split('/').pop().replace('.json', ''),
  }))

  let query = $state('')
  // Die Adresse (#/dateiname) bestimmt die Ansicht, so funktioniert die Zurück-Taste.
  let hash = $state(location.hash)

  let selected = $derived(recipes.find((r) => '#/' + r.id === hash))
  let visible = $derived(searchRecipes(recipes, query))

  function onhashchange() {
    hash = location.hash
    window.scrollTo(0, 0)
  }
</script>

<svelte:window {onhashchange} />

<header><a class="brand" href="#/">🍲 Rezeptmacher</a></header>

<main>
  {#if selected}
    <h1>{selected.title}</h1>
    {#if selected.category}<p class="muted">{selected.category}</p>{/if}
    {#if selected.info}<p>{selected.info.join(' · ')}</p>{/if}
    <h2>Zutaten</h2>
    <ul>{#each selected.ingredients as item}<li>{item}</li>{/each}</ul>
    <h2>Zubereitung</h2>
    <ol>{#each selected.steps as step}<li>{step}</li>{/each}</ol>
    {#if selected.nutrition}
      <h2>Nährwerte</h2>
      <table>
        <thead>
          <tr><td></td>{#each selected.nutrition.columns as column}<th scope="col">{column}</th>{/each}</tr>
        </thead>
        <tbody>
          {#each selected.nutrition.rows as [name, ...values]}
            <tr><th scope="row">{name}</th>{#each values as value}<td>{value}</td>{/each}</tr>
          {/each}
        </tbody>
      </table>
      {#if selected.nutrition.note}<p class="muted">{selected.nutrition.note}</p>{/if}
    {/if}
    {#if selected.notes}
      <h2>Hinweise</h2>
      <ul>{#each selected.notes as note}<li>{note}</li>{/each}</ul>
    {/if}
  {:else}
    <input type="search" placeholder="Suchen nach Titel, Kategorie, Zutat" aria-label="Suchen" bind:value={query} />
    <ul class="list">
      {#each visible as recipe (recipe.id)}
        <li>
          <a href="#/{recipe.id}">
            <span>{recipe.title}</span>
            <small class="muted">{recipe.category}</small>
          </a>
        </li>
      {/each}
    </ul>
    {#if !visible.length}
      <p class="muted">{recipes.length ? 'Nichts gefunden.' : 'Noch keine Rezepte.'}</p>
    {/if}
  {/if}
</main>
