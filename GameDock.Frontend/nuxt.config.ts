export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      apiBase: 'https://api.gamedoc.tech/api'
    }
  },

  // Fonts are downloaded at build time and served from our own domain by
  // @nuxt/fonts (comes with Nuxt UI): no render-blocking request to Google.
  // Only the weights/styles the CSS actually uses, Latin subset only.
  fonts: {
    defaults: {
      subsets: ['latin'],
    },
    families: [
      { name: 'Atkinson Hyperlegible', provider: 'google', weights: [400, 700], styles: ['normal', 'italic'] },
      { name: 'Bungee', provider: 'google', weights: [400], styles: ['normal'] },
      { name: 'Press Start 2P', provider: 'google', weights: [400], styles: ['normal'] },
    ],
  },

  // Page changes run inside the browser's View Transitions API: a smooth
  // crossfade between pages, and the game tile you click morphs into the game
  // screen (see the motion section in main.css). Browsers without support
  // simply switch pages as before.
  experimental: {
    viewTransition: true,
  },

  nitro: {
    // Ship .gz/.br next to every static file so the server can send them compressed.
    compressPublicAssets: true,
  },

  routeRules: {
    // Banners and avatars rarely change; let browsers keep them for a week.
    '/banners/**': { headers: { 'cache-control': 'public, max-age=604800' } },
    '/avatars/**': { headers: { 'cache-control': 'public, max-age=604800' } },
  },

  app: {
    head: {
      title: 'Pixel Arena - Retro Gaming',
      meta: [
        {
          name: 'description',
          content: 'Play classic arcade games with a modern twist. Compete with friends, climb the leaderboards, and relive the golden age of gaming.'
        }
      ],
    }
  }
})
