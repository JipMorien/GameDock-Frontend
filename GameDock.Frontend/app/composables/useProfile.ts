import type { BackendProfile, PlayerProfile } from '~/types/profile'

// Loads one profile: your own (no id) or another player's (by user id).
// Only what the API returns is exposed; game numbers come from useStatistics.
export const useProfile = (userId?: number) => {
    const api = useApi()

    const profile = ref<BackendProfile | null>(null)
    // Starts true so the page shows "Loading…" instead of a blank "Unknown player" card.
    const pending = ref(true)
    const error = ref(false)

    const user = computed<PlayerProfile>(() => ({
        userId: profile.value?.userId,
        username: profile.value?.userName ?? 'Unknown player',
        avatar: `/avatars/avatar-${profile.value?.avatarId ?? 1}.webp`,
        bio: profile.value?.bio ?? '',
        memberSince: profile.value?.createdAt ?? '',
    }))

    async function loadProfile() {
        pending.value = true
        error.value = false

        try {
            profile.value = userId
                ? await api<BackendProfile>(`/profiles/user/${userId}`)
                : await api<BackendProfile>('/profiles/me')
        } catch {
            error.value = true
            profile.value = null
        } finally {
            pending.value = false
        }
    }

    onMounted(loadProfile)

    return {
        profile,
        user,
        pending,
        error,
        loadProfile,
    }
}
