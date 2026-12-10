<script setup lang="ts">
// The three newest forum posts, straight from the GameDock API.
interface BackendPost {
  postId: number
  title: string
  content: string
  createdAt: string
  userId: number
}

const api = useApi()
const posts = ref<BackendPost[]>([])
const state = ref<'loading' | 'ok' | 'error'>('loading')

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function ago(iso: string) {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60000)
  if (Math.abs(minutes) < 60) return rtf.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour')
  return rtf.format(Math.round(hours / 24), 'day')
}

onMounted(async () => {
  try {
    const all = await api<BackendPost[]>('/posts')
    posts.value = [...all]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3)
    state.value = 'ok'
  } catch {
    state.value = 'error'
  }
})
</script>

<template>
  <section class="border-t border-[var(--gd-border)] py-20">
    <UContainer>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="font-display text-3xl sm:text-4xl">
            From the forum
          </h2>
          <p class="mt-2 text-[var(--gd-text-muted)]">
            Tips, bug reports and opinions from players.
          </p>
        </div>
        <NuxtLink to="/forum" class="home-link gd-focus text-lg font-bold">
          Go to the forum
        </NuxtLink>
      </div>

      <p v-if="state === 'loading'" class="mt-8 text-[var(--gd-text-muted)]">
        Loading posts…
      </p>

      <p v-else-if="state === 'error'" class="mt-8 text-[var(--gd-text-muted)]">
        The forum could not be loaded. Try again in a moment.
      </p>

      <div v-else-if="!posts.length" class="empty mt-8 rounded-xl p-8">
        <p class="font-display text-xl">
          No posts yet
        </p>
        <p class="mt-2 max-w-[50ch] text-[var(--gd-text-muted)]">
          Played one of the games? Be the first to share what you think.
        </p>
        <NuxtLink to="/forum" class="post-btn gd-focus mt-5 inline-block rounded-full px-5 py-2.5 font-bold">
          Write the first post
        </NuxtLink>
      </div>

      <ul v-else class="mt-8 grid gap-4 md:grid-cols-3">
        <li v-for="post in posts" :key="post.postId">
          <NuxtLink to="/forum" class="post gd-focus gd-lift flex h-full flex-col rounded-xl p-5">
            <p class="line-clamp-4 text-[1.05rem] leading-relaxed">
              {{ post.content }}
            </p>
            <p class="mt-auto pt-4 text-sm text-[var(--gd-text-muted)]">
              User {{ post.userId }}, {{ ago(post.createdAt) }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </UContainer>
  </section>
</template>

<style scoped>
.post,
.empty {
  background: var(--gd-bg-raised);
  box-shadow: 0 0 0 2px var(--gd-border);
}

.post:hover {
  box-shadow: 0 0 0 2px var(--gd-link);
}

.post-btn {
  background: var(--gd-accent);
  color: var(--gd-on-accent);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.25);
}

.home-link {
  color: var(--gd-link);
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}
</style>
