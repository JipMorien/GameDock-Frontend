<script setup lang="ts">
// A number that counts up to its value when it comes into view.
// On the very first page load the server-rendered number is shown as-is, so
// nothing flashes to 0; after navigating within the site it counts up.
// Reserves the final width up front so the counting never moves its neighbours.
const props = withDefaults(defineProps<{
  value: number
  /** Milliseconds */
  duration?: number
}>(), {
  duration: 1000,
})

const nuxtApp = useNuxtApp()
const shouldAnimate = import.meta.client && !nuxtApp.isHydrating

const el = ref<HTMLElement | null>(null)
const shown = ref(shouldAnimate ? 0 : props.value)
// Fixed locale: server and browser must format the same, or hydration breaks.
const format = (n: number) => Math.round(n).toLocaleString('en-GB')
const text = computed(() => format(shown.value))
const width = computed(() => `${format(props.value).length}ch`)

let frame = 0
let observer: IntersectionObserver | null = null

function run() {
  const from = shown.value
  const to = props.value
  const start = performance.now()

  cancelAnimationFrame(frame)
  const step = (now: number) => {
    const t = Math.min((now - start) / props.duration, 1)
    const eased = 1 - Math.pow(2, -10 * t) // ease-out expo
    shown.value = from + (to - from) * (t === 1 ? 1 : eased)
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

onMounted(() => {
  if (!shouldAnimate || !el.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = props.value
    return
  }

  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    run()
  })
  observer.observe(el.value)
})

// New data later on: count from the current number to the new one.
watch(() => props.value, () => run())

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
})
</script>

<template>
  <span
    ref="el"
    class="inline-block tabular-nums"
    :style="{ minWidth: width }"
  >{{ text }}</span>
</template>
