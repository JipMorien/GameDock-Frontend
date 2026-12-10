<script setup lang="ts">
// "Online now": the real lobbies of the Multiplayer Shooter, refreshed every 10 s.
const { browserLobbies, playersOnline, status } = useLobbies()

function timeLabel(seconds: number, matchOver: boolean) {
  if (matchOver) return 'Match over, next round soon'
  const m = Math.floor(seconds / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return `${m}:${s} left in this round`
}
</script>

<template>
  <section class="py-20">
    <UContainer>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="font-display text-3xl sm:text-4xl">
            Online now
          </h2>
          <p class="mt-2 text-[var(--gd-text-muted)]" aria-live="polite">
            <template v-if="status === 'loading'">
              Checking the game servers…
            </template>
            <template v-else-if="status === 'offline'">
              The game servers are offline right now. Check back later.
            </template>
            <template v-else>
              {{ playersOnline }} {{ playersOnline === 1 ? 'player' : 'players' }} across
              {{ browserLobbies.length }} Multiplayer Shooter lobbies. Updates every 10 seconds.
            </template>
          </p>
        </div>
        <NuxtLink to="/games/mpshooter" class="home-link gd-focus text-lg font-bold">
          Open Multiplayer Shooter
        </NuxtLink>
      </div>

      <ul
        v-if="status === 'ok' && browserLobbies.length"
        class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="lobby in browserLobbies"
          :key="lobby.address"
          class="lobby gd-lift rounded-xl p-5"
        >
          <div class="flex items-center justify-between gap-3">
            <p class="font-display text-xl">
              {{ lobby.name }}
            </p>
            <span class="text-sm font-bold tabular-nums text-[var(--gd-text-muted)]">
              {{ lobby.players }}/{{ lobby.maxPlayers }}
            </span>
          </div>

          <!-- One seat per player slot -->
          <div class="mt-4 flex gap-1.5" :aria-label="`${lobby.players} of ${lobby.maxPlayers} seats taken`">
            <span
              v-for="seat in lobby.maxPlayers"
              :key="seat"
              class="seat"
              :class="seat <= lobby.players ? 'seat--taken' : ''"
            />
          </div>

          <p class="mt-4 text-sm text-[var(--gd-text-muted)]">
            {{ timeLabel(lobby.timeLeft, lobby.matchOver) }}
          </p>
        </li>
      </ul>
    </UContainer>
  </section>
</template>

<style scoped>
.lobby {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.seat {
  height: 0.9rem;
  flex: 1;
  border-radius: 3px;
  background: var(--gd-bg-deep);
  box-shadow: inset 0 0 0 1px var(--gd-border);
}

.seat--taken {
  background: var(--gd-live);
  box-shadow: none;
}

.home-link {
  color: var(--gd-link);
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}
</style>
