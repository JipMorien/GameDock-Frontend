// Live lobbies of the Multiplayer Shooter, read from its lobby list server.
// Shared state, so the hero and the "Online now" section make one request.
export interface Lobby {
  name: string
  address: string
  transport: 'ws' | 'udp'
  players: number
  maxPlayers: number
  timeLeft: number
  matchOver: boolean
}

const LOBBY_LIST_URL = 'https://play.gamedoc.tech/lobbies'
const REFRESH_MS = 10_000

export const useLobbies = () => {
  const lobbies = useState<Lobby[]>('lobbies', () => [])
  const status = useState<'loading' | 'ok' | 'offline'>('lobbies-status', () => 'loading')

  // Browsers can only join WebSocket lobbies; UDP ones are for the desktop build.
  const browserLobbies = computed(() => lobbies.value.filter(l => l.transport === 'ws'))
  const playersOnline = computed(() => browserLobbies.value.reduce((sum, l) => sum + l.players, 0))

  async function load() {
    try {
      const data = await $fetch<{ lobbies: Lobby[] }>(LOBBY_LIST_URL, { cache: 'no-store' })
      lobbies.value = data.lobbies ?? []
      status.value = 'ok'
    } catch {
      status.value = 'offline'
    }
  }

  onMounted(() => {
    load()
    const timer = window.setInterval(load, REFRESH_MS)
    onBeforeUnmount(() => window.clearInterval(timer))
  })

  return { browserLobbies, playersOnline, status, refresh: load }
}
