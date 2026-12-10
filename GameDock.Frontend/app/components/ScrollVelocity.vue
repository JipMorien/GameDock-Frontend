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
let copyWidth = 0
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
let visible = true

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !track.value) return

  lastScroll = window.scrollY

  // Measure only when the size changes. Reading scrollWidth every frame right
  // after moving the track would force a full layout on every frame.
  const measure = () => { copyWidth = (track.value?.scrollWidth ?? 0) / COPIES }
  measure()
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(track.value)

  // No work at all while the band is scrolled out of view.
  intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
  })
  intersectionObserver.observe(track.value)

  tick = (_time, deltaMs) => {
    if (!track.value) return
    if (!visible) {
      lastScroll = window.scrollY
      return
    }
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
    if (copyWidth > 0) x = ((x % copyWidth) - copyWidth) % copyWidth

    track.value.style.transform = `translate3d(${x}px, 0, 0)`
  }

  gsap.ticker.add(tick)
})

onBeforeUnmount(() => {
  if (tick) gsap.ticker.remove(tick)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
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
