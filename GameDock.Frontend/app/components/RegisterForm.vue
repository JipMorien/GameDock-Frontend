<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const emit = defineEmits<{
  success: []
  switchToLogin: []
}>()

const { register } = useAuth()

const schema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username must be at most 20 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords don\'t match',
  path: ['confirmPassword'],
})

type Schema = z.output<typeof schema>

const state = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const loading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)

// Live checklist under the password field, so the rules are visible before submitting.
const passwordRules = computed(() => [
  { label: 'At least 8 characters', met: state.password.length >= 8 },
  { label: 'One uppercase letter', met: /[A-Z]/.test(state.password) },
])

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const apiError = error as {
      data?: {
        message?: string
      } | string
      message?: string
    }

    if (typeof apiError.data === 'string') return apiError.data
    if (apiError.data?.message) return apiError.data.message
    if (apiError.message) return apiError.message
  }

  return 'Your account could not be created. Try again in a moment.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = ''

  try {
    await register(event.data.username, event.data.email, event.data.password)
    emit('success')
  } catch (error: unknown) {
    console.error(error)

    errorMessage.value = getErrorMessage(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="space-y-5" @submit="onSubmit">
    <UFormField name="username" label="Username" help="3 to 20 characters. Other players see this name.">
      <UInput
        v-model="state.username"
        autocomplete="username"
        placeholder="Pick a name"
        icon="i-lucide-user"
        class="w-full"
      />
    </UFormField>

    <UFormField name="email" label="Email">
      <UInput
        v-model="state.email"
        type="email"
        autocomplete="email"
        placeholder="you@example.com"
        icon="i-lucide-mail"
        class="w-full"
      />
    </UFormField>

    <UFormField name="password" label="Password">
      <UInput
        v-model="state.password"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="new-password"
        placeholder="Create a password"
        icon="i-lucide-lock"
        class="w-full"
        :ui="{ trailing: 'pe-1' }"
      >
        <template #trailing>
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          />
        </template>
      </UInput>
      <ul class="mt-2 space-y-1 text-sm">
        <li
          v-for="rule in passwordRules"
          :key="rule.label"
          class="flex items-center gap-2"
          :class="rule.met ? 'text-[var(--gd-live)]' : 'text-[var(--gd-text-muted)]'"
        >
          <UIcon :name="rule.met ? 'i-lucide-check' : 'i-lucide-circle'" class="size-3.5 shrink-0" />
          {{ rule.label }}
          <span class="sr-only">{{ rule.met ? '(done)' : '(not yet)' }}</span>
        </li>
      </ul>
    </UFormField>

    <UFormField name="confirmPassword" label="Repeat password">
      <UInput
        v-model="state.confirmPassword"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="new-password"
        placeholder="Type it again"
        icon="i-lucide-lock"
        class="w-full"
      />
    </UFormField>

    <p
      v-if="errorMessage"
      role="alert"
      class="rounded-xl bg-[var(--gd-bg-deep)] px-4 py-3 text-sm text-[var(--gd-accent-hi)]"
    >
      {{ errorMessage }}
    </p>

    <UButton type="submit" color="primary" size="lg" block :loading="loading">
      Create account
    </UButton>

    <p class="text-center text-sm text-[var(--gd-text-muted)]">
      Already have an account?
      <button
        type="button"
        class="gd-focus font-semibold text-[var(--gd-link)] hover:underline"
        @click="emit('switchToLogin')"
      >
        Sign in
      </button>
    </p>
  </UForm>
</template>
