import { useMemo } from 'react'
import { supabase, requireSupabase } from '../services/supabase'
import type { SupabaseClient } from '@supabase/supabase-js'

interface UseSupabaseResult {
  client: SupabaseClient | null
  isReady: boolean
  getOrThrow: () => SupabaseClient
}

export function useSupabase(): UseSupabaseResult {
  return useMemo(
    () => ({
      client: supabase,
      isReady: !!supabase,
      getOrThrow: requireSupabase,
    }),
    []
  )
}
