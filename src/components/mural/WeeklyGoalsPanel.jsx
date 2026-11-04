import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@iconify/react'
import * as goalsController from '../../controllers/goalsController'
import GoalRow from '../goals/GoalRow'
import GoalAddForm from '../goals/GoalAddForm'
import { currentWeekStart, weekRangeLabel } from '../../lib/week'

export default function WeeklyGoalsPanel() {
  const thisWeek = currentWeekStart()
  const [goals, setGoals] = useState([])
  const [kind, setKind] = useState('do')
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pendingId, setPendingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await goalsController.loadGoals(thisWeek)
      setGoals(data.goals)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar as metas.')
    } finally {
      setLoading(false)
    }
  }, [thisWeek])

  useEffect(() => {
    load()
  }, [load])

  const visibleGoals = goals.filter((goal) => goal.kind === kind)
  const doneCount = visibleGoals.filter((goal) => goal.done).length
  const percent = visibleGoals.length === 0 ? 0 : Math.round((doneCount / visibleGoals.length) * 100)

  const handleAdd = async (event) => {
    event.preventDefault()
    const nextText = text.trim()
    if (!nextText || saving) return

    setSaving(true)
    setError(null)
    try {
      const goal = await goalsController.createGoal({
        text: nextText,
        kind,
        weekStart: thisWeek,
        dueDate,
      })
      setGoals((current) => [...current, goal].sort((a, b) => {
        const aDate = a.dueDate || '9999-99-99'
        const bDate = b.dueDate || '9999-99-99'
        return aDate < bDate ? -1 : aDate > bDate ? 1 : 0
      }))
      setText('')
      setDueDate(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível adicionar a meta.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (goal) => {
    const nextDone = !goal.done
    setPendingId(goal.id)
    setGoals((current) =>
      current.map((item) => (item.id === goal.id ? { ...item, done: nextDone } : item)),
    )

    try {
      const updated = await goalsController.setGoalDone(goal.id, nextDone)
      setGoals((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      setGoals((current) =>
        current.map((item) => (item.id === goal.id ? { ...item, done: goal.done } : item)),
      )
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar a meta.')
    } finally {
      setPendingId(null)
    }
  }

  const handleSave = async (goal, draft) => {
    const nextText = (draft.text || '').trim()
    const nextDueDate = draft.dueDate || null
    setEditingId(null)
    if (!nextText) return

    const textChanged = nextText !== goal.text
    const dateChanged = nextDueDate !== (goal.dueDate || null)
    if (!textChanged && !dateChanged) return

    const updates = {}
    if (textChanged) updates.text = nextText
    if (dateChanged) updates.dueDate = nextDueDate

    setGoals((current) =>
      current.map((item) => (item.id === goal.id ? { ...item, ...updates } : item)),
    )

    try {
      const updated = await goalsController.updateGoal(goal.id, updates)
      setGoals((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      setGoals((current) =>
        current.map((item) =>
          item.id === goal.id ? { ...item, text: goal.text, dueDate: goal.dueDate } : item,
        ),
      )
      setError(err instanceof Error ? err.message : 'Não foi possível editar a meta.')
    }
  }

  const handleDelete = async (id) => {
    const previous = goals
    setGoals((current) => current.filter((goal) => goal.id !== id))
    try {
      await goalsController.deleteGoal(id)
    } catch (err) {
      setGoals(previous)
      setError(err instanceof Error ? err.message : 'Não foi possível remover a meta.')
    }
  }

  return (
    <section className="flex h-full min-h-0 w-full flex-col rounded-2xl border border-stone-300/40 bg-white/45 p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="font-serif text-lg font-light text-stone-900">Metas</h2>
            <Link
              to="/metas"
              aria-label="Abrir gestão das metas"
              title="Gestão das metas"
              className="rounded-full p-0.5 text-stone-400 transition-colors hover:text-stone-700"
            >
              <Icon icon="solar:arrow-right-up-linear" width={16} />
            </Link>
          </div>
          <p className="text-[11px] text-stone-500">{weekRangeLabel(thisWeek)}</p>
        </div>
        <p className="text-xs tabular-nums text-stone-500">
          {doneCount}/{visibleGoals.length}
        </p>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-stone-900/10">
        <div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }} />
      </div>

      <div className="mt-3 shrink-0">
        <GoalAddForm
          compact
          kind={kind}
          text={text}
          dueDate={dueDate}
          weekStart={thisWeek}
          saving={saving}
          onKindChange={setKind}
          onTextChange={setText}
          onDueDateChange={setDueDate}
          onSubmit={handleAdd}
        />
      </div>

      {error && <p className="mt-2 text-xs text-stone-600">{error}</p>}

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <p className="py-2 text-xs text-stone-400">Carregando...</p>
        ) : visibleGoals.length > 0 ? (
          <ul>
            {visibleGoals.map((goal) => (
              <GoalRow
                key={goal.id}
                goal={goal}
                pending={pendingId === goal.id}
                editing={editingId === goal.id}
                onStartEdit={setEditingId}
                onSave={handleSave}
                onCancel={() => setEditingId(null)}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        ) : (
          <p className="py-2 text-xs text-stone-400">Nenhuma meta nesta semana.</p>
        )}
      </div>
    </section>
  )
}
