import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, RotateCcw, User, Bot } from 'lucide-react'
import { advisorApi } from '../api'
import { useAuthStore } from '../store/authStore'

// ── Suggested quick questions ──────────────────────────────────────────
const QUICK_QUESTIONS = [
  { emoji: '💰', label: 'How should I price this?',       q: 'How should I price this product to maximize profit while staying competitive?' },
  { emoji: '📱', label: 'Which platform first?',          q: 'Which platform should I start selling on first and how do I set it up?' },
  { emoji: '🌿', label: 'Eco premium strategy',           q: 'How can I use the eco-friendly nature of my product to charge a premium?' },
  { emoji: '📸', label: 'How to photograph it?',          q: 'What photography tips will make my product sell better online?' },
  { emoji: '📦', label: 'How to package & ship?',        q: 'How should I package and ship my handmade product safely and affordably?' },
  { emoji: '🎯', label: 'Find my target buyer',           q: 'Who exactly is my ideal customer and how do I reach them?' },
]

// ── Single chat bubble ─────────────────────────────────────────────────
function Bubble({ role, content, isStreaming }) {
  const isBot = role === 'assistant'
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isBot ? '' : 'flex-row-reverse'}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold
        ${isBot
          ? 'bg-terracotta-500 text-white'
          : 'bg-soft border border-warm'
        }`}
        style={isBot ? { background: 'var(--color-accent)', color: '#fff' } : {}}
      >
        {isBot
          ? <Bot size={15} style={{ color: '#fff' }} />
          : <User size={15} style={{ color: 'var(--color-text-muted)' }} />
        }
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isBot ? 'rounded-tl-sm' : 'rounded-tr-sm'
        }`}
        style={isBot
          ? { background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-body)' }
          : { background: 'var(--color-accent)', color: '#fff' }
        }
      >
        {content}
        {isStreaming && (
          <span className="inline-block w-1.5 h-4 ml-1 rounded-sm animate-pulse"
            style={{ background: 'var(--color-accent)', verticalAlign: 'middle' }} />
        )}
      </div>
    </motion.div>
  )
}

// ── Typing indicator ───────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
      <div className="w-8 h-8 rounded-full flex items-center justify-center"
        style={{ background: 'var(--color-accent)' }}>
        <Bot size={15} style={{ color: '#fff' }} />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        {[0, 0.15, 0.3].map((delay, i) => (
          <motion.div key={i} className="w-2 h-2 rounded-full"
            style={{ background: 'var(--color-text-faint)' }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay }} />
        ))}
      </div>
    </motion.div>
  )
}

export default function BusinessAdvisor({ mlData, product }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Namaste! 🌸 I'm Kala Didi, your AI business advisor.\n\nI've analysed your product data — ${
        mlData?.demand_level === 'High' ? 'great news, demand is high! 🔥' : 'let\'s work on growing your sales!'
      } ${
        mlData?.undervaluation_score > 30
          ? `You may be undercharging by ~${mlData.undervaluation_score}% — let's fix that.`
          : 'Your pricing looks reasonable!'
      }\n\nWhat would you like help with today?`,
    },
  ])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [showQuickQ, setShowQuickQ] = useState(true)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const { token } = useAuthStore()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = text.trim()
    if (!msg || isStreaming) return

    setShowQuickQ(false)
    const userMsg = { role: 'user', content: msg }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setIsStreaming(true)

    // Add placeholder bot message
    const botPlaceholder = { role: 'assistant', content: '' }
    setMessages([...newMessages, botPlaceholder])

    try {
      const res = await advisorApi.chat(
        msg,
        mlData || {},
        newMessages.slice(-6).map(m => ({ role: m.role, content: m.content })),
        token,
      )

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let botContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            if (parsed.token) {
              botContent += parsed.token
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { role: 'assistant', content: botContent }
                return updated
              })
            }
          } catch (_) {}
        }
      }
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I had trouble connecting. Please try again in a moment.',
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
      inputRef.current?.focus()
    }
  }

  const reset = () => {
    setMessages([{
      role: 'assistant',
      content: `Namaste! 🌸 I'm Kala Didi. Ready for a fresh conversation! What would you like to know?`,
    }])
    setShowQuickQ(true)
    setInput('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="rounded-3xl overflow-hidden border"
      style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
    >
      {/* ── Header ── */}
      <div className="px-6 py-4 flex items-center justify-between border-b"
        style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}>
        <div className="flex items-center gap-3">
          {/* Animated avatar */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'var(--color-accent)' }}>
              <Sparkles size={18} style={{ color: '#fff' }} />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 bg-green-400"
              style={{ borderColor: 'var(--color-surface)' }} />
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>Kala Didi</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>AI Business Advisor · Online</p>
          </div>
        </div>
        <button onClick={reset} title="Start over"
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-soft)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <RotateCcw size={15} />
        </button>
      </div>

      {/* ── ML Context strip ── */}
      {mlData && (
        <div className="px-6 py-2.5 flex flex-wrap gap-3 border-b text-xs"
          style={{ borderColor: 'var(--color-border)', background: 'rgba(193,80,46,0.04)' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>Context loaded:</span>
          <span className="font-semibold" style={{ color: 'var(--color-accent)' }}>
            ₹{mlData.price_min?.toLocaleString()}–{mlData.price_max?.toLocaleString()}
          </span>
          <span style={{ color: 'var(--color-text-muted)' }}>·</span>
          <span className="font-semibold" style={{ color: mlData.demand_level === 'High' ? '#15803d' : 'var(--color-accent)' }}>
            {mlData.demand_level} demand
          </span>
          <span style={{ color: 'var(--color-text-muted)' }}>·</span>
          <span className="font-semibold" style={{ color: 'var(--color-text-body)' }}>
            {mlData.undervaluation_score}% undervalued
          </span>
          <span style={{ color: 'var(--color-text-muted)' }}>·</span>
          <span className="font-semibold" style={{ color: '#4A7C59' }}>
            Eco {mlData.eco_score}/100
          </span>
        </div>
      )}

      {/* ── Messages ── */}
      <div className="h-80 overflow-y-auto p-5 space-y-4 scrollbar-thin">
        {messages.map((m, i) => (
          <Bubble
            key={i}
            role={m.role}
            content={m.content}
            isStreaming={isStreaming && i === messages.length - 1 && m.role === 'assistant'}
          />
        ))}
        {isStreaming && messages[messages.length - 1]?.content === '' && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* ── Quick questions ── */}
      <AnimatePresence>
        {showQuickQ && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 pb-2"
          >
            <p className="text-xs uppercase tracking-widest mb-2.5" style={{ color: 'var(--color-text-faint)' }}>
              Quick questions
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_QUESTIONS.map(({ emoji, label, q }) => (
                <button
                  key={label}
                  onClick={() => sendMessage(q)}
                  disabled={isStreaming}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-200 disabled:opacity-50"
                  style={{
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-body)',
                    background: 'var(--color-surface)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--color-accent)'
                    e.currentTarget.style.color = 'var(--color-accent)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.color = 'var(--color-text-body)'
                  }}
                >
                  {emoji} {label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input ── */}
      <div className="px-5 pb-5 pt-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Ask Kala Didi anything about your business…"
            disabled={isStreaming}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200 disabled:opacity-60"
            style={{
              background: 'var(--color-surface)',
              border: '1.5px solid var(--color-border)',
              color: 'var(--color-text)',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isStreaming}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-40"
            style={{ background: 'var(--color-accent)' }}
          >
            <Send size={15} style={{ color: '#fff' }} />
          </button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: 'var(--color-text-faint)' }}>
          Powered by Groq · LLaMA 3.1 · Context-aware advice
        </p>
      </div>
    </motion.div>
  )
}
