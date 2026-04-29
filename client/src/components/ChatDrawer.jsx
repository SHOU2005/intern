import { useState, useRef, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { streamChat } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

function Spinner() {
  return <div className="dots ml-1 mt-1"><span /><span /><span /></div>
}

export default function ChatDrawer() {
  const { chatDrawerIntern, setChatDrawerOpen, convs, pushMsg, updateLastMsg, apiKey, setModal } = useApp()
  const cfg = INTERNS[chatDrawerIntern]
  const msgs = convs[chatDrawerIntern] || []
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  useEffect(() => {
    inputRef.current?.focus()
  }, [chatDrawerIntern])

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    if (!apiKey) { setModal('settings'); return }

    setInput('')
    setLoading(true)

    pushMsg(chatDrawerIntern, { role: 'user', content: text })
    pushMsg(chatDrawerIntern, { role: 'assistant', content: '' })

    const history = [...msgs, { role: 'user', content: text }].map(m => ({
      role: m.role, content: m.content
    }))

    await streamChat({
      messages: history,
      apiKey,
      onChunk: chunk => updateLastMsg(chatDrawerIntern, prev => prev + chunk),
      onDone: () => setLoading(false),
      onError: e => {
        updateLastMsg(chatDrawerIntern, `Error: ${e}`)
        setLoading(false)
      },
    })
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="w-[400px] shrink-0 flex flex-col h-full border-l border-bdr bg-surface animate-slide-up">
      {/* Header */}
      <div className="px-4 py-3 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: cfg.color + '22', color: cfg.color }}
          >
            {cfg.initial}
          </div>
          <div>
            <div className="text-sm font-semibold text-tx">{cfg.name}</div>
            <div className="text-[11px] text-muted">{cfg.role}</div>
          </div>
        </div>
        <button
          onClick={() => setChatDrawerOpen(false)}
          className="w-7 h-7 flex items-center justify-center text-muted hover:text-tx hover:bg-card rounded-lg transition-colors text-sm"
        >
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {msgs.length === 0 && (
          <div className="text-center py-10">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold mx-auto mb-3"
              style={{ background: cfg.color + '22', color: cfg.color }}
            >
              {cfg.initial}
            </div>
            <p className="text-xs text-muted mb-3">Chat with {cfg.name}</p>
            <p className="text-[11px] text-muted/70 italic"
              dangerouslySetInnerHTML={{ __html: cfg.hint }} />
            <div className="mt-4 flex flex-col gap-2">
              {cfg.quickActions?.slice(0, 3).map(qa => (
                <button
                  key={qa.label}
                  onClick={() => setInput(qa.prompt)}
                  className="px-3 py-2 bg-card border border-bdr rounded-lg text-xs text-dim hover:text-tx hover:bg-card2 transition-colors text-left"
                >
                  {qa.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((msg, i) => (
          <div key={i} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            {/* Sender label */}
            <span className="text-[10px] font-medium px-1" style={{ color: msg.role === 'user' ? '#ff6835' : cfg.color }}>
              {msg.role === 'user' ? 'You (Shourya)' : cfg.name}
            </span>
            <div className="flex items-start gap-2">
              {msg.role === 'assistant' && (
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5"
                  style={{ background: cfg.color + '22', color: cfg.color }}
                >
                  {cfg.initial}
                </div>
              )}
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                  msg.role === 'user'
                    ? 'bg-orange text-white rounded-tr-sm'
                    : 'bg-card2 border border-bdr text-tx rounded-tl-sm'
                }`}
              >
                {msg.content === '' && msg.role === 'assistant' ? (
                  <Spinner />
                ) : msg.role === 'assistant' ? (
                  <div className="md text-xs text-dim leading-relaxed" dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                ) : (
                  <span className="text-xs leading-relaxed">{msg.content}</span>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 bg-orange/20 text-orange">
                  S
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-3 pb-3 shrink-0">
        <div className="flex items-end gap-2 bg-card border border-bdr rounded-xl px-3 py-2 focus-within:border-orange/40 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={cfg.placeholder}
            rows={1}
            className="flex-1 bg-transparent text-xs text-tx placeholder-muted resize-none focus:outline-none max-h-32"
            style={{ minHeight: '20px' }}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-sm transition-all shrink-0 disabled:opacity-30"
            style={{ background: cfg.color, color: '#fff' }}
          >
            ↑
          </button>
        </div>
        <div className="text-[10px] text-muted mt-1 text-center">Enter to send · Shift+Enter for newline</div>
      </div>
    </div>
  )
}
