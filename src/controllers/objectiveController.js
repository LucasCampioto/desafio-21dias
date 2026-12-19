import { apiFetch, normalizeId } from '../lib/apiClient'
import { STORAGE_KEYS } from '../lib/constants'
import { readStorage, writeStorage } from '../lib/utils'

function mapPlanStep(step) {
  return {
    id: step.id,
    title: step.title,
    detail: step.detail || '',
    guide: step.guide || '',
    done: Boolean(step.done),
  }
}

function mapCharacter(character) {
  if (!character || !Array.isArray(character.traits)) return null
  return {
    summary: character.summary || '',
    traits: character.traits.map((trait) => ({
      id: trait.id,
      title: trait.title || '',
      detail: trait.detail || '',
    })),
    habits: Array.isArray(character.habits)
      ? character.habits.map((habit) => ({
          id: habit.id,
          text: habit.text || '',
          kind: habit.kind === 'avoid' ? 'avoid' : 'do',
          traitId: habit.traitId || '',
          addedWeekStart: habit.addedWeekStart || null,
        }))
      : [],
    updatedAt: character.updatedAt || null,
  }
}

function mapObjective(objective) {
  if (!objective) return null
  return {
    ...normalizeId(objective),
    clarityAnswers: Array.isArray(objective.clarityAnswers) ? objective.clarityAnswers : [],
    plan: Array.isArray(objective.plan) ? objective.plan.map(mapPlanStep) : [],
    character: mapCharacter(objective.character),
  }
}

function mapEvent(event) {
  return {
    ...normalizeId(event),
    type: event.type || 'evidence',
    title: event.title || '',
    note: event.note || '',
    status: event.status || null,
    payload: event.payload || {},
  }
}

function mapObjectiveListItem(objective) {
  return {
    ...normalizeId(objective),
    title: objective.title || '',
    goal: objective.goal || '',
    summary: objective.summary || '',
    nextAction: objective.nextAction || '',
    status: objective.status || 'active',
    lastStatus: objective.lastStatus || null,
    planTotal: Number(objective.planTotal) || 0,
    planDone: Number(objective.planDone) || 0,
    createdAt: objective.createdAt || null,
    updatedAt: objective.updatedAt || null,
  }
}

function cacheActiveObjective(data) {
  writeStorage(STORAGE_KEYS.OBJECTIVE_CACHE, data)
}

export function getCachedActiveObjective() {
  return readStorage(STORAGE_KEYS.OBJECTIVE_CACHE, { objective: null, events: [] })
}

function normalizeAggregate(data) {
  const aggregate = {
    objective: mapObjective(data?.objective),
    events: Array.isArray(data?.events) ? data.events.map(mapEvent) : [],
  }
  cacheActiveObjective(aggregate)
  return aggregate
}

export async function loadObjectives() {
  const data = await apiFetch('/objectives')
  return {
    objectives: Array.isArray(data?.objectives) ? data.objectives.map(mapObjectiveListItem) : [],
  }
}

export async function loadActiveObjective() {
  const data = await apiFetch('/objectives/active')
  return normalizeAggregate(data)
}

export async function loadObjectiveById(id) {
  const data = await apiFetch(`/objectives/${id}`)
  return normalizeAggregate(data)
}

export async function requestObjectiveIntake(goal) {
  return apiFetch('/objectives/intake', {
    method: 'POST',
    body: { goal },
  })
}

export async function createObjective(goal, answers) {
  const data = await apiFetch('/objectives', {
    method: 'POST',
    body: { goal, answers },
  })
  return normalizeAggregate(data)
}

export async function deleteObjective(id) {
  const data = await apiFetch(`/objectives/${id}`, {
    method: 'DELETE',
  })
  const cached = getCachedActiveObjective()
  if (cached?.objective?.id === id) {
    writeStorage(STORAGE_KEYS.OBJECTIVE_CACHE, { objective: null, events: [] })
  }
  return data
}

export async function submitObjectiveCheckIn(id, status, note) {
  const data = await apiFetch(`/objectives/${id}/check-ins`, {
    method: 'POST',
    body: { status, note },
  })
  return normalizeAggregate(data)
}

export async function addObjectiveEvent(id, type, note, title = '', payload = {}) {
  const data = await apiFetch(`/objectives/${id}/events`, {
    method: 'POST',
    body: { type, note, title, payload },
  })
  return normalizeAggregate(data)
}

export async function toggleObjectivePlanStep(id, stepId, done) {
  const data = await apiFetch(`/objectives/${id}/plan-step/${stepId}`, {
    method: 'PATCH',
    body: { done },
  })
  return normalizeAggregate(data)
}

export async function updateObjectivePlanStep(id, stepId, { title, detail }) {
  const data = await apiFetch(`/objectives/${id}/plan-step/${stepId}`, {
    method: 'PATCH',
    body: { title, detail },
  })
  return normalizeAggregate(data)
}

export async function deleteObjectivePlanStep(id, stepId) {
  const data = await apiFetch(`/objectives/${id}/plan-step/${stepId}`, {
    method: 'DELETE',
  })
  return normalizeAggregate(data)
}

export async function ensureObjectiveStepGuide(id, stepId) {
  const data = await apiFetch(`/objectives/${id}/plan-step/${stepId}/guide`, {
    method: 'POST',
  })
  return normalizeAggregate(data)
}

export async function updateObjectiveAnswers(id, answers) {
  const data = await apiFetch(`/objectives/${id}/answers`, {
    method: 'PUT',
    body: { answers },
  })
  return normalizeAggregate(data)
}

export async function realignObjective(id, status = 'agindo', note = '') {
  const data = await apiFetch(`/objectives/${id}/realign`, {
    method: 'POST',
    body: { status, note },
  })
  return normalizeAggregate(data)
}

export async function generateObjectiveCharacter(id) {
  const data = await apiFetch(`/objectives/${id}/character`, { method: 'POST' })
  return normalizeAggregate(data)
}

export async function saveObjectiveCharacter(id, character) {
  const data = await apiFetch(`/objectives/${id}/character`, {
    method: 'PUT',
    body: character,
  })
  return normalizeAggregate(data)
}

export async function addHabitToWeek(id, habitId) {
  const data = await apiFetch(`/objectives/${id}/character/habits/${habitId}/goal`, {
    method: 'POST',
  })
  return normalizeAggregate(data)
}
