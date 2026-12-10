<script setup lang="ts">
// A game tile: the screenshot with its title, which turns into a description
// with a pixel transition on hover or keyboard focus.
import type { Game } from '~/data/games'

defineProps<{ game: Game }>()
</script>

<template>
  <NuxtLink
    :to="`/games/${game.slug}`"
    class="tile gd-focus block rounded-xl"
    :aria-label="`Play ${game.title}`"
  >
    <PixelTransition>
      <template #first>
        <div class="relative aspect-[16/10]">
          <img
            :src="game.banner"
            alt=""
            class="absolute inset-0 h-full w-full object-cover"
          >
          <div class="tile-shade absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pt-16 pb-4">
            <span class="font-display text-2xl leading-none">{{ game.title }}</span>
            <span
              v-if="game.online"
              class="shrink-0 rounded-full bg-[var(--gd-live)] px-2.5 py-0.5 text-sm font-bold text-[var(--gd-bg-deep)]"
            >
              Online
            </span>
          </div>
        </div>
      </template>

      <template #second>
        <div class="flex h-full flex-col justify-between gap-4 bg-[var(--gd-accent)] p-6 text-[var(--gd-bg-deep)]">
          <div>
            <p class="font-display text-2xl leading-none">
              {{ game.title }}
            </p>
            <p class="mt-3 max-w-[40ch] text-base leading-snug">
              {{ game.description }}
            </p>
          </div>
          <span class="inline-flex items-center gap-2 text-lg font-bold">
            <UIcon name="i-lucide-play" class="size-5" />
            Play now
          </span>
        </div>
      </template>
    </PixelTransition>
  </NuxtLink>
</template>

<style scoped>
.tile {
  background: var(--gd-bg-raised);
  overflow: hidden;
  box-shadow: 0 0 0 2px var(--gd-border), 0 24px 50px -28px rgba(0, 0, 0, 0.9);
}

.tile-shade {
  background: linear-gradient(to top, rgb(var(--gd-bg-deep-rgb) / 0.95), rgb(var(--gd-bg-deep-rgb) / 0));
}
</style>
