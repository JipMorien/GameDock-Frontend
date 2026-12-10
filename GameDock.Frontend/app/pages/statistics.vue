<script setup lang="ts">
definePageMeta({
  title: 'Statistics',
})

// The API returns every player's statistics, so the totals from the
// composable are site-wide. "Your numbers" are filtered here by user id.
const {
  statistics,
  totalCoins,
  totalKills,
  totalDeaths,
  kdRatio,
  pending,
  error,
  totalsFor,
} = await useStatistics()

const { user: authUser } = useAuth()

const TYPES: Record<number, { label: string, icon: string }> = {
  1: { label: 'Coins', icon: 'i-lucide-coins' },
  2: { label: 'Kills', icon: 'i-lucide-swords' },
  3: { label: 'Deaths', icon: 'i-lucide-skull' },
}

function typeOf(type: number) {
  return TYPES[type] ?? { label: 'Other', icon: 'i-lucide-circle' }
}

const mine = totalsFor(() => authUser.value?.gameDockUserId)

const playerCount = computed(() => new Set(statistics.value.map(s => s.userId)).size)

// Newest entries first; show 10 until the user asks for more.
const showAll = ref(false)
const recent = computed(() =>
  [...statistics.value].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
)
const visibleRecent = computed(() => (showAll.value ? recent.value : recent.value.slice(0, 10)))

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}

const n = (value: number) => value.toLocaleString('en-GB')
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-5xl">
      <PageHeader
        title="Statistics"
        description="Coins, kills and deaths recorded by GameDock games. Your own numbers first, then everyone's together."
      />

      <p v-if="pending" class="text-muted">
        Loading statistics…
      </p>

      <div v-else-if="error" class="game-container rounded-2xl p-6">
        <template v-if="!authUser">
          <p class="font-semibold">
            Sign in to see statistics.
          </p>
          <p class="mt-2 text-[var(--gd-text-muted)]">
            Use the sign-in button at the top of the page.
          </p>
        </template>
        <template v-else>
          <p class="text-[var(--gd-accent-hi)]">
            Statistics could not be loaded.
          </p>
          <p class="mt-2 text-[var(--gd-text-muted)]">
            Refresh the page to try again.
          </p>
        </template>
      </div>

      <UEmpty
        v-else-if="statistics.length === 0"
        icon="i-lucide-bar-chart-3"
        title="No statistics yet"
        description="Numbers show up here once someone plays a game that records coins, kills or deaths."
        class="py-16"
      >
        <template #actions>
          <UButton to="/games" color="primary" icon="i-lucide-gamepad-2">
            Browse games
          </UButton>
        </template>
      </UEmpty>

      <template v-else>
        <!-- Your numbers -->
        <section aria-labelledby="mine-heading">
          <h2 id="mine-heading" class="font-display text-xl">
            You
          </h2>

          <p v-if="!authUser" class="mt-3 text-[var(--gd-text-muted)]">
            Sign in to see your own numbers.
          </p>
          <p v-else-if="mine.entries === 0" class="mt-3 text-[var(--gd-text-muted)]">
            Nothing recorded for you yet. Play a game and your coins, kills and deaths show up here.
          </p>
          <div v-else class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Coins" :value="mine.coins" icon="i-lucide-coins" />
            <StatTile label="Kills" :value="mine.kills" icon="i-lucide-swords" />
            <StatTile label="Deaths" :value="mine.deaths" icon="i-lucide-skull" />
            <StatTile label="K/D ratio" :value="mine.kd" icon="i-lucide-target" />
          </div>
        </section>

        <!-- Everyone -->
        <section class="mt-12" aria-labelledby="all-heading">
          <h2 id="all-heading" class="font-display text-xl">
            All players
          </h2>
          <p class="mt-1 text-sm text-[var(--gd-text-muted)]">
            {{ n(playerCount) }} {{ playerCount === 1 ? 'player' : 'players' }} · {{ n(statistics.length) }} recorded entries
          </p>
          <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Coins" :value="totalCoins" icon="i-lucide-coins" />
            <StatTile label="Kills" :value="totalKills" icon="i-lucide-swords" />
            <StatTile label="Deaths" :value="totalDeaths" icon="i-lucide-skull" />
            <StatTile label="K/D ratio" :value="kdRatio" icon="i-lucide-target" />
          </div>
        </section>

        <!-- Recent entries -->
        <section class="mt-12" aria-labelledby="recent-heading">
          <h2 id="recent-heading" class="font-display text-xl">
            Recent entries
          </h2>

          <div class="game-container mt-4 overflow-hidden rounded-2xl">
            <div class="overflow-x-auto">
              <table class="w-full text-left">
                <thead class="text-sm text-[var(--gd-text-muted)]">
                  <tr class="border-b border-[var(--gd-border)]">
                    <th scope="col" class="p-4 font-semibold">
                      Type
                    </th>
                    <th scope="col" class="p-4 font-semibold">
                      Player
                    </th>
                    <th scope="col" class="p-4 text-right font-semibold">
                      Value
                    </th>
                    <th scope="col" class="p-4 text-right font-semibold">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(stat, i) in visibleRecent"
                    :key="stat.id"
                    v-reveal="Math.min(i, 10) * 40"
                    class="border-b border-[var(--gd-border)] last:border-0"
                  >
                    <td class="p-4">
                      <span class="inline-flex items-center gap-2">
                        <UIcon :name="typeOf(stat.type).icon" class="size-4 text-[var(--gd-link)]" />
                        {{ typeOf(stat.type).label }}
                      </span>
                    </td>
                    <td class="p-4">
                      <NuxtLink :to="`/${stat.userId}`" class="gd-focus hover:text-[var(--gd-link)]">
                        {{ stat.userId === authUser?.gameDockUserId ? 'You' : `Player #${stat.userId}` }}
                      </NuxtLink>
                    </td>
                    <td class="p-4 text-right font-semibold tabular-nums">
                      {{ n(stat.value) }}
                    </td>
                    <td class="p-4 text-right text-sm text-[var(--gd-text-muted)] whitespace-nowrap">
                      {{ formatDate(stat.createdAt) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="recent.length > 10" class="mt-4 flex justify-center">
            <UButton color="neutral" variant="ghost" @click="showAll = !showAll">
              {{ showAll ? 'Show fewer' : `Show all ${n(recent.length)}` }}
            </UButton>
          </div>
        </section>
      </template>
    </UContainer>
  </div>
</template>
