<script setup lang="ts">
definePageMeta({
  title: 'Profile',
})

const {
  user,
  pending,
  error,
} = useProfile()
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-5xl">
      <p v-if="pending" class="pt-16 text-muted">
        Loading your profile…
      </p>

      <p v-else-if="error" class="pt-16 text-[var(--gd-accent-hi)]">
        Your profile could not be loaded. Sign in again or refresh the page.
      </p>

      <template v-else>
        <ProfileCard :user="user" editable />
        <ProfileStats :user-id="user.userId" own />
      </template>
    </UContainer>
  </div>
</template>
