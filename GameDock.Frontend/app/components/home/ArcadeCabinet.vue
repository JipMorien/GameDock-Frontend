<script setup lang="ts">
// The hero: an arcade cabinet showing one game in "attract mode".
// Plays a single power-on sequence when the page loads (marquee lights up,
// the screen switches on). Switching games only happens when the player asks.
import { gsap } from 'gsap'
import { bannerImage, type Game } from '~/data/games'

const props = defineProps<{ games: Game[] }>()

const index = ref(0)
const current = computed(() => props.games[index.value]!)

const cabinet = ref<HTMLElement | null>(null)
const marquee = ref<HTMLElement | null>(null)
const screen = ref<HTMLElement | null>(null)
const flash = ref<HTMLElement | null>(null)
let reduceMotion = false

function switchGame(direction: number) {
  const count = props.games.length
  index.value = (index.value + direction + count) % count

  if (reduceMotion || !screen.value) return

  // A quick "channel switch" so it is clear the screen changed.
  gsap.fromTo(screen.value, { filter: 'brightness(2.2) saturate(0)' }, {
    filter: 'brightness(1) saturate(1)',
    duration: 0.35,
    ease: 'power2.out',
  })
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) return

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

  tl.from(cabinet.value, { y: 40, opacity: 0, duration: 0.6 })
    // Marquee tube flickers on
    .fromTo(marquee.value,
      { opacity: 0.15 },
      { opacity: 1, duration: 0.5, ease: 'steps(5)' },
      '-=0.1')
    // CRT turns on: a bright line that opens up into the picture
    .fromTo(screen.value,
      { scaleY: 0.012, scaleX: 0.6 },
      { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'expo.out' },
      '-=0.15')
    .fromTo(flash.value,
      { opacity: 1 },
      { opacity: 0, duration: 0.5 },
      '<0.1')
})
</script>

<template>
  <div
    ref="cabinet"
    class="cabinet relative mx-auto w-full max-w-[34rem]"
  >
    <!-- Marquee: the lit sign on top of the cabinet -->
    <div
      ref="marquee"
      class="marquee relative z-10 mx-3 rounded-t-[1.75rem] px-6 pt-4 pb-3 text-center"
    >
      <p
        class="font-display text-[clamp(1.25rem,3.2vw,1.9rem)] leading-tight text-[var(--gd-bg-deep)]"
        aria-live="polite"
      >
        {{ current.title }}
      </p>
    </div>

    <!-- Bezel + screen -->
    <div class="bezel relative rounded-b-[0.75rem] p-4 sm:p-5">
      <div class="screen-well relative overflow-hidden rounded-[1.1rem] bg-black">
        <div
          ref="screen"
          class="relative aspect-video origin-center"
        >
          <!-- Every banner is stacked here and the current one fades in, so
               switching games crossfades instead of popping, and the next
               image is already loaded. The first is the page's largest image:
               it loads first; the others load after the page. -->
          <img
            v-for="(game, i) in games"
            :key="game.slug"
            :src="bannerImage(game).src"
            :srcset="bannerImage(game).srcset"
            sizes="(min-width: 640px) 32rem, calc(100vw - 4rem)"
            width="1280"
            height="720"
            :fetchpriority="i === 0 ? 'high' : 'low'"
            decoding="async"
            :alt="i === index ? `Screenshot of ${game.title}` : ''"
            :aria-hidden="i !== index"
            class="banner absolute inset-0 h-full w-full object-cover"
            :class="{ 'is-current': i === index }"
          >
          <div class="scan pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            ref="flash"
            class="pointer-events-none absolute inset-0 bg-[var(--gd-text)] opacity-0"
            aria-hidden="true"
          />
          <span
            v-if="current.online"
            class="absolute left-3 top-3 rounded-full bg-[var(--gd-live)] px-2.5 py-0.5 text-sm font-bold text-[var(--gd-bg-deep)]"
          >
            Online
          </span>
        </div>
      </div>

      <p class="mt-4 min-h-[3rem] text-[1.05rem] leading-snug text-[var(--gd-text-muted)]">
        {{ current.tagline }}
      </p>

      <!-- Control panel -->
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="arcade-key gd-focus"
          aria-label="Previous game"
          @click="switchGame(-1)"
        >
          <UIcon name="i-lucide-chevron-left" class="size-5" />
        </button>
        <button
          type="button"
          class="arcade-key gd-focus"
          aria-label="Next game"
          @click="switchGame(1)"
        >
          <UIcon name="i-lucide-chevron-right" class="size-5" />
        </button>

        <NuxtLink
          :to="`/games/${current.slug}`"
          class="play-btn gd-focus ml-auto rounded-full px-6 py-3 font-display text-lg text-[var(--gd-bg-deep)]"
        >
          Play {{ current.title }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Light from the marquee falling on the floor under the cabinet */
.cabinet::after {
  content: '';
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: -2.5rem;
  height: 3rem;
  background: radial-gradient(closest-side, rgb(var(--gd-accent-rgb) / 0.28), transparent);
  z-index: -1;
}

.marquee {
  background:
    radial-gradient(120% 140% at 50% 0%, var(--gd-accent-hi) 0%, var(--gd-accent) 55%, var(--gd-accent-lo) 100%);
  box-shadow: 0 0 0 4px var(--gd-bg-deep), 0 18px 50px -12px rgb(var(--gd-accent-rgb) / 0.55);
}

.bezel {
  background: linear-gradient(180deg, var(--gd-bg-raised), var(--gd-bg-deep));
  box-shadow: 0 0 0 4px var(--gd-bg-deep), 0 40px 80px -30px rgba(0, 0, 0, 0.8);
}

.screen-well {
  box-shadow: inset 0 0 0 3px #000, inset 0 0 40px rgba(0, 0, 0, 0.9);
}

.banner {
  opacity: 0;
  transition: opacity 320ms cubic-bezier(0.16, 1, 0.3, 1);
}

.banner.is-current {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .banner {
    transition: none;
  }
}

.scan {
  background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.22) 0 1px, transparent 1px 3px);
  box-shadow: inset 0 0 90px rgba(0, 0, 0, 0.65);
}

.arcade-key {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  background: var(--gd-link);
  color: var(--gd-bg-deep);
  box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.3);
  transition: transform 80ms ease, box-shadow 80ms ease;
}

.arcade-key:active {
  transform: translateY(2px);
  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.3);
}

.play-btn {
  background: var(--gd-accent);
  box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.25);
  transition: transform 80ms ease;
  text-align: center;
}

.play-btn:active {
  transform: translateY(2px);
}

@media (max-width: 480px) {
  .play-btn {
    width: 100%;
    margin-left: 0;
  }
}
</style>
