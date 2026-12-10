<script setup lang="ts">
import { games } from '~/data/games'

definePageMeta({
  title: 'Games',
})

type Filter = 'all' | 'online' | 'solo'

const filters: { value: Filter, label: string }[] = [
  { value: 'all', label: 'All games' },
  { value: 'online', label: 'Online multiplayer' },
  { value: 'solo', label: 'Single player' },
]

const active = ref<Filter>('all')

const shown = computed(() => games.filter(game =>
  active.value === 'all'
  || (active.value === 'online' && game.online)
  || (active.value === 'solo' && !game.online),
))
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer>
      <PageHeader
        title="Games"
        description="Every game runs in your browser. Pick one and you are playing in seconds."
      />

      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter games">
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          class="chip gd-focus rounded-full px-4 py-2 font-bold"
          :class="active === filter.value ? 'chip--on' : ''"
          :aria-pressed="active === filter.value"
          @click="active = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>

      <ul class="mt-8 grid gap-6 md:grid-cols-2">
        <li v-for="game in shown" :key="game.slug">
          <GameTile :game="game" />
        </li>
      </ul>

      <p v-if="!shown.length" class="mt-8 text-[var(--gd-text-muted)]">
        No games in this category yet.
      </p>

      <aside class="dev mt-16 grid gap-6 rounded-2xl p-8 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <h2 class="font-display text-2xl">
            Made a browser game?
          </h2>
          <p class="mt-2 max-w-[55ch] text-[var(--gd-text-muted)]">
            GameDock hosts web builds from Unity, Godot and plain HTML5. Tell us about your game in the forum and we will help you get it on the site.
          </p>
        </div>
        <NuxtLink to="/forum" class="dev-btn gd-focus rounded-full px-6 py-3 text-center font-bold">
          Post your game in the forum
        </NuxtLink>
      </aside>
    </UContainer>
  </div>
</template>

<style scoped>
.chip {
  color: var(--gd-text-muted);
  box-shadow: inset 0 0 0 2px var(--gd-border);
}

.chip:hover {
  color: var(--gd-text);
}

.chip--on {
  background: var(--gd-text);
  color: var(--gd-bg-deep);
  box-shadow: none;
}

.dev {
  background: var(--gd-bg-deep);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.dev-btn {
  background: var(--gd-accent);
  color: var(--gd-on-accent);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.25);
}
</style>
