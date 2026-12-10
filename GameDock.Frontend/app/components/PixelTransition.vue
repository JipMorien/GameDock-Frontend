<script setup lang="ts">
// Pixel transition in the style of Vue Bits / React Bits: on hover or focus,
// a grid of square "pixels" fills in at random, swaps the content underneath,
// and dissolves again. Only reacts to the user; never animates on its own.
import { gsap } from 'gsap'

const props = withDefaults(defineProps<{
  gridSize?: number
  pixelColor?: string
  /** Seconds for the pixels to fill in (and again to clear) */
  duration?: number
}>(), {
  gridSize: 9,
  pixelColor: 'var(--gd-accent)',
  duration: 0.28,
})

const grid = ref<HTMLElement | null>(null)
const showSecond = ref(false)
let target = false
let pendingSwap: gsap.core.Tween | null = null
let reduceMotion = false

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

function animate(toSecond: boolean) {
  if (target === toSecond) return
  target = toSecond
  pendingSwap?.kill()

  if (reduceMotion || !grid.value) {
    showSecond.value = toSecond
    return
  }

  const pixels = Array.from(grid.value.children) as HTMLElement[]
  const step = props.duration / pixels.length

  gsap.killTweensOf(pixels)
  gsap.set(pixels, { display: 'none' })

  gsap.to(pixels, {
    display: 'block',
    duration: 0,
    stagger: { each: step, from: 'random' },
  })

  pendingSwap = gsap.delayedCall(props.duration, () => {
    showSecond.value = target
  })

  gsap.to(pixels, {
    display: 'none',
    duration: 0,
    delay: props.duration,
    stagger: { each: step, from: 'random' },
  })
}

onBeforeUnmount(() => {
  pendingSwap?.kill()
  if (grid.value) gsap.killTweensOf(Array.from(grid.value.children))
})
</script>

<template>
  <div
    class="relative overflow-hidden"
    @mouseenter="animate(true)"
    @mouseleave="animate(false)"
    @focusin="animate(true)"
    @focusout="animate(false)"
  >
    <div :class="showSecond ? 'invisible' : ''">
      <slot name="first" />
    </div>

    <div
      class="absolute inset-0"
      :class="showSecond ? '' : 'invisible'"
    >
      <slot name="second" />
    </div>

    <div
      ref="grid"
      class="pointer-events-none absolute inset-0 grid"
      :style="{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gridTemplateRows: `repeat(${gridSize}, 1fr)`,
      }"
      aria-hidden="true"
    >
      <div
        v-for="n in gridSize * gridSize"
        :key="n"
        class="hidden"
        :style="{ backgroundColor: pixelColor }"
      />
    </div>
  </div>
</template>
