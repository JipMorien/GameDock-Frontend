<script setup lang="ts">
// A game card in the style of a Steam store capsule: the art fills the card
// with the game's logo over it (a real logo image if the game has one, else
// the title drawn as an arcade wordmark). On hover or keyboard focus the art
// slowly zooms in, the shade deepens, and the description with "Play now"
// slides up under the logo. Pure CSS, no JavaScript per frame.
import { bannerImage, type Game } from '~/data/games'

defineProps<{ game: Game }>()
</script>

<template>
  <NuxtLink
    :to="`/games/${game.slug}`"
    class="tile gd-focus block rounded-xl"
    :style="{ viewTransitionName: `game-${game.slug}` }"
    :aria-label="`Play ${game.title}`"
  >
    <!-- 16:9, the shape of the game screenshots, so they fit without cropping -->
    <div class="relative aspect-video">
      <img
        :src="bannerImage(game).src"
        :srcset="bannerImage(game).srcset"
        sizes="(min-width: 768px) 40rem, calc(100vw - 2rem)"
        width="1280"
        height="720"
        loading="lazy"
        decoding="async"
        alt=""
        class="tile-img absolute inset-0 h-full w-full object-cover"
        :style="{ objectPosition: game.bannerFocus ?? '50% 50%' }"
      >

      <!-- Two shades: the light one is always there, the deep one fades in -->
      <div class="tile-shade absolute inset-0" aria-hidden="true" />
      <div class="tile-shade tile-shade--deep absolute inset-0" aria-hidden="true" />

      <span
        v-if="game.online"
        class="absolute top-4 right-4 rounded-full bg-[var(--gd-live)] px-2.5 py-0.5 text-sm font-bold text-[var(--gd-bg-deep)]"
      >
        Online
      </span>

      <div class="tile-body absolute inset-x-0 bottom-0 px-6 pb-5">
        <img
          v-if="game.logo"
          :src="game.logo"
          :alt="game.title"
          loading="lazy"
          decoding="async"
          class="tile-logo-img max-h-24 max-w-[70%] object-contain"
        >
        <span v-else class="tile-wordmark font-display">{{ game.title }}</span>

        <!-- Collapsed until hover/focus; grows open from 0 height -->
        <div class="tile-more">
          <div class="overflow-hidden">
            <p class="tile-more-text max-w-[44ch] pt-3 text-base leading-snug text-[var(--gd-text-muted)]">
              {{ game.description }}
            </p>
            <span class="tile-more-text tile-play mt-3 inline-flex items-center gap-2 text-lg font-bold">
              <UIcon name="i-lucide-play" class="size-5" />
              Play now
            </span>
          </div>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.tile {
  --tile-ease: cubic-bezier(0.16, 1, 0.3, 1);
  background: var(--gd-bg-raised);
  overflow: hidden;
  box-shadow: 0 0 0 2px var(--gd-border), 0 24px 50px -28px rgba(0, 0, 0, 0.9);
  /* Whatever happens inside the tile on hover never re-lays-out the page */
  contain: layout paint;
}

.tile-img {
  transition: transform 900ms var(--tile-ease);
}

.tile-shade {
  /* Darkest behind the logo (bottom left), so it always reads */
  background:
    radial-gradient(90% 70% at 0% 100%, rgb(var(--gd-bg-deep-rgb) / 0.85), transparent 70%),
    linear-gradient(to top, rgb(var(--gd-bg-deep-rgb) / 0.7), rgb(var(--gd-bg-deep-rgb) / 0) 55%);
  pointer-events: none;
}

/* The fallback logo: the title as a chunky arcade wordmark with a hard
   orange drop shadow, wrapping onto two lines like a game logo. */
.tile-wordmark {
  display: block;
  max-width: 11ch;
  font-size: clamp(1.9rem, 3.6vw, 2.9rem);
  line-height: 0.92;
  color: var(--gd-text);
  text-transform: uppercase;
  text-shadow:
    3px 3px 0 var(--gd-accent),
    6px 6px 0 rgb(0 0 0 / 0.45);
}

.tile-logo-img {
  filter: drop-shadow(0 4px 12px rgb(0 0 0 / 0.6));
}

.tile-shade--deep {
  background: linear-gradient(to top, rgb(var(--gd-bg-deep-rgb) / 0.97) 20%, rgb(var(--gd-bg-deep-rgb) / 0.35));
  opacity: 0;
  transition: opacity 500ms var(--tile-ease);
}

/* 0fr -> 1fr lets the block open to its natural height without measuring */
.tile-more {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 550ms var(--tile-ease);
}

.tile-more-text {
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 350ms ease, transform 550ms var(--tile-ease);
}

.tile-play {
  color: var(--gd-accent);
  transition-delay: 60ms;
}

.tile:hover .tile-img,
.tile:focus-visible .tile-img {
  transform: scale(1.06);
}

.tile:hover .tile-shade--deep,
.tile:focus-visible .tile-shade--deep {
  opacity: 1;
}

.tile:hover .tile-more,
.tile:focus-visible .tile-more {
  grid-template-rows: 1fr;
}

.tile:hover .tile-more-text,
.tile:focus-visible .tile-more-text {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .tile-img,
  .tile-shade--deep,
  .tile-more,
  .tile-more-text {
    transition: none;
  }

  .tile:hover .tile-img,
  .tile:focus-visible .tile-img {
    transform: none;
  }
}
</style>
