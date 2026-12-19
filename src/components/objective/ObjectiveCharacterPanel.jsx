import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@iconify/react'
import Button from '../../design-system/Button'
import Textarea from '../../design-system/Textarea'
import { cn } from '../../lib/utils'
import { currentWeekStart } from '../../lib/week'

const MAX_TRAITS = 6
const MAX_HABITS = 10

const KIND_LABEL = { do: 'Fazer', avoid: 'Evitar' }

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function KindTag({ kind }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
        kind === 'avoid' ? 'bg-rose-100 text-rose-700' : 'bg-lime/40 text-stone-800',
      )}
    >
      {KIND_LABEL[kind] || KIND_LABEL.do}
    </span>
  )
}

function ColumnHeader({ index, title, hint }) {
  return (
    <div className="mb-4">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
        {index} · {title}
      </p>
      <p className="mt-1 text-xs text-stone-500">{hint}</p>
    </div>
  )
}

function CharacterEditor({ character, onSave, onCancel, saving }) {
  const [summary, setSummary] = useState(character?.summary || '')
  const [traits, setTraits] = useState(
    character?.traits?.length ? character.traits : [{ id: newId('trait'), title: '', detail: '' }],
  )
  const [habits, setHabits] = useState(character?.habits || [])

  const updateTrait = (id, patch) =>
    setTraits((current) => current.map((trait) => (trait.id === id ? { ...trait, ...patch } : trait)))
  const removeTrait = (id) => {
    setTraits((current) => current.filter((trait) => trait.id !== id))
    setHabits((current) =>
      current.map((habit) => (habit.traitId === id ? { ...habit, traitId: '' } : habit)),
    )
  }
  const updateHabit = (id, patch) =>
    setHabits((current) => current.map((habit) => (habit.id === id ? { ...habit, ...patch } : habit)))
  const removeHabit = (id) => setHabits((current) => current.filter((habit) => habit.id !== id))

  const cleanTraits = traits.filter((trait) => trait.title.trim())
  const cleanHabits = habits.filter((habit) => habit.text.trim())
  const canSave = cleanTraits.length > 0 && !saving

  const handleSave = () => {
    const keptTraitIds = new Set(cleanTraits.map((trait) => trait.id))
    onSave({
      summary: summary.trim(),
      traits: cleanTraits.map((trait) => ({
        id: trait.id,
        title: trait.title.trim(),
        detail: trait.detail.trim(),
      })),
      habits: cleanHabits.map((habit) => ({
        id: habit.id,
        text: habit.text.trim(),
        kind: habit.kind,
        traitId: keptTraitIds.has(habit.traitId) ? habit.traitId : '',
        addedWeekStart: habit.addedWeekStart || null,
      })),
    })
  }

  const fieldClass =
    'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10'

  return (
    <div className="mt-6 space-y-6">
      <Textarea
        variant="light"
        label="Quem é essa pessoa?"
        value={summary}
        maxLength={320}
        onChange={(event) => setSummary(event.target.value)}
        placeholder="A pessoa que conquista este objetivo é..."
        className="min-h-[90px]"
      />

      <div>
        <p className="mb-2 text-sm font-medium text-stone-600">Traços do personagem</p>
        <div className="space-y-2">
          {traits.map((trait) => (
            <div key={trait.id} className="flex flex-col gap-2 rounded-2xl bg-stone-50 p-3 md:flex-row">
              <input
                value={trait.title}
                maxLength={60}
                aria-label="Traço"
                placeholder="Ex.: Disciplinada"
                onChange={(event) => updateTrait(trait.id, { title: event.target.value })}
                className={cn(fieldClass, 'md:w-52')}
              />
              <input
                value={trait.detail}
                maxLength={200}
                aria-label="Como esse traço aparece no dia a dia"
                placeholder="Como isso aparece no dia a dia"
                onChange={(event) => updateTrait(trait.id, { detail: event.target.value })}
                className={fieldClass}
              />
              <button
                type="button"
                onClick={() => removeTrait(trait.id)}
                aria-label={`Remover traço ${trait.title}`}
                className="self-end rounded-full p-2 text-stone-400 transition hover:text-red-600 md:self-center"
              >
                <Icon icon="solar:trash-bin-trash-linear" width={18} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={traits.length >= MAX_TRAITS}
          onClick={() => setTraits((current) => [...current, { id: newId('trait'), title: '', detail: '' }])}
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-stone-900 disabled:opacity-40"
        >
          <Icon icon="solar:add-circle-linear" width={18} />
          Adicionar traço
        </button>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-stone-600">Hábitos da rotina</p>
        <div className="space-y-2">
          {habits.map((habit) => (
            <div key={habit.id} className="flex flex-col gap-2 rounded-2xl bg-stone-50 p-3 md:flex-row md:items-center">
              <div className="flex shrink-0 gap-1">
                {['do', 'avoid'].map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => updateHabit(habit.id, { kind })}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs transition',
                      habit.kind === kind ? 'bg-stone-900 text-beige' : 'bg-white text-stone-500',
                    )}
                  >
                    {KIND_LABEL[kind]}
                  </button>
                ))}
              </div>
              <input
                value={habit.text}
                maxLength={160}
                aria-label="Hábito"
                placeholder="Ex.: Revisar as finanças por 10 min todo domingo"
                onChange={(event) => updateHabit(habit.id, { text: event.target.value })}
                className={fieldClass}
              />
              <select
                value={habit.traitId}
                aria-label="Traço ligado a este hábito"
                onChange={(event) => updateHabit(habit.id, { traitId: event.target.value })}
                className={cn(fieldClass, 'md:w-44')}
              >
                <option value="">Sem traço</option>
                {traits
                  .filter((trait) => trait.title.trim())
                  .map((trait) => (
                    <option key={trait.id} value={trait.id}>
                      {trait.title}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={() => removeHabit(habit.id)}
                aria-label={`Remover hábito ${habit.text}`}
                className="self-end rounded-full p-2 text-stone-400 transition hover:text-red-600 md:self-center"
              >
                <Icon icon="solar:trash-bin-trash-linear" width={18} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={habits.length >= MAX_HABITS}
          onClick={() =>
            setHabits((current) => [
              ...current,
              { id: newId('habit'), text: '', kind: 'do', traitId: '', addedWeekStart: null },
            ])
          }
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-stone-900 disabled:opacity-40"
        >
          <Icon icon="solar:add-circle-linear" width={18} />
          Adicionar hábito
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={!canSave} onClick={handleSave}>
          {saving ? 'Salvando...' : 'Salvar personagem'}
        </Button>
        <Button size="sm" variant="secondary" disabled={saving} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}

export default function ObjectiveCharacterPanel({
  objective,
  onGenerate,
  onSave,
  onAddHabitToWeek,
  generating,
  saving,
  addingHabitId,
}) {
  const [editing, setEditing] = useState(false)
  const character = objective.character
  const thisWeek = currentWeekStart()
  const traitTitle = (id) => character?.traits.find((trait) => trait.id === id)?.title || ''

  const handleRegenerate = () => {
    const confirmed = window.confirm(
      'A Aurora vai criar um novo personagem e uma nova rotina, substituindo os atuais. Continuar?',
    )
    if (confirmed) onGenerate()
  }

  return (
    <section className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
            Objetivo → Personagem → Rotina
          </p>
          <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Quem você precisa ser</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Uma meta só se realiza quando vira hábito. Descreva a pessoa que já conquista este
            objetivo e os hábitos que ela pratica, e leve esses hábitos para as suas metas da semana.
          </p>
        </div>

        {character && !editing && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={generating}
              onClick={() => setEditing(true)}
              icon={<Icon icon="solar:pen-linear" width={16} />}
            >
              Editar
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={generating}
              onClick={handleRegenerate}
              icon={<Icon icon="solar:magic-stick-3-linear" width={16} />}
            >
              {generating ? 'Gerando...' : 'Regenerar'}
            </Button>
          </div>
        )}
      </div>

      {editing ? (
        <CharacterEditor
          character={character}
          saving={saving}
          onCancel={() => setEditing(false)}
          onSave={async (payload) => {
            try {
              await onSave(payload)
              setEditing(false)
            } catch {
              // o erro já aparece no topo da página
            }
          }}
        />
      ) : !character ? (
        <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-stone-50/70 px-6 py-8 text-center">
          <p className="font-serif text-xl font-light text-stone-900">
            Este objetivo ainda não tem um personagem
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            A Aurora usa as suas respostas do diagnóstico para descrever quem você precisa ser e
            quais hábitos sustentam esse caminho.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button size="sm" disabled={generating} onClick={onGenerate}>
              {generating ? 'Criando personagem...' : 'Criar com a Aurora'}
            </Button>
            <Button size="sm" variant="secondary" disabled={generating} onClick={() => setEditing(true)}>
              Escrever do meu jeito
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1fr_1.2fr]">
          <div className="rounded-3xl bg-stone-900 p-5 text-beige">
            <ColumnHeader index="1" title="Objetivo" hint="Para onde você vai" />
            <p className="font-serif text-xl font-light leading-snug">{objective.title}</p>
            {objective.targetDescription && (
              <p className="mt-3 text-sm leading-relaxed text-stone-300">{objective.targetDescription}</p>
            )}
          </div>

          <div className="rounded-3xl border border-stone-300/50 bg-stone-50/70 p-5">
            <ColumnHeader index="2" title="Personagem" hint="Quem já conquista isso" />
            {character.summary && (
              <p className="text-sm leading-relaxed text-stone-700">{character.summary}</p>
            )}
            <ul className="mt-4 space-y-3">
              {character.traits.map((trait) => (
                <li key={trait.id}>
                  <p className="text-sm font-medium text-stone-900">{trait.title}</p>
                  {trait.detail && (
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{trait.detail}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-stone-300/50 bg-stone-50/70 p-5">
            <ColumnHeader index="3" title="Rotina" hint="O que essa pessoa faz todo dia" />
            {character.habits.length === 0 ? (
              <p className="text-sm text-stone-500">
                Nenhum hábito ainda. Use “Editar” para adicionar.
              </p>
            ) : (
              <ul className="space-y-3">
                {character.habits.map((habit) => {
                  const inThisWeek = habit.addedWeekStart === thisWeek
                  const trait = traitTitle(habit.traitId)
                  return (
                    <li key={habit.id} className="rounded-2xl bg-white px-4 py-3">
                      <div className="flex items-start gap-2">
                        <KindTag kind={habit.kind} />
                        <p className="text-sm leading-relaxed text-stone-800">{habit.text}</p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-stone-400">{trait && `Traço: ${trait}`}</span>
                        {inThisWeek ? (
                          <Link
                            to="/metas"
                            className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900"
                          >
                            <Icon icon="solar:check-circle-bold" width={14} className="text-green-600" />
                            Nas metas desta semana
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled={Boolean(addingHabitId)}
                            onClick={() => onAddHabitToWeek(habit)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs text-stone-700 transition hover:border-stone-400 disabled:opacity-50"
                          >
                            <Icon icon="solar:calendar-add-linear" width={14} />
                            {addingHabitId === habit.id ? 'Adicionando...' : 'Levar para esta semana'}
                          </button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
