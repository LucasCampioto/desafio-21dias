import { apiFetch } from '../lib/apiClient'

function mapGoal(goal) {
  return {
    id: goal.id,
    weekStart: goal.weekStart,
    dueDate: goal.dueDate || null,
    kind: goal.kind === 'avoid' ? 'avoid' : 'do',
    text: goal.text,
    done: Boolean(goal.done),
  }
}

function mapWeek(week) {
  return {
    weekStart: week.weekStart,
    total: Number(week.total) || 0,
    done: Number(week.done) || 0,
    doTotal: Number(week.doTotal) || 0,
    doDone: Number(week.doDone) || 0,
    avoidTotal: Number(week.avoidTotal) || 0,
    avoidDone: Number(week.avoidDone) || 0,
  }
}

export async function loadGoals(weekStart) {
  const path = weekStart ? `/goals?weekStart=${encodeURIComponent(weekStart)}` : '/goals'
  const data = await apiFetch(path)
  return {
    currentWeekStart: data.currentWeekStart,
    weekStart: data.weekStart,
    goals: Array.isArray(data.goals) ? data.goals.map(mapGoal) : [],
    weeks: Array.isArray(data.weeks) ? data.weeks.map(mapWeek) : [],
  }
}

export async function createGoal(payload) {
  const data = await apiFetch('/goals', { method: 'POST', body: payload })
  return mapGoal(data)
}

export async function setGoalDone(id, done) {
  const data = await apiFetch(`/goals/${id}`, {
    method: 'PATCH',
    body: { done },
  })
  return mapGoal(data)
}

export async function updateGoal(id, updates) {
  const data = await apiFetch(`/goals/${id}`, {
    method: 'PATCH',
    body: updates,
  })
  return mapGoal(data)
}

export async function updateGoalText(id, text) {
  return updateGoal(id, { text })
}

export async function deleteGoal(id) {
  await apiFetch(`/goals/${id}`, { method: 'DELETE' })
}
