import { useState } from 'react'
import { useApp } from '../store'
import { TYPE_EMOJI, STATUS_LABEL } from '../config'
import { api } from '../utils/api'

const STATUS_COLORS = {
  new:        'bg-card2 text-dim',
  contacted:  'bg-priya/10 text-priya',
  follow_up_1:'bg-yellow/10 text-yellow',
  follow_up_2:'bg-yellow/15 text-yellow',
  replied:    'bg-green/10 text-green',
  closed:     'bg-green/15 text-green',
  lost:       'bg-red/10 text-red',
}

function fmtDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function LeadCard({ lead, onUpdate, apiKey, showToast, openProposal }) {
  const [generating, setGenerating] = useState(false)

  const genMsgs = async () => {
    setGenerating(true)
    try {
      const r = await api.post(`/api/leads/${lead.id}/generate`, { apiKey })
      if (r.error) { showToast('Error: ' + r.error); return }
      onUpdate(r); showToast('Messages generated!')
    } catch (e) { showToast('Error: ' + e.message) }
    finally { setGenerating(false) }
  }

  const sendMsg = async (day) => {
    try {
      const r = await api.post(`/api/leads/${lead.id}/send${day}`, {})
      if (r.error) { showToast('Error: ' + r.error); return }
      onUpdate(r); showToast(`Day ${day} message sent!`)
    } catch (e) { showToast('Error: ' + e.message) }
  }

  const del = async () => {
    if (!confirm(`Remove ${lead.name}?`)) return
    await api.delete(`/api/leads/${lead.id}`)
    onUpdate(null)
    showToast('Lead removed')
  }

  const hasMsg = lead.msg0 || lead.msg3 || lead.msg7

  return (
    <div className="bg-card border border-bdr rounded-xl p-4 hover:border-card2 transition-all animate-fade-in">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg bg-card2 flex items-center justify-center text-lg shrink-0">
          {TYPE_EMOJI[lead.type] || '🏢'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-tx text-[14px]">{lead.name}</div>
          <div className="text-[11px] text-muted mt-0.5">
            {lead.phone && <span>📱 {lead.phone} · </span>}
            {lead.type} · {lead.area}
          </div>
          {lead.pain && (
            <div className="text-[11px] text-dim italic mt-1">"{lead.pain.slice(0, 80)}{lead.pain.length > 80 ? '…' : ''}"</div>
          )}
        </div>
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${STATUS_COLORS[lead.status] || 'bg-card2 text-dim'}`}>
          {STATUS_LABEL[lead.status] || lead.status}
        </span>
      </div>

      {/* Messages preview */}
      {hasMsg && (
        <div className="bg-card2 rounded-lg p-3 mb-3 space-y-2">
          {[
            { key: 'msg0', label: 'DAY 0', sentAt: lead.sentAt },
            { key: 'msg3', label: 'DAY 3', sentAt: lead.sent3At },
            { key: 'msg7', label: 'DAY 7', sentAt: lead.sent7At },
          ].map(({ key, label, sentAt }) => lead[key] ? (
            <div key={key} className="flex gap-2 items-start py-1.5 border-b border-bdr2 last:border-0">
              <span className="text-[10px] font-bold text-muted min-w-[36px] pt-0.5 shrink-0">{label}</span>
              <span className="flex-1 text-[11px] text-dim leading-relaxed">
                {lead[key].slice(0, 100)}{lead[key].length > 100 ? '…' : ''}
              </span>
              {sentAt && <span className="text-[10px] text-green shrink-0 pt-0.5">✓ {fmtDate(sentAt)}</span>}
            </div>
          ) : null)}
        </div>
      )}

      {/* Reply banner */}
      {lead.incomingMsgs?.length > 0 && (
        <div className="bg-green/10 border border-green/20 rounded-lg px-3 py-2 mb-3">
          <div className="text-[11px] font-semibold text-green mb-0.5">Reply received {fmtDate(lead.repliedAt)}</div>
          <div className="text-[11px] text-dim">"{lead.incomingMsgs[lead.incomingMsgs.length-1].text?.slice(0, 80)}"</div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-1.5 items-center">
        {generating ? (
          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            <div className="w-3 h-3 border-2 border-bdr border-t-orange rounded-full animate-spin-slow" />
            Leena is writing...
          </div>
        ) : (
          <button onClick={genMsgs} className="px-2.5 py-1 rounded-lg border border-bdr text-[11px] text-dim hover:bg-card2 hover:text-tx transition-all">
            {hasMsg ? '↺ Regenerate' : '✨ Generate Messages'}
          </button>
        )}

        {lead.msg0 && !lead.sentAt && (
          <button onClick={() => sendMsg(0)} className="px-2.5 py-1 rounded-lg bg-odim border border-orange/30 text-[11px] text-orange hover:bg-orange/15 transition-all">
            Send Day 0
          </button>
        )}
        {lead.msg3 && lead.sentAt && !lead.sent3At && !lead.replied && (
          <button onClick={() => sendMsg(3)} className="px-2.5 py-1 rounded-lg bg-green/10 border border-green/25 text-[11px] text-green hover:bg-green/15 transition-all">
            Send Day 3
          </button>
        )}
        {lead.msg7 && lead.sentAt && !lead.sent7At && !lead.replied && (
          <button onClick={() => sendMsg(7)} className="px-2.5 py-1 rounded-lg border border-bdr text-[11px] text-dim hover:bg-card2 hover:text-tx transition-all">
            Send Day 7
          </button>
        )}
        {lead.replied && (
          <span className="px-2.5 py-1 rounded-lg bg-green/10 text-[11px] text-green">Replied ✓</span>
        )}

        <button
          onClick={() => openProposal(lead)}
          className="px-2.5 py-1 rounded-lg border border-bdr text-[11px] text-dim hover:bg-card2 hover:text-tx transition-all"
        >
          Write Proposal →
        </button>

        <button
          onClick={del}
          className="ml-auto px-2 py-1 rounded-lg border border-red/20 text-[11px] text-red hover:bg-red/10 transition-all"
        >
          Remove
        </button>
      </div>
    </div>
  )
}

function LogPanel({ log }) {
  const typeColor = {
    auto_send: 'text-green', manual_send: 'text-green',
    briefing: 'text-priya', lead_added: 'text-orange',
    reply_received: 'text-yellow', error: 'text-red',
  }

  return (
    <div className="w-[240px] min-w-[240px] border-l border-bdr bg-surface flex flex-col overflow-hidden">
      <div className="px-3.5 py-3 border-b border-bdr2 text-[11px] font-bold text-dim uppercase tracking-wider shrink-0">
        Activity Log
      </div>
      <div className="flex-1 overflow-y-auto p-2.5">
        {log.length === 0 ? (
          <div className="text-center text-[12px] text-muted py-8">No activity yet</div>
        ) : log.slice(0, 40).map((l, i) => (
          <div key={i} className="bg-card rounded-lg px-2.5 py-2 mb-1.5">
            <div className={`text-[10px] font-bold uppercase tracking-wide mb-0.5 ${typeColor[l.type] || 'text-dim'}`}>
              {l.type?.replace(/_/g, ' ')}
            </div>
            <div className="text-[11px] text-dim leading-snug">
              {l.lead ? <span className="text-tx">{l.lead}: </span> : null}
              {l.msg}
            </div>
            <div className="text-[10px] text-muted mt-0.5">
              {l.at ? new Date(l.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LeadsView() {
  const { leads, setLeads, fetchLeads, log, fetchLog, apiKey, showToast, setModal, setView, intern } = useApp()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const updateLead = (updated) => {
    if (!updated) { fetchLeads(); return }
    setLeads(prev => prev.map(l => l.id === updated.id ? updated : l))
  }

  const openProposal = (lead) => {
    setView('chat')
    const prompt = `Priya, write proposal — Client: ${lead.name}, Business: ${lead.type} in ${lead.area}, Workers needed: [fill in], Stage: cold first contact.${lead.pain ? ' Their problem: ' + lead.pain : ''}`
    window.dispatchEvent(new CustomEvent('team-prompt', { detail: prompt }))
  }

  const filtered = leads.filter(l => {
    const q = search.toLowerCase()
    if (q && !`${l.name} ${l.type} ${l.area} ${l.phone}`.toLowerCase().includes(q)) return false
    if (filter === 'new') return l.status === 'new'
    if (filter === 'contacted') return ['contacted','follow_up_1','follow_up_2'].includes(l.status)
    if (filter === 'replied') return l.status === 'replied'
    return true
  })

  const stats = {
    total: leads.length,
    contacted: leads.filter(l => l.sentAt).length,
    replied: leads.filter(l => l.replied).length,
  }

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="h-[60px] px-5 flex items-center gap-3 border-b border-bdr bg-surface shrink-0">
        <h2 className="text-[15px] font-bold flex-1">Lead Pipeline</h2>
        <div className="flex gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-bdr text-dim">
            Total <span className="text-tx">{stats.total}</span>
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-bdr text-dim">
            Contacted <span className="text-priya">{stats.contacted}</span>
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-bdr text-dim">
            Replied <span className="text-green">{stats.replied}</span>
          </span>
        </div>
        <button onClick={() => setModal('bulk')} className="px-3 py-1.5 rounded-lg border border-bdr text-xs text-dim hover:bg-card hover:text-tx transition-all">
          Leena: Bulk Generate
        </button>
        <button onClick={() => setModal('add-lead')} className="px-3 py-1.5 rounded-lg bg-orange text-white text-xs font-semibold hover:bg-olight transition-all">
          + Add Lead
        </button>
      </div>

      {/* Toolbar */}
      <div className="px-5 py-2.5 border-b border-bdr2 flex gap-2 items-center shrink-0 bg-surface/50">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search leads..."
          className="flex-1 bg-card border border-bdr rounded-lg px-3 py-1.5 text-sm text-tx placeholder-muted outline-none focus:border-orange transition-colors"
        />
        {['all','new','contacted','replied'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
              filter === f ? 'bg-odim border border-orange/30 text-orange' : 'border border-bdr text-dim hover:bg-card hover:text-tx'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
              <div className="text-4xl opacity-20">📋</div>
              <div className="text-sm font-semibold text-dim">No leads yet</div>
              <div className="text-xs text-muted">Add a lead manually or use "Leena: Bulk Generate"</div>
            </div>
          ) : filtered.map(lead => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onUpdate={updateLead}
              apiKey={apiKey}
              showToast={showToast}
              openProposal={openProposal}
            />
          ))}
        </div>
        <LogPanel log={log} />
      </div>
    </div>
  )
}
