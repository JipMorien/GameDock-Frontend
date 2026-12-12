<script setup lang="ts">
import { findGame, games } from '~/data/games'

definePageMeta({
  title: 'Play Game',
})

const route = useRoute()
const game = computed(() => findGame(String(route.params.id)))
const others = computed(() => games.filter(g => g.slug !== game.value?.slug))

const { browserLobbies, status } = useLobbies()

const frame = ref<HTMLIFrameElement | null>(null)
const reloadKey = ref(0)

// Unity's web template draws a fixed-size canvas (game.screen) centered in
// the page, with a 38px Unity bar under it. A smaller iframe cuts the sides
// off. So the iframe gets exactly the build's size (+ the bar), is scaled
// down to the width of the screen box like a video, and the bar is clipped.
const UNITY_FOOTER = 38
const footer = computed(() => game.value?.footer ?? UNITY_FOOTER)
const screenBox = ref<HTMLElement | null>(null)
const scale = ref(1)
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!screenBox.value) return
  resizeObserver = new ResizeObserver(([entry]) => {
    if (entry && game.value) scale.value = entry.contentRect.width / game.value.screen.width
  })
  resizeObserver.observe(screenBox.value)
})

onBeforeUnmount(() => resizeObserver?.disconnect())

function openFullscreen() {
  frame.value?.requestFullscreen?.()
}

function reloadGame() {
  reloadKey.value++
}

function focusGame() {
  // Keyboard input goes to the game once the frame has focus.
  frame.value?.focus()
}
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer>
      <template v-if="game">
        <NuxtLink to="/games" class="back gd-focus mt-8 inline-flex items-center gap-2 rounded-md font-bold">
          <UIcon name="i-lucide-arrow-left" class="size-4" />
          All games
        </NuxtLink>

        <PageHeader :title="game.title" :description="game.description">
          <button type="button" class="ghost-btn gd-focus rounded-full px-5 py-2.5 font-bold" @click="reloadGame">
            Restart game
          </button>
          <button type="button" class="accent-btn gd-focus rounded-full px-5 py-2.5 font-bold" @click="openFullscreen">
            Play fullscreen
          </button>
        </PageHeader>

        <div class="grid gap-8 xl:grid-cols-[1fr_20rem]">
          <!-- The game, framed like the cabinet on the home page.
               Same view-transition-name as its GameTile: the tile you
               clicked morphs into this frame. -->
          <div
            class="bezel self-start rounded-2xl p-3 sm:p-4"
            :style="{ viewTransitionName: `game-${game.slug}` }"
          >
            <div
              ref="screenBox"
              class="screen relative overflow-hidden rounded-xl bg-black"
              :style="{ aspectRatio: `${game.screen.width} / ${game.screen.height}` }"
            >
              <iframe
                :key="reloadKey"
                ref="frame"
                :src="game.playUrl"
                :title="game.title"
                class="game-frame absolute top-0 left-0 border-0"
                :style="{
                  width: `${game.screen.width}px`,
                  height: `${game.screen.height + footer}px`,
                  transform: `scale(${scale})`,
                }"
                allow="fullscreen; gamepad"
                allowfullscreen
                scrolling="no"
                @load="focusGame"
              />
            </div>
          </div>

          <aside class="flex flex-col gap-6">
            <section class="panel rounded-2xl p-6">
              <h2 class="font-display text-xl">
                Controls
              </h2>
              <dl class="mt-5 space-y-3">
                <div
                  v-for="control in game.controls"
                  :key="control.action"
                  class="flex items-center justify-between gap-4"
                >
                  <dt class="text-[var(--gd-text-muted)]">
                    {{ control.action }}
                  </dt>
                  <dd class="flex flex-wrap justify-end gap-1">
                    <kbd v-for="key in control.keys" :key="key" class="key">{{ key }}</kbd>
                  </dd>
                </div>
              </dl>
            </section>

            <section v-if="game.online" class="panel rounded-2xl p-6">
              <h2 class="font-display text-xl">
                Lobbies
              </h2>
              <p v-if="status === 'loading'" class="mt-3 text-sm text-[var(--gd-text-muted)]">
                Checking the game servers…
              </p>
              <p v-else-if="status === 'offline'" class="mt-3 text-sm text-[var(--gd-text-muted)]">
                The game servers are offline right now.
              </p>
              <ul v-else class="mt-4 space-y-3">
                <li v-for="lobby in browserLobbies" :key="lobby.address" class="flex items-center justify-between gap-3">
                  <span class="font-bold">{{ lobby.name }}</span>
                  <span class="text-sm tabular-nums text-[var(--gd-text-muted)]">
                    {{ lobby.players }}/{{ lobby.maxPlayers }} players
                  </span>
                </li>
              </ul>
              <p class="mt-4 text-sm text-[var(--gd-text-muted)]">
                Choose Play online in the game menu to join one.
              </p>
            </section>
          </aside>
        </div>

        <section v-if="others.length" class="mt-20">
          <h2 v-reveal class="font-display text-3xl">
            More games
          </h2>
          <ul class="mt-8 grid gap-6 md:grid-cols-2">
            <li v-for="(other, i) in others" :key="other.slug" v-reveal="80 + i * 90">
              <GameTile :game="other" />
            </li>
          </ul>
        </section>
      </template>

      <div v-else class="py-24">
        <PageHeader
          title="Game not found"
          description="There is no game at this address. It may have been renamed or removed."
        />
        <NuxtLink to="/games" class="accent-btn gd-focus inline-block rounded-full px-6 py-3 font-bold">
          Browse all games
        </NuxtLink>
      </div>
    </UContainer>
  </div>
</template>

<style scoped>
.back {
  color: var(--gd-link);
}

.bezel {
  background: linear-gradient(180deg, var(--gd-bg-raised), var(--gd-bg-deep));
  box-shadow: 0 0 0 4px var(--gd-bg-deep), 0 0 0 6px rgb(var(--gd-accent-rgb) / 0.5), 0 40px 80px -30px rgba(0, 0, 0, 0.8);
}

.screen {
  box-shadow: inset 0 0 0 3px #000;
}

.game-frame {
  transform-origin: top left;
}

/* Fullscreen: the browser sizes the frame to the screen; drop our scaling. */
.game-frame:fullscreen {
  transform: none !important;
}

.panel {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.key {
  display: inline-block;
  min-width: 2rem;
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
  background: var(--gd-bg-deep);
  color: var(--gd-text);
  font: 700 0.85rem/1.4 var(--font-body);
  text-align: center;
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.45), 0 0 0 1px var(--gd-border);
}

.accent-btn {
  background: var(--gd-accent);
  color: var(--gd-on-accent);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.25);
}

.ghost-btn {
  color: var(--gd-text);
  box-shadow: inset 0 0 0 2px var(--gd-border);
}

.ghost-btn:hover {
  box-shadow: inset 0 0 0 2px var(--gd-text-muted);
}
</style>
