<script setup lang="ts">
// One number with its label, used on profiles and the statistics page.
defineProps<{
  label: string
  value: string | number
  icon?: string
}>()
</script>

<template>
  <div class="stat-card gd-lift flex items-center gap-4 rounded-2xl p-5">
    <span v-if="icon" class="icon grid size-11 shrink-0 place-items-center rounded-xl">
      <UIcon :name="icon" class="size-5" />
    </span>
    <div class="min-w-0">
      <p class="text-sm text-muted">
        {{ label }}
      </p>
      <p class="font-display text-2xl leading-tight tabular-nums">
        <CountUp v-if="typeof value === 'number'" :value="value" />
        <template v-else>
          {{ value }}
        </template>
      </p>
    </div>
  </div>
</template>

<style scoped>
.icon {
  background: var(--gd-bg-deep);
  color: var(--gd-link);
}
</style>
