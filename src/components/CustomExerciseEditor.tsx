import { useState, memo } from 'react'
import { useLocalStorageState } from '@hooks/useLocalStorageState'
import { useToast } from '@contexts/ToastContext'
import { useAppTranslation } from '../i18n/config'
import { STORAGE_KEYS } from '../constants/storageKeys'

export interface CustomExercise {
  id: string
  title: string
  text: string
  category: 'custom' | 'imported'
  difficulty: 1 | 2 | 3 | 4 | 5
  createdAt: string
  tags: string[]
}

interface CustomExerciseEditorProps {
  onClose: () => void
  onSave?: (exercise: CustomExercise) => void
  onUseExercise?: (exercise: CustomExercise) => void
}

export const CustomExerciseEditor = memo(function CustomExerciseEditor({ onClose, onSave, onUseExercise }: CustomExerciseEditorProps) {
  const { t } = useAppTranslation()
  const [exercises, setExercises] = useLocalStorageState<CustomExercise[]>(
    STORAGE_KEYS.CUSTOM_EXERCISES,
    []
  )
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const { showToast } = useToast()

  const [formData, setFormData] = useState({
    title: '',
    text: '',
    difficulty: 3 as 1 | 2 | 3 | 4 | 5,
    tags: '',
  })

  const handleCreate = () => {
    if (!formData.title.trim() || !formData.text.trim()) {
      showToast(t('customExercise.fillTitleAndText'), 'error')
      return
    }

    const newExercise: CustomExercise = {
      id: `custom-${Date.now()}`,
      title: formData.title.trim(),
      text: formData.text.trim(),
      category: 'custom',
      difficulty: formData.difficulty,
      createdAt: new Date().toISOString(),
      tags: formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0),
    }

    setExercises([...exercises, newExercise])
    onSave?.(newExercise)
    showToast(t('customExercise.created'), 'success')
    resetForm()
  }

  const handleUpdate = () => {
    if (!editingId) return

    const updated = exercises.map(ex =>
      ex.id === editingId
        ? {
            ...ex,
            title: formData.title.trim(),
            text: formData.text.trim(),
            difficulty: formData.difficulty,
            tags: formData.tags
              .split(',')
              .map(t => t.trim())
              .filter(t => t.length > 0),
          }
        : ex
    )

    setExercises(updated)
    showToast(t('customExercise.updated'), 'success')
    resetForm()
  }

  const handleDelete = (id: string) => {
    if (confirm(t('customExercise.deleteConfirm'))) {
      setExercises(exercises.filter(ex => ex.id !== id))
      showToast(t('customExercise.deleted'), 'success')
    }
  }

  const handleEdit = (exercise: CustomExercise) => {
    setFormData({
      title: exercise.title,
      text: exercise.text,
      difficulty: exercise.difficulty,
      tags: exercise.tags.join(', '),
    })
    setEditingId(exercise.id)
    setIsCreating(true)
  }

  const resetForm = () => {
    setFormData({ title: '', text: '', difficulty: 3, tags: '' })
    setIsCreating(false)
    setEditingId(null)
  }

  const wordCount = formData.text.trim().split(/\s+/).filter(w => w.length > 0).length

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-dark-900/95 backdrop-blur-sm border-b border-dark-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span>✏️</span>
                {t('customExercise.title')}
              </h2>
              <p className="text-dark-400 text-sm mt-1">
                {t('customExercise.subtitle')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors flex items-center justify-center"
              aria-label={t('action.close')}
            >
              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6">
          {!isCreating ? (
            /* List view */
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">{t('customExercise.myExercises')}</h3>
                  <p className="text-sm text-dark-400">{t('customExercise.exerciseCount', { count: exercises.length })}</p>
                </div>
                <button
                  onClick={() => setIsCreating(true)}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl font-semibold transition-all flex items-center gap-2"
                >
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {t('action.create')}
                </button>
              </div>

              {exercises.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold mb-2">{t('customExercise.noExercises')}</h3>
                  <p className="text-dark-400 mb-6">
                    {t('customExercise.createFirst')}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {exercises.map(exercise => (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      onEdit={() => handleEdit(exercise)}
                      onDelete={() => handleDelete(exercise.id)}
                      onUse={() => onUseExercise?.(exercise)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            /* Create/Edit form */
            <div>
              <button
                onClick={resetForm}
                className="mb-4 text-sm text-dark-400 hover:text-white transition-colors flex items-center gap-2"
              >
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {t('action.back')}
              </button>

              <h3 className="text-lg font-semibold mb-6">
                {editingId ? t('customExercise.editingTitle') : t('customExercise.newTitle')}
              </h3>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label htmlFor="exercise-title" className="block text-sm font-medium mb-2">
                    {t('customExercise.name')}
                  </label>
                  <input
                    id="exercise-title"
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder={t('customExercise.namePlaceholder')}
                    className="w-full px-4 py-3 bg-dark-800 rounded-xl border border-dark-700 focus:border-primary-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Text */}
                <div>
                  <label htmlFor="exercise-text" className="block text-sm font-medium mb-2">
                    {t('customExercise.textLabel')}
                  </label>
                  <textarea
                    id="exercise-text"
                    value={formData.text}
                    onChange={e => setFormData({ ...formData, text: e.target.value })}
                    placeholder={t('customExercise.textPlaceholder')}
                    rows={8}
                    className="w-full px-4 py-3 bg-dark-800 rounded-xl border border-dark-700 focus:border-primary-500 focus:outline-none transition-colors resize-none"
                  />
                  <p className="text-xs text-dark-400 mt-2">
                    {t('customExercise.wordCountInline', { count: wordCount })}
                  </p>
                </div>

                {/* Difficulty */}
                <div>
                  <label htmlFor="exercise-difficulty" id="exercise-difficulty-label" className="block text-sm font-medium mb-2">
                    {t('customExercise.difficulty')}
                  </label>
                  <div role="radiogroup" aria-labelledby="exercise-difficulty-label" className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(level => (
                      <button
                        key={level}
                        id={`exercise-difficulty-${level}`}
                        role="radio"
                        aria-checked={formData.difficulty === level}
                        onClick={() => setFormData({ ...formData, difficulty: level as 1 | 2 | 3 | 4 | 5 })}
                        className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                          formData.difficulty === level
                            ? 'bg-primary-600 text-white'
                            : 'bg-dark-800 text-dark-400 hover:bg-dark-700'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <input type="hidden" id="exercise-difficulty" value={formData.difficulty} />
                </div>

                {/* Tags */}
                <div>
                  <label htmlFor="exercise-tags" className="block text-sm font-medium mb-2">
                    {t('customExercise.tags')}
                  </label>
                  <input
                    id="exercise-tags"
                    type="text"
                    value={formData.tags}
                    onChange={e => setFormData({ ...formData, tags: e.target.value })}
                    placeholder={t('customExercise.tagsPlaceholder')}
                    className="w-full px-4 py-3 bg-dark-800 rounded-xl border border-dark-700 focus:border-primary-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={editingId ? handleUpdate : handleCreate}
                    className="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 rounded-xl font-semibold transition-all"
                  >
                    {editingId ? t('action.save') : t('action.create')}
                  </button>
                  <button
                    onClick={resetForm}
                    className="px-6 py-3 bg-dark-800 hover:bg-dark-700 rounded-xl font-semibold transition-all"
                  >
                    {t('action.cancel')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

function ExerciseCard({
  exercise,
  onEdit,
  onDelete,
  onUse,
}: {
  exercise: CustomExercise
  onEdit: () => void
  onDelete: () => void
  onUse: () => void
}) {
  const { t } = useAppTranslation()
  const wordCount = exercise.text.split(/\s+/).filter(w => w.length > 0).length

  return (
    <div className="card p-4">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{exercise.title}</h4>
          <p className="text-sm text-dark-400 line-clamp-2 mb-2">
            {exercise.text}
          </p>
          <div className="flex items-center gap-3 text-xs text-dark-500">
            <span>{t('customExercise.wordCount', { count: wordCount })}</span>
            <span>•</span>
            <span>{t('customExercise.difficulty')}: {exercise.difficulty}/5</span>
            {exercise.tags.length > 0 && (
              <>
                <span>•</span>
                <div className="flex gap-1">
                  {exercise.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-dark-800 rounded">
                      {tag}
                    </span>
                  ))}
                  {exercise.tags.length > 2 && (
                    <span className="px-2 py-0.5 bg-dark-800 rounded">
                      +{exercise.tags.length - 2}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {onUse && (
            <button
              onClick={onUse}
              className="px-3 py-2 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm font-semibold transition-all"
            >
              {t('action.use')}
            </button>
          )}
          <button
            onClick={onEdit}
            className="w-9 h-9 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors flex items-center justify-center"
            title={t('action.edit')}
            aria-label={t('action.edit')}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            className="w-9 h-9 rounded-lg bg-red-600/20 hover:bg-red-600/30 transition-colors flex items-center justify-center text-red-400"
            title={t('action.delete')}
            aria-label={t('action.delete')}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
