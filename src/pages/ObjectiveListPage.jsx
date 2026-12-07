import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import PageHeader from '../design-system/PageHeader'
import Badge from '../design-system/Badge'
import Button from '../design-system/Button'
import * as objectiveController from '../controllers/objectiveController'

const STATUS_LABEL = {
  active: 'Ativo',
  completed: 'Concluído',
  archived: 'Arquivado',
}

function formatUpdatedAt(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export default function ObjectiveListPage() {
  const navigate = useNavigate()
  const [objectives, setObjectives] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    objectiveController
      .loadObjectives()
      .then((data) => setObjectives(data.objectives))
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Não foi possível carregar os objetivos.')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (event, objective) => {
    event.preventDefault()
    event.stopPropagation()

    const confirmed = window.confirm(
      `Excluir o objetivo "${objective.title}"? Essa ação remove o plano e o histórico.`,
    )
    if (!confirmed) return

    setDeletingId(objective.id)
    setError(null)
    try {
      await objectiveController.deleteObjective(objective.id)
      setObjectives((current) => current.filter((item) => item.id !== objective.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível excluir o objetivo.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="px-4 py-8 md:px-8 lg:px-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          badge={
            <Badge pulse>
              <span>IA + acompanhamento diário</span>
            </Badge>
          }
          title="Objetivo Vivo"
          subtitle="Escolha um objetivo para acompanhar o plano, ou comece um novo com a Aurora."
        />
        <Button size="sm" className="mt-2 shrink-0" onClick={() => navigate('/objetivo-vivo/novo')}>
          Novo objetivo
        </Button>
      </div>

      {error && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-stone-500">Carregando objetivos...</p>
      ) : objectives.length === 0 ? (
        <section className="rounded-[2rem] border border-dashed border-stone-300/70 bg-white/50 px-6 py-12 text-center">
          <p className="font-serif text-3xl font-light text-stone-900">Nenhum objetivo ainda</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600">
            Comece uma conversa com a Aurora. Ela entende o contexto e monta o plano com você.
          </p>
          <Button className="mt-6" size="sm" onClick={() => navigate('/objetivo-vivo/novo')}>
            Criar primeiro objetivo
          </Button>
        </section>
      ) : (
        <ul className="space-y-3">
          {objectives.map((objective) => {
            const percent =
              objective.planTotal > 0
                ? Math.round((objective.planDone / objective.planTotal) * 100)
                : 0

            return (
              <li key={objective.id}>
                <div className="group relative rounded-[1.75rem] border border-stone-300/40 bg-white/60 transition hover:border-stone-400/60 hover:bg-white/90">
                  <Link
                    to={`/objetivo-vivo/${objective.id}`}
                    className="block px-5 py-5 md:px-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 pr-16">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] ${
                              objective.status === 'active'
                                ? 'bg-stone-900 text-beige'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {STATUS_LABEL[objective.status] || objective.status}
                          </span>
                          {objective.updatedAt && (
                            <span className="text-xs text-stone-500">
                              Atualizado {formatUpdatedAt(objective.updatedAt)}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-3 font-serif text-2xl font-light text-stone-900 md:text-3xl">
                          {objective.title}
                        </h2>
                        {objective.summary && (
                          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
                            {objective.summary}
                          </p>
                        )}
                        {objective.nextAction && (
                          <p className="mt-3 text-sm text-stone-700">
                            <span className="text-xs uppercase tracking-[0.16em] text-stone-500">
                              Próxima ação ·{' '}
                            </span>
                            {objective.nextAction}
                          </p>
                        )}
                      </div>
                      <Icon
                        icon="solar:arrow-right-linear"
                        width={22}
                        className="mt-1 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-stone-800"
                      />
                    </div>

                    <div className="mt-5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-stone-900/10">
                        <div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-stone-500">
                        {objective.planDone}/{objective.planTotal} etapas concluídas
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    aria-label={`Excluir objetivo ${objective.title}`}
                    title="Excluir objetivo"
                    disabled={deletingId === objective.id}
                    onClick={(event) => handleDelete(event, objective)}
                    className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition hover:border-red-400 hover:bg-red-50 disabled:opacity-50 md:right-5 md:top-5"
                  >
                    <Icon
                      icon={
                        deletingId === objective.id
                          ? 'svg-spinners:ring-resize'
                          : 'solar:trash-bin-trash-bold'
                      }
                      width={18}
                    />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
