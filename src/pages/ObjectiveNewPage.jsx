import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import PageHeader from '../design-system/PageHeader'
import Badge from '../design-system/Badge'
import * as objectiveController from '../controllers/objectiveController'
import ObjectiveIntakeChat from '../components/objective/ObjectiveIntakeChat'

export default function ObjectiveNewPage() {
  const navigate = useNavigate()
  const [loadingIntake, setLoadingIntake] = useState(false)
  const [loadingCreate, setLoadingCreate] = useState(false)
  const [error, setError] = useState(null)

  const handleGenerateIntake = async (goal) => {
    setLoadingIntake(true)
    setError(null)
    try {
      return await objectiveController.requestObjectiveIntake(goal)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível entender este objetivo agora.'
      setError(message)
      throw err
    } finally {
      setLoadingIntake(false)
    }
  }

  const handleCreateObjective = async (goal, answers) => {
    setLoadingCreate(true)
    setError(null)
    try {
      const data = await objectiveController.createObjective(goal, answers)
      const id = data.objective?.id
      if (id) {
        navigate(`/objetivo-vivo/${id}`, { replace: true })
      } else {
        navigate('/objetivo-vivo', { replace: true })
      }
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível criar o objetivo vivo.'
      setError(message)
      throw err
    } finally {
      setLoadingCreate(false)
    }
  }

  return (
    <div className="px-4 py-8 md:px-8 lg:px-12">
      <Link
        to="/objetivo-vivo"
        className="mb-6 inline-flex items-center gap-2 text-sm text-stone-500 transition hover:text-stone-900"
      >
        <Icon icon="solar:arrow-left-linear" width={18} />
        Voltar para a lista
      </Link>

      <PageHeader
        badge={
          <Badge pulse>
            <span>Nova descoberta</span>
          </Badge>
        }
        title="Novo objetivo"
        subtitle="Converse com a Aurora. Quando o plano nascer, você entra direto no acompanhamento."
      />

      {error && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <ObjectiveIntakeChat
        onGenerateIntake={handleGenerateIntake}
        onCreateObjective={handleCreateObjective}
        loadingIntake={loadingIntake}
        loadingCreate={loadingCreate}
      />
    </div>
  )
}
