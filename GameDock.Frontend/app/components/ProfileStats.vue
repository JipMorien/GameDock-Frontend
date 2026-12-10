<script setup lang="ts">
// A player's real game numbers, summed from the statistics API.
// The API needs a signed-in user, so visitors get a short note instead.
const props = defineProps<{
  userId: number | undefined
  /** true on your own profile: changes the wording of the empty state */
  own?: boolean
}>()

const { user: authUser } = useAuth()
const { pending, error, totalsFor } = await useStatistics()

const totals = totalsFor(() => props.userId)
const n = (value: number) => value.toLocaleString('en-GB')
</script>

<template>
  <section class="mt-6" aria-label="Game statistics">
    <p v-if="!authUser" class="text-muted">
      Sign in to see game statistics.
    </p>
    <p v-else-if="pending" class="text-muted">
      Loading statistics…
    </p>
    <p v-else-if="error" class="text-[var(--gd-accent-hi)]">
      Statistics could not be loaded.
    </p>
    <div v-else-if="totals.entries === 0" class="game-container flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
      <p class="text-[var(--gd-text-muted)]">
        {{ own ? 'No game statistics yet. Play a game and your coins, kills and deaths show up here.' : 'This player has no game statistics yet.' }}
      </p>
      <UButton v-if="own" to="/games" color="primary" icon="i-lucide-gamepad-2">
        Browse games
      </UButton>
    </div>
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile label="Coins" :value="n(totals.coins)" icon="i-lucide-coins" />
      <StatTile label="Kills" :value="n(totals.kills)" icon="i-lucide-swords" />
      <StatTile label="Deaths" :value="n(totals.deaths)" icon="i-lucide-skull" />
      <StatTile label="K/D ratio" :value="totals.kd" icon="i-lucide-target" />
    </div>
  </section>
</template>
