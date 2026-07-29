import { useState, useEffect, useCallback, memo } from 'react'
import { useAppTranslation } from '../i18n/config'
import { STORAGE_KEYS } from '../constants/storageKeys'
import { logger } from '../utils/logger'

function ContrastToggle() {
  const { t } = useAppTranslation()
  const [isHighContrast, setIsHighContrast] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONTRAST)
      const isHigh = saved === 'high'
      setIsHighContrast(isHigh)
      if (isHigh) {
        document.documentElement.setAttribute('data-contrast', 'high')
      }
    } catch (err) {
      logger.warn('Failed to read contrast setting', err)
    }

    return () => {
      if (document.documentElement.getAttribute('data-contrast') === 'high') {
        document.documentElement.removeAttribute('data-contrast')
      }
    }
  }, [])

  const toggleContrast = useCallback(() => {
    const newValue = !isHighContrast
    setIsHighContrast(newValue)
    try {
      localStorage.setItem(STORAGE_KEYS.CONTRAST, newValue ? 'high' : 'normal')
    } catch (err) {
      logger.warn('Failed to save contrast setting', err)
    }
    if (newValue) {
      document.documentElement.setAttribute('data-contrast', 'high')
    } else {
      document.documentElement.removeAttribute('data-contrast')
    }
  }, [isHighContrast])

  return (
    <button
      onClick={toggleContrast}
      role="switch"
      aria-checked={isHighContrast}
      className={`p-2 rounded-lg transition-all ${
        isHighContrast ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700'
      }`}
      aria-label={t('misc.highContrast')}
      title={t('misc.highContrast')}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    </button>
  )
}

export default memo(ContrastToggle)
