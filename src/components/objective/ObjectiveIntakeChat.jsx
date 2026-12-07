import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import Button from '../../design-system/Button'

const INITIAL_PROMPT =
  'Oi! Que bom te ver por aqui. Me conta com carinho: qual objetivo você quer alcançar? Pode ser bem bruto — eu peço o que faltar.'

function createMessage(role, content, meta = {}) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    ...meta,
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="rounded-[1.6rem] rounded-bl-md bg-stone-900 px-4 py-3 text-beige">
        <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-stone-400">Aurora</p>
        <div className="flex h-5 items-center gap-1.5 px-0.5" aria-label="Aurora está digitando">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-beige/80 [animation-delay:-0.2s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-beige/80 [animation-delay:-0.1s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-beige/80" />
        </div>
      </div>
    </div>
  )
}

function ChatBubble({ message }) {
  const isAssistant = message.role === 'assistant'

  return (
    <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] rounded-[1.6rem] px-4 py-3 text-sm leading-relaxed md:max-w-[75%] md:text-base ${
          isAssistant
            ? 'rounded-bl-md bg-stone-900 text-beige'
            : 'rounded-br-md border border-stone-300/50 bg-white text-stone-900'
        }`}
      >
        {isAssistant && (
          <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-stone-400">Aurora</p>
        )}
        <p className="whitespace-pre-wrap">
          {message.content}
          {message.animating && (
            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-beige/80 align-middle" />
          )}
        </p>
      </div>
    </div>
  )
}

export default function ObjectiveIntakeChat({
  onGenerateIntake,
  onCreateObjective,
  loadingIntake,
  loadingCreate,
}) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [phase, setPhase] = useState('goal')
  const [goal, setGoal] = useState('')
  const [questions, setQuestions] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [typing, setTyping] = useState(false)
  const [revealing, setRevealing] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const revealChainRef = useRef(Promise.resolve())
  const bootstrappedRef = useRef(false)

  const interactionLocked = typing || revealing || loadingIntake || loadingCreate || phase === 'creating'
  const currentQuestion = questions[questionIndex] || ''

  const placeholder = useMemo(() => {
    if (phase === 'goal') return 'Ex.: quero fazer 5k a mais este mês'
    if (phase === 'questions') return 'Pode responder do seu jeito, com calma'
    return 'Estou montando seu plano...'
  }, [phase])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing, revealing])

  useEffect(() => {
    if (!interactionLocked && (phase === 'goal' || phase === 'questions')) {
      inputRef.current?.focus()
    }
  }, [interactionLocked, phase, questionIndex])

  const enqueueAssistantMessage = (content) => {
    const run = async () => {
      setTyping(true)
      await delay(650 + Math.floor(Math.random() * 450))
      setTyping(false)

      const message = createMessage('assistant', '', { animating: true })
      setMessages((current) => [...current, message])
      setRevealing(true)

      const step = content.length > 120 ? 2 : 1
      const tick = content.length > 180 ? 12 : 16

      for (let index = step; index <= content.length; index += step) {
        const slice = content.slice(0, index)
        setMessages((current) =>
          current.map((item) => (item.id === message.id ? { ...item, content: slice } : item)),
        )
        await delay(tick)
      }

      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, content, animating: false } : item,
        ),
      )
      setRevealing(false)
    }

    revealChainRef.current = revealChainRef.current.then(run, run)
    return revealChainRef.current
  }

  useEffect(() => {
    if (bootstrappedRef.current) return
    bootstrappedRef.current = true
    enqueueAssistantMessage(INITIAL_PROMPT)
  }, [])

  const pushUserMessage = (content) => {
    setMessages((current) => [...current, createMessage('user', content)])
  }

  const handleSendGoal = async () => {
    const value = draft.trim()
    if (!value || interactionLocked) return

    setDraft('')
    setGoal(value)
    pushUserMessage(value)
    setTyping(true)

    try {
      const data = await onGenerateIntake(value)
      const nextQuestions = Array.isArray(data?.questions) ? data.questions.filter(Boolean) : []
      setTyping(false)

      if (nextQuestions.length === 0) {
        await enqueueAssistantMessage(
          'Hmm, não consegui montar boas perguntas agora. Quer tentar me contar o objetivo de outro jeito?',
        )
        setPhase('goal')
        return
      }

      setQuestions(nextQuestions)
      setQuestionIndex(0)
      setAnswers([])
      setPhase('questions')
      await enqueueAssistantMessage(nextQuestions[0])
    } catch {
      setTyping(false)
      await enqueueAssistantMessage(
        'Desculpa, travei um pouquinho aqui. Pode me mandar o objetivo de novo em instantes?',
      )
      setPhase('goal')
    }
  }

  const finishWithAnswers = async (finalAnswers) => {
    setPhase('creating')
    setTyping(true)

    try {
      await onCreateObjective(goal, finalAnswers)
    } catch {
      setTyping(false)
      await enqueueAssistantMessage(
        'Poxa, não consegui montar o plano agora. Se quiser, responde de novo a última pergunta que eu tento outra vez.',
      )
      setPhase('questions')
      setQuestionIndex(Math.max(questions.length - 1, 0))
    }
  }

  const handleSendAnswer = async () => {
    const value = draft.trim()
    if (!value || interactionLocked || phase !== 'questions') return

    const answerEntry = {
      id: `q-${questionIndex + 1}`,
      question: currentQuestion,
      answer: value,
    }
    const nextAnswers = [...answers, answerEntry]
    setAnswers(nextAnswers)
    setDraft('')
    pushUserMessage(value)

    const nextIndex = questionIndex + 1
    if (nextIndex < questions.length) {
      setQuestionIndex(nextIndex)
      await enqueueAssistantMessage(questions[nextIndex])
      return
    }

    await finishWithAnswers(nextAnswers)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (phase === 'goal') {
      await handleSendGoal()
      return
    }
    if (phase === 'questions') {
      await handleSendAnswer()
    }
  }

  return (
    <section className="flex h-[min(70vh,720px)] max-h-[calc(100vh-11rem)] flex-col overflow-hidden rounded-[2rem] border border-stone-300/40 bg-white/70 shadow-sm">
      <div className="shrink-0 border-b border-stone-300/40 px-5 py-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Conversa com a Aurora</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-stone-900">Descoberta do objetivo</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
          Uma pergunta por vez, no seu ritmo. Quando o plano estiver pronto, esta conversa some e o
          objetivo entra em ação.
        </p>
      </div>

      <div className="objective-chat-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 md:px-6">
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {typing && <TypingBubble />}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-stone-300/40 bg-stone-50/80 px-4 py-4 md:px-6"
      >
        <div className="flex items-end gap-3">
          <label className="block min-w-0 flex-1">
            <span className="sr-only">Mensagem</span>
            <textarea
              ref={inputRef}
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
              placeholder={placeholder}
              disabled={interactionLocked}
              className="w-full resize-none rounded-[1.4rem] border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-900/10 disabled:opacity-60"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            className="shrink-0 !rounded-[1.2rem] px-4"
            disabled={interactionLocked || !draft.trim()}
            icon={<Icon icon="solar:plain-2-linear" width={18} />}
          >
            Enviar
          </Button>
        </div>
        {phase === 'questions' && questions.length > 0 && (
          <p className="mt-3 text-xs text-stone-500">
            Pergunta {Math.min(questionIndex + 1, questions.length)} de {questions.length}
          </p>
        )}
      </form>
    </section>
  )
}
