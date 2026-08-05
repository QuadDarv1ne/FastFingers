import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@hooks/useAuth'
import { useAppTranslation } from '../../i18n/config'
import { MIN_PASSWORD_LENGTH, checkPasswordStrength, EMAIL_REGEX } from '../../services/authErrors'
import { logger } from '../../utils/logger'

interface RegisterProps {
  onSwitchToLogin: () => void
  onRegisterSuccess: () => void
}

export function Register({ onSwitchToLogin, onRegisterSuccess }: RegisterProps) {
  const { register, isLoading, error, clearError } = useAuth()
  const { t } = useAppTranslation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    nameInputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (email && !EMAIL_REGEX.test(email)) {
      setEmailError(t('auth.error.invalidEmail', 'Invalid email format'))
    } else {
      setEmailError('')
    }
  }, [email, t])

  useEffect(() => {
    if (password && password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(t('auth.error.passwordLength', 'Minimum {{min}} characters', { min: MIN_PASSWORD_LENGTH }))
    } else {
      setPasswordError('')
    }
  }, [password, t])

  useEffect(() => {
    if (confirmPassword && password !== confirmPassword) {
      setConfirmPasswordError(t('auth.error.passwordsMismatch', 'Passwords do not match'))
    } else {
      setConfirmPasswordError('')
    }
  }, [password, confirmPassword, t])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!EMAIL_REGEX.test(email)) {
      setEmailError(t('auth.error.invalidEmail', 'Invalid email format'))
      return
    }
    
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(t('auth.error.passwordLength', 'Minimum {{min}} characters', { min: MIN_PASSWORD_LENGTH }))
      return
    }
    
    if (password !== confirmPassword) {
      setConfirmPasswordError(t('auth.error.passwordsMismatch', 'Passwords do not match'))
      return
    }
    
    if (!agreeToTerms) {
      return
    }
    
    clearError()

    try {
      await register({ email, password, confirmPassword, name, agreeToTerms })
      onRegisterSuccess()
    } catch {
      logger.warn('Registration handler encountered an error')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isFormValid) {
      handleSubmit(e)
    }
  }

  const passwordStrength = (() => {
    if (!password) return 0
    return checkPasswordStrength(password).score
  })()

  const isFormValid = 
    name.trim() && 
    email && 
    !emailError && 
    password && 
    !passwordError && 
    confirmPassword && 
    !confirmPasswordError &&
    password === confirmPassword && 
    agreeToTerms

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm"
    >
      <div className="bg-dark-800/80 border border-dark-700/50 rounded-lg p-6">
        {/* Заголовок */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-success-600 rounded-lg flex items-center justify-center mx-auto mb-3">
            <svg aria-hidden="true" className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-dark-100 mb-1">{t('auth.createAccount', 'Create account')}</h1>
          <p className="text-dark-400 text-sm">{t('auth.joinSubtitle', 'Join FastFingers')}</p>
        </div>

        {/* Ошибка */}
        {error && (
          <div className="mb-5 p-3 bg-error/10 border border-error/30 rounded-md flex items-start gap-2.5">
            <svg aria-hidden="true" className="w-4 h-4 text-error flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-error text-sm font-medium">{t('auth.error.registerError', 'Registration error')}</p>
              <p className="text-error/70 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Форма */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="register-name" className="block text-xs font-medium text-dark-400 mb-1.5 uppercase tracking-wider">
              {t('auth.name')}
            </label>
            <input
              id="register-name"
              ref={nameInputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('auth.namePlaceholder', 'Ivan Ivanov')}
              required
              className="w-full bg-dark-900/50 border border-dark-600 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-medium text-dark-400 mb-1.5 uppercase tracking-wider">
              {t('auth.email')}
            </label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="your@email.com"
              required
              className={`w-full bg-dark-900/50 border rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                emailError ? 'border-error/50 focus:ring-error' : 'border-dark-600'
              }`}
            />
            {emailError && (
              <p className="text-xs text-error mt-1 flex items-center gap-1">
                <svg aria-hidden="true" className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {emailError}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-medium text-dark-400 mb-1.5 uppercase tracking-wider">
              {t('auth.password')}
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="••••••••"
                required
                className="w-full bg-dark-900/50 border border-dark-600 rounded-md px-3 py-2.5 text-sm pr-10 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300 transition-colors"
                aria-label={showPassword ? t('auth.hidePassword', 'Hide password') : t('auth.showPassword', 'Show password')}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>

            {/* Индикатор сложности пароля */}
            {password && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-0.5 flex-1 rounded-full transition-colors ${
                        level <= passwordStrength
                          ? passwordStrength <= 1
                            ? 'bg-error'
                            : passwordStrength <= 2
                            ? 'bg-yellow-400'
                            : 'bg-success'
                          : 'bg-dark-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-dark-500">
                  {passwordStrength <= 1 ? t('auth.passwordStrength.weak', 'Weak password') :
                   passwordStrength <= 2 ? t('auth.passwordStrength.fair', 'Fair password') :
                   passwordStrength <= 3 ? t('auth.passwordStrength.good', 'Good password') :
                   t('auth.passwordStrength.excellent', 'Excellent password')}
                </p>
                {passwordError && (
                  <p className="text-xs text-error mt-1 flex items-center gap-1">
                    <svg aria-hidden="true" className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {passwordError}
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="register-confirm-password" className="block text-xs font-medium text-dark-400 mb-1.5 uppercase tracking-wider">
              {t('auth.confirmPassword')}
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
              required
              className="w-full bg-dark-900/50 border border-dark-600 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
            {confirmPassword && password !== confirmPassword && (
              <p className="text-xs text-error mt-1">{confirmPasswordError || t('auth.error.passwordsMismatch')}</p>
            )}
          </div>

          <div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className="w-3.5 h-3.5 rounded bg-dark-900 border-dark-600 text-primary-600 focus:ring-primary-500 mt-0.5"
              />
              <span className="text-xs text-dark-400">
                {t('auth.agreeToTerms', 'I agree to the')}{' '}
                <a href="/terms-of-service.md" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
                  {t('auth.termsOfUse', 'terms of use')}
                </a>{' '}
                {t('auth.and', 'and')}{' '}
                <a href="/privacy-policy.md" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
                  {t('auth.privacyPolicy', 'privacy policy')}
                </a>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !isFormValid}
            className="w-full py-2.5 bg-success-600 hover:bg-success-500 disabled:bg-dark-700 disabled:cursor-not-allowed rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg aria-hidden="true" className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('auth.registering', 'Registering...')}
              </>
            ) : (
              t('auth.createAccount', 'Create account')
            )}
          </button>
        </form>

        {/* Переключатель */}
        <div className="mt-5 pt-4 border-t border-dark-700/50 text-center">
          <p className="text-dark-400 text-sm">
            {t('auth.haveAccount')}{' '}
            <button
              onClick={onSwitchToLogin}
              className="text-primary-400 hover:text-primary-300 font-medium transition-colors"
            >
              {t('auth.login')}
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  )
}
