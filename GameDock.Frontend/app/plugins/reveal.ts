// v-reveal: the element fades and rises in the first time it scrolls into view.
//
//   <section v-reveal>            plain
//   <li v-reveal="index * 80">    with a delay in ms, to stagger a list
//
// Elements that are already on screen when they mount are left alone, so
// nothing above the fold ever blinks. Without JavaScript, or with reduced
// motion, content simply shows. Styles live in main.css (.reveal).
export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | null = null

  function getObserver() {
    observer ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        observer?.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    return observer
  }

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    // Nothing to render on the server: the element is just visible there.
    getSSRProps: () => ({}),

    mounted(el, binding) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) return

      if (binding.value) el.style.setProperty('--reveal-delay', `${binding.value}ms`)
      el.classList.add('reveal')
      getObserver().observe(el)
    },

    unmounted(el) {
      observer?.unobserve(el)
    },
  })
})
