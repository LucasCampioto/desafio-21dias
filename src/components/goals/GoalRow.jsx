import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import { cn } from '../../lib/utils'
import { dueDateLabel, weekDays } from '../../lib/week'

export default function GoalRow({
  goal,
  pending,
  editing,
  onStartEdit,
  onSave,
  onCancel,
  onToggle,
  onDelete,
}) {
  const [draftText, setDraftText] = useState(goal.text)
  const [draftDueDate, setDraftDueDate] = useState(goal.dueDate || '')
  const committing = useRef(false)
  const days = weekDays(goal.weekStart)

  useEffect(() => {
    if (editing) {
      setDraftText(goal.text)
      setDraftDueDate(goal.dueDate || '')
      committing.current = false
    }
  }, [editing, goal.text, goal.dueDate])

  const commit = () => {
    if (committing.current) return
    committing.current = true
    onSave(goal, { text: draftText, dueDate: draftDueDate || null })
  }

  return (
    <li className="flex items-start gap-2 py-1.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={goal.done}
        aria-label={goal.done ? `Desmarcar ${goal.text}` : `Concluir ${goal.text}`}
        disabled={pending || editing}
        onClick={() => onToggle(goal)}
        className={cn(
          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
          goal.done ? 'border-stone-900 bg-stone-900 text-beige' : 'border-stone-400 bg-white',
          pending && 'opacity-50',
        )}
      >
        {goal.done && <Icon icon="solar:check-read-linear" width={10} />}
      </button>

      {editing ? (
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            autoFocus
            value={draftText}
            maxLength={160}
            aria-label="Editar meta"
            onChange={(event) => setDraftText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit()
              }
              if (event.key === 'Escape') {
                committing.current = true
                onCancel()
              }
            }}
            className="w-full rounded-md border border-stone-300 bg-white px-2 py-0.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setDraftDueDate('')}
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px]',
                !draftDueDate ? 'bg-stone-900 text-beige' : 'bg-white text-stone-500',
              )}
            >
              Sem data
            </button>
            {days.map((day) => (
              <button
                key={day.iso}
                type="button"
                onClick={() => setDraftDueDate(day.iso)}
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] capitalize',
                  draftDueDate === day.iso ? 'bg-stone-900 text-beige' : 'bg-white text-stone-500',
                )}
              >
                {day.short}
              </button>
            ))}
            <button
              type="button"
              onClick={commit}
              className="rounded-full bg-stone-900 px-2 py-0.5 text-[10px] text-beige"
            >
              Salvar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onStartEdit(goal.id)}
          className={cn(
            'min-w-0 flex-1 text-left text-sm leading-snug text-stone-800',
            goal.done && 'text-stone-400 line-through',
          )}
        >
          <span className="block">{goal.text}</span>
          {goal.dueDate && (
            <span className="mt-0.5 block text-[11px] font-normal capitalize text-stone-500 no-underline">
              {dueDateLabel(goal.dueDate)}
            </span>
          )}
        </button>
      )}

      {!editing && (
        <button
          type="button"
          aria-label={`Editar ${goal.text}`}
          onClick={() => onStartEdit(goal.id)}
          className="shrink-0 text-stone-300 transition-colors hover:text-stone-600"
        >
          <Icon icon="solar:pen-linear" width={14} />
        </button>
      )}
      <button
        type="button"
        aria-label={`Remover ${goal.text}`}
        onClick={() => onDelete(goal.id)}
        className="shrink-0 text-stone-300 transition-colors hover:text-stone-600"
      >
        <Icon icon="solar:close-circle-linear" width={16} />
      </button>
    </li>
  )
}
