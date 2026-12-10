<script setup lang="ts">
import { z } from 'zod'
import { onMounted, onUnmounted } from 'vue'

definePageMeta({
  title: 'Forum',
})

const {
  posts,
  pending,
  error,
  addPost,
  addReply,
  toggleLike,
  toggleCommentLike,
  addRealtimePost,
  deletePost,
} = await useForum()

const { connect, disconnect } = useForumHub((post) => {
  addRealtimePost(post)
})

const postSchema = z.object({
  content: z.string().min(1, 'Post cannot be empty').max(500, 'Post cannot exceed 500 characters'),
})


const newPostContent = ref('')

const newPostState = computed(() => ({
  content: newPostContent.value,
}))

const characterCount = computed(() => newPostContent.value.length)

const replyState = reactive<{ [key: number]: string }>({})

const isPosting = ref(false)
const replyingTo = ref<number | null>(null)

const characterCountClass = computed(() => {
  if (characterCount.value > 450) return 'text-[var(--gd-accent)]'
  if (characterCount.value > 400) return 'text-[var(--gd-accent-hi)]'
  return 'text-muted'
})

async function onSubmitPost() {
  isPosting.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  await addPost(newPostContent.value)

  newPostContent.value = ''
  isPosting.value = false
}

async function submitReply(postId: number) {
  const content = replyState[postId]

  if (!content || content.length === 0 || content.length > 500) return

  await new Promise(resolve => setTimeout(resolve, 300))

  addReply(postId, content)

  replyState[postId] = ''
  replyingTo.value = null
}

async function onDeletePost(postId: number) {
  if (!confirm('Delete this post?')) return

  await deletePost(postId)
}

onMounted(async () => {
  await connect()
})

onUnmounted(async () => {
  await disconnect()
})
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-3xl">
      <PageHeader
        title="Forum"
        description="Share tips, report bugs and tell developers what you think of their games."
      />

      <!-- New Post Form -->
      <div class="game-container rounded-2xl p-6 mb-10">
        <h2 class="font-display text-xl mb-4">Write a post</h2>
        <UForm :schema="postSchema" :state="newPostState" @submit="onSubmitPost">
          <UFormField name="content">
            <UTextarea
                v-model="newPostContent"
                placeholder="Share your thoughts, tips, or questions with the community."
                :rows="4"
            />
          </UFormField>
          <div class="flex items-center justify-between mt-3">
            <span :class="['text-sm tabular-nums', characterCountClass]">
              {{ characterCount }}/500 characters
            </span>
            <UButton
                type="submit"
                :loading="isPosting"
                :disabled="!newPostContent.trim() || newPostContent.length > 500"
              class="rounded-full px-5 font-bold"
            >
              Post
            </UButton>
          </div>
        </UForm>
      </div>

      <p v-if="pending" class="mb-4 text-muted">
        Loading posts…
      </p>

      <p v-if="error" class="mb-4 text-[var(--gd-accent-hi)]">
        The posts could not be loaded. Refresh the page to try again.
      </p>

      <div
        v-if="!pending && !error && posts.length === 0"
        class="game-container rounded-2xl p-8"
      >
        <p class="font-display text-xl">No posts yet</p>
        <p class="mt-2 text-muted">Start the first conversation with the form above.</p>
      </div>

      <!-- Posts List: new posts (yours, or live from others) slide in,
           and the rest glide down to make room. -->
      <TransitionGroup tag="div" name="post" class="space-y-6">
        <div
          v-for="post in posts"
          :key="post.id"
          class="game-container rounded-2xl p-6"
        >
          <!-- Post Header -->
          <div class="flex items-start gap-4 mb-4">
            <NuxtLink :to="`/profile/${post.author.username}`">
              <UAvatar
                :src="post.author.avatar"
                :alt="post.author.username"
                size="md"
                class="ring-2 ring-[var(--gd-link)]"
              />
            </NuxtLink>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <NuxtLink :to="`/profile/${post.author.username}`" class="text-base text-[var(--gd-text)] hover:text-[var(--gd-link)] transition-colors">
                  {{ post.author.username }}
                </NuxtLink>
                <UBadge variant="subtle" size="sm" class="font-bold">
                  Level {{ post.author.level }}
                </UBadge>
              </div>
              <p class="text-sm text-muted">{{ post.createdAt }}</p>
            </div>
          </div>

          <!-- Post Content -->
          <p class="text-base text-[var(--gd-text)] mb-4 whitespace-pre-wrap">{{ post.content }}</p>

          <!-- Post Actions -->
          <div class="flex items-center gap-4 mb-4">
            <UButton
                variant="ghost"
                size="sm"
                :class="post.liked ? 'text-[var(--gd-accent)]' : 'text-muted'"
                @click="toggleLike(post)"
            >
              <UIcon
                  :name="post.liked ? 'i-lucide-heart' : 'i-lucide-heart'"
                  class="size-4 mr-1"
                  :class="{ 'gd-pop': post.liked }"
              />
              <span class="">{{ post.likes }}</span>
            </UButton>

            <UButton
                variant="ghost"
                size="sm"
                class="text-muted"
                @click="replyingTo = replyingTo === post.id ? null : post.id"
            >
              <UIcon
                  name="i-lucide-message-circle"
                  class="size-4 mr-1"
              />
              <span class="">{{ post.comments.length }}</span>
            </UButton>

            <UButton
                variant="ghost"
                size="sm"
                class="text-[var(--gd-accent-hi)]"
                @click="onDeletePost(post.id)"
            >
              <UIcon
                  name="i-lucide-trash-2"
                  class="size-4 mr-1"
              />
              <span class="">Delete</span>
            </UButton>
          </div>
          <!-- Comments -->
          <div v-if="post.comments.length > 0" class="border-t border-[var(--gd-link)]/10 pt-4 space-y-4">
            <div
              v-for="comment in post.comments"
              :key="comment.id"
              class="flex gap-3 pl-4 border-l-2 border-[var(--gd-link)]/20"
            >
              <NuxtLink :to="`/profile/${comment.author.username}`">
                <UAvatar
                  :src="comment.author.avatar"
                  :alt="comment.author.username"
                  size="sm"
                  class="ring-1 ring-[var(--gd-link)]/50"
                />
              </NuxtLink>
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <NuxtLink :to="`/profile/${comment.author.username}`" class="text-sm text-[var(--gd-text)] hover:text-[var(--gd-link)]">
                    {{ comment.author.username }}
                  </NuxtLink>
                  <span class="text-xs text-muted">{{ comment.createdAt }}</span>
                </div>
                <p class="text-sm text-muted mb-2">{{ comment.content }}</p>
                <UButton
                  variant="ghost"
                  size="xs"
                  :class="comment.liked ? 'text-[var(--gd-accent)]' : 'text-muted'"
                  @click="toggleCommentLike(comment)"
                >
                  <UIcon name="i-lucide-heart" class="size-3 mr-1" :class="{ 'gd-pop': comment.liked }" />
                  <span class="text-xs">{{ comment.likes }}</span>
                </UButton>
              </div>
            </div>
          </div>

          <!-- Reply Form -->
          <div v-if="replyingTo === post.id" class="mt-4 pt-4 border-t border-[var(--gd-link)]/10">
            <div class="flex gap-3">
              <UAvatar src="/placeholder-user.jpg" alt="You" size="sm" />
              <div class="flex-1">
                <UTextarea
                    v-model:model-value="replyState[post.id]"
                    placeholder="Write a comment..."
                    :rows="2"
                    class="mb-2"
                />
                <div class="flex items-center justify-between">
                  <span class="text-xs text-muted">
                    {{ (replyState[post.id]?.length || 0) }}/500
                  </span>
                  <div class="flex gap-2">
                    <UButton
                      variant="ghost"
                      size="sm"
                      class=""
                      @click="replyingTo = null"
                    >
                      Cancel
                    </UButton>
                    <UButton
                      size="sm"
                      :disabled="!replyState[post.id] || (replyState[post.id]?.length ?? 0) > 500"
                      class="rounded-full px-4 font-bold"
                      @click="submitReply(post.id)"
                    >
                      Reply
                    </UButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TransitionGroup>

    </UContainer>
  </div>
</template>

<style scoped>
/* New posts slide in from above; deleted ones fade out; the rest glide. */
.post-enter-active {
  transition: opacity 450ms var(--ease-out-expo), transform 550ms var(--ease-out-expo);
}

.post-leave-active {
  transition: opacity 200ms ease-in, transform 200ms ease-in;
}

.post-enter-from {
  opacity: 0;
  transform: translateY(-16px) scale(0.98);
}

.post-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

.post-move {
  transition: transform 500ms var(--ease-out-expo);
}

@media (prefers-reduced-motion: reduce) {
  .post-enter-active,
  .post-leave-active,
  .post-move {
    transition: none;
  }
}
</style>
