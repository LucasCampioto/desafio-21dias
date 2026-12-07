import Badge from '../../design-system/Badge'

function completedCount(plan) {
  return plan.filter((step) => step.done).length
}

export default function ObjectiveHero({ objective, eventsCount }) {
  const done = completedCount(objective.plan)
  const total = objective.plan.length || 1
  const percent = Math.round((done / total) * 100)

  return (
    <section className="overflow-hidden rounded-[2rem] bg-stone-900 px-6 py-8 text-beige shadow-2xl shadow-stone-900/20 md:px-8 md:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <Badge pulse>
            <span>Objetivo Vivo</span>
          </Badge>
          <h1 className="mt-4 font-serif text-4xl font-light leading-tight md:text-5xl">
            {objective.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-300 md:text-lg">
            {objective.summary}
          </p>
        </div>

        <div className="min-w-[220px] rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Próxima ação</p>
          <p className="mt-3 text-sm leading-relaxed text-beige">{objective.nextAction}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Posicionamento de hoje</p>
          <p className="mt-3 text-sm leading-relaxed text-stone-200">{objective.alignmentMessage}</p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-3 text-xs text-stone-400">
            {done}/{objective.plan.length} etapas concluídas
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-1">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Meta</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">{objective.targetDescription}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Memória viva</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">
              {eventsCount} registros acompanham este objetivo entre ações, desvios e realinhamentos.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
