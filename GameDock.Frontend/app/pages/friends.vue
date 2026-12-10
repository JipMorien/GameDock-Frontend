<script setup lang="ts">
definePageMeta({
  title: 'Friends',
})

interface FriendRequest {
  senderUserId: number
  senderUserName: string
  receiverUserId: number
  receiverUserName: string
}

type Tab = 'friends' | 'incoming' | 'outgoing'

const {
  friends,
  incomingRequests,
  outgoingRequests,
  friendsPending,
  incomingPending,
  outgoingPending,
  friendsError,
  incomingError,
  outgoingError,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  deleteFriendRequest,
} = useFriends()

const { user: authUser } = useAuth()
const toast = useToast()

const activeTab = ref<Tab>('friends')
const receiverUserName = ref('')
const isSending = ref(false)

const tabs = computed(() => [
  { id: 'friends' as Tab, label: 'Friends', count: friends.value?.length ?? 0 },
  { id: 'incoming' as Tab, label: 'Incoming', count: incomingRequests.value?.length ?? 0 },
  { id: 'outgoing' as Tab, label: 'Sent', count: outgoingRequests.value?.length ?? 0 },
])

function getOtherUserName(friend: FriendRequest) {
  return friend.senderUserId === authUser.value?.gameDockUserId
      ? friend.receiverUserName
      : friend.senderUserName
}

function getOtherUserId(friend: FriendRequest) {
  return friend.senderUserId === authUser.value?.gameDockUserId
      ? friend.receiverUserId
      : friend.senderUserId
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}

async function onSendFriendRequest() {
  const name = receiverUserName.value.trim()
  if (!name || isSending.value) return

  isSending.value = true
  try {
    await sendFriendRequest(name)
    receiverUserName.value = ''
    activeTab.value = 'outgoing'
    toast.add({
      title: 'Request sent',
      description: `${name} will see your request under Incoming.`,
      icon: 'i-lucide-check-circle',
      color: 'success',
    })
  } catch {
    toast.add({
      title: 'Request not sent',
      description: `Check that "${name}" is spelled right and that you haven't already sent them a request.`,
      icon: 'i-lucide-alert-circle',
      color: 'error',
    })
  } finally {
    isSending.value = false
  }
}

// Accept, decline, cancel and remove all share the same error handling.
async function runAction(action: () => Promise<void>, failMessage: string) {
  try {
    await action()
  } catch {
    toast.add({ title: failMessage, icon: 'i-lucide-alert-circle', color: 'error' })
  }
}
</script>

<template>
  <div class="min-h-screen pb-24 text-[var(--gd-text)]">
    <UContainer class="max-w-3xl">
      <PageHeader
        title="Friends"
        description="Add players you meet in the forum or on the leaderboard, and keep track of requests."
      />

      <!-- Add a friend -->
      <form class="game-container rounded-2xl p-6" @submit.prevent="onSendFriendRequest">
        <label for="friend-username" class="font-display text-lg">
          Add a friend
        </label>
        <p class="mt-1 text-sm text-[var(--gd-text-muted)]">
          Type their exact username.
        </p>
        <div class="mt-4 flex flex-col gap-3 sm:flex-row">
          <UInput
            id="friend-username"
            v-model="receiverUserName"
            placeholder="Username"
            autocomplete="off"
            class="flex-1"
          />
          <UButton
            type="submit"
            icon="i-lucide-user-plus"
            color="primary"
            :loading="isSending"
            :disabled="!receiverUserName.trim()"
          >
            Send request
          </UButton>
        </div>
      </form>

      <!-- Tabs -->
      <div
        class="mt-10 flex gap-1 rounded-xl bg-[var(--gd-bg-deep)] p-1 shadow-[0_0_0_2px_var(--gd-border)]"
        role="tablist"
        aria-label="Friends and requests"
      >
        <button
          v-for="tab in tabs"
          :id="`tab-${tab.id}`"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          aria-controls="friends-panel"
          class="gd-focus flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
          :class="activeTab === tab.id
            ? 'bg-[var(--gd-bg-raised)] text-[var(--gd-text)]'
            : 'text-[var(--gd-text-muted)] hover:text-[var(--gd-text)]'"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
          <span
            class="min-w-6 rounded-full px-1.5 text-xs tabular-nums"
            :class="tab.id === 'incoming' && tab.count > 0
              ? 'bg-[var(--gd-accent)] text-[var(--gd-on-accent)]'
              : 'bg-[var(--gd-bg-deep)]'"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>

      <div id="friends-panel" role="tabpanel" :aria-labelledby="`tab-${activeTab}`" class="mt-6">
        <!-- Friends -->
        <template v-if="activeTab === 'friends'">
          <p v-if="friendsPending" class="text-muted">
            Loading friends…
          </p>
          <p v-else-if="friendsError" class="text-[var(--gd-accent-hi)]">
            Your friends could not be loaded. Refresh the page to try again.
          </p>
          <ul v-else-if="friends.length > 0" class="space-y-3">
            <li
              v-for="friend in friends"
              :key="friend.friendRequestId"
              class="game-container flex items-center gap-4 rounded-2xl p-4"
            >
              <span class="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--gd-bg-deep)] font-display">
                {{ getOtherUserName(friend).charAt(0).toUpperCase() }}
              </span>
              <div class="min-w-0 flex-1">
                <NuxtLink
                  :to="`/${getOtherUserId(friend)}`"
                  class="gd-focus block truncate font-semibold hover:text-[var(--gd-link)]"
                >
                  {{ getOtherUserName(friend) }}
                </NuxtLink>
                <p class="text-sm text-[var(--gd-text-muted)]">
                  Friends since {{ formatDate(friend.createdAt) }}
                </p>
              </div>
              <UButton
                icon="i-lucide-user-minus"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="`Remove ${getOtherUserName(friend)} as friend`"
                @click="runAction(() => deleteFriendRequest(friend.friendRequestId), 'Could not remove friend')"
              />
            </li>
          </ul>
          <UEmpty
            v-else
            icon="i-lucide-users"
            title="No friends yet"
            description="Send a request with the form above. Once they accept, they show up here."
            class="py-12"
          />
        </template>

        <!-- Incoming requests -->
        <template v-else-if="activeTab === 'incoming'">
          <p v-if="incomingPending" class="text-muted">
            Loading requests…
          </p>
          <p v-else-if="incomingError" class="text-[var(--gd-accent-hi)]">
            Incoming requests could not be loaded. Refresh the page to try again.
          </p>
          <ul v-else-if="incomingRequests.length > 0" class="space-y-3">
            <li
              v-for="request in incomingRequests"
              :key="request.friendRequestId"
              class="game-container flex flex-wrap items-center gap-4 rounded-2xl p-4"
            >
              <div class="min-w-0 flex-1">
                <NuxtLink
                  :to="`/${request.senderUserId}`"
                  class="gd-focus block truncate font-semibold hover:text-[var(--gd-link)]"
                >
                  {{ request.senderUserName }}
                </NuxtLink>
                <p class="text-sm text-[var(--gd-text-muted)]">
                  Wants to be friends · {{ formatDate(request.createdAt) }}
                </p>
              </div>
              <div class="flex gap-2">
                <UButton
                  icon="i-lucide-check"
                  color="primary"
                  size="sm"
                  @click="runAction(() => acceptFriendRequest(request.friendRequestId), 'Could not accept request')"
                >
                  Accept
                </UButton>
                <UButton
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  @click="runAction(() => rejectFriendRequest(request.friendRequestId), 'Could not decline request')"
                >
                  Decline
                </UButton>
              </div>
            </li>
          </ul>
          <UEmpty
            v-else
            icon="i-lucide-inbox"
            title="No incoming requests"
            description="When someone sends you a friend request, it shows up here."
            class="py-12"
          />
        </template>

        <!-- Sent requests -->
        <template v-else>
          <p v-if="outgoingPending" class="text-muted">
            Loading requests…
          </p>
          <p v-else-if="outgoingError" class="text-[var(--gd-accent-hi)]">
            Sent requests could not be loaded. Refresh the page to try again.
          </p>
          <ul v-else-if="outgoingRequests.length > 0" class="space-y-3">
            <li
              v-for="request in outgoingRequests"
              :key="request.friendRequestId"
              class="game-container flex items-center gap-4 rounded-2xl p-4"
            >
              <div class="min-w-0 flex-1">
                <NuxtLink
                  :to="`/${request.receiverUserId}`"
                  class="gd-focus block truncate font-semibold hover:text-[var(--gd-link)]"
                >
                  {{ request.receiverUserName }}
                </NuxtLink>
                <p class="text-sm text-[var(--gd-text-muted)]">
                  Waiting for an answer · sent {{ formatDate(request.createdAt) }}
                </p>
              </div>
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                @click="runAction(() => deleteFriendRequest(request.friendRequestId), 'Could not cancel request')"
              >
                Cancel
              </UButton>
            </li>
          </ul>
          <UEmpty
            v-else
            icon="i-lucide-send"
            title="No sent requests"
            description="Requests you send stay here until the other player answers."
            class="py-12"
          />
        </template>
      </div>
    </UContainer>
  </div>
</template>
