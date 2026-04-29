import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.rahul

function Spinner() {
  return <div className="w-4 h-4 border-2 border-rahul/30 border-t-rahul rounded-full animate-spin-s" />
}

const QUICK_OBJECTIONS = [
  { label: '"Bahut costly hai"',       prompt: 'Rahul, handle this objection: "Bahut costly hai yaar, hum khud hire kar lete hain saste mein"' },
  { label: '"Khud hire karte hain"',   prompt: 'Rahul, handle this objection: "Hum khud hire kar lete hain, kisi agency ki zaroorat nahi"' },
  { label: '"Pehle bura experience"',  prompt: 'Rahul, handle this objection: "Pehle agency se hire kiya tha, bahut bura experience tha"' },
  { label: '"Sochna padega"',          prompt: 'Rahul, handle this objection: "Sochna padega, abhi decide nahi kar sakta"' },
  { label: '"WhatsApp pe bhejo"',      prompt: 'Rahul, handle this objection: "Details WhatsApp pe bhej do, main dekhunga"' },
  { label: '"Naya company hai"',       prompt: 'Rahul, handle this objection: "Aapki company toh naya hai, experience nahi hai"' },
]

export default function RahulView() {
  const { leads, waState, setModal, openChat, apiKey } = useApp()
  const [tab, setTab] = useState('inbox')
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState({})
  const [customObj, setCustomObj] = useState('')
  const [customResult, setCustomResult] = useState('')
  const [customLoading, setCustomLoading] = useState(false)
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)

  const repliedLeads = leads.filter(l => l.replied)

  useEffect(() => {
    if (apiKey) runAutoTask()
  }, [])

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('rahul', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch {}
    setAutoLoading(false)
  }

  async function handleObjection(leadId, text) {
    if (!apiKey) return setModal('settings')
    setLoading(p => ({ ...p, [leadId]: true }))
    try {
      const r = await runIntern('rahul', `Rahul, handle this objection: "${text}"`, apiKey)
      setResults(p => ({ ...p, [leadId]: r.text }))
    } catch (e) {
      setResults(p => ({ ...p, [leadId]: 'Error: ' + e.message }))
    }
    setLoading(p => ({ ...p, [leadId]: false }))
  }

  async function handleQuick(objKey, prompt) {
    if (!apiKey) return setModal('settings')
    setLoading(p => ({ ...p, [objKey]: true }))
    try {
      const r = await runIntern('rahul', prompt, apiKey)
      setResults(p => ({ ...p, [objKey]: r.text }))
    } catch (e) {
      setResults(p => ({ ...p, [objKey]: 'Error: ' + e.message }))
    }
    setLoading(p => ({ ...p, [objKey]: false }))
  }

  async function handleCustom() {
    if (!customObj.trim() || !apiKey) return
    setCustomLoading(true)
    try {
      const r = await runIntern('rahul', `Rahul, handle this objection: "${customObj}"`, apiKey)
      setCustomResult(r.text)
    } catch (e) {
      setCustomResult('Error: ' + e.message)
    }
    setCustomLoading(false)
  }

  function copy(text) {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>R</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Rahul — Objection Handler</h1>
            <div className="text-xs text-muted">
              {repliedLeads.length} lead{repliedLeads.length !== 1 ? 's' : ''} replied · handle objections instantly
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openChat('rahul')}
            className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors"
          >
            💬 Chat with Rahul
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-6 pt-3 shrink-0">
        {['inbox', 'quick'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              tab === t ? 'bg-rahul/15 text-rahul border border-rahul/25' : 'bg-card2 text-muted border border-bdr hover:text-tx'
            }`}
          >
            {t === 'inbox' ? `Inbox (${repliedLeads.length})` : 'Quick Handle'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'inbox' && (
          <>
            {/* Mindset tip */}
            <div className="mb-4 bg-rahul/5 border border-rahul/20 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-rahul">Rahul's Daily Mindset</span>
                <button onClick={runAutoTask} className="text-[10px] text-muted hover:text-rahul">
                  {autoLoading ? <Spinner /> : '↺'}
                </button>
              </div>
              {autoLoading ? (
                <div className="flex items-center gap-2 text-xs text-muted"><Spinner /> <span>Rahul is thinking...</span></div>
              ) : autoOutput ? (
                <div className="text-xs text-dim md" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
              ) : (
                <div className="text-xs text-muted">Add API key to see Rahul's mindset tips.</div>
              )}
            </div>

            {repliedLeads.length === 0 ? (
              <div className="text-center py-16 text-muted text-sm">
                <div className="text-4xl mb-3">📭</div>
                No replies yet. Once leads respond, they'll appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {repliedLeads.map(lead => {
                  const lastMsg = lead.incomingMsgs?.[lead.incomingMsgs.length - 1]
                  const res = results[lead.id]
                  const isLoad = loading[lead.id]
                  return (
                    <div key={lead.id} className="bg-card border border-bdr rounded-xl p-4 space-y-3 animate-fade-in">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-sm font-bold text-tx">{lead.name}</span>
                          <span className="text-xs text-muted ml-2">{lead.type} · {lead.area}</span>
                        </div>
                        <span className="text-[10px] bg-green/10 text-green border border-green/20 px-2 py-1 rounded-full">Replied</span>
                      </div>

                      {lastMsg && (
                        <div className="bg-card2 border border-bdr2 rounded-lg p-3">
                          <div className="text-[10px] text-muted mb-1">Their message:</div>
                          <p className="text-sm text-tx">"{lastMsg.text}"</p>
                        </div>
                      )}

                      {!res && !isLoad && (
                        <button
                          onClick={() => handleObjection(lead.id, lastMsg?.text || 'unresponsive')}
                          disabled={!apiKey}
                          className="px-3 py-2 bg-rahul/10 hover:bg-rahul/20 text-rahul border border-rahul/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          Generate Responses
                        </button>
                      )}

                      {isLoad && (
                        <div className="flex items-center gap-2 text-xs text-rahul bg-rahul/5 rounded-lg px-3 py-2">
                          <Spinner /> Rahul is handling this...
                        </div>
                      )}

                      {res && (
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-dim uppercase tracking-wide">Rahul's Responses</div>
                          <div className="bg-card2 rounded-xl p-3 border border-bdr">
                            <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(res) }} />
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => copy(res)} className="px-2.5 py-1.5 bg-card2 text-dim rounded-lg text-xs hover:bg-bdr transition-colors">⎘ Copy</button>
                            <button onClick={() => handleObjection(lead.id, lastMsg?.text || '')} className="px-2.5 py-1.5 bg-card2 text-dim rounded-lg text-xs hover:bg-bdr transition-colors">↺ Redo</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {tab === 'quick' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {QUICK_OBJECTIONS.map(obj => {
                const res = results[obj.label]
                const isLoad = loading[obj.label]
                return (
                  <div key={obj.label} className="bg-card border border-bdr rounded-xl p-3 space-y-2">
                    <button
                      onClick={() => handleQuick(obj.label, obj.prompt)}
                      disabled={isLoad || !apiKey}
                      className="w-full text-left text-xs font-semibold text-tx hover:text-rahul transition-colors flex items-center justify-between"
                    >
                      <span>{obj.label}</span>
                      {isLoad ? <Spinner /> : <span className="text-muted">→</span>}
                    </button>

                    {isLoad && (
                      <div className="text-xs text-muted">Rahul is handling...</div>
                    )}

                    {res && (
                      <div className="space-y-2">
                        <div className="bg-card2 rounded-lg p-2.5 border border-bdr2 max-h-48 overflow-y-auto">
                          <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(res) }} />
                        </div>
                        <div className="flex gap-1.5">
                          <button onClick={() => copy(res)} className="px-2 py-1 bg-card2 text-dim rounded text-[10px] hover:bg-bdr">⎘ Copy</button>
                          <button onClick={() => handleQuick(obj.label, obj.prompt)} className="px-2 py-1 bg-card2 text-dim rounded text-[10px] hover:bg-bdr">↺</button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Custom input */}
            <div className="bg-card border border-bdr rounded-xl p-4">
              <div className="text-xs font-semibold text-dim mb-3">Paste any objection to handle:</div>
              <textarea
                value={customObj}
                onChange={e => setCustomObj(e.target.value)}
                placeholder="e.g. &quot;Hamare dost ki company bahut sasti hai...&quot;"
                className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-sm text-tx placeholder-muted resize-none h-20 focus:outline-none focus:border-rahul/40 transition-colors"
              />
              <button
                onClick={handleCustom}
                disabled={customLoading || !customObj.trim() || !apiKey}
                className="mt-2 px-4 py-2 bg-rahul/10 hover:bg-rahul/20 text-rahul border border-rahul/20 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {customLoading ? <><Spinner /> Handling...</> : 'Handle Objection'}
              </button>

              {customResult && (
                <div className="mt-3 bg-card2 border border-bdr rounded-xl p-3">
                  <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(customResult) }} />
                  <button onClick={() => copy(customResult)} className="mt-2 px-2.5 py-1.5 bg-card text-dim rounded-lg text-xs hover:bg-bdr">⎘ Copy All</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
