import { useRef, useEffect, useState, useCallback } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { streamChat } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

export default function ChatView() {
  const { intern, convs, pushMsg, updateLastMsg, clearConv, loading, setLoading, apiKey, setModal, showToast } = useApp()
  const cfg = INTERNS[intern]
  const conv = convs[intern]
  const [input, setInput] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)
  const currentIntern = useRef(intern)
  currentIntern.current = intern

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [conv])

  // Listen for team-prompt events from sidebar
  useEffect(() => {
    const handler = (e) => { setInput(e.detail); setTimeout(() => inputRef.current?.focus(), 50) }
    window.addEventListener('team-prompt', handler)
    return () => window.removeEventListener('team-prompt', handler)
  }, [])

  const send = useCallback(async (text) => {
    if (!text.trim() || loading) return
    if (!apiKey) { setModal('settings'); showToast('Enter your API key first'); return }

    const internId = currentIntern.current
    setInput('')
    pushMsg(internId, { role: 'user', content: text })
    pushMsg(internId, { role: 'assistant', content: '' })
    setLoading(true)

    // Build history: all previous messages + new user message (no empty assistant placeholder)
    const history = convs[internId].slice(0, -2)
    const msgsBefore = [...history, { role: 'user', content: text }]

    await streamChat({
      messages: msgsBefore,
      apiKey,
      onChunk: (chunk) => {
        updateLastMsg(internId, prev => (prev || '') + chunk)
      },
      onDone:  () => setLoading(false),
      onError: (err) => { updateLastMsg(internId, `Error: ${err}`); setLoading(false) },
    })
  }, [loading, apiKey, convs, intern])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) }
  }

  const handleQA = (prompt) => { send(prompt) }

  const copyMsg = async (content) => {
    await navigator.clipboard.writeText(content)
    showToast('Copied!')
  }

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="h-[60px] px-5 flex items-center gap-3.5 border-b border-bdr bg-surface shrink-0">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
          style={{ background: cfg.color }}
        >
          {cfg.initial}
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-bold text-tx">{cfg.name}</div>
          <div className="text-[11px] text-muted">{cfg.role}</div>
        </div>
        <button
          onClick={() => clearConv(intern)}
          className="px-3 py-1.5 rounded-lg border border-bdr text-xs text-dim hover:bg-card hover:text-tx transition-all"
        >
          Clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4 min-h-0">
        {conv.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-12 pointer-events-none animate-fade-in">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black text-white/50 opacity-30"
              style={{ background: cfg.color }}
            >
              {cfg.initial}
            </div>
            <div className="text-lg font-bold text-dim">{cfg.name}</div>
            <div
              className="text-sm text-muted max-w-[300px] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: cfg.hint }}
            />
            <div className="flex flex-wrap gap-2 justify-center mt-2 pointer-events-auto">
              {cfg.quickActions.slice(0, 3).map(a => (
                <button
                  key={a.label}
                  onClick={() => handleQA(a.prompt)}
                  className="px-3 py-1.5 rounded-full border border-bdr text-xs text-dim hover:bg-card hover:text-tx transition-all"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          conv.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fade-in`}>
              {msg.role === 'user' ? (
                <div className="max-w-[70%] bg-orange text-white px-3.5 py-2.5 rounded-[14px_14px_4px_14px] text-sm leading-relaxed">
                  {msg.content}
                </div>
              ) : (
                <div className="w-full">
                  <div className="flex items-center gap-2 mb-1.5 px-0.5">
                    <span className="text-[11px] font-semibold text-muted">{cfg.name}</span>
                    {msg.content && (
                      <button
                        onClick={() => copyMsg(msg.content)}
                        className="ml-auto px-2 py-0.5 rounded border border-bdr text-[10px] text-muted hover:bg-card hover:text-tx transition-all"
                      >
                        Copy
                      </button>
                    )}
                  </div>
                  <div className="bg-card border border-bdr2 rounded-[4px_14px_14px_14px] px-4 py-3.5">
                    {msg.content ? (
                      <div
                        className="md text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                      />
                    ) : (
                      <div className="dots flex gap-1">
                        <span /><span /><span />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Quick actions */}
      <div className="px-4 py-2 flex gap-1.5 overflow-x-auto shrink-0 scrollbar-hide">
        {cfg.quickActions.map(a => (
          <button
            key={a.label}
            onClick={() => handleQA(a.prompt)}
            className="px-3 py-1 rounded-full border border-bdr text-[11px] text-dim hover:bg-card hover:text-tx transition-all whitespace-nowrap shrink-0"
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4 shrink-0">
        <div className="flex items-end gap-2.5 bg-card border border-bdr rounded-xl px-3.5 py-2.5 focus-within:border-orange transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px' }}
            onKeyDown={handleKey}
            placeholder={cfg.placeholder}
            rows={1}
            className="flex-1 bg-transparent outline-none text-tx text-sm placeholder-muted leading-relaxed min-h-[22px] max-h-[130px]"
          />
          <button
            onClick={() => send(input)}
            disabled={loading || !input.trim()}
            className="w-8 h-8 rounded-full bg-orange text-white flex items-center justify-center shrink-0 text-sm hover:bg-olight disabled:bg-card2 disabled:text-muted transition-all"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  )
}
