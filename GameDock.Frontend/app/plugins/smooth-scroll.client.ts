import type Lenis from 'lenis'

// Smooth scrolling (Lenis). It is loaded only after the page is ready and
// runs its own animation frame loop, so neither Lenis nor GSAP ends up in the
// JavaScript every page needs before it can show anything. GSAP is imported
// by the components that animate, on the pages that use them.
// Skipped entirely for people who ask their OS for reduced motion.
export default defineNuxtPlugin(() => {
  const lenis = shallowRef<Lenis | null>(null)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return { provide: { lenis } }
  }

  onNuxtReady(async () => {
    const { default: LenisClass } = await import('lenis')
    lenis.value = new LenisClass({ lerp: 0.12, smoothWheel: true, autoRaf: true })
  })

  // Start every page at the top.
  useRouter().afterEach(() => {
    lenis.value?.scrollTo(0, { immediate: true })
  })

  return { provide: { lenis } }
})
