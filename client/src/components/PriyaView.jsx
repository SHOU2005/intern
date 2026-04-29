import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS, LEAD_TYPES } from '../config'
import { runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.priya

function Spinner() {
  return <div className="w-4 h-4 border-2 border-priya/30 border-t-priya rounded-full animate-spin-s" />
}

export default function PriyaView() {
  const { leads, apiKey, setModal, openChat } = useApp()
  const [tab, setTab] = useState('replied')
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState({})
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)
  const [form, setForm] = useState({ client: '', type: '', workers: '', area: '', stage: 'warm' })
  const [formResult, setFormResult] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [saved, setSaved] = useState([])
  const [copied, setCopied] = useState({})

  const repliedLeads = leads.filter(l => l.replied)

  useEffect(() => {
    if (apiKey) runAutoTask()
  }, [])

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('priya', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch {}
    setAutoLoading(false)
  }

  async function generateProposal(lead) {
    if (!apiKey) return setModal('settings')
    const key = lead.id
    setLoading(p => ({ ...p, [key]: true }))
    try {
      const prompt = `Priya, write proposal — Client: ${lead.name}, Business type: ${lead.type}, Area: ${lead.area} Gurgaon, Workers needed: based on their type of business, Stage: warm (they replied to our WhatsApp message). Pain point: ${lead.pain || 'needs reliable staff'}`
      const r = await runIntern('priya', prompt, apiKey)
      setResults(p => ({ ...p, [key]: r.text }))
      setSaved(prev => [{ id: Date.now(), name: lead.name, text: r.text }, ...prev.slice(0, 9)])
    } catch (e) {
      setResults(p => ({ ...p, [key]: 'Error: ' + e.message }))
    }
    setLoading(p => ({ ...p, [key]: false }))
  }

  async function generateFormProposal() {
    if (!apiKey) return setModal('settings')
    if (!form.client) return
    setFormLoading(true)
    try {
      const prompt = `Priya, write proposal — Client: ${form.client}, Business type: ${form.type || 'general business'}, Workers needed: ${form.workers || 'staff'}, Area: ${form.area || 'Gurgaon'}, Stage: ${form.stage}`
      const r = await runIntern('priya', prompt, apiKey)
      setFormResult(r.text)
      setSaved(prev => [{ id: Date.now(), name: form.client, text: r.text }, ...prev.slice(0, 9)])
    } catch (e) {
      setFormResult('Error: ' + e.message)
    }
    setFormLoading(false)
  }

  function copy(text, key) {
    navigator.clipboard.writeText(text)
    setCopied(p => ({ ...p, [key]: true }))
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1500)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>P</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Priya — Proposals & Closing</h1>
            <div className="text-xs text-muted">{repliedLeads.length} lead{repliedLeads.length !== 1 ? 's' : ''} replied · ready for proposals</div>
          </div>
        </div>
        <button onClick={() => openChat('priya')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
          💬 Chat with Priya
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-6 pt-3 shrink-0">
        {['replied', 'new', 'saved'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              tab === t ? 'bg-priya/15 text-priya border border-priya/25' : 'bg-card2 text-muted border border-bdr hover:text-tx'
            }`}>
            {t === 'replied' ? `Replied Leads (${repliedLeads.length})` : t === 'saved' ? `Saved (${saved.length})` : 'New Proposal'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'replied' && (
          <>
            {/* Pitch tip */}
            <div className="mb-4 bg-priya/5 border border-priya/20 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-priya">Today's Pitch Tip</span>
                <button onClick={runAutoTask} className="text-[10px] text-muted hover:text-priya">{autoLoading ? <Spinner /> : '↺'}</button>
              </div>
              {autoLoading ? (
                <div className="flex items-center gap-2 text-xs text-muted"><Spinner /> Priya is preparing...</div>
              ) : autoOutput ? (
                <div className="text-xs text-dim md" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
              ) : (
                <div className="text-xs text-muted">Add API key to see Priya's pitch tips.</div>
              )}
            </div>

            {repliedLeads.length === 0 ? (
              <div className="text-center py-16 text-muted text-sm">
                <div className="text-4xl mb-3">📊</div>
                No replies yet. Once leads respond, use the New Proposal tab.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-yellow font-medium bg-yellow/10 border border-yellow/20 rounded-lg px-3 py-2">
                  These leads replied — they're warm. Generate proposals now.
                </div>
                {repliedLeads.map(lead => {
                  const res = results[lead.id]
                  const isLoad = loading[lead.id]
                  return (
                    <div key={lead.id} className="bg-card border border-bdr rounded-xl p-4 space-y-3 animate-fade-in">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-sm font-bold text-tx">{lead.name}</span>
                          <span className="text-xs text-muted ml-2">{lead.type} · {lead.area}</span>
                          {lead.incomingMsgs?.[0] && (
                            <p className="text-xs text-dim mt-1 italic">"{lead.incomingMsgs[0].text}"</p>
                          )}
                        </div>
                        <span className="text-[10px] bg-green/10 text-green border border-green/20 px-2 py-1 rounded-full shrink-0">Warm Lead</span>
                      </div>

                      {!res && !isLoad && (
                        <button
                          onClick={() => generateProposal(lead)}
                          disabled={!apiKey}
                          className="px-3 py-2 bg-priya/10 hover:bg-priya/20 text-priya border border-priya/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          Generate Proposal
                        </button>
                      )}
                      {isLoad && (
                        <div className="flex items-center gap-2 text-xs text-priya bg-priya/5 rounded-lg px-3 py-2">
                          <Spinner /> Priya is writing your proposal...
                        </div>
                      )}
                      {res && (
                        <div className="space-y-2">
                          <div className="bg-card2 border border-bdr rounded-xl p-3 max-h-64 overflow-y-auto">
                            <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(res) }} />
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => copy(res, lead.id)} className="px-2.5 py-1.5 bg-priya/10 text-priya rounded-lg text-xs hover:bg-priya/20 transition-colors">
                              {copied[lead.id] ? '✓ Copied!' : '⎘ Copy All'}
                            </button>
                            <button onClick={() => generateProposal(lead)} className="px-2.5 py-1.5 bg-card2 text-dim rounded-lg text-xs hover:bg-bdr">↺ Redo</button>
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

        {tab === 'new' && (
          <div className="max-w-xl">
            <div className="bg-card border border-bdr rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-tx">New Proposal</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Client Name</label>
                  <input value={form.client} onChange={e => setForm(p => ({ ...p, client: e.target.value }))}
                    placeholder="Rajesh Kumar" className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-sm text-tx placeholder-muted focus:outline-none focus:border-priya/40 transition-colors" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Business Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                    className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-sm text-tx focus:outline-none focus:border-priya/40 appearance-none">
                    <option value="">Select type</option>
                    {LEAD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Workers Needed</label>
                  <input value={form.workers} onChange={e => setForm(p => ({ ...p, workers: e.target.value }))}
                    placeholder="2 housekeeping staff" className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-sm text-tx placeholder-muted focus:outline-none focus:border-priya/40" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Area</label>
                  <input value={form.area} onChange={e => setForm(p => ({ ...p, area: e.target.value }))}
                    placeholder="Sector 46" className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-sm text-tx placeholder-muted focus:outline-none focus:border-priya/40" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Stage</label>
                <div className="flex gap-2">
                  {['cold', 'warm', 'hot'].map(s => (
                    <button key={s} onClick={() => setForm(p => ({ ...p, stage: s }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${form.stage === s ? 'bg-priya/15 text-priya border border-priya/25' : 'bg-card2 text-muted border border-bdr hover:text-tx'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={generateFormProposal}
                disabled={formLoading || !form.client || !apiKey}
                className="w-full py-2.5 bg-priya/10 hover:bg-priya/20 text-priya border border-priya/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {formLoading ? <><Spinner /> Priya is writing...</> : '✍ Generate Proposal'}
              </button>
            </div>

            {formResult && (
              <div className="mt-4 bg-card border border-bdr rounded-xl p-4 space-y-3 animate-slide-up">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-tx">Priya's Proposal</span>
                  <button onClick={() => copy(formResult, 'form')} className="px-2.5 py-1.5 bg-priya/10 text-priya rounded-lg text-xs hover:bg-priya/20">
                    {copied.form ? '✓ Copied!' : '⎘ Copy All'}
                  </button>
                </div>
                <div className="bg-card2 border border-bdr2 rounded-xl p-3 max-h-96 overflow-y-auto">
                  <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(formResult) }} />
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div className="space-y-3">
            {saved.length === 0 ? (
              <div className="text-center py-16 text-muted text-sm">
                <div className="text-4xl mb-3">💾</div>
                No saved proposals yet. Generate proposals to see them here.
              </div>
            ) : saved.map(p => (
              <div key={p.id} className="bg-card border border-bdr rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-tx">{p.name}</span>
                  <button onClick={() => copy(p.text, p.id)} className="px-2.5 py-1.5 bg-priya/10 text-priya rounded-lg text-xs hover:bg-priya/20">
                    {copied[p.id] ? '✓' : '⎘ Copy'}
                  </button>
                </div>
                <div className="bg-card2 border border-bdr2 rounded-xl p-3 max-h-48 overflow-y-auto">
                  <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.text) }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
