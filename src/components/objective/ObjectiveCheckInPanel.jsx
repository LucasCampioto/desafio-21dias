import { useMemo, useState } from 'react'
import Button from '../../design-system/Button'
import Textarea from '../../design-system/Textarea'

const CHECKIN_OPTIONS = [
  { value: 'firme', label: 'Firme' },
  { value: 'agindo', label: 'Agindo' },
  { value: 'travei', label: 'Travei' },
  { value: 'desviei', label: 'Desviei' },
  { value: 'escassez', label: 'Escassez' },
]

const EVENT_OPTIONS = [
  { value: 'evidence', label: 'Registrar evidência' },
  { value: 'action_done', label: 'Registrar ação feita' },
  { value: 'deviation', label: 'Registrar desvio' },
  { value: 'milestone', label: 'Registrar marco' },
]

export default function ObjectiveCheckInPanel({
  onSubmitCheckIn,
  onSubmitEvent,
  loadingCheckIn,
  loadingEvent,
}) {
  const [status, setStatus] = useState('agindo')
  const [checkInNote, setCheckInNote] = useState('')
  const [eventType, setEventType] = useState('evidence')
  const [eventNote, setEventNote] = useState('')

  const eventLabel = useMemo(
    () => EVENT_OPTIONS.find((option) => option.value === eventType)?.label || 'Registrar evidência',
    [eventType],
  )

  const submitCheckIn = async (event) => {
    event.preventDefault()
    await onSubmitCheckIn(status, checkInNote)
    setCheckInNote('')
  }

  const submitEvent = async (event) => {
    event.preventDefault()
    await onSubmitEvent(eventType, eventNote, eventLabel)
    setEventNote('')
  }

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={submitCheckIn} className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Check-in</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Como você está no caminho?</h2>

        <div className="mt-5 flex flex-wrap gap-2">
          {CHECKIN_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatus(option.value)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                status === option.value
                  ? 'bg-stone-900 text-beige'
                  : 'border border-stone-300 bg-white text-stone-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Textarea
          variant="light"
          wrapperClassName="mt-5"
          label="O que aconteceu desde o último retorno?"
          placeholder="Conte rapidamente o que te ajudou, travou ou desviou."
          value={checkInNote}
          onChange={(event) => setCheckInNote(event.target.value)}
        />

        <Button type="submit" variant="primary" size="sm" className="mt-4" disabled={loadingCheckIn}>
          {loadingCheckIn ? 'Realinhando...' : 'Salvar check-in'}
        </Button>
      </form>

      <form onSubmit={submitEvent} className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Memória viva</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Registre um momento importante</h2>

        <div className="mt-5 flex flex-wrap gap-2">
          {EVENT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setEventType(option.value)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                eventType === option.value
                  ? 'bg-stone-900 text-beige'
                  : 'border border-stone-300 bg-white text-stone-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Textarea
          variant="light"
          wrapperClassName="mt-5"
          label="O que vale lembrar?"
          placeholder="Ex.: enviei 4 propostas, percebi medo de vender, fechei uma conversa importante..."
          value={eventNote}
          onChange={(event) => setEventNote(event.target.value)}
        />

        <Button type="submit" variant="secondary" size="sm" className="mt-4" disabled={loadingEvent}>
          {loadingEvent ? 'Salvando...' : 'Salvar registro'}
        </Button>
      </form>
    </section>
  )
}
