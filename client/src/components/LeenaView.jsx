import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS, STATUS_LABEL, STATUS_COLOR, TYPE_EMOJI } from '../config'
import { api, runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.leena

function Spinner() {
  return <div className="w-4 h-4 border-2 border-leena/30 border-t-leena rounded-full animate-spin-s" />
}

export default function LeenaView() {
  const { leads, setLeads, apiKey, waState, setModal, openChat, fetchLeads } = useApp()
  const [filter, setFilter] = useState('all')
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)
  const [generating, setGenerating] = useState({})
  const [sending, setSending] = useState({})
  const [copied, setCopied] = useState({})
  const [editPhone, setEditPhone] = useState({}) // { [leadId]: draftPhone }

  useEffect(() => {
    fetchLeads()
    if (apiKey) runAutoTask()
  }, [])

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('leena', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch (e) {
      setAutoOutput('Could not load suggestions: ' + e.message)
    } finally {
      setAutoLoading(false)
    }
  }

  const filtered = leads.filter(l => {
    if (filter === 'all') return true
    if (filter === 'new') return l.status === 'new'
    if (filter === 'contacted') return ['contacted', 'follow_up_1', 'follow_up_2'].includes(l.status)
    if (filter === 'replied') return l.replied
    return true
  })

  async function generate(lead) {
    if (!apiKey) return setModal('settings')
    setGenerating(p => ({ ...p, [lead.id]: true }))
    try {
      const updated = await api.post(`/api/leads/${lead.id}/generate`, { apiKey })
      setLeads(prev => prev.map(l => l.id === updated.id ? updated : l))
    } catch {}
    setGenerating(p => ({ ...p, [lead.id]: false }))
  }

  async function send(lead, day) {
    if (!waState.connected) {
      setModal('wa')
      return
    }
    setSending(p => ({ ...p, [`${lead.id}_${day}`]: true }))
    try {
      const updated = await api.post(`/api/leads/${lead.id}/send${day}`, {})
      setLeads(prev => prev.map(l => l.id === updated.id ? updated : l))
    } catch (e) {
      alert('Send failed: ' + e.message)
    }
    setSending(p => ({ ...p, [`${lead.id}_${day}`]: false }))
  }

  async function savePhone(lead) {
    const phone = (editPhone[lead.id] || '').trim().replace(/\D/g, '')
    if (!phone || phone.length < 10) return
    try {
      const updated = await api.patch(`/api/leads/${lead.id}`, { phone })
      setLeads(prev => prev.map(l => l.id === updated.id ? updated : l))
      setEditPhone(p => { const n = { ...p }; delete n[lead.id]; return n })
    } catch {}
  }

  async function deleteLead(id) {
    await api.delete(`/api/leads/${id}`)
    setLeads(prev => prev.filter(l => l.id !== id))
  }

  function copy(text, key) {
    navigator.clipboard.writeText(text)
    setCopied(p => ({ ...p, [key]: true }))
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1500)
  }

  function waLink(phone, msg) {
    return `https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`
  }

  const stats = {
    total: leads.length,
    pending: leads.filter(l => !l.msg0).length,
    contacted: leads.filter(l => l.sentAt).length,
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>L</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Leena — Lead Generation</h1>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span>{stats.total} total</span>
              <span className="text-bdr">|</span>
              <span className="text-yellow">{stats.pending} need messages</span>
              <span className="text-bdr">|</span>
              <span className="text-priya">{stats.contacted} contacted</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setModal('bulk')} className="px-3 py-2 bg-leena/10 hover:bg-leena/20 text-leena border border-leena/20 rounded-lg text-xs font-medium transition-colors">
            ⚡ Generate 10 Leads
          </button>
          <button onClick={() => setModal('add-lead')} className="px-3 py-2 bg-orange/10 hover:bg-orange/20 text-olight border border-orange/20 rounded-lg text-xs font-medium transition-colors">
            + Add Lead
          </button>
          <button onClick={() => openChat('leena')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
            💬 Chat
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Auto-task bar */}
        <div className="mb-4 bg-leena/5 border border-leena/20 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-leena">Today's Lead Targets</span>
            <button onClick={runAutoTask} className="text-[10px] text-muted hover:text-leena transition-colors">
              {autoLoading ? <Spinner /> : '↺ Refresh'}
            </button>
          </div>
          {autoLoading ? (
            <div className="flex items-center gap-2 text-xs text-muted"><Spinner /> <span>Leena is thinking...</span></div>
          ) : autoOutput ? (
            <div className="text-xs text-dim md" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
          ) : (
            <div className="text-xs text-muted">Add API key in Settings to see Leena's suggestions.</div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4">
          {['all', 'new', 'contacted', 'replied'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                filter === f ? 'bg-leena/15 text-leena border border-leena/25' : 'bg-card2 text-muted border border-bdr hover:text-tx'
              }`}
            >
              {f} {f === 'all' ? `(${leads.length})` : f === 'new' ? `(${leads.filter(l => l.status === 'new').length})` : f === 'contacted' ? `(${leads.filter(l => l.sentAt && !l.replied).length})` : `(${leads.filter(l => l.replied).length})`}
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted text-sm">
            <div className="text-4xl mb-3">📋</div>
            No leads yet.{' '}
            <button onClick={() => setModal('bulk')} className="text-leena hover:underline">Generate with Leena</button>
            {' '}or{' '}
            <button onClick={() => setModal('add-lead')} className="text-orange hover:underline">add manually</button>
          </div>
        )}

        {/* Lead cards */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {filtered.map(lead => {
            const isGen = generating[lead.id]
            const hasMsg = !!lead.msg0
            const isEditingPhone = lead.id in editPhone

            return (
              <div key={lead.id} className="bg-card border border-bdr rounded-xl p-4 flex flex-col gap-3 hover:border-bdr2 transition-colors animate-fade-in">
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-sm">{TYPE_EMOJI[lead.type] || '🏢'}</span>
                      <span className="text-sm font-bold text-tx truncate">{lead.name}</span>
                    </div>
                    <div className="text-[11px] text-muted">{lead.area}{lead.area && lead.type ? ' · ' : ''}{lead.type}</div>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-full shrink-0 ${STATUS_COLOR[lead.status] || STATUS_COLOR.new}`}>
                    {STATUS_LABEL[lead.status] || lead.status}
                  </span>
                </div>

                {/* Phone */}
                {isEditingPhone ? (
                  <div className="flex gap-1.5">
                    <input
                      autoFocus
                      value={editPhone[lead.id]}
                      onChange={e => setEditPhone(p => ({ ...p, [lead.id]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') savePhone(lead); if (e.key === 'Escape') setEditPhone(p => { const n={...p}; delete n[lead.id]; return n }) }}
                      placeholder="10-digit number"
                      maxLength={12}
                      className="flex-1 bg-card2 border border-orange/40 rounded-lg px-2 py-1 text-xs text-tx outline-none font-mono"
                    />
                    <button onClick={() => savePhone(lead)} className="px-2 py-1 bg-green/10 text-green rounded-lg text-xs hover:bg-green/20">✓</button>
                    <button onClick={() => setEditPhone(p => { const n={...p}; delete n[lead.id]; return n })} className="px-2 py-1 bg-card2 text-muted rounded-lg text-xs hover:text-tx">✕</button>
                  </div>
                ) : lead.phone ? (
                  <div
                    className="text-xs text-dim font-mono cursor-pointer hover:text-tx flex items-center gap-1 group"
                    onClick={() => setEditPhone(p => ({ ...p, [lead.id]: lead.phone }))}
                    title="Click to edit phone"
                  >
                    📞 +91 {lead.phone}
                    <span className="text-muted opacity-0 group-hover:opacity-100 text-[9px] transition-opacity">edit</span>
                  </div>
                ) : (
                  <button
                    onClick={() => setEditPhone(p => ({ ...p, [lead.id]: '' }))}
                    className="text-xs text-orange/70 hover:text-orange border border-orange/20 hover:border-orange/40 rounded-lg px-2 py-1 text-left transition-colors"
                  >
                    + Add phone number
                  </button>
                )}

                {/* Pain point */}
                {lead.pain && (
                  <p className="text-xs text-dim italic leading-relaxed border-l-2 border-leena/30 pl-2">
                    "{lead.pain}"
                  </p>
                )}

                {/* Message preview */}
                {isGen ? (
                  <div className="flex items-center gap-2 text-xs text-leena bg-leena/5 rounded-lg px-3 py-2">
                    <Spinner /> <span>Leena is writing...</span>
                  </div>
                ) : hasMsg ? (
                  <div className="bg-card2 rounded-lg p-2.5 text-xs text-dim leading-relaxed line-clamp-3">
                    {lead.msg0}
                  </div>
                ) : (
                  <div className="text-xs text-muted italic">No message yet</div>
                )}

                {/* Sent badges */}
                <div className="flex items-center gap-2 text-[10px] text-muted flex-wrap">
                  {lead.sentAt  && <span className="bg-priya/10 text-priya px-1.5 py-0.5 rounded">D0 sent ✓</span>}
                  {lead.sent3At && <span className="bg-yellow/10 text-yellow px-1.5 py-0.5 rounded">D3 sent ✓</span>}
                  {lead.sent7At && <span className="bg-orange/10 text-olight px-1.5 py-0.5 rounded">D7 sent ✓</span>}
                  {lead.replied && <span className="bg-green/10 text-green px-1.5 py-0.5 rounded">Replied ✓</span>}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-wrap mt-auto">
                  {/* Generate if no msg */}
                  {!hasMsg && (
                    <button
                      onClick={() => generate(lead)}
                      disabled={isGen || !apiKey}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-leena/10 hover:bg-leena/20 text-leena rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                    >
                      {isGen ? <Spinner /> : '✍'} Generate Msg
                    </button>
                  )}

                  {/* WhatsApp send buttons (only if phone exists) */}
                  {hasMsg && lead.phone && (
                    <>
                      {/* D0 — show even if already sent (resend option) */}
                      {!lead.sentAt ? (
                        <button
                          onClick={() => send(lead, 0)}
                          disabled={sending[`${lead.id}_0`]}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-green/10 hover:bg-green/20 text-green border border-green/20 rounded-lg text-xs font-semibold transition-colors"
                        >
                          {sending[`${lead.id}_0`] ? <Spinner /> : '📱'} Send WA
                        </button>
                      ) : (
                        <span className="text-[10px] text-green/60 px-1">WA sent ✓</span>
                      )}

                      {/* D3 follow-up */}
                      {lead.msg3 && lead.sentAt && !lead.sent3At && (
                        <button
                          onClick={() => send(lead, 3)}
                          disabled={sending[`${lead.id}_3`]}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-yellow/10 hover:bg-yellow/20 text-yellow border border-yellow/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          {sending[`${lead.id}_3`] ? <Spinner /> : '📱'} D3
                        </button>
                      )}

                      {/* D7 final */}
                      {lead.msg7 && lead.sent3At && !lead.sent7At && (
                        <button
                          onClick={() => send(lead, 7)}
                          disabled={sending[`${lead.id}_7`]}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-orange/10 hover:bg-orange/20 text-olight border border-orange/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          {sending[`${lead.id}_7`] ? <Spinner /> : '📱'} D7
                        </button>
                      )}

                      {/* wa.me fallback — always available */}
                      <a
                        href={waLink(lead.phone, lead.msg0)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors"
                        title="Open in WhatsApp"
                      >
                        🔗 WA App
                      </a>
                    </>
                  )}

                  {/* wa.me when no phone but has msg — show after adding phone */}
                  {hasMsg && !lead.phone && (
                    <span className="text-[10px] text-muted italic">Add phone to send</span>
                  )}

                  {/* Copy & regenerate */}
                  {hasMsg && (
                    <button
                      onClick={() => copy(lead.msg0, lead.id)}
                      className="px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors"
                      title="Copy message"
                    >
                      {copied[lead.id] ? '✓' : '⎘'}
                    </button>
                  )}
                  <button
                    onClick={() => generate(lead)}
                    disabled={!apiKey}
                    className="px-2.5 py-1.5 bg-card2 hover:bg-bdr text-muted hover:text-dim rounded-lg text-xs transition-colors"
                    title={hasMsg ? 'Regenerate' : 'Generate'}
                  >
                    ↺
                  </button>
                  <button
                    onClick={() => deleteLead(lead.id)}
                    className="ml-auto px-2 py-1.5 text-muted hover:text-red rounded-lg text-xs transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
