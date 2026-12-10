<script setup lang="ts">
// The "player card" at the top of every profile, yours or someone else's.
import type { PlayerProfile } from '~/types/profile'

const props = defineProps<{
  user: Pick<PlayerProfile, 'username' | 'avatar' | 'bio' | 'memberSince'>
  /** Show the edit button (only on your own profile) */
  editable?: boolean
}>()

const memberSince = computed(() => {
  const date = new Date(props.user.memberSince)
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(date)
})
</script>

<template>
  <section class="card relative mt-12 overflow-hidden rounded-2xl">
    <!-- Marquee strip across the top, like the cabinet -->
    <div class="strip h-20 sm:h-24" aria-hidden="true" />

    <div class="flex flex-col gap-6 px-6 pb-8 sm:flex-row sm:items-end sm:px-8">
      <UAvatar
        :src="user.avatar"
        :alt="user.username"
        size="3xl"
        class="-mt-12 shrink-0 self-start ring-4 ring-[var(--gd-bg-raised)] sm:-mt-14"
      />

      <div class="min-w-0 flex-1">
        <h1 class="font-display text-[clamp(1.8rem,4vw,2.75rem)] leading-none break-words">
          {{ user.username }}
        </h1>
        <p v-if="memberSince" class="mt-2 text-sm text-muted">
          Member since {{ memberSince }}
        </p>
        <p class="mt-3 max-w-[60ch] leading-relaxed" :class="user.bio ? '' : 'text-muted'">
          {{ user.bio || 'No bio yet.' }}
        </p>
      </div>

      <UButton
        v-if="editable"
        to="/settings"
        icon="i-lucide-pencil"
        color="neutral"
        variant="outline"
        class="self-start rounded-full px-4 font-bold sm:self-end"
      >
        Edit profile
      </UButton>
    </div>
  </section>
</template>

<style scoped>
.card {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.strip {
  background:
    repeating-linear-gradient(90deg, rgb(0 0 0 / 0.12) 0 2px, transparent 2px 22px),
    linear-gradient(90deg, var(--gd-accent-lo), var(--gd-accent), var(--gd-accent-hi));
}
</style>
