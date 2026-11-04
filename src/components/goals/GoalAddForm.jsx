import { Icon } from '@iconify/react'
import { cn } from '../../lib/utils'
import { toISODate, weekDays } from '../../lib/week'

const KIND_OPTIONS = [
  { id: 'do', label: 'Tarefa' },
  { id: 'avoid', label: 'Não fazer' },
]

export default function GoalAddForm({
  kind,
  text,
  dueDate,
  weekStart,
  saving,
  onKindChange,
  onTextChange,
  onDueDateChange,
  onSubmit,
  compact = false,
}) {
  const today = toISODate(new Date())
  const days = weekDays(weekStart)
  const todayInWeek = days.some((day) => day.iso === today)

  return (
    <form onSubmit={onSubmit} className={compact ? 'shrink-0' : undefined}>
      <div className={cn('mb-2 grid grid-cols-2 gap-1', !compact && 'max-w-xs')}>
        {KIND_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={kind === option.id}
            onClick={() => onKindChange(option.id)}
            className={cn(
              'rounded-full px-2 py-1 text-xs',
              kind === option.id ? 'bg-stone-900 text-beige' : 'text-stone-500 hover:bg-white/80',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mb-2 flex flex-wrap gap-1">
        {todayInWeek && (
          <button
            type="button"
            onClick={() => onDueDateChange(today)}
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px]',
              dueDate === today ? 'bg-stone-900 text-beige' : 'bg-white/70 text-stone-500 hover:bg-white',
            )}
          >
            Hoje
          </button>
        )}
        {days.map((day) => (
          <button
            key={day.iso}
            type="button"
            title={day.label}
            onClick={() => onDueDateChange(dueDate === day.iso ? null : day.iso)}
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] capitalize',
              dueDate === day.iso
                ? 'bg-stone-900 text-beige'
                : 'bg-white/70 text-stone-500 hover:bg-white',
            )}
          >
            {day.short}
          </button>
        ))}
        {dueDate && (
          <button
            type="button"
            onClick={() => onDueDateChange(null)}
            className="rounded-full px-2 py-0.5 text-[10px] text-stone-400 hover:text-stone-700"
          >
            limpar
          </button>
        )}
      </div>

      <div className="flex gap-1">
        <input
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          maxLength={160}
          placeholder={kind === 'do' ? 'Nova tarefa' : 'Não vou fazer'}
          className="min-w-0 flex-1 rounded-full border border-stone-300/80 bg-white/80 px-3 py-1.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
        />
        <button
          type="submit"
          aria-label="Incluir meta"
          disabled={saving || !text.trim()}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 text-beige disabled:opacity-40"
        >
          <Icon icon="solar:add-circle-linear" width={18} />
        </button>
      </div>
    </form>
  )
}
