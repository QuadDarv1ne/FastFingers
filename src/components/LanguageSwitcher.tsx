import { useState, useCallback, useRef, useMemo, memo, useEffect } from 'react'
import { changeLanguage, getCurrentLanguage, useAppTranslation } from '../i18n/config'
import { useClickOutside } from '@hooks/useClickOutside'
import type { SupportedLanguage } from '../i18n/config'

interface LanguageSwitcherProps {
  onLanguageChange?: (lang: SupportedLanguage) => void
}

const LANGUAGES: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'he', label: 'עברית', flag: '🇮🇱' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
]

function LanguageSwitcher({ onLanguageChange }: LanguageSwitcherProps) {
  const { t } = useAppTranslation()
  const currentLang = getCurrentLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(-1)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useClickOutside(ref, () => setIsOpen(false))

  const handleLanguageChange = useCallback(
    async (lang: SupportedLanguage) => {
      await changeLanguage(lang)
      onLanguageChange?.(lang)
      setIsOpen(false)
    },
    [onLanguageChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) return

      switch (e.key) {
        case 'Escape':
          e.preventDefault()
          setIsOpen(false)
          setFocusIndex(-1)
          break
        case 'ArrowDown':
          e.preventDefault()
          setFocusIndex(prev => (prev + 1) % LANGUAGES.length)
          break
        case 'ArrowUp':
          e.preventDefault()
          setFocusIndex(prev => (prev - 1 + LANGUAGES.length) % LANGUAGES.length)
          break
        case 'Enter':
        case ' ':
          e.preventDefault()
          const lang = LANGUAGES[focusIndex]
          if (lang) {
            handleLanguageChange(lang.code)
          }
          break
      }
    },
    [isOpen, focusIndex, handleLanguageChange]
  )

  useEffect(() => {
    if (isOpen && focusIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll<HTMLElement>('[role="option"]')
      items[focusIndex]?.focus()
    }
  }, [isOpen, focusIndex])

  const currentFlag = useMemo(() => 
    LANGUAGES.find((l) => l.code === currentLang)?.flag,
    [currentLang]
  )

  const languageItems = useMemo(() =>
    LANGUAGES.map((lang, index) => (
      <button
        key={lang.code}
        role="option"
        aria-selected={currentLang === lang.code}
        tabIndex={focusIndex === index ? 0 : -1}
        onClick={() => handleLanguageChange(lang.code)}
        className={`w-full px-4 py-2.5 text-sm text-left hover:bg-dark-800/50 rounded-lg transition-all font-medium flex items-center gap-3 ${
          currentLang === lang.code ? 'bg-dark-800/50 text-primary-400' : 'text-dark-300'
        }`}
      >
        <span className="text-lg">{lang.flag}</span>
        <span>{lang.label}</span>
        {currentLang === lang.code && (
          <svg aria-hidden="true" className="w-4 h-4 ml-auto text-primary-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>
    )),
    [currentLang, handleLanguageChange, focusIndex]
  )

  return (
    <div className="relative" ref={ref} onKeyDown={handleKeyDown} role="none">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-2 sm:py-2 rounded-lg bg-dark-800 hover:bg-dark-700 text-dark-300 hover:text-white transition-all flex items-center gap-2 text-sm font-medium touch-manipulation active:scale-95"
        aria-label={t('misc.selectLanguage')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="text-lg">{currentFlag}</span>
        <span className="hidden sm:inline">{currentLang.toUpperCase()}</span>
        <svg aria-hidden="true" className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={listRef}
          role="listbox"
          aria-label={t('misc.selectLanguage')}
          className="absolute right-0 top-full mt-2 card p-2 z-50 min-w-[180px] sm:min-w-[140px] animate-scale-in shadow-xl border border-dark-700 max-h-80 overflow-y-auto"
        >
          {languageItems}
        </div>
      )}
    </div>
  )
}

export default memo(LanguageSwitcher)
