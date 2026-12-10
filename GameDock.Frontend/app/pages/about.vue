<script setup lang="ts">
import { games } from '~/data/games'

definePageMeta({
  title: 'About',
})

// Only list what the site really does today.
const features = [
  {
    icon: 'i-lucide-gamepad-2',
    title: 'Play in the browser',
    description: 'Every game runs right on the page. No downloads, no installs, no launcher.',
    to: '/games',
  },
  {
    icon: 'i-lucide-radio',
    title: 'Live lobbies',
    description: 'See which multiplayer matches are open right now and how many seats are left.',
    to: '/',
  },
  {
    icon: 'i-lucide-message-square',
    title: 'Forum',
    description: 'Share tips, ask questions or show off a run. New posts appear without refreshing.',
    to: '/forum',
  },
  {
    icon: 'i-lucide-users',
    title: 'Friends',
    description: 'Send requests by username and keep the players you like close.',
    to: '/friends',
  },
  {
    icon: 'i-lucide-bar-chart-3',
    title: 'Statistics',
    description: 'Coins, kills and deaths recorded by the games, for you and for everyone together.',
    to: '/statistics',
  },
  {
    icon: 'i-lucide-id-card',
    title: 'Profiles',
    description: 'Pick an avatar and write a bio that other players see.',
    to: '/profile',
  },
]

const stack = [
  {
    title: 'Frontend',
    items: ['Nuxt 4 and Vue 3', 'Nuxt UI and Tailwind CSS', 'GSAP and Lenis for motion', 'SignalR client for live forum updates'],
  },
  {
    title: 'Backend',
    items: ['ASP.NET Core Web API on .NET 9', 'PostgreSQL through Entity Framework Core', 'JWT sign-in', 'SignalR hub for real-time updates'],
  },
  {
    title: 'Games and hosting',
    items: ['Unity WebGL builds', 'Docker containers on a homelab', 'Dedicated servers for online matches', 'CI with tests, load tests and OWASP checks'],
  },
]

const onlineCount = games.filter(g => g.online).length
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-5xl">
      <PageHeader
        title="About GameDock"
        description="A place to play browser games, talk about them and see how you stack up against other players. Built for young adults who like to game."
      >
        <UButton to="/games" color="primary" icon="i-lucide-gamepad-2" size="lg">
          Browse games
        </UButton>
      </PageHeader>

      <!-- Quick facts, straight from the game list -->
      <div class="grid gap-4 sm:grid-cols-3">
        <StatTile label="Games to play" :value="games.length" icon="i-lucide-joystick" />
        <StatTile label="With online multiplayer" :value="onlineCount" icon="i-lucide-wifi" />
        <StatTile label="Downloads needed" :value="0" icon="i-lucide-download" />
      </div>

      <!-- What you can do -->
      <section class="mt-16" aria-labelledby="features-heading">
        <h2 id="features-heading" class="font-display text-2xl">
          What you can do
        </h2>
        <ul class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="feature in features" :key="feature.title">
            <NuxtLink
              :to="feature.to"
              class="gd-focus game-container group flex h-full flex-col rounded-2xl p-6 transition-shadow hover:shadow-[0_0_0_2px_var(--gd-accent)]"
            >
              <span class="grid size-11 place-items-center rounded-xl bg-[var(--gd-bg-deep)] text-[var(--gd-link)]">
                <UIcon :name="feature.icon" class="size-5" />
              </span>
              <h3 class="mt-4 font-display text-lg">
                {{ feature.title }}
              </h3>
              <p class="mt-2 flex-1 leading-relaxed text-[var(--gd-text-muted)]">
                {{ feature.description }}
              </p>
              <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--gd-link)]">
                Open
                <UIcon name="i-lucide-arrow-right" class="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <!-- How it's built -->
      <section class="mt-16" aria-labelledby="stack-heading">
        <h2 id="stack-heading" class="font-display text-2xl">
          How it's built
        </h2>
        <p class="mt-2 max-w-[60ch] text-[var(--gd-text-muted)]">
          GameDock started as an individual school project. Under the hood it's a small but complete web platform.
        </p>
        <div class="mt-6 grid gap-4 md:grid-cols-3">
          <div v-for="group in stack" :key="group.title" class="game-container rounded-2xl p-6">
            <h3 class="font-display text-lg">
              {{ group.title }}
            </h3>
            <ul class="mt-4 space-y-2">
              <li v-for="item in group.items" :key="item" class="flex gap-2 text-[var(--gd-text-muted)]">
                <UIcon name="i-lucide-check" class="mt-1 size-4 shrink-0 text-[var(--gd-link)]" />
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Closing call to action -->
      <section class="game-container mt-16 flex flex-wrap items-center justify-between gap-6 rounded-2xl p-8">
        <div>
          <h2 class="font-display text-xl">
            Ready to play?
          </h2>
          <p class="mt-2 text-[var(--gd-text-muted)]">
            Pick a game, or say hi on the forum first.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <UButton to="/games" color="primary" icon="i-lucide-gamepad-2">
            Browse games
          </UButton>
          <UButton to="/forum" color="neutral" variant="ghost" icon="i-lucide-message-square">
            Visit the forum
          </UButton>
        </div>
      </section>
    </UContainer>
  </div>
</template>
