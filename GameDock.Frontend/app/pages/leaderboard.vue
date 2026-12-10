<script setup lang="ts">
definePageMeta({
  title: 'Leaderboard',
})

const {
  leaderboard,
  pending,
  error
} = await useLeaderboard()

const firstPlace = computed(() => leaderboard.value[0])
const secondPlace = computed(() => leaderboard.value[1])
const thirdPlace = computed(() => leaderboard.value[2])

const hasPodium = computed(() =>
    leaderboard.value.length >= 3
)

function getRankStyle(rank: number) {
  if (rank === 1) return 'text-[var(--medal-gold)]'
  if (rank === 2) return 'text-[var(--medal-silver)]'
  if (rank === 3) return 'text-[var(--medal-bronze)]'
  return 'text-muted'
}

function getRankIcon(rank: number) {
  if (rank === 1) return 'i-lucide-crown'
  if (rank === 2) return 'i-lucide-medal'
  if (rank === 3) return 'i-lucide-award'
  return null
}
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-4xl">
      <PageHeader
        title="Leaderboard"
        description="The best players on GameDock. Play games to earn a place."
      />

      <p v-if="pending" class="text-muted">
        Loading the leaderboard…
      </p>

      <p v-if="error" class="text-[var(--gd-accent-hi)]">
        The leaderboard could not be loaded. Refresh the page to try again.
      </p>

      <div
        v-if="!pending && !error && leaderboard.length === 0"
        class="game-container rounded-2xl p-8"
      >
        <p class="font-display text-xl">Nobody on the board yet</p>
        <p class="mt-2 text-muted">Play a game and your score will show up here.</p>
        <UButton to="/games" class="mt-5 rounded-full px-5 font-bold">
          Browse games
        </UButton>
      </div>

      <!-- Podium: the top three on a stage -->
      <ol
        v-if="hasPodium && firstPlace && secondPlace && thirdPlace"
        class="podium mb-12 grid grid-cols-3 items-end gap-3 sm:gap-6"
      >
        <li
          v-for="place in [secondPlace, firstPlace, thirdPlace]"
          :key="place.rank"
          class="flex flex-col items-center text-center"
        >
          <div class="relative">
            <UIcon
              v-if="place.rank === 1"
              name="i-lucide-crown"
              class="absolute -top-6 left-1/2 size-7 -translate-x-1/2 text-[var(--medal-gold)]"
            />
            <UAvatar
              :src="place.avatar"
              :alt="place.username"
              :size="place.rank === 1 ? '2xl' : 'xl'"
              class="ring-4"
              :class="place.rank === 1 ? 'ring-[var(--medal-gold)]' : place.rank === 2 ? 'ring-[var(--medal-silver)]' : 'ring-[var(--medal-bronze)]'"
            />
          </div>
          <p class="mt-3 max-w-full truncate font-bold">
            {{ place.username }}
          </p>
          <p class="font-pixel text-xs text-muted">
            <CountUp :value="place.score" :duration="1400" />
          </p>
          <div
            class="step mt-3 flex w-full items-start justify-center rounded-t-xl pt-4"
            :class="`step--${place.rank}`"
          >
            <span class="font-display text-4xl" :class="getRankStyle(place.rank)">{{ place.rank }}</span>
          </div>
        </li>
      </ol>

      <!-- Full table -->
      <div v-if="leaderboard.length" class="game-container overflow-hidden rounded-2xl">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-[var(--gd-border)] text-left text-sm text-muted">
                <th class="p-4 font-bold">Rank</th>
                <th class="p-4 font-bold">Player</th>
                <th class="p-4 text-right font-bold">Score</th>
                <th class="hidden p-4 text-right font-bold sm:table-cell">Games</th>
                <th class="hidden p-4 text-right font-bold md:table-cell">Win rate</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(player, i) in leaderboard"
                :key="player.rank"
                v-reveal="Math.min(i, 10) * 40"
                class="border-b border-[var(--gd-border)] last:border-0 hover:bg-[var(--gd-bg-deep)]/50"
              >
                <td class="p-4">
                  <div class="flex items-center gap-2">
                    <UIcon
                      v-if="getRankIcon(player.rank)"
                      :name="getRankIcon(player.rank)!"
                      :class="['size-5', getRankStyle(player.rank)]"
                    />
                    <span :class="['font-display', getRankStyle(player.rank)]">{{ player.rank }}</span>
                  </div>
                </td>
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <UAvatar :src="player.avatar" :alt="player.username" size="sm" />
                    <span class="font-bold">{{ player.username }}</span>
                  </div>
                </td>
                <td class="p-4 text-right">
                  <span class="font-pixel text-xs text-[var(--gd-link)]"><CountUp :value="player.score" /></span>
                </td>
                <td class="hidden p-4 text-right tabular-nums text-muted sm:table-cell">
                  {{ player.games }}
                </td>
                <td class="hidden p-4 text-right tabular-nums md:table-cell">
                  {{ player.winRate }}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </UContainer>
  </div>
</template>

<style scoped>
.podium {
  --medal-gold: #ffc94d;
  --medal-silver: #c9d3e6;
  --medal-bronze: #d98a52;
}

.step {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.step--1 {
  height: 9rem;
  box-shadow: 0 0 0 2px var(--medal-gold);
}

.step--2 {
  height: 6.5rem;
}

.step--3 {
  height: 5rem;
}

table {
  --medal-gold: #ffc94d;
  --medal-silver: #c9d3e6;
  --medal-bronze: #d98a52;
}
</style>
