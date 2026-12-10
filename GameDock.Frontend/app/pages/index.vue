<script setup lang="ts">
import { games } from '~/data/games'

const { playersOnline, browserLobbies, status } = useLobbies()

const bandTitles = games.map(g => g.title)
const bandLines = ['Play in your browser', 'Join a lobby', 'Post in the forum', 'Climb the leaderboard']

definePageMeta({
  title: 'Home',
})
</script>

<template>
  <div class="home min-h-screen text-[var(--gd-text)]">
    <!-- Hero: what GameDock is, next to the cabinet -->
    <section class="relative overflow-hidden pt-10 pb-20 lg:pt-16 lg:pb-28">
      <UContainer>
        <div class="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-16">
          <div class="max-w-xl">
            <h1 class="font-display text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.04]">
              Games made by people, not studios.
            </h1>

            <p class="mt-6 max-w-[38ch] text-lg leading-relaxed text-[var(--gd-text-muted)] sm:text-xl">
              GameDock is where independent developers put their browser games online.
              Play them right here, talk about them in the forum and chase the top of the leaderboard.
            </p>

            <div class="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-lg font-bold">
              <NuxtLink to="/games" class="home-link gd-focus">
                Browse all games
              </NuxtLink>
              <NuxtLink to="/leaderboard" class="home-link gd-focus">
                See the leaderboard
              </NuxtLink>
            </div>

            <!-- Always rendered so its space is reserved: the lobby data arrives
                 after the page loads, and popping in would shift the whole hero. -->
            <p
              class="live mt-10 inline-flex items-center gap-3 rounded-full py-2 pr-5 pl-3 text-[var(--gd-text)]"
              :class="{ invisible: status !== 'ok' }"
              :aria-hidden="status !== 'ok'"
            >
              <span class="live-dot" aria-hidden="true" />
              <span v-if="status !== 'ok'">
                Checking lobbies
              </span>
              <span v-else-if="playersOnline > 0">
                {{ playersOnline }} {{ playersOnline === 1 ? 'player is' : 'players are' }} in a lobby right now
              </span>
              <span v-else>
                {{ browserLobbies.length }} lobbies open and waiting for players
              </span>
            </p>
          </div>

          <HomeArcadeCabinet :games="games" />
        </div>
      </UContainer>
    </section>

    <!-- Scroll band: game titles drift past, faster while scrolling -->
    <div class="band border-y border-[var(--gd-border)] py-6">
      <ScrollVelocity :items="bandTitles" :base-velocity="-45">
        <template #default="{ item }">
          <span class="band-title font-display px-8 text-[clamp(2.5rem,7vw,5.5rem)] leading-none">{{ item }}</span>
          <span class="band-coin" />
        </template>
      </ScrollVelocity>
      <ScrollVelocity :items="bandLines" :base-velocity="35" class="mt-4">
        <template #default="{ item }">
          <span class="px-6 text-xl font-bold text-[var(--gd-text-muted)] sm:text-2xl">{{ item }}</span>
          <span class="band-dot" />
        </template>
      </ScrollVelocity>
    </div>

    <HomeLiveLobbies v-reveal />

    <!-- All games -->
    <section class="pb-20">
      <UContainer>
        <h2 v-reveal class="font-display text-3xl sm:text-4xl">
          All games
        </h2>
        <p v-reveal="60" class="mt-2 text-[var(--gd-text-muted)]">
          {{ games.length }} {{ games.length === 1 ? 'game' : 'games' }} you can play in your browser, no download needed.
        </p>

        <ul class="mt-8 grid gap-6 md:grid-cols-2">
          <li v-for="(game, i) in games" :key="game.slug" v-reveal="120 + i * 90">
            <GameTile :game="game" />
          </li>
        </ul>
      </UContainer>
    </section>

    <HomeLatestPosts v-reveal />
  </div>
</template>

<style scoped>
.home {
  background:
    radial-gradient(60rem 40rem at 85% -10%, rgb(var(--gd-accent-rgb) / 0.12), transparent 60%),
    var(--gd-bg);
}

.home-link {
  color: var(--gd-link);
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}

.home-link:hover {
  color: var(--gd-text);
}

.live {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.live-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
  background: var(--gd-live);
  box-shadow: 0 0 0 4px rgb(61 220 132 / 0.2);
}

.band {
  background: var(--gd-bg-deep);
}

/* Outlined arcade lettering, filled on the accent color */
.band-title {
  color: transparent;
  -webkit-text-stroke: 2px var(--gd-accent);
}

.band-coin {
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 999px;
  background: radial-gradient(circle at 35% 30%, var(--gd-accent-hi), var(--gd-accent) 55%, var(--gd-accent-lo));
}

.band-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--gd-link);
}

</style>
