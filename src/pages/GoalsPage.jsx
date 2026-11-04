import { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import { motion } from 'framer-motion'
import * as goalsController from '../controllers/goalsController'
import GoalRow from '../components/goals/GoalRow'
import GoalAddForm from '../components/goals/GoalAddForm'
import { currentWeekStart, shiftWeek, weekRangeLabel, weekTitle } from '../lib/week'
import { cn } from '../lib/utils'
import PageHeader from '../design-system/PageHeader'
import Badge from '../design-system/Badge'

function percentOf(done, total) {
  if (!total) return 0
  return Math.round((done / total) * 100)
}

function emptyWeekSummary(weekStart) {
  return {
    weekStart,
    total: 0,
    done: 0,
    doTotal: 0,
    doDone: 0,
    avoidTotal: 0,
    avoidDone: 0,
  }
}

function WeekCard({
  summary,
  goals,
  isCurrent,
  open,
  onToggleOpen,
  kind,
  text,
  dueDate,
  saving,
  pendingId,
  editingId,
  onKindChange,
  onTextChange,
  onDueDateChange,
  onAdd,
  onStartEdit,
  onSave,
  onCancel,
  onToggle,
  onDelete,
}) {
  const tasks = goals.filter((goal) => goal.kind === 'do')
  const limits = goals.filter((goal) => goal.kind === 'avoid')
  const percent = percentOf(summary.done, summary.total)

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-300/40 bg-white/50 shadow-sm">
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left md:px-6"
        aria-expanded={open}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-2xl font-light text-stone-900">
              {weekTitle(summary.weekStart)}
            </h2>
            {isCurrent && (
              <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[10px] uppercase tracking-wide text-beige">
                Atual
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-stone-500">{weekRangeLabel(summary.weekStart)}</p>
          <p className="mt-2 text-xs text-stone-500">
            {summary.done}/{summary.total} concluídas · {summary.doDone}/{summary.doTotal} tarefas ·{' '}
            {summary.avoidDone}/{summary.avoidTotal} não fazer
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm tabular-nums text-stone-600">{percent}%</span>
          <Icon
            icon={open ? 'solar:alt-arrow-up-linear' : 'solar:alt-arrow-down-linear'}
            width={20}
            className="text-stone-500"
          />
        </div>
      </button>

      <div className="px-5 pb-2 md:px-6">
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-900/10">
          <div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {open && (
        <div className="border-t border-stone-300/40 px-5 py-4 md:px-6">
          <GoalAddForm
            kind={kind}
            text={text}
            dueDate={dueDate}
            weekStart={summary.weekStart}
            saving={saving}
            onKindChange={onKindChange}
            onTextChange={onTextChange}
            onDueDateChange={onDueDateChange}
            onSubmit={onAdd}
          />

          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-stone-400">Tarefas</p>
              {tasks.length === 0 ? (
                <p className="mt-2 text-sm text-stone-400">Nenhuma tarefa nesta semana.</p>
              ) : (
                <ul className="mt-1">
                  {tasks.map((goal) => (
                    <GoalRow
                      key={goal.id}
                      goal={goal}
                      pending={pendingId === goal.id}
                      editing={editingId === goal.id}
                      onStartEdit={onStartEdit}
                      onSave={onSave}
                      onCancel={onCancel}
                      onToggle={onToggle}
                      onDelete={onDelete}
                    />
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-stone-400">Não fazer</p>
              {limits.length === 0 ? (
                <p className="mt-2 text-sm text-stone-400">Nada registrado nesta semana.</p>
              ) : (
                <ul className="mt-1">
                  {limits.map((goal) => (
                    <GoalRow
                      key={goal.id}
                      goal={goal}
                      pending={pendingId === goal.id}
                      editing={editingId === goal.id}
                      onStartEdit={onStartEdit}
                      onSave={onSave}
                      onCancel={onCancel}
                      onToggle={onToggle}
                      onDelete={onDelete}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default function GoalsPage() {
  const thisWeek = currentWeekStart()
  const [goals, setGoals] = useState([])
  const [weeks, setWeeks] = useState([])
  const [openWeek, setOpenWeek] = useState(thisWeek)
  const [kindByWeek, setKindByWeek] = useState({ [thisWeek]: 'do' })
  const [textByWeek, setTextByWeek] = useState({ [thisWeek]: '' })
  const [dueDateByWeek, setDueDateByWeek] = useState({ [thisWeek]: null })
  const [loading, setLoading] = useState(true)
  const [savingWeek, setSavingWeek] = useState(null)
  const [pendingId, setPendingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await goalsController.loadGoals()
      setGoals(data.goals)
      setWeeks(data.weeks)
      setOpenWeek((current) => current || data.currentWeekStart || thisWeek)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar as metas.')
    } finally {
      setLoading(false)
    }
  }, [thisWeek])

  useEffect(() => {
    load()
  }, [load])

  const weekSummaries = useMemo(() => {
    const map = new Map(weeks.map((week) => [week.weekStart, week]))
    if (!map.has(thisWeek)) map.set(thisWeek, emptyWeekSummary(thisWeek))
    return [...map.values()].sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1))
  }, [weeks, thisWeek])

  const totals = useMemo(() => {
    return weekSummaries.reduce(
      (acc, week) => ({
        total: acc.total + week.total,
        done: acc.done + week.done,
      }),
      { total: 0, done: 0 },
    )
  }, [weekSummaries])

  const rebuildWeeks = (nextGoals) => {
    const byWeek = new Map()
    for (const goal of nextGoals) {
      const current = byWeek.get(goal.weekStart) || emptyWeekSummary(goal.weekStart)
      current.total += 1
      if (goal.done) current.done += 1
      if (goal.kind === 'do') {
        current.doTotal += 1
        if (goal.done) current.doDone += 1
      } else {
        current.avoidTotal += 1
        if (goal.done) current.avoidDone += 1
      }
      byWeek.set(goal.weekStart, current)
    }
    if (!byWeek.has(thisWeek)) byWeek.set(thisWeek, emptyWeekSummary(thisWeek))
    setWeeks([...byWeek.values()].sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1)))
  }

  const handleAdd = async (event, weekStart) => {
    event.preventDefault()
    const text = (textByWeek[weekStart] || '').trim()
    const kind = kindByWeek[weekStart] || 'do'
    const dueDate = dueDateByWeek[weekStart] || null
    if (!text || savingWeek) return

    setSavingWeek(weekStart)
    setError(null)
    try {
      const goal = await goalsController.createGoal({ text, kind, weekStart, dueDate })
      setGoals((current) => {
        const next = [...current, goal]
        rebuildWeeks(next)
        return next
      })
      setTextByWeek((current) => ({ ...current, [weekStart]: '' }))
      setDueDateByWeek((current) => ({ ...current, [weekStart]: null }))
      setOpenWeek(weekStart)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível adicionar a meta.')
    } finally {
      setSavingWeek(null)
    }
  }

  const handleToggle = async (goal) => {
    const nextDone = !goal.done
    setPendingId(goal.id)
    setGoals((current) => {
      const next = current.map((item) => (item.id === goal.id ? { ...item, done: nextDone } : item))
      rebuildWeeks(next)
      return next
    })

    try {
      const updated = await goalsController.setGoalDone(goal.id, nextDone)
      setGoals((current) => {
        const next = current.map((item) => (item.id === updated.id ? updated : item))
        rebuildWeeks(next)
        return next
      })
    } catch (err) {
      setGoals((current) => {
        const next = current.map((item) => (item.id === goal.id ? { ...item, done: goal.done } : item))
        rebuildWeeks(next)
        return next
      })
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

    setGoals((current) => {
      const next = current.map((item) => (item.id === goal.id ? { ...item, ...updates } : item))
      rebuildWeeks(next)
      return next
    })

    try {
      const updated = await goalsController.updateGoal(goal.id, updates)
      setGoals((current) => {
        const next = current.map((item) => (item.id === updated.id ? updated : item))
        rebuildWeeks(next)
        return next
      })
    } catch (err) {
      setGoals((current) => {
        const next = current.map((item) =>
          item.id === goal.id ? { ...item, text: goal.text, dueDate: goal.dueDate } : item,
        )
        rebuildWeeks(next)
        return next
      })
      setError(err instanceof Error ? err.message : 'Não foi possível editar a meta.')
    }
  }

  const handleDelete = async (id) => {
    const previous = goals
    setGoals((current) => {
      const next = current.filter((goal) => goal.id !== id)
      rebuildWeeks(next)
      return next
    })
    try {
      await goalsController.deleteGoal(id)
    } catch (err) {
      setGoals(previous)
      rebuildWeeks(previous)
      setError(err instanceof Error ? err.message : 'Não foi possível remover a meta.')
    }
  }

  const ensurePastWeek = () => {
    const previous = shiftWeek(thisWeek, -1)
    setWeeks((current) => {
      if (current.some((week) => week.weekStart === previous)) return current
      return [emptyWeekSummary(previous), ...current].sort((a, b) =>
        a.weekStart < b.weekStart ? 1 : -1,
      )
    })
    setOpenWeek(previous)
  }

  return (
    <div className="px-4 py-8 md:px-8 lg:px-12">
      <PageHeader
        badge={
          <Badge pulse>
            <span>Gestão das metas</span>
          </Badge>
        }
        title="Metas"
        subtitle="Organize por semana, acompanhe o progresso e gerencie tarefas e o que você não vai fazer."
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">Progresso geral</p>
          <p className="mt-1 font-serif text-3xl font-light text-stone-900">
            {totals.done}/{totals.total}
            <span className="ml-2 text-lg text-stone-500">
              {percentOf(totals.done, totals.total)}%
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={ensurePastWeek}
          className="rounded-full border border-stone-300 px-4 py-2 text-sm text-stone-700 hover:bg-white"
        >
          Ver semana anterior
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-stone-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-stone-500">Carregando metas...</p>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {weekSummaries.map((summary) => (
            <WeekCard
              key={summary.weekStart}
              summary={summary}
              goals={goals.filter((goal) => goal.weekStart === summary.weekStart)}
              isCurrent={summary.weekStart === thisWeek}
              open={openWeek === summary.weekStart}
              onToggleOpen={() =>
                setOpenWeek((current) => (current === summary.weekStart ? null : summary.weekStart))
              }
              kind={kindByWeek[summary.weekStart] || 'do'}
              text={textByWeek[summary.weekStart] || ''}
              dueDate={dueDateByWeek[summary.weekStart] || null}
              saving={savingWeek === summary.weekStart}
              pendingId={pendingId}
              editingId={editingId}
              onKindChange={(kind) =>
                setKindByWeek((current) => ({ ...current, [summary.weekStart]: kind }))
              }
              onTextChange={(text) =>
                setTextByWeek((current) => ({ ...current, [summary.weekStart]: text }))
              }
              onDueDateChange={(dueDate) =>
                setDueDateByWeek((current) => ({ ...current, [summary.weekStart]: dueDate }))
              }
              onAdd={(event) => handleAdd(event, summary.weekStart)}
              onStartEdit={setEditingId}
              onSave={handleSave}
              onCancel={() => setEditingId(null)}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </motion.div>
      )}

      {!loading && weekSummaries.length === 0 && (
        <p className={cn('text-sm text-stone-500')}>Nenhuma meta cadastrada ainda.</p>
      )}
    </div>
  )
}
