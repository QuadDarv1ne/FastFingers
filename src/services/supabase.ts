/**
 * Supabase — Клиент для работы с базой данных
 * @author Dupley Maxim Igorevich
 * @copyright 2025-2026 Dupley Maxim Igorevich
 */

import { createClient } from '@supabase/supabase-js'
import { createScopedLogger } from '../utils/logger'

const logger = createScopedLogger('supabase')

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    logger.warn('Invalid Supabase URL:', url)
    return false
  }
}

if (!supabaseUrl || !supabaseAnonKey) {
  logger.warn('Supabase credentials not configured. Some features may be unavailable.')
}

export const supabase = supabaseUrl && supabaseAnonKey && isValidUrl(supabaseUrl)
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      global: {
        headers: { 'X-Client-Info': 'fastfingers' },
      },
    })
  : null

export function requireSupabase(): NonNullable<typeof supabase> {
  if (!supabase) {
    throw new Error('Supabase not configured')
  }
  return supabase
}

export type { User as SupabaseUser, Session } from '@supabase/supabase-js'
