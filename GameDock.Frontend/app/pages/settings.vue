<script setup lang="ts">
import { z } from 'zod'

definePageMeta({
  title: 'Settings',
})

interface BackendProfile {
  profileId: number
  userName: string
  userId: number
  bio: string
  avatarId: number
  createdAt: string
}

const api = useApi()
const toast = useToast()

const isSavingProfile = ref(false)
const avatars = [1, 2, 3, 4, 5]

const profileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username cannot be longer than 20 characters'),
  bio: z.string().max(250, 'Bio cannot be longer than 250 characters'),
  avatarId: z.number().min(1).max(5),
})

const profileState = reactive({
  username: '',
  bio: '',
  avatarId: 1,
})

// /profiles/me needs the login token, which only exists in the browser,
// so don't fetch during server rendering.
const { data: profileData, status, error } = await useAsyncData<BackendProfile>(
    'settings-profile',
    () => api<BackendProfile>('/profiles/me'),
    { server: false })

const pending = computed(() => status.value === 'idle' || status.value === 'pending')

// After a full page load the data arrives after setup, so fill the form when it does.
watch(profileData, (profile) => {
  if (!profile) return
  profileState.username = profile.userName
  profileState.bio = profile.bio ?? ''
  profileState.avatarId = profile.avatarId
}, { immediate: true })

async function onSaveProfile() {
  isSavingProfile.value = true

  try {
    await api('/profiles/me', {
      method: 'PUT',
      body: {
        userName: profileState.username,
        bio: profileState.bio,
        avatarId: profileState.avatarId,
      },
    })
    
    window.dispatchEvent(new Event('profile-updated'))

    await refreshNuxtData('profile')
    await refreshNuxtData('settings-profile')

    toast.add({
      title: 'Profile updated',
      description: 'Your profile has been saved successfully.',
      icon: 'i-lucide-check-circle',
      color: 'success',
    })

    await navigateTo('/profile')
  
  } catch {
    toast.add({
      title: 'Update failed',
      description: 'Could not save your profile.',
      icon: 'i-lucide-alert-circle',
      color: 'error',
    })
  } finally {
    isSavingProfile.value = false
  }
}
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-4xl">
      <PageHeader
        title="Settings"
        description="Pick your avatar, name and bio. This is what other players see on your profile and next to your forum posts."
      />

      <p v-if="pending" class="text-muted">
        Loading your settings…
      </p>

      <div v-else-if="error" class="game-container rounded-2xl p-6">
        <p class="text-[var(--gd-accent-hi)]">
          Your profile could not be loaded.
        </p>
        <p class="mt-2 text-[var(--gd-text-muted)]">
          Sign in again or refresh the page.
        </p>
      </div>

      <UForm
        v-else
        :schema="profileSchema"
        :state="profileState"
        class="grid gap-6 lg:grid-cols-[17rem_1fr]"
        @submit="onSaveProfile"
      >
        <!-- Live preview of how the profile looks to others -->
        <aside class="game-container h-fit rounded-2xl p-6 text-center lg:sticky lg:top-24">
          <p class="text-sm text-[var(--gd-text-muted)]">
            Preview
          </p>
          <UAvatar
            :src="`/avatars/avatar-${profileState.avatarId}.png`"
            :alt="profileState.username"
            size="3xl"
            class="mx-auto mt-4 ring-4 ring-[var(--gd-accent)]"
          />
          <p class="mt-4 font-display text-xl break-words">
            {{ profileState.username || 'Your name' }}
          </p>
          <p class="mt-2 text-sm leading-relaxed break-words text-[var(--gd-text-muted)]">
            {{ profileState.bio || 'No bio yet.' }}
          </p>
        </aside>

        <div class="space-y-6">
          <section class="game-container rounded-2xl p-6">
            <h2 class="font-display text-lg">
              Avatar
            </h2>
            <p class="mt-1 text-sm text-[var(--gd-text-muted)]">
              Choose one of the available avatars.
            </p>

            <div class="mt-4 flex flex-wrap gap-3" role="radiogroup" aria-label="Avatar">
              <button
                v-for="avatar in avatars"
                :key="avatar"
                type="button"
                role="radio"
                :aria-checked="profileState.avatarId === avatar"
                :aria-label="`Avatar ${avatar}`"
                class="gd-focus rounded-full p-1 transition-[opacity,box-shadow] duration-150"
                :class="profileState.avatarId === avatar
                  ? 'shadow-[0_0_0_3px_var(--gd-accent)]'
                  : 'opacity-60 hover:opacity-100'"
                @click="profileState.avatarId = avatar"
              >
                <img
                  :src="`/avatars/avatar-${avatar}.png`"
                  alt=""
                  class="h-14 w-14 rounded-full object-cover"
                >
              </button>
            </div>
          </section>

          <section class="game-container space-y-5 rounded-2xl p-6">
            <h2 class="font-display text-lg">
              About you
            </h2>

            <UFormField name="username" label="Username" help="3 to 20 characters.">
              <UInput
                v-model="profileState.username"
                placeholder="Your username"
                class="w-full"
              />
            </UFormField>

            <UFormField name="bio" label="Bio">
              <template #hint>
                <span
                  class="text-xs tabular-nums"
                  :class="profileState.bio.length > 250 ? 'text-[var(--gd-accent-hi)]' : 'text-[var(--gd-text-muted)]'"
                >
                  {{ profileState.bio.length }} / 250
                </span>
              </template>
              <UTextarea
                v-model="profileState.bio"
                placeholder="Tell other players something about yourself"
                :rows="5"
                class="w-full"
              />
            </UFormField>
          </section>

          <div class="flex justify-end gap-3">
            <UButton color="neutral" variant="ghost" to="/profile">
              Cancel
            </UButton>
            <UButton type="submit" color="primary" :loading="isSavingProfile">
              Save profile
            </UButton>
          </div>
        </div>
      </UForm>
    </UContainer>
  </div>
</template>