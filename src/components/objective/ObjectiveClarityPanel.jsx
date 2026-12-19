import { useEffect, useState } from 'react'
import Button from '../../design-system/Button'
import Textarea from '../../design-system/Textarea'

export default function ObjectiveClarityPanel({ answers, onSave, loading }) {
  const [drafts, setDrafts] = useState([])
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setDrafts(
      Array.isArray(answers)
        ? answers.map((item) => ({
            id: item.id,
            question: item.question,
            answer: item.answer || '',
          }))
        : [],
    )
    setDirty(false)
  }, [answers])

  if (!drafts.length) return null

  const handleChange = (index, value) => {
    setDrafts((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, answer: value } : item,
      ),
    )
    setDirty(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = drafts.map((item) => ({
      id: item.id,
      question: item.question,
      answer: item.answer.trim(),
    }))
    if (payload.some((item) => !item.answer)) return
    await onSave(payload)
    setDirty(false)
  }

  return (
    <section className="rounded-[2rem] border border-stone-300/40 bg-white/60 p-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Diagnóstico</p>
      <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Respostas que moldam o plano</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
        Se você editar alguma resposta e salvar, a Aurora regenera o plano com base no novo contexto.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {drafts.map((item, index) => (
          <Textarea
            key={item.id || item.question}
            variant="light"
            label={item.question}
            value={item.answer}
            maxLength={1500}
            onChange={(event) => handleChange(index, event.target.value)}
            placeholder="Atualize com o contexto real"
          />
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={loading || !dirty || drafts.some((item) => !item.answer.trim())}>
            {loading ? 'Regenerando plano...' : 'Salvar e regenerar plano'}
          </Button>
          {dirty && !loading && (
            <p className="text-xs text-stone-500">Há alterações pendentes no diagnóstico.</p>
          )}
        </div>
      </form>
    </section>
  )
}
