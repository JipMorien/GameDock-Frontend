<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

interface BackendProfile {
  profileId: number
  userName: string
  userId: number
  bio: string
  avatarId: number
  createdAt: string
}

const colorMode = useColorMode()
const api = useApi()

const isLoggedIn = ref(false)
const loginModalOpen = ref(false)
const registerModalOpen = ref(false)
const profile = ref<BackendProfile | null>(null)

const avatarUrl = computed(() => {
  return `/avatars/avatar-${profile.value?.avatarId ?? 1}.webp`
})

const navItems = computed<NavigationMenuItem[]>(() => [
  { label: 'Games', to: '/games', icon: 'i-lucide-joystick' },
  { label: 'Forum', to: '/forum', icon: 'i-lucide-message-square' },
  { label: 'Leaderboard', to: '/leaderboard', icon: 'i-lucide-trophy' },
  { label: 'Friends', to: '/friends', icon: 'i-lucide-users' },
  { label: 'Statistics', to: '/statistics', icon: 'i-lucide-bar-chart-3' },
  { label: 'About', to: '/about', icon: 'i-lucide-info' },
])

async function loadProfile() {
  if (!localStorage.getItem('token')) return

  try {
    profile.value = await api<BackendProfile>('/profiles/me')
    isLoggedIn.value = true
  } catch (error) {
    console.error('LOAD PROFILE FAILED', error)

    // tijdelijk NIET uitloggen
    profile.value = null
    isLoggedIn.value = true
  }
}

async function handleAuthSuccess() {
  isLoggedIn.value = true
  loginModalOpen.value = false
  registerModalOpen.value = false
  await loadProfile()
}

async function logout() {
  localStorage.removeItem('token')
  isLoggedIn.value = false
  profile.value = null

  await navigateTo('/')
}

onMounted(async () => {
  colorMode.preference = 'dark'
  isLoggedIn.value = !!localStorage.getItem('token')

  await loadProfile()

  window.addEventListener('profile-updated', loadProfile)
})

onBeforeUnmount(() => {
  window.removeEventListener('profile-updated', loadProfile)
})

const userMenuItems = [
  [
    { label: 'Profile', icon: 'i-lucide-user', to: '/profile' },
    { label: 'Settings', icon: 'i-lucide-settings', to: '/settings' },
  ],
  [
    { label: 'Sign out', icon: 'i-lucide-log-out', onSelect: logout },
  ],
]
</script>

<template>
  <div>
    <UHeader class="site-header border-b-0 bg-[var(--gd-bg-deep)]/90 backdrop-blur">
      <!-- UHeader already wraps the title in a link to "/"; a second link
           inside it is invalid HTML and breaks hydration. -->
      <template #title>
        <span class="logo flex items-center gap-2.5 rounded-md">
          <span class="logo-coin" aria-hidden="true" />
          <span class="font-display text-xl text-[var(--gd-accent)]">
            GameDock
          </span>
        </span>
      </template>

      <UNavigationMenu :items="navItems" class="hidden lg:flex" />

      <template #right>
        <ClientOnly>
          <template v-if="isLoggedIn">
            <UDropdownMenu :items="userMenuItems">
              <UButton variant="ghost" class="p-0">
                <UAvatar
                    :src="avatarUrl"
                    :alt="profile?.userName ?? 'Player Avatar'"
                    size="sm"
                    class="ring-2 ring-[var(--gd-accent)]"
                />
              </UButton>
            </UDropdownMenu>
          </template>

          <template v-else>
            <UButton
                label="Sign in"
                color="neutral"
                variant="ghost"
                class="font-bold"
                @click="loginModalOpen = true"
            />

            <UButton
                label="Join"
                class="join-btn rounded-full px-4 font-bold text-[var(--gd-bg-deep)]"
                @click="registerModalOpen = true"
            />
          </template>
        </ClientOnly>
      </template>

      <template #body>
        <UNavigationMenu
            :items="navItems"
            orientation="vertical"
            class="-mx-2.5"
        />
      </template>
    </UHeader>

    <UMain class="min-h-screen bg-[var(--gd-bg)]">
      <slot />
    </UMain>

    <UFooter class="border-t border-[var(--ui-border)] bg-[var(--gd-bg-deep)]">
      <template #left>
        <p class="text-sm text-[var(--gd-text-muted)]">
          &copy; {{ new Date().getFullYear() }} GameDock. All rights reserved.
        </p>
      </template>

      <template #right>
        <div class="flex items-center gap-2">
          <UButton
              icon="i-simple-icons-github"
              color="neutral"
              variant="ghost"
              to="https://github.com"
              target="_blank"
          />

          <UButton
              icon="i-simple-icons-discord"
              color="neutral"
              variant="ghost"
              to="https://discord.com"
              target="_blank"
          />
        </div>
      </template>
    </UFooter>

    <UModal
        v-model:open="loginModalOpen"
        title="Welcome back"
        description="Sign in to post on the forum, add friends and see your statistics."
        :ui="{ title: 'font-display text-xl', description: 'text-[var(--gd-text-muted)]' }"
    >
      <template #body>
        <!-- Lazy: the form (and zod) only load when the modal opens -->
        <LazyLoginForm
            @success="handleAuthSuccess"
            @switch-to-register="loginModalOpen = false; registerModalOpen = true"
        />
      </template>
    </UModal>

    <UModal
        v-model:open="registerModalOpen"
        title="Create your account"
        description="Free, and all you need is an email address."
        :ui="{ title: 'font-display text-xl', description: 'text-[var(--gd-text-muted)]' }"
    >
      <template #body>
        <LazyRegisterForm
            @success="handleAuthSuccess"
            @switch-to-login="registerModalOpen = false; loginModalOpen = true"
        />
      </template>
    </UModal>
  </div>
</template>
<style scoped>
/* A thin gold "marquee" line under the header instead of a neon border */
.site-header {
  box-shadow: 0 1px 0 rgb(var(--gd-accent-rgb) / 0.35);
}

/* The logo mark: an arcade token */
.logo-coin {
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 999px;
  background: radial-gradient(circle at 35% 30%, var(--gd-accent-hi), var(--gd-accent) 55%, var(--gd-accent-lo));
  box-shadow: inset 0 0 0 3px rgb(var(--gd-bg-deep-rgb) / 0.35);
}

.join-btn {
  background: var(--gd-accent);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.25);
}

.join-btn:hover {
  background: var(--gd-accent-hi);
}

/* Nuxt UI navigation: cream text, gold for the page you are on */
:deep(nav a) {
  color: var(--gd-text-muted);
}

:deep(nav a:hover),
:deep(nav a[aria-current='page']) {
  color: var(--gd-accent);
}
</style>
