<script>
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import CirclePlay from '@lucide/svelte/icons/circle-play'
  import { Badge } from '$lib/components/ui/badge'
  import { Button } from '$lib/components/ui/button'
  import * as Card from '$lib/components/ui/card'
  import { Input } from '$lib/components/ui/input'
  import * as Table from '$lib/components/ui/table'
  import { findByHash, searchRecipes } from '$lib/recipes.js'
  import recipes from './rezepte.json'

  let query = $state('')
  // Die Adresse (#/rezept oder #/rezept/version) bestimmt die Ansicht, so funktioniert die Zurück-Taste.
  let hash = $state(location.hash)

  let selected = $derived(findByHash(recipes, hash))
  let visible = $derived(searchRecipes(recipes, query))

  const date = (value) => new Date(value).toLocaleDateString('de-CH')

  function onhashchange() {
    const before = selected?.recipe
    hash = location.hash
    // Beim Wechsel der Version an der gleichen Stelle bleiben.
    if (selected?.recipe !== before) window.scrollTo(0, 0)
  }
</script>

<svelte:window {onhashchange} />

<div class="mx-auto max-w-2xl px-4 py-6">
  {#if selected}
    {@const { recipe, version } = selected}
    <Button href="#/" variant="ghost" size="lg" class="-ml-2.5"><ArrowLeft /> Alle Rezepte</Button>

    <main class="mt-4 grid gap-4">
      <header class="grid gap-3">
        <h1 class="text-3xl font-semibold tracking-tight text-balance wrap-anywhere">{recipe.title}</h1>
        <div class="flex flex-wrap gap-2">
          {#if recipe.category}<Badge>{recipe.category}</Badge>{/if}
          {#each version.info as item}<Badge variant="secondary">{item}</Badge>{/each}
        </div>
        {#if recipe.versions.length > 1}
          <nav class="flex flex-wrap gap-2" aria-label="Versionen">
            {#each recipe.versions as v (v.version)}
              <Button
                href="#/{recipe.slug}/{v.version}"
                size="lg"
                variant={v === version ? 'default' : 'outline'}
                aria-current={v === version ? 'page' : undefined}>Version {v.version}</Button
              >
            {/each}
          </nav>
        {/if}
        <p class="text-sm text-muted-foreground">
          Version {version.version} vom {date(version.created_at)}{#if version.note}: {version.note}{/if}
        </p>
        {#if version.video_url}
          <Button href={version.video_url} target="_blank" rel="noreferrer" size="lg" variant="outline" class="w-fit">
            <CirclePlay /> Video ansehen
          </Button>
        {/if}
      </header>

      <Card.Root class="text-base">
        <Card.Header><Card.Title><h2>Zutaten</h2></Card.Title></Card.Header>
        <Card.Content>
          <ul class="divide-y">
            {#each version.ingredients as item}<li class="py-2 first:pt-0 last:pb-0">{item}</li>{/each}
          </ul>
        </Card.Content>
      </Card.Root>

      <Card.Root class="text-base">
        <Card.Header><Card.Title><h2>Zubereitung</h2></Card.Title></Card.Header>
        <Card.Content>
          <ol class="grid list-decimal gap-3 pl-6 marker:text-muted-foreground">
            {#each version.steps as step}<li class="pl-1">{step}</li>{/each}
          </ol>
        </Card.Content>
      </Card.Root>

      {#if version.hints.length}
        <Card.Root class="text-base">
          <Card.Header><Card.Title><h2>Hinweise</h2></Card.Title></Card.Header>
          <Card.Content>
            <ul class="grid list-disc gap-2 pl-6 marker:text-muted-foreground">
              {#each version.hints as hint}<li class="pl-1">{hint}</li>{/each}
            </ul>
          </Card.Content>
        </Card.Root>
      {/if}

      {#if version.nutrition}
        <Card.Root>
          <Card.Header><Card.Title><h2>Nährwerte</h2></Card.Title></Card.Header>
          <Card.Content>
            <Table.Root>
              <Table.Header>
                <Table.Row>
                  <Table.Head class="px-0"><span class="sr-only">Nährwert</span></Table.Head>
                  {#each version.nutrition.columns as column}<Table.Head class="px-1 text-right whitespace-normal last:pr-0">{column}</Table.Head>{/each}
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {#each version.nutrition.rows as [name, ...values]}
                  <Table.Row>
                    <Table.Cell class="px-0">{name}</Table.Cell>
                    {#each values as value}<Table.Cell class="px-1 text-right tabular-nums last:pr-0">{value}</Table.Cell>{/each}
                  </Table.Row>
                {/each}
              </Table.Body>
            </Table.Root>
            {#if version.nutrition.note}<p class="mt-3 text-muted-foreground">{version.nutrition.note}</p>{/if}
          </Card.Content>
        </Card.Root>
      {/if}
    </main>
  {:else}
    <h1 class="text-3xl font-semibold tracking-tight">Rezepte</h1>
    <main class="mt-4 grid gap-4">
      <Input type="search" class="h-11 text-base" placeholder="Rezept oder Zutat suchen" aria-label="Suchen" bind:value={query} />
      <ul class="grid gap-3">
        {#each visible as recipe (recipe.slug)}
          <li>
            <a href="#/{recipe.slug}" class="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <Card.Root class="transition-colors hover:bg-muted/50">
                <Card.Header>
                  <Card.Title class="wrap-anywhere">{recipe.title}</Card.Title>
                  <Card.Description>
                    {[recipe.category, `Version ${recipe.versions[0].version}`].filter(Boolean).join(' · ')}
                  </Card.Description>
                  <Card.Action class="self-center"><ChevronRight class="size-5 text-muted-foreground" /></Card.Action>
                </Card.Header>
              </Card.Root>
            </a>
          </li>
        {/each}
      </ul>
      {#if !visible.length}<p class="text-muted-foreground">Nichts gefunden.</p>{/if}
    </main>
  {/if}
</div>
