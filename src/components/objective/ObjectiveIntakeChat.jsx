import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import Button from '../../design-system/Button'
import { STORAGE_KEYS } from '../../lib/constants'
import { readStorage, removeStorage, writeStorage } from '../../lib/utils'

// Mesmos limites do backend e dos agents.
const GOAL_MAX_LENGTH = 1000
const ANSWER_MAX_LENGTH = 1500

const INITIAL_PROMPT =
  'Oi! Que bom te ver por aqui. Me conta com carinho: qual objetivo você quer alcançar? Pode ser bem bruto — eu peço o que faltar.'

const RETRY_MESSAGE =
  'Poxa, não consegui montar o plano agora. Suas respostas estão guardadas: é só tocar em “Tentar de novo”.'

// Rascunho salvo no navegador para nada se perder se a página recarregar ou a IA falhar.
function loadDraft() {
  const saved = readStorage(STORAGE_KEYS.OBJECTIVE_INTAKE_DRAFT, null)
  if (!saved || typeof saved !== 'object') return null
  return {
    goal: typeof saved.goal === 'string' ? saved.goal : '',
    questions: Array.isArray(saved.questions) ? saved.questions.filter(Boolean) : [],
    answers: Array.isArray(saved.answers) ? saved.answers : [],
    questionIndex: Number(saved.questionIndex) || 0,
    draft: typeof saved.draft === 'string' ? saved.draft : '',
  }
}

function rebuildMessages(saved, retry) {
  const messages = [createMessage('assistant', INITIAL_PROMPT)]
  if (!saved.goal) return messages
  messages.push(createMessage('user', saved.goal))
  saved.answers.forEach((item) => {
    messages.push(createMessage('assistant', item.question))
    messages.push(createMessage('user', item.answer))
  })
  if (retry) {
    messages.push(createMessage('assistant', RETRY_MESSAGE))
  } else if (saved.questions[saved.questionIndex]) {
    messages.push(createMessage('assistant', saved.questions[saved.questionIndex]))
  }
  return messages
}

function initialState() {
  const saved = loadDraft()
  if (!saved || (!saved.goal && !saved.draft)) return null
  if (!saved.goal || saved.questions.length === 0) {
    // Objetivo enviado mas sem perguntas ainda: devolve o texto ao campo para reenviar.
    const draft = saved.draft || saved.goal
    return {
      ...saved,
      goal: '',
      draft,
      phase: 'goal',
      messages: rebuildMessages({ ...saved, goal: '' }, false),
    }
  }
  const allAnswered = saved.answers.length >= saved.questions.length
  const questionIndex = Math.min(saved.answers.length, saved.questions.length - 1)
  const restored = { ...saved, questionIndex }
  return {
    ...restored,
    phase: allAnswered ? 'retry' : 'questions',
    messages: rebuildMessages(restored, allAnswered),
  }
}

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
  const [restored] = useState(initialState)
  const [messages, setMessages] = useState(() => restored?.messages || [])
  const [draft, setDraft] = useState(() => restored?.draft || '')
  const [phase, setPhase] = useState(() => restored?.phase || 'goal')
  const [goal, setGoal] = useState(() => restored?.goal || '')
  const [questions, setQuestions] = useState(() => restored?.questions || [])
  const [questionIndex, setQuestionIndex] = useState(() => restored?.questionIndex || 0)
  const [answers, setAnswers] = useState(() => restored?.answers || [])
  const [typing, setTyping] = useState(false)
  const [revealing, setRevealing] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const revealChainRef = useRef(Promise.resolve())
  const bootstrappedRef = useRef(Boolean(restored))
  const finishedRef = useRef(false)

  useEffect(() => {
    if (finishedRef.current) return
    if (!goal && !draft.trim()) {
      removeStorage(STORAGE_KEYS.OBJECTIVE_INTAKE_DRAFT)
      return
    }
    writeStorage(STORAGE_KEYS.OBJECTIVE_INTAKE_DRAFT, { goal, questions, answers, questionIndex, draft })
  }, [goal, questions, answers, questionIndex, draft])

  const interactionLocked = typing || revealing || loadingIntake || loadingCreate || phase === 'creating'
  const currentQuestion = questions[questionIndex] || ''

  const placeholder = useMemo(() => {
    if (phase === 'goal') return 'Ex.: quero fazer 5k a mais este mês'
    if (phase === 'questions') return 'Pode responder do seu jeito, com calma'
    if (phase === 'retry') return 'Suas respostas estão guardadas'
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
      setGoal('')
      setDraft(value)
      await enqueueAssistantMessage(
        'Desculpa, travei um pouquinho aqui. Deixei o seu texto de volta no campo: é só enviar de novo.',
      )
      setPhase('goal')
    }
  }

  const finishWithAnswers = async (finalAnswers) => {
    setPhase('creating')
    setTyping(true)

    try {
      await onCreateObjective(goal, finalAnswers)
      finishedRef.current = true
      removeStorage(STORAGE_KEYS.OBJECTIVE_INTAKE_DRAFT)
    } catch {
      setTyping(false)
      await enqueueAssistantMessage(RETRY_MESSAGE)
      setPhase('retry')
    }
  }

  const handleRestart = () => {
    const confirmed = window.confirm('Apagar esta conversa e começar um novo objetivo do zero?')
    if (!confirmed) return
    removeStorage(STORAGE_KEYS.OBJECTIVE_INTAKE_DRAFT)
    setGoal('')
    setDraft('')
    setQuestions([])
    setAnswers([])
    setQuestionIndex(0)
    setPhase('goal')
    setMessages([createMessage('assistant', INITIAL_PROMPT)])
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

  const draftLimit = phase === 'goal' ? GOAL_MAX_LENGTH : ANSWER_MAX_LENGTH

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (phase === 'goal') {
      await handleSendGoal()
      return
    }
    if (phase === 'questions') {
      await handleSendAnswer()
      return
    }
    if (phase === 'retry') {
      await finishWithAnswers(answers)
    }
  }

  return (
    <section className="flex h-[min(70vh,720px)] max-h-[calc(100vh-11rem)] flex-col overflow-hidden rounded-[2rem] border border-stone-300/40 bg-white/70 shadow-sm">
      <div className="shrink-0 border-b border-stone-300/40 px-5 py-4 md:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Conversa com a Aurora</p>
          {goal && !interactionLocked && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1 text-xs text-stone-500 transition hover:text-stone-900"
            >
              <Icon icon="solar:restart-linear" width={14} />
              Começar de novo
            </button>
          )}
        </div>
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
        {phase === 'retry' ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone-600">
              {answers.length} respostas guardadas. Nada se perdeu.
            </p>
            <Button
              type="submit"
              size="sm"
              disabled={interactionLocked}
              icon={<Icon icon="solar:restart-linear" width={18} />}
            >
              Tentar de novo
            </Button>
          </div>
        ) : (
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
              maxLength={draftLimit}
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
        )}
        {draft.length > draftLimit * 0.8 && (
          <p className="mt-2 text-right text-xs text-stone-500">
            {draft.length}/{draftLimit} caracteres
          </p>
        )}
        {phase === 'questions' && questions.length > 0 && (
          <p className="mt-3 text-xs text-stone-500">
            Pergunta {Math.min(questionIndex + 1, questions.length)} de {questions.length}
          </p>
        )}
      </form>
    </section>
  )
}
