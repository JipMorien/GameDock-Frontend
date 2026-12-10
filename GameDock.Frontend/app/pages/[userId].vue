<script setup lang="ts">
const route = useRoute()
const userId = Number(route.params.userId)

const {
  user,
  pending,
  error,
} = useProfile(userId)
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-5xl">
      <p v-if="pending" class="pt-16 text-muted">
        Loading profile…
      </p>

      <p v-else-if="error" class="pt-16 text-[var(--gd-accent-hi)]">
        This profile could not be loaded. The player may not exist.
      </p>

      <template v-else>
        <ProfileCard :user="user" />
        <ProfileStats :user-id="user.userId" />
      </template>
    </UContainer>
  </div>
</template>
