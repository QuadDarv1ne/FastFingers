import type { Exercise } from '../types'
import type { PracticeText, TextCategory } from '../data/practiceTexts'
import { practiceTexts, getRandomText } from '../data/practiceTexts'
import { createScopedLogger } from './logger'

const logger = createScopedLogger('exercises')

export function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp: T = result[i] as T
    result[i] = result[j] as T
    result[j] = tmp
  }
  return result
}

type Layout = 'qwerty' | 'jcuken' | 'dvorak';

interface ExerciseFilters {
  category?: string
  difficulty?: number
  layout?: Layout
}

function filterExercises(filters: ExerciseFilters): Exercise[] {
  const { category, difficulty, layout } = filters
  const result = exercises.filter(e => {
    if (category && e.category !== category) return false
    if (difficulty && e.difficulty > difficulty) return false
    if (layout && e.layout && e.layout !== layout) return false
    return true
  })
  return result.length > 0 ? result : exercises
}

const EASY_WORDS = [
  'он', 'она', 'оно', 'мы', 'вы', 'они', 'там', 'тут', 'вот', 'как', 'так', 'где', 'кто', 'что',
  'мир', 'дом', 'лес', 'кот', 'год', 'рот', 'нос', 'лёд', 'мёд', 'сон', 'дым'
] as const;

const MEDIUM_WORDS = [
  'привет', 'работа', 'книга', 'письмо', 'экран', 'окно', 'дверь', 'стол', 'стул', 'ручка',
  'бумага', 'карта', 'город', 'река', 'море', 'поле', 'гора', 'луна', 'звезда', 'птица'
] as const;

const HARD_WORDS = [
  'программирование', 'клавиатура', 'монитор', 'интернет', 'телефон', 'камера', 'музыка',
  'картина', 'история', 'победа', 'удача', 'здоровье', 'счастье', 'свобода', 'правосудие'
] as const;

const ALL_WORDS = {
  easy: EASY_WORDS,
  medium: MEDIUM_WORDS,
  hard: HARD_WORDS,
} as const;

export const exercises: Exercise[] = [
  // Уровень 1 - Базовые клавиши
  {
    id: 'basic-1',
    title: 'Основной ряд - левая рука',
    description: 'Отработка клавиш основного ряда для левой руки',
    text: 'авып авып авып авып авып авып авып авып авып авып',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['а', 'в', 'ы', 'п'],
  },
  {
    id: 'basic-2',
    title: 'Основной ряд - правая рука',
    description: 'Отработка клавиш основного ряда для правой руки',
    text: 'орлд орлд орлд орлд орлд орлд орлд орлд орлд орлд',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['о', 'р', 'л', 'д'],
  },
  {
    id: 'basic-3',
    title: 'Весь основной ряд',
    description: 'Отработка всех клавиш основного ряда',
    text: 'авып орлд авып орлд выап лдро паыв длро выап лдро',
    difficulty: 2,
    category: 'basic',
    focusKeys: ['а', 'в', 'ы', 'п', 'о', 'р', 'л', 'д'],
  },
  
  // Уровень 2 - Верхний ряд
  {
    id: 'upper-1',
    title: 'Верхний ряд - левая рука',
    description: 'Отработка клавиш верхнего ряда для левой руки',
    text: 'йцуке йцуке йцуке йцуке йцуке йцуке йцуке йцуке',
    difficulty: 3,
    category: 'upper',
    focusKeys: ['й', 'ц', 'у', 'к', 'е'],
  },
  {
    id: 'upper-2',
    title: 'Верхний ряд - правая рука',
    description: 'Отработка клавиш верхнего ряда для правой руки',
    text: 'нгшщз нгшщз нгшщз нгшщз нгшщз нгшщз нгшщз нгшщз',
    difficulty: 3,
    category: 'upper',
    focusKeys: ['н', 'г', 'ш', 'щ', 'з'],
  },
  
  // Уровень 3 - Нижний ряд
  {
    id: 'lower-1',
    title: 'Нижний ряд - левая рука',
    description: 'Отработка клавиш нижнего ряда для левой руки',
    text: 'ячсми ячсми ячсми ячсми ячсми ячсми ячсми ячсми',
    difficulty: 4,
    category: 'lower',
    focusKeys: ['я', 'ч', 'с', 'м', 'и'],
  },
  {
    id: 'lower-2',
    title: 'Нижний ряд - правая рука',
    description: 'Отработка клавиш нижнего ряда для правой руки',
    text: 'тьбю. тьбю. тьбю. тьбю. тьбю. тьбю. тьбю. тьбю.',
    difficulty: 4,
    category: 'lower',
    focusKeys: ['т', 'ь', 'б', 'ю', '.'],
  },
  
  // Уровень 4 - Слова
  {
    id: 'words-1',
    title: 'Простые слова',
    description: 'Тренировка на простых словах',
    text: 'мама папа рама окно дом лес кот мир труд май',
    difficulty: 5,
    category: 'words',
    focusKeys: ['а', 'о', 'м', 'п', 'р', 'д', 'л', 'с'],
  },
  {
    id: 'words-2',
    title: 'Слова средней сложности',
    description: 'Тренировка на словах средней длины',
    text: 'привет работа книга письмо экран клавиатура мышка',
    difficulty: 6,
    category: 'words',
    focusKeys: ['п', 'р', 'и', 'в', 'е', 'т', 'к', 'н'],
  },
  
  // Уровень 5 - Предложения
  {
    id: 'sentences-1',
    title: 'Простые предложения',
    description: 'Тренировка на простых предложениях',
    text: 'На дворе трава, на траве дрова. Не руби дрова на траве двора.',
    difficulty: 7,
    category: 'sentences',
    focusKeys: [],
  },
  {
    id: 'sentences-2',
    title: 'Сложные предложения',
    description: 'Тренировка на сложных предложениях',
    text: 'Съешь ещё этих мягких французских булок, да выпей чаю.',
    difficulty: 8,
    category: 'sentences',
    focusKeys: [],
  },
  
  // Уровень 6 - Панграммы
  {
    id: 'pangrams-1',
    title: 'Панграммы',
    description: 'Предложения, содержащие все буквы алфавита',
    text: 'В чащах юга жил бы цитрус? Да, но фальшивый экземпляр! Съешь же ещё этих мягких французских булок, да выпей чаю.',
    difficulty: 9,
    category: 'pangrams',
    focusKeys: [],
  },
  
  // Уровень 7 - Программный код
  {
    id: 'code-1',
    title: 'Основы программирования',
    description: 'Тренировка на примерах кода',
    text: 'const hello = "world"; function greet(name) { return `Hello, ${name}!`; }',
    difficulty: 8,
    category: 'code',
    focusKeys: [],
  },
  {
    id: 'code-2',
    title: 'Типы данных',
    description: 'Примеры с типами данных TypeScript',
    text: 'interface User { id: number; name: string; email: string; } type Status = "active" | "inactive";',
    difficulty: 9,
    category: 'code',
    focusKeys: [],
  },
  {
    id: 'code-3',
    title: 'React компоненты',
    description: 'Примеры React кода',
    text: 'const [state, setState] = useState(initialValue); useEffect(() => { console.log("mounted"); }, []);',
    difficulty: 9,
    category: 'code',
    focusKeys: [],
  },
  {
    id: 'code-4',
    title: 'CSS стили',
    description: 'Примеры CSS кода',
    text: '.container { display: flex; justify-content: center; align-items: center; gap: 1rem; }',
    difficulty: 7,
    category: 'code',
    focusKeys: [],
  },

  // QWERTY упражнения
  {
    id: 'qwerty-basic-1',
    title: 'QWERTY - Home Row Left',
    description: 'Basic home row practice for left hand',
    text: 'asdf asdf asdf asdf asdf asdf asdf asdf asdf asdf',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['a', 's', 'd', 'f'],
    layout: 'qwerty',
  },
  {
    id: 'qwerty-basic-2',
    title: 'QWERTY - Home Row Right',
    description: 'Basic home row practice for right hand',
    text: 'jkl; jkl; jkl; jkl; jkl; jkl; jkl; jkl; jkl; jkl;',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['j', 'k', 'l', ';'],
    layout: 'qwerty',
  },
  {
    id: 'qwerty-basic-3',
    title: 'QWERTY - Full Home Row',
    description: 'Complete home row practice',
    text: 'asdf jkl; asdf jkl; fdsa ;lkj asdf jkl; fdsa ;lkj',
    difficulty: 2,
    category: 'basic',
    focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
    layout: 'qwerty',
  },
  {
    id: 'qwerty-words-1',
    title: 'QWERTY - Simple Words',
    description: 'Simple English words for practice',
    text: 'the be to of and a in that have I it for not on with he as you do at',
    difficulty: 5,
    category: 'words',
    focusKeys: ['t', 'h', 'e', 'a', 'o', 'i', 'n'],
    layout: 'qwerty',
  },

  // Dvorak упражнения
  {
    id: 'dvorak-basic-1',
    title: 'Dvorak - Home Row Left',
    description: 'Basic home row practice for left hand',
    text: 'aoeu aoeu aoeu aoeu aoeu aoeu aoeu aoeu aoeu aoeu',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['a', 'o', 'e', 'u'],
    layout: 'dvorak',
  },
  {
    id: 'dvorak-basic-2',
    title: 'Dvorak - Home Row Right',
    description: 'Basic home row practice for right hand',
    text: 'htns htns htns htns htns htns htns htns htns htns',
    difficulty: 1,
    category: 'basic',
    focusKeys: ['h', 't', 'n', 's'],
    layout: 'dvorak',
  },
  {
    id: 'dvorak-basic-3',
    title: 'Dvorak - Full Home Row',
    description: 'Complete home row practice',
    text: 'aoeu htns aoeu htns uoea snt h aoeu htns uoea snt h',
    difficulty: 2,
    category: 'basic',
    focusKeys: ['a', 'o', 'e', 'u', 'h', 't', 'n', 's'],
    layout: 'dvorak',
  },
  {
    id: 'dvorak-words-1',
    title: 'Dvorak - Simple Words',
    description: 'Simple English words for practice',
    text: 'the be to of and a in that have I it for not on with he as you do at',
    difficulty: 5,
    category: 'words',
    focusKeys: ['t', 'h', 'e', 'a', 'o', 'i', 'n'],
    layout: 'dvorak',
  },
];

export function getRandomExercise(category?: string, difficulty?: number, layout?: Layout): Exercise {
  const pool = filterExercises({ category, difficulty, layout })
  if (pool.length === 0) {
    throw new Error('No exercises available for the specified filters')
  }
  const selectedExercise = pool[Math.floor(Math.random() * pool.length)]
  if (!selectedExercise) {
    throw new Error('Failed to select exercise')
  }
  return selectedExercise
}

export function getRandomExercises(count: number, category?: string, difficulty?: number, layout?: Layout): Exercise[] {
  const pool = filterExercises({ category, difficulty, layout })
  const shuffled: Exercise[] = []
  const indices: number[] = pool.map((_, i) => i)
  // Fisher-Yates shuffle (swap-pop for O(1) removal)
  while (indices.length > 0 && shuffled.length < count) {
    const randomIdx = Math.floor(Math.random() * indices.length)
    const lastIdx = indices.length - 1
    const poolIdx = indices[randomIdx]
    if (poolIdx === undefined) continue
    const lastPoolVal = indices[lastIdx]
    if (lastPoolVal === undefined) continue
    const exercise = pool[poolIdx]
    if (exercise) shuffled.push(exercise)
    indices[randomIdx] = lastPoolVal
    indices.pop()
  }
  return shuffled
}

const getWordsByDifficulty = (difficulty: number): readonly string[] => {
  if (difficulty <= 3) return ALL_WORDS.easy
  if (difficulty <= 6) return [...ALL_WORDS.easy, ...ALL_WORDS.medium]
  return [...ALL_WORDS.easy, ...ALL_WORDS.medium, ...ALL_WORDS.hard]
}

export function generatePracticeText(wordCount: number, difficulty: number, options: {
  unique?: boolean
  separator?: string
} = {}): string {
  try {
    // Валидация входных параметров
    const safeWordCount = Math.max(1, Math.min(200, Math.floor(wordCount) || 1))
    const safeDifficulty = Math.max(1, Math.min(10, Math.floor(difficulty) || 5))

    const { unique = false, separator = ' ' } = options
    let words = getWordsByDifficulty(safeDifficulty)

    // Защита от пустого массива слов
    if (!words || words.length === 0) {
      words = ALL_WORDS.easy
    }

    // Защита от пустого массива после всех проверок
    if (!words || words.length === 0) {
      logger.warn('No words available, using fallback')
      return 'text for typing'
    }

    if (unique) {
      words = shuffleArray([...words])
      const selected = words.slice(0, Math.min(safeWordCount, words.length))
      return selected.join(separator)
    }

    const result: string[] = []
    for (let i = 0; i < safeWordCount; i++) {
      const word = words[Math.floor(Math.random() * words.length)]
      if (word) result.push(word)
    }

    // Финальная проверка на пустой результат
    if (result.length === 0) {
      logger.warn('Generated empty result, using fallback')
      return 'text for typing'
    }

    return result.join(separator)
  } catch (error) {
    logger.error('Error generating text:', error)
    return 'error generating text'
  }
}

// === Интеграция с базой текстов ===
export function getPracticeTextsByCategory(category: TextCategory): PracticeText[] {
  return practiceTexts.filter(t => t.category === category)
}

export function getPracticeTextsByDifficulty(difficulty: number): PracticeText[] {
  return practiceTexts.filter(t => t.difficulty === difficulty)
}

export function getRandomPracticeText(category?: TextCategory, difficulty?: number): string {
  const text = getRandomText(category, difficulty)
  return text?.text ?? generatePracticeText(20, difficulty ?? 5)
}

export function getAllTextCategories(): TextCategory[] {
  const categories = new Set<TextCategory>()
  for (const t of practiceTexts) {
    categories.add(t.category)
  }
  return Array.from(categories)
}

export function getTextDifficultyLevels(): number[] {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9]
}

export function getPracticeTextById(id: string): PracticeText | null {
  return practiceTexts.find(t => t.id === id) || null
}
