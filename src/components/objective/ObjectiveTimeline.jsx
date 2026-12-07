function labelForType(type) {
  switch (type) {
    case 'checkin':
      return 'Check-in'
    case 'deviation':
      return 'Desvio'
    case 'action_done':
      return 'Ação'
    case 'evidence':
      return 'Evidência'
    case 'ai_realign':
      return 'IA'
    case 'milestone':
      return 'Marco'
    case 'intake_answer':
      return 'Diagnóstico'
    default:
      return 'Registro'
  }
}

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ObjectiveTimeline({ events }) {
  return (
    <section className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Linha do tempo</p>
      <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">O que aconteceu no caminho</h2>

      <div className="mt-6 space-y-4">
        {events.length === 0 ? (
          <p className="text-sm text-stone-500">Seus registros e realinhamentos vão aparecer aqui.</p>
        ) : (
          events.map((event) => (
            <article key={event.id} className="relative rounded-3xl border border-stone-300/40 bg-stone-50/70 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-stone-900 px-2.5 py-1 text-[10px] uppercase tracking-wide text-beige">
                  {labelForType(event.type)}
                </span>
                {event.status && (
                  <span className="rounded-full bg-stone-900/5 px-2.5 py-1 text-[10px] uppercase tracking-wide text-stone-600">
                    {event.status}
                  </span>
                )}
                <span className="text-xs text-stone-400">{formatDateTime(event.createdAt)}</span>
              </div>
              {event.title && <p className="mt-3 font-medium text-stone-900">{event.title}</p>}
              {event.note && <p className="mt-2 text-sm leading-relaxed text-stone-600">{event.note}</p>}
            </article>
          ))
        )}
      </div>
    </section>
  )
}
