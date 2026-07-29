import { AuthError } from './authErrors';

export const DEFAULT_USER_STATS = {
  totalXp: 0,
  level: 1,
  bestWpm: 0,
  bestAccuracy: 0,
  totalWordsTyped: 0,
  totalPracticeTime: 0,
  currentStreak: 0,
  longestStreak: 0,
  completedChallenges: 0,
};

export const sanitizeEmail = (email: string): string => email.trim().toLowerCase();
export const sanitizeName = (name: string): string => name.trim().replace(/\s+/g, ' ');

export const hashPassword = async (password: string, salt: string): Promise<string> => {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new AuthError('crypto-unavailable', 'Web Crypto API is required but not available')
  }
  const encoder = new TextEncoder()
  const data = encoder.encode(password + salt)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
};
