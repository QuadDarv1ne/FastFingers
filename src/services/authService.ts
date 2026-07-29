import type { User, LoginCredentials, RegisterCredentials, PasswordResetRequest, PasswordResetConfirm } from '../types/auth';
import { AuthError, isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from './authErrors';
import { supabase } from './supabase';
import { localAuthService } from './localAuthService';


const REGISTRATION_DELAY_MS = 500;
const LOGIN_DELAY_MS = 300;
const PASSWORD_RESET_DELAY_MS = 400;
const PROFILE_UPDATE_DELAY_MS = 300;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const sanitizeEmail = (email: string): string => email.trim().toLowerCase();
const sanitizeName = (name: string): string => name.trim().replace(/\s+/g, ' ');

const DEFAULT_USER_STATS = {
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

async function trySupabaseRegister(email: string, password: string, name: string): Promise<User | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });

  if (error) throw new AuthError('unknown', error.message);
  if (!data.user) return null;

  return {
    id: data.user.id,
    email,
    name,
    createdAt: new Date().toISOString(),
    role: 'user',
    stats: { ...DEFAULT_USER_STATS },
  };
}

async function trySupabaseLogin(email: string, password: string): Promise<User | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('invalid login credentials') || msg.includes('invalid password')) {
      throw new AuthError('wrong-password', 'Invalid password');
    }
    if (msg.includes('email not confirmed')) {
      throw new AuthError('email-not-confirmed', 'Email not confirmed. Check your inbox.');
    }
    throw new AuthError('unknown', error.message);
  }

  if (!data.user) return null;

  return {
    id: data.user.id,
    email,
    name: data.user.user_metadata?.name || email,
    createdAt: data.user.created_at,
    lastLogin: new Date().toISOString(),
    role: data.user.user_metadata?.role || 'user',
    stats: data.user.user_metadata?.stats || { ...DEFAULT_USER_STATS },
  };
}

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

export const authService = {
  init() {
    localAuthService.init();
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    await delay(REGISTRATION_DELAY_MS);

    const sanitizedEmail = sanitizeEmail(credentials.email);
    const sanitizedName = sanitizeName(credentials.name);

    if (!isValidEmail(sanitizedEmail)) {
      throw new AuthError('invalid-email', 'Invalid email format');
    }

    if (!isValidPassword(credentials.password)) {
      throw new AuthError('weak-password', `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    if (credentials.password !== credentials.confirmPassword) {
      throw new AuthError('password-mismatch', 'Passwords do not match');
    }

    if (!credentials.agreeToTerms) {
      throw new AuthError('terms-not-accepted', 'You must accept the terms of use');
    }

    const supabaseUser = await trySupabaseRegister(sanitizedEmail, credentials.password, sanitizedName);
    if (supabaseUser) {
      localAuthService.saveCurrentUser(supabaseUser, true);
      return supabaseUser;
    }

    return localAuthService.register(credentials);
  },

  async login(credentials: LoginCredentials): Promise<User> {
    await delay(LOGIN_DELAY_MS);

    const sanitizedEmail = sanitizeEmail(credentials.email);

    if (!isValidEmail(sanitizedEmail)) {
      throw new AuthError('invalid-email', 'Invalid email format');
    }

    const supabaseUser = await trySupabaseLogin(sanitizedEmail, credentials.password);
    if (supabaseUser) {
      localAuthService.saveCurrentUser(supabaseUser, credentials.rememberMe ?? true);
      return supabaseUser;
    }

    return localAuthService.login(sanitizedEmail, credentials.password, credentials.rememberMe ?? false);
  },

  async logout(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    }
    localAuthService.removeCurrentUser();
  },

  getCurrentUser(): User | null {
    return localAuthService.getCurrentUser();
  },

  async requestPasswordReset(request: PasswordResetRequest): Promise<{ token: string; expiresAt: string }> {
    await delay(PASSWORD_RESET_DELAY_MS);
    return localAuthService.requestPasswordReset(request);
  },

  async confirmPasswordReset(confirm: PasswordResetConfirm): Promise<void> {
    await delay(PASSWORD_RESET_DELAY_MS);
    return localAuthService.confirmPasswordReset(confirm);
  },

  async updateProfile(userId: string, updates: Partial<Pick<User, 'name' | 'avatar'>>): Promise<User> {
    await delay(PROFILE_UPDATE_DELAY_MS);
    return localAuthService.updateProfile(userId, updates);
  },

  async syncUserStats(userId: string, stats: Partial<User['stats']>): Promise<User> {
    return localAuthService.syncUserStats(userId, stats);
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    return localAuthService.changePassword(userId, currentPassword, newPassword);
  },
};
