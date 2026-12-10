// One list of all games, shared by the home page (and later the games pages).
export interface Game {
  slug: string
  title: string
  tagline: string
  description: string
  banner: string
  /** Where the web build lives on games.gamedoc.tech */
  playUrl: string
  /** Online multiplayer: shows a "live" marker */
  online: boolean
  /** Tailwind aspect class for the game screen */
  aspect: string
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
    aspect: 'aspect-video',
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
    aspect: 'aspect-video',
    controls: [
      { keys: ['W', 'A', 'S', 'D'], action: 'Move' },
      { keys: ['Space'], action: 'Jump' },
    ],
  },
]

export function findGame(slug: string) {
  return games.find(game => game.slug === slug)
}
