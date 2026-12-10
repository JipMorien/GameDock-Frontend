<script setup lang="ts">
// Pixel transition in the style of Vue Bits / React Bits: on hover or focus,
// square "pixels" fill in at random, the content underneath swaps, and they
// dissolve again. Only reacts to the user; never animates on its own.
//
// Why it is smooth:
// - The pixels are drawn on one <canvas>, not 81 DOM elements, so a frame
//   costs a few fillRects instead of style + layout work for the whole tile.
// - The whole effect follows one number, `progress`: 0 = first content,
//   1 = fully covered, 2 = second content. Hover in tweens it to 2, hover out
//   back to 0. Leaving halfway simply reverses from where it is: no reset,
//   no flicker.
// The look matches the original: pixels pop in one by one in random order,
// then clear in a *different* random order, reshuffled on every hover.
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

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const showSecond = ref(false)

const state = { progress: 0 }
let tween: gsap.core.Tween | null = null
let reduceMotion = false
let ctx: CanvasRenderingContext2D | null = null
let color = '#000'
let cssWidth = 0
let cssHeight = 0
let resizeObserver: ResizeObserver | null = null

// Random orders: while filling, pixel i shows once progress passes
// fillAt[i]; while clearing, it hides once progress passes 1 + clearAt[i].
const count = props.gridSize * props.gridSize
function shuffledSlots() {
  const slots = Array.from({ length: count }, (_, i) => i / count)
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j]!, slots[i]!]
  }
  return slots
}
let fillAt = shuffledSlots()
let clearAt = shuffledSlots()

function resize() {
  if (!root.value || !canvas.value) return
  const rect = root.value.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  cssWidth = rect.width
  cssHeight = rect.height
  canvas.value.width = Math.round(cssWidth * dpr)
  canvas.value.height = Math.round(cssHeight * dpr)
  ctx = canvas.value.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  draw()
}

function draw() {
  if (!ctx) return
  const p = state.progress

  ctx.clearRect(0, 0, cssWidth, cssHeight)
  if (p <= 0 || p >= 2) return

  ctx.fillStyle = color
  const n = props.gridSize
  // Round to whole pixels so neighbouring squares never leave hairline gaps.
  const cellW = cssWidth / n
  const cellH = cssHeight / n
  for (let i = 0; i < count; i++) {
    const shown = p <= 1 ? fillAt[i]! < p : clearAt[i]! >= p - 1
    if (!shown) continue
    const col = i % n
    const row = (i / n) | 0
    const x = Math.floor(col * cellW)
    const y = Math.floor(row * cellH)
    ctx.fillRect(x, y, Math.ceil((col + 1) * cellW) - x, Math.ceil((row + 1) * cellH) - y)
  }
}

function update() {
  showSecond.value = state.progress >= 1
  draw()
}

function animate(toSecond: boolean) {
  const goal = toSecond ? 2 : 0
  if (reduceMotion || !ctx) {
    tween?.kill()
    state.progress = goal
    update()
    return
  }

  // Starting from rest: a fresh random pattern, like the original.
  // Reversing halfway keeps the current one so nothing jumps.
  if (state.progress === 0 || state.progress === 2) {
    fillAt = shuffledSlots()
    clearAt = shuffledSlots()
  }

  tween?.kill()
  tween = gsap.to(state, {
    progress: goal,
    duration: props.duration * Math.abs(goal - state.progress),
    ease: 'none',
    onUpdate: update,
  })
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!root.value) return

  // Resolve the CSS color (it may be a var()) once, from the element itself.
  root.value.style.color = props.pixelColor
  color = getComputedStyle(root.value).color
  root.value.style.color = ''

  resize()
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(root.value)
})

onBeforeUnmount(() => {
  tween?.kill()
  resizeObserver?.disconnect()
})
</script>

<template>
  <div
    ref="root"
    class="pixel-transition relative overflow-hidden"
    :class="{ 'is-second': showSecond }"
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

    <canvas
      ref="canvas"
      class="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  </div>
</template>
