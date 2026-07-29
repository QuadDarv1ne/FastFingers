import { useState, useEffect, useCallback, useMemo } from 'react'
import { logger } from '../utils/logger'
import { getTodayDate } from '../utils/format'
import { STORAGE_KEYS } from '../constants/storageKeys'
import i18n from 'i18next'

interface DailyChallenge {
  id: string
  date: string
  text: string
  targetWpm: number
  targetAccuracy: number
  completed: boolean
  xpReward: number
}

interface StreakData {
  current: number
  longest: number
  lastPracticeDate: string | null
  practiceDates: string[]
}

interface ChallengeWithProgress extends DailyChallenge {
  userWpm?: number
  userAccuracy?: number
}

// Генерация ежедневного челленджа
function generateDailyChallenge(date: string): DailyChallenge {
  // Используем дату как seed для генерации одинакового челленджа для всех
  const seed = date.split('-').reduce((a, b) => a + parseInt(b), 0)

  const texts = [
    i18n.t('challenge.text.0'),
    i18n.t('challenge.text.1'),
    i18n.t('challenge.text.2'),
    i18n.t('challenge.text.3'),
    i18n.t('challenge.text.4'),
  ]

  const difficulties = [
    { wpm: 20, acc: 90 },
    { wpm: 30, acc: 92 },
    { wpm: 40, acc: 94 },
    { wpm: 50, acc: 95 },
    { wpm: 60, acc: 97 },
  ]

  const textIndex = seed % texts.length
  const diffIndex = (seed + date.length) % difficulties.length

  const text = texts[textIndex]
  const difficulty = difficulties[diffIndex]

  return {
    id: `challenge-${date}`,
    date,
    text: text ?? texts[0] ?? i18n.t('challenge.fallbackText'),
    targetWpm: difficulty?.wpm ?? 60,
    targetAccuracy: difficulty?.acc ?? 97,
    completed: false,
    xpReward: 100 + (diffIndex * 50),
  }
}

export function useDailyChallenges() {
  const [challenges, setChallenges] = useState<ChallengeWithProgress[]>([])
  const [streak, setStreak] = useState<StreakData>({
    current: 0,
    longest: 0,
    lastPracticeDate: null,
    practiceDates: [],
  })
  const [today, setToday] = useState(() => getTodayDate())

  // Загрузка данных при монтировании
  useEffect(() => {
    try {
      const storedChallenges = localStorage.getItem(STORAGE_KEYS.CHALLENGES)
      const storedStreak = localStorage.getItem(STORAGE_KEYS.STREAK)

      if (storedChallenges) {
        setChallenges(JSON.parse(storedChallenges))
      }

      if (storedStreak) {
        setStreak(JSON.parse(storedStreak))
      }
    } catch (err) {
      logger.warn('Failed to load daily challenges from localStorage', err)
    }
  }, [])

  // Проверка обновления стрика
  const checkStreak = useCallback((today: string) => {
    setStreak(prev => {
      const lastDate = prev.lastPracticeDate

      const [y = 0, m = 0, d = 0] = today.split('-').map(Number)
      const todayLocal = new Date(y, m - 1, d)
      todayLocal.setDate(todayLocal.getDate() - 1)
      const yesterdayStr = `${todayLocal.getFullYear()}-${String(todayLocal.getMonth() + 1).padStart(2, '0')}-${String(todayLocal.getDate()).padStart(2, '0')}`

      let newCurrent = prev.current
      let newLongest = prev.longest
      let newDates = [...prev.practiceDates]

      if (!lastDate) {
        newCurrent = 1
        newDates = [today]
      } else if (lastDate === today) {
        return prev
      } else if (lastDate === yesterdayStr) {
        newCurrent = prev.current + 1
        newDates = [...newDates, today]
      } else {
        newCurrent = 1
        newDates = [today]
      }

      newLongest = Math.max(newLongest, newCurrent)

      return {
        ...prev,
        current: newCurrent,
        longest: newLongest,
        lastPracticeDate: today,
        practiceDates: newDates.slice(-365),
      }
    })
  }, [])

  // Persist streak to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streak))
    } catch (err) {
      logger.warn('Failed to save streak to localStorage', err)
    }
  }, [streak])

  // Update today date on visibility change (handles midnight crossing)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setToday(getTodayDate())
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  // Проверка и создание челленджа на сегодня
  useEffect(() => {
    setChallenges(prev => {
      const todayChallenge = prev.find(c => c.date === today)

      if (todayChallenge) {
        return prev
      }

      const newChallenge = generateDailyChallenge(today)
      return [...prev, newChallenge].slice(-30)
    })
  }, [today])

  // Завершение челленджа
  const completeChallenge = useCallback((challengeId: string, wpm: number, accuracy: number) => {
    setChallenges(prev => {
      const updated = prev.map(c => {
        if (c.id === challengeId && !c.completed) {
          const isComplete = wpm >= c.targetWpm && accuracy >= c.targetAccuracy
          return {
            ...c,
            completed: isComplete,
            userWpm: wpm,
            userAccuracy: accuracy,
          }
        }
        return c
      })

      return updated
    })

    checkStreak(getTodayDate())
  }, [checkStreak])

  // Сохранение челленджей при изменении
  useEffect(() => {
    if (challenges.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.CHALLENGES, JSON.stringify(challenges))
      } catch (err) {
        logger.warn('Failed to save challenges to localStorage', err)
      }
    }
  }, [challenges])

  // Получение текущего челленджа
  const todayChallenge = useMemo(
    () => challenges.find(c => c.date === today),
    [challenges, today]
  )

  // Статистика челленджей
  const stats = useMemo(
    () => ({
      total: challenges.length,
      completed: challenges.filter(c => c.completed).length,
      completionRate: challenges.length > 0 
        ? Math.round((challenges.filter(c => c.completed).length / challenges.length) * 100) 
        : 0,
    }),
    [challenges]
  )

  return {
    todayChallenge,
    challenges,
    streak,
    stats,
    completeChallenge,
  }
}
