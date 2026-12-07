import { useState } from 'react'
import { Icon } from '@iconify/react'
import Button from '../../design-system/Button'
import Input from '../../design-system/Input'
import Textarea from '../../design-system/Textarea'
import ObjectiveStepModal from './ObjectiveStepModal'

function StepEditor({ step, onSave, onCancel, saving }) {
  const [title, setTitle] = useState(step.title || '')
  const [detail, setDetail] = useState(step.detail || '')

  return (
    <div className="space-y-3 rounded-3xl border border-stone-300/60 bg-white px-5 py-4">
      <Input
        label="Título da ação"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Textarea
        variant="light"
        label="Detalhe"
        value={detail}
        onChange={(event) => setDetail(event.target.value)}
        placeholder="O que precisa acontecer nesta etapa"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={saving || !title.trim()}
          onClick={() => onSave({ title: title.trim(), detail: detail.trim() })}
        >
          {saving ? 'Salvando...' : 'Salvar ação'}
        </Button>
        <Button size="sm" variant="secondary" disabled={saving} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}

export default function ObjectivePlanPanel({
  plan,
  onToggleStep,
  onEditStep,
  onDeleteStep,
  onOpenStep,
  selectedStep,
  selectedStepIndex,
  modalOpen,
  modalLoading,
  modalError,
  onCloseModal,
  savingStepId,
}) {
  const [editingStepId, setEditingStepId] = useState(null)

  return (
    <section className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Plano adaptativo</p>
          <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Etapas do caminho</h2>
          <p className="mt-2 text-sm text-stone-600">Toque em uma etapa para ver o guia detalhado.</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {plan.map((step, index) => {
          if (editingStepId === step.id) {
            return (
              <StepEditor
                key={step.id}
                step={step}
                saving={savingStepId === step.id}
                onCancel={() => setEditingStepId(null)}
                onSave={async (payload) => {
                  await onEditStep(step, payload)
                  setEditingStepId(null)
                }}
              />
            )
          }

          return (
            <div
              key={step.id}
              className={`rounded-3xl border px-5 py-4 transition ${
                step.done
                  ? 'border-lime/40 bg-lime/10'
                  : 'border-stone-300/50 bg-stone-50/70 hover:border-stone-400/70'
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenStep(step, index)}
                className="w-full text-left"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      step.done ? 'bg-lime text-stone-900' : 'bg-stone-900 text-beige'
                    }`}
                  >
                    {step.done ? <Icon icon="solar:check-read-linear" width={16} /> : index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-stone-900">{step.title}</p>
                      <Icon
                        icon="solar:maximize-square-linear"
                        width={18}
                        className="mt-0.5 shrink-0 text-stone-400"
                      />
                    </div>
                    {step.detail && (
                      <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.detail}</p>
                    )}
                  </div>
                </div>
              </button>

              <div className="mt-3 flex flex-wrap gap-2 pl-11">
                <button
                  type="button"
                  onClick={() => onToggleStep(step)}
                  disabled={savingStepId === step.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 transition hover:border-stone-400"
                >
                  <Icon
                    icon={step.done ? 'solar:restart-linear' : 'solar:check-circle-linear'}
                    width={14}
                  />
                  {step.done ? 'Reabrir' : 'Concluir'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingStepId(step.id)}
                  disabled={Boolean(savingStepId)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 transition hover:border-stone-400"
                >
                  <Icon icon="solar:pen-linear" width={14} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteStep(step)}
                  disabled={Boolean(savingStepId) || plan.length <= 1}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 transition hover:border-red-300 hover:text-red-700 disabled:opacity-40"
                >
                  <Icon icon="solar:trash-bin-trash-linear" width={14} />
                  Excluir
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <ObjectiveStepModal
        open={modalOpen}
        step={selectedStep}
        index={selectedStepIndex}
        loading={modalLoading}
        error={modalError}
        onClose={onCloseModal}
      />
    </section>
  )
}
