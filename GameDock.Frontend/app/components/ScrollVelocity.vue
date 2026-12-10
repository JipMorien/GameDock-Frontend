<script setup lang="ts">
// Scroll Velocity, after the Vue Bits / React Bits component: a band of text
// that drifts slowly and speeds up with the scroll speed. Scrolling up flips
// the direction. Respects reduced motion (then it simply stands still).
import { gsap } from 'gsap'

const props = withDefaults(defineProps<{
  items: string[]
  /** Pixels per second when not scrolling; negative moves to the right */
  baseVelocity?: number
}>(), {
  baseVelocity: -40,
})

const COPIES = 4
const track = ref<HTMLElement | null>(null)

let x = 0
let direction = 1
let smoothedVelocity = 0
let lastScroll = 0
let tick: ((time: number, deltaMs: number) => void) | null = null

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !track.value) return

  lastScroll = window.scrollY

  tick = (_time, deltaMs) => {
    if (!track.value) return
    const dt = Math.min(deltaMs, 50) / 1000

    const scroll = window.scrollY
    const scrollVelocity = (scroll - lastScroll) / Math.max(dt, 0.001)
    lastScroll = scroll
    smoothedVelocity += (scrollVelocity - smoothedVelocity) * 0.12

    if (smoothedVelocity < -5) direction = -1
    else if (smoothedVelocity > 5) direction = 1

    const boost = 1 + Math.min(Math.abs(smoothedVelocity) / 300, 6)
    x += props.baseVelocity * direction * boost * dt

    // Wrap around one copy, so the band loops without a seam.
    const copyWidth = track.value.scrollWidth / COPIES
    if (copyWidth > 0) x = ((x % copyWidth) - copyWidth) % copyWidth

    gsap.set(track.value, { x })
  }

  gsap.ticker.add(tick)
})

onBeforeUnmount(() => {
  if (tick) gsap.ticker.remove(tick)
})
</script>

<template>
  <div class="overflow-hidden" aria-hidden="true">
    <div ref="track" class="flex w-max will-change-transform">
      <div
        v-for="copy in COPIES"
        :key="copy"
        class="flex shrink-0"
      >
        <span
          v-for="(item, i) in items"
          :key="`${copy}-${i}`"
          class="flex items-center"
        >
          <slot :item="item">{{ item }}</slot>
        </span>
      </div>
    </div>
  </div>
</template>
