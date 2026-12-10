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
          <!-- The game, framed like the cabinet on the home page -->
          <div class="bezel rounded-2xl p-3 sm:p-4">
            <div class="screen overflow-hidden rounded-xl bg-black" :class="game.aspect">
              <iframe
                :key="reloadKey"
                ref="frame"
                :src="game.playUrl"
                :title="game.title"
                class="h-full w-full border-0"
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
          <h2 class="font-display text-3xl">
            More games
          </h2>
          <ul class="mt-8 grid gap-6 md:grid-cols-2">
            <li v-for="other in others" :key="other.slug">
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
