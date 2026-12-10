<script setup lang="ts">
// The same page heading on every page: a title, an optional line under it,
// and room on the right for page actions.
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <header class="flex flex-wrap items-end justify-between gap-6 pt-12 pb-10 lg:pt-16">
    <div>
      <h1 class="font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1.04]">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="mt-3 max-w-[55ch] text-lg leading-relaxed text-[var(--gd-text-muted)]"
      >
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-3">
      <slot />
    </div>
  </header>
</template>
