<script setup lang="ts">
const route = useRoute()
const username = route.params.username as string

definePageMeta({
  title: 'User Profile',
})

// Simulated user profile data - FR-08.1 (would come from your .NET backend)
// In production: const { data: user } = await useFetch(`/api/users/${username}`)
const user = ref({
  username: username,
  avatar: '/placeholder-user.jpg',
  level: 18,
  memberSince: 'January 2024',
  totalGamesPlayed: 215,
  totalWins: 98,
  winRate: 45.6,
  highScore: 19500,
  rank: 342,
})

// Forum posts - FR-08.1
const forumPosts = ref([
  { id: 1, content: 'Great game today! GG everyone.', createdAt: '3 hours ago', likes: 5, comments: 2 },
  { id: 2, content: 'Anyone know how to unlock the secret character?', createdAt: '2 days ago', likes: 12, comments: 7 },
])

// Statistics - FR-08.1
const stats = ref({
  achievements: [
    { id: 1, name: 'First Blood', icon: 'i-lucide-trophy', unlocked: true },
    { id: 2, name: 'Streak Master', icon: 'i-lucide-flame', unlocked: true },
    { id: 3, name: 'Century', icon: 'i-lucide-gamepad-2', unlocked: false },
  ],
})

const activeTab = ref('stats')
const isFriend = ref(false)
const requestSent = ref(false)

function sendFriendRequest() {
  // Simulate API call: await $fetch(`/api/friends/request/${username}`, { method: 'POST' })
  requestSent.value = true
}
</script>

<template>
  <div class="min-h-screen pt-12 pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-5xl">
      <!-- Profile Header -->
      <div class="game-container rounded-2xl p-6 mb-8">
        <div class="flex flex-col md:flex-row items-center md:items-start gap-6">
          <!-- Avatar -->
          <div class="relative">
            <UAvatar
              :src="user.avatar"
              :alt="user.username"
              size="3xl"
              class="ring-4 ring-[var(--gd-bg-deep)]"
            />
            <div class="absolute -bottom-2 -right-2 rounded-full bg-[var(--gd-accent)] px-2.5 py-0.5">
              <span class="text-sm font-bold text-[var(--gd-on-accent)]">Level {{ user.level }}</span>
            </div>
          </div>

          <!-- User Info -->
          <div class="flex-1 text-center md:text-left">
            <h1 class="font-display mb-2 text-[clamp(1.8rem,4vw,2.75rem)] leading-none">
              {{ user.username }}
            </h1>
            <p class="text-base text-muted mb-4">Member since {{ user.memberSince }}</p>

            <!-- Quick Stats Row -->
            <div class="flex flex-wrap justify-center md:justify-start gap-4">
              <UBadge variant="subtle" size="lg" class="">
                <UIcon name="i-lucide-trophy" class="size-4 mr-1" />
                Rank #{{ user.rank }}
              </UBadge>
              <UBadge variant="subtle" size="lg" color="success" class="">
                <UIcon name="i-lucide-trending-up" class="size-4 mr-1" />
                {{ user.winRate }}% Win Rate
              </UBadge>
              <UBadge variant="subtle" size="lg" color="warning" class="">
                <UIcon name="i-lucide-star" class="size-4 mr-1" />
                {{ user.highScore.toLocaleString() }} High Score
              </UBadge>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col gap-2">
            <UButton
              v-if="!isFriend && !requestSent"
              icon="i-lucide-user-plus"
              class="rounded-full px-4 font-bold"
              @click="sendFriendRequest"
            >
              Add friend
            </UButton>
            <UButton
              v-else-if="requestSent"
              icon="i-lucide-clock"
              variant="outline"
              class="rounded-full px-4 font-bold"
              disabled
            >
              Request sent
            </UButton>
            <UButton
              v-else
              icon="i-lucide-check"
              variant="outline"
              class="rounded-full px-4 font-bold"
            >
              Friends
            </UButton>
            <UButton
              icon="i-lucide-gamepad-2"
              variant="ghost"
              class="rounded-full px-4 font-bold"
            >
              Challenge
            </UButton>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Games played" :value="user.totalGamesPlayed" icon="i-lucide-gamepad-2" />
        <StatTile label="Wins" :value="user.totalWins" icon="i-lucide-trophy" />
        <StatTile label="High score" :value="user.highScore.toLocaleString()" icon="i-lucide-star" />
        <StatTile label="Rank" :value="`#${user.rank}`" icon="i-lucide-medal" />
      </div>

      <!-- Tabs -->
      <div class="game-container rounded-2xl p-6">
        <div class="flex gap-4 mb-6 border-b border-[var(--gd-border)] pb-4">
          <UButton
            :variant="activeTab === 'stats' ? 'solid' : 'ghost'"
                        class="rounded-full px-4 font-bold"
            @click="activeTab = 'stats'"
          >
            Statistics
          </UButton>
          <UButton
            :variant="activeTab === 'posts' ? 'solid' : 'ghost'"
                        class="rounded-full px-4 font-bold"
            @click="activeTab = 'posts'"
          >
            Forum posts
          </UButton>
        </div>

        <!-- Statistics Tab -->
        <div v-if="activeTab === 'stats'">
          <h3 class="font-display mb-4 text-xl">Achievements</h3>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-4">
            <div
              v-for="achievement in stats.achievements"
              :key="achievement.id"
              :class="[ 'p-4 rounded-lg text-center transition-all', achievement.unlocked ? 'bg-[var(--gd-bg-deep)] ring-2 ring-[var(--gd-link)]' : 'bg-[var(--gd-bg-deep)] opacity-45' ]"
            >
              <UIcon
                :name="achievement.icon"
                :class="[ 'size-8 mx-auto mb-2', achievement.unlocked ? 'text-[var(--gd-link)]' : 'text-muted' ]"
              />
              <p class="text-sm font-bold">{{ achievement.name }}</p>
            </div>
          </div>
        </div>

        <!-- Forum Posts Tab -->
        <div v-if="activeTab === 'posts'">
          <div class="space-y-4">
            <div
              v-for="post in forumPosts"
              :key="post.id"
              class="rounded-xl bg-[var(--gd-bg-deep)] p-4"
            >
              <p class="text-base text-[var(--gd-text)] mb-3">{{ post.content }}</p>
              <div class="flex items-center gap-4 text-muted">
                <span class="text-sm">{{ post.createdAt }}</span>
                <span class="flex items-center gap-1 text-sm">
                  <UIcon name="i-lucide-heart" class="size-4" />
                  {{ post.likes }}
                </span>
                <span class="flex items-center gap-1 text-sm">
                  <UIcon name="i-lucide-message-circle" class="size-4" />
                  {{ post.comments }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
