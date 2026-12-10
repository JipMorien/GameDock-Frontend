import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Smooth scrolling (Lenis) driven by GSAP's ticker, so scroll-based
// animations (ScrollTrigger) stay in sync with the scroll position.
// Skipped entirely for people who ask their OS for reduced motion.
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion) {
    return { provide: { gsap, lenis: null as Lenis | null } }
  }

  const lenis = new Lenis({ lerp: 0.12, smoothWheel: true })

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(time => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  // Start every page at the top, and let triggers re-measure the new page.
  const router = useRouter()
  router.afterEach(() => {
    lenis.scrollTo(0, { immediate: true })
    nextTick(() => ScrollTrigger.refresh())
  })

  return { provide: { gsap, lenis: lenis as Lenis | null } }
})
