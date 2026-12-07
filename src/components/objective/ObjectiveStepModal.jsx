import { useEffect } from 'react'
import { Icon } from '@iconify/react'
import Button from '../../design-system/Button'

function formatGuide(guide) {
  const text = (guide || '').trim()
  if (!text) return []
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export default function ObjectiveStepModal({
  step,
  index,
  open,
  loading,
  error,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open || !step) return null

  const paragraphs = formatGuide(step.guide)

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Fechar modal"
        className="absolute inset-0 bg-stone-950/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="objective-step-modal-title"
        className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-stone-300/40 bg-[#F7F5EE] shadow-2xl shadow-stone-900/20"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-300/40 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
              Etapa {index + 1}
            </p>
            <h2
              id="objective-step-modal-title"
              className="mt-2 font-serif text-3xl font-light leading-tight text-stone-900"
            >
              {step.title}
            </h2>
            {step.detail && (
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{step.detail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 transition hover:border-stone-400"
            aria-label="Fechar"
          >
            <Icon icon="solar:close-circle-linear" width={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Como executar</p>

          {loading ? (
            <div className="mt-5 flex items-center gap-3 text-sm text-stone-600">
              <Icon icon="svg-spinners:ring-resize" width={18} />
              Aurora está detalhando esta ação...
            </div>
          ) : error ? (
            <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : paragraphs.length > 0 ? (
            <div className="mt-4 space-y-3">
              {paragraphs.map((line) => (
                <p key={line} className="text-sm leading-relaxed text-stone-700 md:text-base">
                  {line.replace(/^[-•*]\s*/, '')}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-stone-600">
              Ainda não há um guia detalhado para esta etapa.
            </p>
          )}
        </div>

        <div className="border-t border-stone-300/40 px-6 py-4">
          <Button size="sm" variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  )
}
