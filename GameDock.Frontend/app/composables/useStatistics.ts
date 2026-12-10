interface BackendStatistic {
    statisticId: number
    userId: number
    statisticType: number
    value: number
    createdAt: string
}

export const useStatistics = async () => {
    const api = useApi()
    
    // /statistics needs the login token, which only exists in the browser
    // (localStorage), so never fetch during server rendering.
    const {
        data,
        status,
        error,
        refresh
    } = await useAsyncData(
        'statistics',
        () => api<BackendStatistic[]>('/statistics'),
        { server: false }
    )

    // 'idle' = not started yet (first paint after a full page load): treat as loading.
    const pending = computed(() => status.value === 'idle' || status.value === 'pending')

    const statistics = computed(() => {
        if (!data.value) return []

        return data.value.map(stat => ({
            id: stat.statisticId,
            userId: stat.userId,
            type: stat.statisticType,
            value: stat.value,
            createdAt: stat.createdAt
        }))
    })

    const totalCoins = computed(() => {
        return statistics.value
            .filter(s => s.type === 1)
            .reduce((sum, stat) => sum + stat.value, 0)
    })

    const totalKills = computed(() => {
        return statistics.value
            .filter(s => s.type === 2)
            .reduce((sum, stat) => sum + stat.value, 0)
    })

    const totalDeaths = computed(() => {
        return statistics.value
            .filter(s => s.type === 3)
            .reduce((sum, stat) => sum + stat.value, 0)
    })

    const kdRatio = computed(() => {
        if (totalDeaths.value === 0) return totalKills.value
        return (totalKills.value / totalDeaths.value).toFixed(2)
    })

    // The API returns every player's entries; this sums one player's.
    function totalsFor(userId: MaybeRefOrGetter<number | null | undefined>) {
        return computed(() => {
            const id = toValue(userId)
            const own = id == null ? [] : statistics.value.filter(s => s.userId === id)
            const sum = (type: number) => own.filter(s => s.type === type).reduce((total, s) => total + s.value, 0)
            const kills = sum(2)
            const deaths = sum(3)

            return {
                entries: own.length,
                coins: sum(1),
                kills,
                deaths,
                kd: deaths === 0 ? kills.toString() : (kills / deaths).toFixed(2),
            }
        })
    }

    async function addStatistic(
        statisticType: number,
        value: number
    ) {
        await api('/statistics', {
            method: 'POST',
            body: {
                statisticId: 0,
                userId: 1,
                statisticType,
                value,
                createdAt: new Date().toISOString()
            }
        })

        await refresh()
    }

    return {
        statistics,
        totalCoins,
        totalKills,
        totalDeaths,
        kdRatio,
        pending,
        error,
        totalsFor,
        addStatistic
    }
}