// One list of all games, shared by the home page (and later the games pages).
export interface Game {
  slug: string
  title: string
  tagline: string
  description: string
  banner: string
  /**
   * Optional transparent logo (PNG/WebP/SVG) shown over the art on game
   * cards, Steam-store style. Without one, the title is drawn as a wordmark.
   */
  logo?: string
  /** CSS object-position: which part of the art cards should show */
  bannerFocus?: string
  /** Where the web build lives on games.gamedoc.tech */
  playUrl: string
  /** Online multiplayer: shows a "live" marker */
  online: boolean
  /**
   * The canvas size the Unity build is exported at (see its index.html).
   * The game page renders the build at exactly this size and scales it to
   * fit, so nothing is cut off.
   */
  screen: { width: number, height: number }
  /**
   * Height of the bar the engine's web template draws under the canvas,
   * which the game page clips off. Unity: 38 (the default). Godot fills the
   * whole page and has no bar: 0.
   */
  footer?: number
  controls: { keys: string[], action: string }[]
}

export const games: Game[] = [
  {
    slug: 'mpshooter',
    title: 'Multiplayer Shooter',
    tagline: 'Eight players, one forest, five minutes.',
    description:
      'A fast online arena shooter. Pick a lobby from the server list, choose a weapon and outplay up to seven other players.',
    banner: '/banners/MultiplayerShooter.png',
    playUrl: 'https://games.gamedoc.tech/mpshooter/index.html',
    online: true,
    screen: { width: 1280, height: 720 },
    controls: [
      { keys: ['W', 'A', 'S', 'D'], action: 'Move' },
      { keys: ['Shift'], action: 'Sprint' },
      { keys: ['Mouse'], action: 'Aim' },
      { keys: ['Left click'], action: 'Shoot' },
      { keys: ['Right click'], action: 'Aim down sights' },
      { keys: ['R'], action: 'Reload' },
      { keys: ['1', '2'], action: 'Switch weapon' },
      { keys: ['Tab'], action: 'Scoreboard' },
      { keys: ['Esc'], action: 'Menu' },
    ],
  },
  {
    slug: 'a-blind-step',
    title: 'A Blind Step',
    tagline: 'Find the way out without seeing it.',
    description:
      'A puzzle platformer played mostly in the dark. Feel your way through each room and remember where the floor ends.',
    banner: '/banners/ABlindStep.png',
    playUrl: 'https://games.gamedoc.tech/a-blind-step/index.html',
    online: false,
    screen: { width: 960, height: 600 },
    controls: [
      { keys: ['W', 'A', 'S', 'D'], action: 'Move' },
      { keys: ['Space'], action: 'Jump' },
    ],
  },
  {
    slug: 'procgen-dungeon',
    title: 'Dungeon Crawler',
    tagline: 'A new dungeon for every seed.',
    description:
      'A top-down dungeon crawler where every floor is generated on the spot. Pick the Rust or C# generator and a seed, then fight your way from the start room to the exit. The same seed always builds the same dungeon.',
    banner: '/banners/DungeonCrawler.png',
    playUrl: 'https://games.gamedoc.tech/procgen-dungeon/index.html',
    online: false,
    screen: { width: 1152, height: 648 },
    footer: 0,
    controls: [
      { keys: ['W', 'A', 'S', 'D'], action: 'Move' },
      { keys: ['Mouse'], action: 'Aim' },
      { keys: ['Left click'], action: 'Shoot' },
      { keys: ['E'], action: 'Interact' },
      { keys: ['Esc'], action: 'Menu' },
    ],
  },
]

export function findGame(slug: string) {
  return games.find(game => game.slug === slug)
}

/**
 * Responsive WebP versions of a game's banner, for <img src/srcset>.
 * They sit next to the PNG as `<name>-640.webp` and `<name>-1280.webp`;
 * re-export them whenever the PNG changes.
 */
export function bannerImage(game: Game) {
  const base = game.banner.replace(/\.png$/, '')
  return {
    src: `${base}-1280.webp`,
    srcset: `${base}-640.webp 640w, ${base}-1280.webp 1280w`,
  }
}
