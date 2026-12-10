<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const emit = defineEmits<{
  success: []
  switchToRegister: []
}>()

const { login } = useAuth()

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type Schema = z.output<typeof schema>

const state = reactive({
  email: '',
  password: '',
})

const loading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = ''

  try {
    await login(event.data.email, event.data.password)
    emit('success')
  } catch {
    errorMessage.value = 'That email and password don\'t match. Check them and try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="space-y-5" @submit="onSubmit">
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
        autocomplete="current-password"
        placeholder="Your password"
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
    </UFormField>

    <p
      v-if="errorMessage"
      role="alert"
      class="rounded-xl bg-[var(--gd-bg-deep)] px-4 py-3 text-sm text-[var(--gd-accent-hi)]"
    >
      {{ errorMessage }}
    </p>

    <UButton type="submit" color="primary" size="lg" block :loading="loading">
      Sign in
    </UButton>

    <p class="text-center text-sm text-[var(--gd-text-muted)]">
      New to GameDock?
      <button
        type="button"
        class="gd-focus font-semibold text-[var(--gd-link)] hover:underline"
        @click="emit('switchToRegister')"
      >
        Create an account
      </button>
    </p>
  </UForm>
</template>
