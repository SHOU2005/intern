import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { api, runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.riya

function Spinner() {
  return <div className="w-4 h-4 border-2 border-riya/30 border-t-riya rounded-full animate-spin-s" />
}

const PURPOSE_LABEL = { talent: 'Talent Pool', client: 'Client Group', mixed: 'Mixed' }
const PURPOSE_COLOR = {
  talent: 'bg-riya/10 text-riya border-riya/20',
  client: 'bg-priya/10 text-priya border-priya/20',
  mixed:  'bg-orange/10 text-olight border-orange/20',
}

export default function GroupView() {
  const { apiKey, waState, openChat } = useApp()
  const [groups, setGroups] = useState([])
  const [waGroups, setWaGroups] = useState([])
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)
  const [loading, setLoading] = useState(false)

  // per-group state
  const [engaging, setEngaging] = useState({})
  const [sending, setSending] = useState({})
  const [customMsg, setCustomMsg] = useState({})
  const [showCustom, setShowCustom] = useState({})
  const [addMemberInput, setAddMemberInput] = useState({})
  const [showAddMember, setShowAddMember] = useState({})
  const [engageResult, setEngageResult] = useState({}) // { groupId: { msg, sent } }

  // create group modal state
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({ name: '', description: '', purpose: 'talent', phones: '' })
  const [creating, setCreating] = useState(false)

  // import WA group modal
  const [showImport, setShowImport] = useState(false)
  const [importing, setImporting] = useState(null)

  useEffect(() => {
    fetchGroups()
    if (apiKey) runAutoTask()
  }, [])

  useEffect(() => {
    if (waState.connected) fetchWaGroups()
  }, [waState.connected])

  async function fetchGroups() {
    try {
      const data = await api.get('/api/groups')
      setGroups(Array.isArray(data) ? data : [])
    } catch {}
  }

  async function fetchWaGroups() {
    try {
      const data = await api.get('/api/groups/wa-list')
      setWaGroups(Array.isArray(data) ? data : [])
    } catch {}
  }

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('riya', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch (e) {
      setAutoOutput('Could not load suggestions: ' + e.message)
    } finally {
      setAutoLoading(false)
    }
  }

  async function createGroup() {
    if (!createForm.name.trim()) return
    setCreating(true)
    try {
      const phones = createForm.phones
        .split(/[\n,]+/)
        .map(p => p.trim().replace(/\D/g, ''))
        .filter(p => p.length >= 10)
      const group = await api.post('/api/groups', { ...createForm, phones })
      setGroups(prev => [...prev, group])
      setShowCreate(false)
      setCreateForm({ name: '', description: '', purpose: 'talent', phones: '' })
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setCreating(false)
    }
  }

  async function importWaGroup(waGroup) {
    setImporting(waGroup.waGroupId)
    try {
      const group = await api.post('/api/groups', {
        name: waGroup.name,
        purpose: 'mixed',
        waGroupId: waGroup.waGroupId,
        phones: [],
      })
      setGroups(prev => [...prev, group])
      setShowImport(false)
    } catch (e) {
      alert('Import failed: ' + e.message)
    } finally {
      setImporting(null)
    }
  }

  async function engage(group, engageType) {
    if (!apiKey) return
    setEngaging(p => ({ ...p, [group.id]: true }))
    setEngageResult(p => ({ ...p, [group.id]: null }))
    try {
      const r = await api.post(`/api/groups/${group.id}/engage`, { apiKey, engageType })
      setGroups(prev => prev.map(g => g.id === group.id ? r.group : g))
      setEngageResult(p => ({ ...p, [group.id]: { msg: r.msg, sent: r.sent } }))
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setEngaging(p => ({ ...p, [group.id]: false }))
    }
  }

  async function sendCustom(group) {
    const msg = customMsg[group.id]?.trim()
    if (!msg || !waState.connected) return
    setSending(p => ({ ...p, [group.id]: true }))
    try {
      const updated = await api.post(`/api/groups/${group.id}/send`, { msg })
      setGroups(prev => prev.map(g => g.id === group.id ? updated : g))
      setCustomMsg(p => ({ ...p, [group.id]: '' }))
      setShowCustom(p => ({ ...p, [group.id]: false }))
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setSending(p => ({ ...p, [group.id]: false }))
    }
  }

  async function addMembers(group) {
    const raw = addMemberInput[group.id] || ''
    const phones = raw.split(/[\n,]+/).map(p => p.trim().replace(/\D/g, '')).filter(p => p.length >= 10)
    if (!phones.length) return
    setLoading(true)
    try {
      const updated = await api.post(`/api/groups/${group.id}/add-members`, { phones })
      setGroups(prev => prev.map(g => g.id === group.id ? updated : g))
      setAddMemberInput(p => ({ ...p, [group.id]: '' }))
      setShowAddMember(p => ({ ...p, [group.id]: false }))
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteGroup(id) {
    if (!confirm('Delete this group from Switch? (WA group remains)')) return
    await api.delete(`/api/groups/${id}`)
    setGroups(prev => prev.filter(g => g.id !== id))
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>Ri</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Riya — Community Manager</h1>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span>{groups.length} groups</span>
              <span className="text-bdr">|</span>
              <span style={{ color: cfg.color }}>{groups.reduce((s, g) => s + (g.members?.length || 0), 0)} total members</span>
              <span className="text-bdr">|</span>
              <span className="text-green">{groups.reduce((s, g) => s + (g.messagesSent || 0), 0)} messages sent</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {waState.connected && (
            <button
              onClick={() => { setShowImport(true); fetchWaGroups() }}
              className="px-3 py-2 text-xs rounded-lg border border-bdr text-dim hover:text-tx hover:bg-card transition-colors"
            >
              📲 Import WA Group
            </button>
          )}
          <button
            onClick={() => setShowCreate(true)}
            className="px-3 py-2 rounded-lg text-xs font-medium transition-colors"
            style={{ background: cfg.color + '15', color: cfg.color, border: `1px solid ${cfg.color}33` }}
          >
            + New Group
          </button>
          <button onClick={() => openChat('riya')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
            💬 Chat with Riya
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Riya auto-task */}
        <div className="mb-4 rounded-xl p-3 border" style={{ background: cfg.color + '08', borderColor: cfg.color + '30' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold" style={{ color: cfg.color }}>Riya's Group Content</span>
            <button onClick={runAutoTask} className="text-[10px] text-muted hover:text-tx transition-colors">
              {autoLoading ? <Spinner /> : '↺ Refresh'}
            </button>
          </div>
          {autoLoading ? (
            <div className="flex items-center gap-2 text-xs text-muted"><Spinner /><span>Riya is writing...</span></div>
          ) : autoOutput ? (
            <div className="text-xs text-dim md" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
          ) : (
            <div className="text-xs text-muted">Add API key to see Riya's group content suggestions.</div>
          )}
        </div>

        {/* Empty state */}
        {groups.length === 0 && (
          <div className="text-center py-16 text-muted text-sm">
            <div className="text-4xl mb-3">👥</div>
            <p className="mb-2">No groups yet.</p>
            <button onClick={() => setShowCreate(true)} className="text-xs hover:underline" style={{ color: cfg.color }}>
              Create your first Switch WhatsApp group
            </button>
          </div>
        )}

        {/* Group cards */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {groups.map(group => {
            const result = engageResult[group.id]
            return (
              <div key={group.id} className="bg-card border border-bdr rounded-xl overflow-hidden animate-fade-in">
                {/* Group header */}
                <div className="px-4 py-3 border-b border-bdr flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base">👥</span>
                      <span className="font-bold text-sm text-tx truncate">{group.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${PURPOSE_COLOR[group.purpose] || PURPOSE_COLOR.mixed}`}>
                        {PURPOSE_LABEL[group.purpose] || group.purpose}
                      </span>
                    </div>
                    {group.description && (
                      <p className="text-xs text-muted truncate">{group.description}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold" style={{ color: cfg.color }}>{group.members?.length || 0}</div>
                    <div className="text-[10px] text-muted">members</div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="px-4 py-2 bg-card2/50 flex items-center gap-4 text-[11px] text-muted border-b border-bdr">
                  <span>📤 {group.messagesSent || 0} sent</span>
                  {group.lastEngagedAt && (
                    <span>🕐 {new Date(group.lastEngagedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  )}
                  {group.waGroupId ? (
                    <span className="text-green">✓ WA linked</span>
                  ) : (
                    <span className="text-yellow">⚠ WA not linked</span>
                  )}
                </div>

                {/* Last engagement preview */}
                {group.engagements?.[0] && (
                  <div className="px-4 py-2.5 border-b border-bdr">
                    <div className="text-[10px] text-muted mb-1">Last message</div>
                    <p className="text-xs text-dim leading-relaxed line-clamp-2">{group.engagements[0].msg}</p>
                  </div>
                )}

                {/* Engage result */}
                {result && (
                  <div className="mx-4 my-2 rounded-lg p-2.5 border text-xs leading-relaxed"
                    style={{ background: cfg.color + '08', borderColor: cfg.color + '30', color: cfg.color + 'cc' }}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[10px]">Riya's message {result.sent ? '(sent to group ✓)' : '(WA not connected — copy & send manually)'}</span>
                    </div>
                    <p className="text-dim text-[11px] leading-relaxed">{result.msg}</p>
                  </div>
                )}

                {/* Custom message input */}
                {showCustom[group.id] && (
                  <div className="px-4 py-2 border-b border-bdr">
                    <textarea
                      value={customMsg[group.id] || ''}
                      onChange={e => setCustomMsg(p => ({ ...p, [group.id]: e.target.value }))}
                      placeholder="Type your message..."
                      rows={3}
                      className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-xs text-tx placeholder-muted outline-none focus:border-riya/40 resize-none transition-colors"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => sendCustom(group)}
                        disabled={sending[group.id] || !customMsg[group.id]?.trim() || !waState.connected}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40 transition-colors"
                        style={{ background: cfg.color }}
                      >
                        {sending[group.id] ? 'Sending...' : waState.connected ? '📱 Send to Group' : 'WA not connected'}
                      </button>
                      <button onClick={() => setShowCustom(p => ({ ...p, [group.id]: false }))} className="px-3 py-1.5 bg-card2 text-muted rounded-lg text-xs hover:text-tx transition-colors">Cancel</button>
                    </div>
                  </div>
                )}

                {/* Add member input */}
                {showAddMember[group.id] && (
                  <div className="px-4 py-2 border-b border-bdr">
                    <p className="text-[10px] text-muted mb-1.5">Enter phone numbers (one per line or comma-separated)</p>
                    <textarea
                      value={addMemberInput[group.id] || ''}
                      onChange={e => setAddMemberInput(p => ({ ...p, [group.id]: e.target.value }))}
                      placeholder={"9876543210\n9812345678"}
                      rows={3}
                      className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-xs text-tx placeholder-muted outline-none focus:border-riya/40 resize-none font-mono transition-colors"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => addMembers(group)}
                        disabled={loading}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40 transition-colors"
                        style={{ background: cfg.color }}
                      >
                        {loading ? 'Adding...' : '+ Add Members'}
                      </button>
                      <button onClick={() => setShowAddMember(p => ({ ...p, [group.id]: false }))} className="px-3 py-1.5 bg-card2 text-muted rounded-lg text-xs hover:text-tx transition-colors">Cancel</button>
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="px-4 py-3 flex items-center gap-1.5 flex-wrap">
                  {/* AI Engage buttons */}
                  <button
                    onClick={() => engage(group, 'general engagement')}
                    disabled={engaging[group.id] || !apiKey}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 transition-colors"
                    style={{ background: cfg.color + '15', color: cfg.color, border: `1px solid ${cfg.color}30` }}
                  >
                    {engaging[group.id] ? <Spinner /> : '✨'} AI Engage
                  </button>
                  <button
                    onClick={() => engage(group, 'weekly jobs update')}
                    disabled={engaging[group.id] || !apiKey}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors disabled:opacity-40"
                  >
                    💼 Jobs Update
                  </button>
                  <button
                    onClick={() => engage(group, 'welcome new members')}
                    disabled={engaging[group.id] || !apiKey}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors disabled:opacity-40"
                  >
                    👋 Welcome
                  </button>

                  {/* Custom send */}
                  <button
                    onClick={() => setShowCustom(p => ({ ...p, [group.id]: !p[group.id] }))}
                    className="px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors"
                  >
                    ✏ Custom
                  </button>

                  {/* Add members */}
                  <button
                    onClick={() => setShowAddMember(p => ({ ...p, [group.id]: !p[group.id] }))}
                    className="px-2.5 py-1.5 bg-card2 hover:bg-bdr text-dim rounded-lg text-xs transition-colors"
                  >
                    + Members
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => deleteGroup(group.id)}
                    className="ml-auto px-2 py-1.5 text-muted hover:text-red rounded-lg text-xs transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Members preview */}
                {group.members?.length > 0 && (
                  <div className="px-4 pb-3 flex flex-wrap gap-1">
                    {group.members.slice(0, 6).map(p => (
                      <span key={p} className="text-[10px] bg-card2 text-muted px-1.5 py-0.5 rounded font-mono">
                        {p.length === 10 ? `+91 ${p}` : p}
                      </span>
                    ))}
                    {group.members.length > 6 && (
                      <span className="text-[10px] text-muted">+{group.members.length - 6} more</span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Create Group Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="bg-card border border-bdr rounded-2xl p-6 w-[480px] max-w-[92vw] shadow-2xl animate-slide-up">
            <h2 className="text-base font-bold text-tx mb-1">Create WhatsApp Group</h2>
            <p className="text-xs text-muted mb-5">
              {waState.connected
                ? 'Group will be created on WhatsApp immediately with members.'
                : 'WhatsApp not connected — group saved in Switch, link to WA later.'}
            </p>
            <div className="mb-3">
              <label className="block text-[11px] font-semibold text-dim uppercase tracking-wider mb-1.5">Group Name</label>
              <input
                value={createForm.name}
                onChange={e => setCreateForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Switch Talent Pool — Gurgaon"
                className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx placeholder-muted outline-none focus:border-riya/40 transition-colors"
              />
            </div>
            <div className="mb-3">
              <label className="block text-[11px] font-semibold text-dim uppercase tracking-wider mb-1.5">Purpose</label>
              <select
                value={createForm.purpose}
                onChange={e => setCreateForm(p => ({ ...p, purpose: e.target.value }))}
                className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx outline-none focus:border-riya/40 transition-colors"
              >
                <option value="talent">Talent Pool (job seekers)</option>
                <option value="client">Client Group (business owners)</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-[11px] font-semibold text-dim uppercase tracking-wider mb-1.5">Description (optional)</label>
              <input
                value={createForm.description}
                onChange={e => setCreateForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Switch verified workers community"
                className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx placeholder-muted outline-none focus:border-riya/40 transition-colors"
              />
            </div>
            <div className="mb-5">
              <label className="block text-[11px] font-semibold text-dim uppercase tracking-wider mb-1.5">Initial Members (optional)</label>
              <textarea
                value={createForm.phones}
                onChange={e => setCreateForm(p => ({ ...p, phones: e.target.value }))}
                placeholder={"9876543210\n9812345678"}
                rows={3}
                className="w-full bg-card2 border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx placeholder-muted outline-none focus:border-riya/40 resize-none font-mono transition-colors"
              />
              <p className="text-[10px] text-muted mt-1">10-digit numbers, one per line or comma-separated</p>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-lg border border-bdr text-sm text-dim hover:text-tx hover:bg-card transition-colors">Cancel</button>
              <button
                onClick={createGroup}
                disabled={creating || !createForm.name.trim()}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 transition-all"
                style={{ background: cfg.color }}
              >
                {creating ? 'Creating...' : waState.connected ? '📱 Create on WhatsApp' : '+ Create Group'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import WA Group Modal */}
      {showImport && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm" onClick={e => e.target === e.currentTarget && setShowImport(false)}>
          <div className="bg-card border border-bdr rounded-2xl p-6 w-[480px] max-w-[92vw] max-h-[80vh] overflow-y-auto shadow-2xl animate-slide-up">
            <h2 className="text-base font-bold text-tx mb-1">Import Existing WA Group</h2>
            <p className="text-xs text-muted mb-4">Choose a group from your connected WhatsApp to manage in Switch.</p>
            {waGroups.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">No WhatsApp groups found or still loading...</p>
            ) : (
              <div className="space-y-2">
                {waGroups.map(g => (
                  <div key={g.waGroupId} className="flex items-center justify-between bg-card2 rounded-lg px-3 py-2.5 border border-bdr">
                    <div>
                      <div className="text-sm font-medium text-tx">{g.name}</div>
                      <div className="text-[11px] text-muted">{g.participantCount} participants</div>
                    </div>
                    <button
                      onClick={() => importWaGroup(g)}
                      disabled={importing === g.waGroupId || groups.some(sg => sg.waGroupId === g.waGroupId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40 transition-colors"
                      style={{ background: cfg.color }}
                    >
                      {groups.some(sg => sg.waGroupId === g.waGroupId) ? 'Already added' : importing === g.waGroupId ? 'Importing...' : 'Import'}
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end mt-4">
              <button onClick={() => setShowImport(false)} className="px-4 py-2 rounded-lg border border-bdr text-sm text-dim hover:text-tx hover:bg-card transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
