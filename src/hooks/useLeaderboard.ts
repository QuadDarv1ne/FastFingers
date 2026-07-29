import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { requireSupabase } from '../services/supabase'
import { createScopedLogger } from '../utils/logger'

const logger = createScopedLogger('useLeaderboard')

export interface DuelsData {
  id: string
  challenger_id: string
  opponent_id: string
  status: string
  duration: number
  bet_amount: number
  winner_id?: string
  challenger_score?: number
  opponent_score?: number
  challenger_wpm?: number
  opponent_wpm?: number
  challenger_accuracy?: number
  opponent_accuracy?: number
  created_at: string
  updated_at: string
  completed_at?: string
  challenger: {
    id: string
    name: string
    avatar: string | null
  }
  opponent: {
    id: string
    name: string
    avatar: string | null
  }
}



/**
 * Hook для получения дуэлей пользователя
 */
export function useUserDuels(userId: string | undefined) {
  return useQuery({
    queryKey: ['duels', userId],
    queryFn: async () => {
      if (!userId) return []
      const client = requireSupabase()

      const { data, error } = await client
        .from('duels')
        .select(`
          *,
          challenger:challenger_id (
            id,
            name,
            avatar
          ),
          opponent:opponent_id (
            id,
            name,
            avatar
          )
        `)
        .or(`challenger_id.eq.${userId},opponent_id.eq.${userId}`)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!userId,
    staleTime: 1000 * 30,
  })
}

/**
 * Hook для дуэлей
 */
export function useDuels() {
  const queryClient = useQueryClient()

  // Create duel challenge
  const createDuel = useMutation({
    mutationFn: async (duel: {
      challengerId: string
      opponentId: string
      betAmount?: number
    }) => {
      const client = requireSupabase()
      const { challengerId, opponentId, betAmount = 0 } = duel

      const { data, error } = await client
        .from('duels')
        .insert({
          challenger_id: challengerId,
          opponent_id: opponentId,
          bet_amount: betAmount,
          status: 'pending',
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['duels'] })
    },
    onError: (error) => {
      logger.error('Failed to create duel:', error)
    },
  })

  // Accept/complete duel
  const completeDuel = useMutation({
    mutationFn: async (data: {
      duelId: string
      winnerId: string
      challengerScore: number
      opponentScore: number
      challengerWpm: number
      opponentWpm: number
      challengerAccuracy: number
      opponentAccuracy: number
    }) => {
      const client = requireSupabase()
      const {
        duelId,
        winnerId,
        challengerScore,
        opponentScore,
        challengerWpm,
        opponentWpm,
        challengerAccuracy,
        opponentAccuracy,
      } = data

      const { error } = await client
        .from('duels')
        .update({
          winner_id: winnerId,
          status: 'completed',
          challenger_score: challengerScore,
          opponent_score: opponentScore,
          challenger_wpm: challengerWpm,
          opponent_wpm: opponentWpm,
          challenger_accuracy: challengerAccuracy,
          opponent_accuracy: opponentAccuracy,
          completed_at: new Date().toISOString(),
        })
        .eq('id', duelId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['duels'] })
    },
    onError: (error) => {
      logger.error('Failed to complete duel:', error)
    },
  })

  return {
    useUserDuels,
    createDuel,
    completeDuel,
  }
}
