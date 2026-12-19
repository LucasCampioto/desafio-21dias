import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '@iconify/react'
import PageHeader from '../design-system/PageHeader'
import Badge from '../design-system/Badge'
import Button from '../design-system/Button'
import * as objectiveController from '../controllers/objectiveController'
import ObjectiveHero from '../components/objective/ObjectiveHero'
import ObjectivePlanPanel from '../components/objective/ObjectivePlanPanel'
import ObjectiveTimeline from '../components/objective/ObjectiveTimeline'
import ObjectiveCheckInPanel from '../components/objective/ObjectiveCheckInPanel'
import ObjectiveClarityPanel from '../components/objective/ObjectiveClarityPanel'
import ObjectiveCharacterPanel from '../components/objective/ObjectiveCharacterPanel'

export default function ObjectiveDetailPage() {
  const { objectiveId } = useParams()
  const navigate = useNavigate()
  const [objective, setObjective] = useState(null)
  const [events, setEvents] = useState([])
  const [loadingPage, setLoadingPage] = useState(true)
  const [loadingCheckIn, setLoadingCheckIn] = useState(false)
  const [loadingEvent, setLoadingEvent] = useState(false)
  const [loadingAnswers, setLoadingAnswers] = useState(false)
  const [savingStepId, setSavingStepId] = useState(null)
  const [selectedStepId, setSelectedStepId] = useState(null)
  const [selectedStepIndex, setSelectedStepIndex] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState(null)
  const [error, setError] = useState(null)
  const [generatingCharacter, setGeneratingCharacter] = useState(false)
  const [savingCharacter, setSavingCharacter] = useState(false)
  const [addingHabitId, setAddingHabitId] = useState(null)

  useEffect(() => {
    if (!objectiveId) return
    setLoadingPage(true)
    setError(null)
    objectiveController
      .loadObjectiveById(objectiveId)
      .then((data) => {
        setObjective(data.objective)
        setEvents(data.events)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Não foi possível carregar este objetivo.')
        setObjective(null)
        setEvents([])
      })
      .finally(() => setLoadingPage(false))
  }, [objectiveId])

  const applyAggregate = (data) => {
    setObjective(data.objective)
    setEvents(data.events)
  }

  const handleToggleStep = async (step) => {
    if (!objective) return
    setSavingStepId(step.id)
    setError(null)
    try {
      const data = await objectiveController.toggleObjectivePlanStep(objective.id, step.id, !step.done)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar a etapa.')
    } finally {
      setSavingStepId(null)
    }
  }

  const handleEditStep = async (step, payload) => {
    if (!objective) return
    setSavingStepId(step.id)
    setError(null)
    try {
      const data = await objectiveController.updateObjectivePlanStep(objective.id, step.id, payload)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível editar a ação.')
      throw err
    } finally {
      setSavingStepId(null)
    }
  }

  const handleOpenStep = async (step, index) => {
    if (!objective) return
    setSelectedStepId(step.id)
    setSelectedStepIndex(index)
    setModalOpen(true)
    setModalError(null)

    if (step.guide && step.guide.trim().length >= 40) return

    setModalLoading(true)
    try {
      const data = await objectiveController.ensureObjectiveStepGuide(objective.id, step.id)
      applyAggregate(data)
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Não foi possível detalhar esta ação agora.',
      )
    } finally {
      setModalLoading(false)
    }
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setModalError(null)
    setModalLoading(false)
  }

  const handleDeleteStep = async (step) => {
    if (!objective) return
    const confirmed = window.confirm(`Excluir a ação "${step.title}"?`)
    if (!confirmed) return

    setSavingStepId(step.id)
    setError(null)
    try {
      const data = await objectiveController.deleteObjectivePlanStep(objective.id, step.id)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível excluir a ação.')
    } finally {
      setSavingStepId(null)
    }
  }

  const handleSaveAnswers = async (answers) => {
    if (!objective) return
    setLoadingAnswers(true)
    setError(null)
    try {
      const data = await objectiveController.updateObjectiveAnswers(objective.id, answers)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível regenerar o plano.')
      throw err
    } finally {
      setLoadingAnswers(false)
    }
  }

  const handleGenerateCharacter = async () => {
    if (!objective) return
    setGeneratingCharacter(true)
    setError(null)
    try {
      const data = await objectiveController.generateObjectiveCharacter(objective.id)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar o personagem agora.')
    } finally {
      setGeneratingCharacter(false)
    }
  }

  const handleSaveCharacter = async (character) => {
    if (!objective) return
    setSavingCharacter(true)
    setError(null)
    try {
      const data = await objectiveController.saveObjectiveCharacter(objective.id, character)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o personagem.')
      throw err
    } finally {
      setSavingCharacter(false)
    }
  }

  const handleAddHabitToWeek = async (habit) => {
    if (!objective) return
    setAddingHabitId(habit.id)
    setError(null)
    try {
      const data = await objectiveController.addHabitToWeek(objective.id, habit.id)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível levar o hábito para a semana.')
    } finally {
      setAddingHabitId(null)
    }
  }

  const handleSubmitCheckIn = async (status, note) => {
    if (!objective) return
    setLoadingCheckIn(true)
    setError(null)
    try {
      const data = await objectiveController.submitObjectiveCheckIn(objective.id, status, note)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o check-in.')
    } finally {
      setLoadingCheckIn(false)
    }
  }

  const handleSubmitEvent = async (type, note, title) => {
    if (!objective) return
    setLoadingEvent(true)
    setError(null)
    try {
      const data = await objectiveController.addObjectiveEvent(objective.id, type, note, title)
      applyAggregate(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o registro.')
    } finally {
      setLoadingEvent(false)
    }
  }

  return (
    <div className="px-4 py-8 md:px-8 lg:px-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/objetivo-vivo"
          className="inline-flex items-center gap-2 text-sm text-stone-500 transition hover:text-stone-900"
        >
          <Icon icon="solar:arrow-left-linear" width={18} />
          Todos os objetivos
        </Link>
        <Button size="sm" variant="secondary" onClick={() => navigate('/objetivo-vivo/novo')}>
          Novo objetivo
        </Button>
      </div>

      <PageHeader
        badge={
          <Badge pulse>
            <span>IA + acompanhamento diário</span>
          </Badge>
        }
        title="Objetivo Vivo"
        subtitle="Plano, ações e realinhamentos deste caminho."
      />

      {error && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loadingPage ? (
        <p className="text-sm text-stone-500">Carregando objetivo...</p>
      ) : !objective ? (
        <section className="rounded-[2rem] border border-stone-300/40 bg-white/60 px-6 py-10 text-center">
          <p className="font-serif text-2xl font-light text-stone-900">Objetivo não encontrado</p>
          <Button className="mt-5" size="sm" onClick={() => navigate('/objetivo-vivo')}>
            Voltar para a lista
          </Button>
        </section>
      ) : (
        <div className="space-y-6">
          <ObjectiveHero objective={objective} eventsCount={events.length} />

          <ObjectiveCharacterPanel
            objective={objective}
            onGenerate={handleGenerateCharacter}
            onSave={handleSaveCharacter}
            onAddHabitToWeek={handleAddHabitToWeek}
            generating={generatingCharacter}
            saving={savingCharacter}
            addingHabitId={addingHabitId}
          />

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <ObjectivePlanPanel
              plan={objective.plan}
              onToggleStep={handleToggleStep}
              onEditStep={handleEditStep}
              onDeleteStep={handleDeleteStep}
              onOpenStep={handleOpenStep}
              selectedStep={objective.plan.find((step) => step.id === selectedStepId) || null}
              selectedStepIndex={selectedStepIndex}
              modalOpen={modalOpen}
              modalLoading={modalLoading}
              modalError={modalError}
              onCloseModal={handleCloseModal}
              savingStepId={savingStepId}
            />
            <ObjectiveTimeline events={events} />
          </div>

          <ObjectiveClarityPanel
            answers={objective.clarityAnswers}
            onSave={handleSaveAnswers}
            loading={loadingAnswers}
          />

          <ObjectiveCheckInPanel
            onSubmitCheckIn={handleSubmitCheckIn}
            onSubmitEvent={handleSubmitEvent}
            loadingCheckIn={loadingCheckIn}
            loadingEvent={loadingEvent}
          />
        </div>
      )}
    </div>
  )
}
