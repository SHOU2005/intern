import { useApp } from '../store'
import { STATUS_LABEL, STATUS_COLOR } from '../config'

const LOG_ICON = {
  lead_added:    '➕',
  auto_send:     '📤',
  manual_send:   '✉',
  reply_received:'💬',
  briefing:      '☀',
  error:         '⚠',
  bulk_generate: '⚡',
  intern_run:    '🤖',
}

function StatCard({ label, value, sub, color }) {
  return (
    <div className="bg-card border border-bdr rounded-xl p-4">
      <div className="text-xs text-muted mb-1">{label}</div>
      <div className="text-3xl font-bold" style={{ color: color || '#e8e8ff' }}>{value}</div>
      {sub && <div className="text-xs text-dim mt-1">{sub}</div>}
    </div>
  )
}

function FunnelBar({ label, count, total, color, onClick }) {
  const pct = total > 0 ? Math.max(4, Math.round((count / total) * 100)) : 4
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 py-2 group hover:bg-card2/50 px-2 rounded-lg transition-colors"
    >
      <div className="text-xs text-dim w-24 text-right shrink-0">{label}</div>
      <div className="flex-1 h-6 bg-card2 rounded-md overflow-hidden">
        <div
          className="h-full rounded-md transition-all duration-500 flex items-center pl-2"
          style={{ width: pct + '%', background: color + '60', borderRight: `2px solid ${color}` }}
        />
      </div>
      <div className="text-sm font-bold text-tx w-8 text-right shrink-0">{count}</div>
    </button>
  )
}

export default function Dashboard() {
  const { leads, log, waState, setModal, setView } = useApp()

  const now = Date.now()
  const todayStart = new Date(); todayStart.setHours(0,0,0,0)

  const totalLeads = leads.length
  const contactedToday = leads.filter(l => l.sentAt && new Date(l.sentAt) >= todayStart).length
  const replied = leads.filter(l => l.replied).length
  const pipeline = leads.filter(l => l.status !== 'closed' && l.status !== 'lost').length

  const funnel = [
    { label: 'New',          count: leads.filter(l => l.status === 'new').length,         color: '#8080bb' },
    { label: 'Contacted',    count: leads.filter(l => l.status === 'contacted').length,    color: '#3b8eff' },
    { label: 'Follow-up 1',  count: leads.filter(l => l.status === 'follow_up_1').length,  color: '#ffc107' },
    { label: 'Follow-up 2',  count: leads.filter(l => l.status === 'follow_up_2').length,  color: '#ff6835' },
    { label: 'Replied',      count: leads.filter(l => l.status === 'replied').length,      color: '#00d68f' },
    { label: 'Closed',       count: leads.filter(l => l.status === 'closed').length,       color: '#a855f7' },
  ]

  const quickActions = [
    { label: 'Morning Briefing', icon: '☀', action: () => setView('leena') },
    { label: 'Generate Leads',   icon: '⚡', action: () => { setModal('bulk') } },
    { label: 'Add Lead',         icon: '➕', action: () => setModal('add-lead') },
    { label: 'Content Today',    icon: '✍', action: () => setView('kavya') },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-lg font-bold text-tx">Dashboard</h1>
          <p className="text-xs text-muted">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal('add-lead')}
            className="px-4 py-2 bg-orange/10 hover:bg-orange/20 text-olight border border-orange/20 rounded-lg text-sm font-medium transition-colors"
          >
            + Add Lead
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Leads"      value={totalLeads}     sub="in pipeline"          color="#e8e8ff" />
          <StatCard label="Contacted Today"  value={contactedToday} sub="messages sent"        color="#3b8eff" />
          <StatCard label="Replied"          value={replied}        sub="awaiting response"    color="#00d68f" />
          <StatCard label="Open Pipeline"    value={pipeline}       sub="active leads"         color="#ff6835" />
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          {/* Funnel — left 3 cols */}
          <div className="col-span-3 bg-card border border-bdr rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-tx">Pipeline Funnel</h2>
              <span className="text-xs text-muted">{totalLeads} leads total</span>
            </div>
            {funnel.map(f => (
              <FunnelBar
                key={f.label}
                label={f.label}
                count={f.count}
                total={totalLeads}
                color={f.color}
                onClick={() => setView('leena')}
              />
            ))}
          </div>

          {/* Activity feed — right 2 cols */}
          <div className="col-span-2 bg-card border border-bdr rounded-xl p-4 flex flex-col">
            <h2 className="text-sm font-semibold text-tx mb-3 shrink-0">Activity Feed</h2>
            <div className="flex-1 overflow-y-auto space-y-1.5">
              {log.length === 0 && (
                <div className="text-xs text-muted text-center py-4">No activity yet</div>
              )}
              {log.slice(0, 30).map((entry, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg hover:bg-card2/50 transition-colors">
                  <span className="text-sm shrink-0 mt-0.5">{LOG_ICON[entry.type] || '•'}</span>
                  <div className="min-w-0">
                    {entry.lead && <span className="text-xs font-semibold text-tx">{entry.lead} </span>}
                    <span className="text-xs text-dim">{entry.msg}</span>
                    <div className="text-[10px] text-muted mt-0.5">
                      {entry.at ? new Date(entry.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-5 gap-4">
          {/* WA status */}
          <div className={`col-span-2 rounded-xl p-4 border ${waState.connected ? 'bg-green/5 border-green/20' : 'bg-card border-bdr'}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${waState.connected ? 'bg-green animate-pulse-dot' : 'bg-muted'}`} />
              <span className="text-sm font-semibold text-tx">WhatsApp</span>
            </div>
            {waState.connected ? (
              <>
                <p className="text-xs text-green font-medium">Connected {waState.phone && `(+91 ${waState.phone})`}</p>
                <p className="text-xs text-dim mt-1">Messages are being sent automatically</p>
              </>
            ) : waState.qrImage ? (
              <>
                <p className="text-xs text-yellow mb-2">Scan QR to connect</p>
                <img src={waState.qrImage} alt="QR" className="w-32 h-32 rounded-lg" />
              </>
            ) : (
              <>
                <p className="text-xs text-muted">{waState.initializing ? 'Initializing...' : 'Not connected'}</p>
                <button
                  onClick={() => setModal('wa')}
                  className="mt-2 px-3 py-1.5 bg-orange/10 hover:bg-orange/20 text-olight border border-orange/20 rounded-lg text-xs font-medium transition-colors"
                >
                  Connect WhatsApp
                </button>
              </>
            )}
          </div>

          {/* Quick actions */}
          <div className="col-span-3 bg-card border border-bdr rounded-xl p-4">
            <h2 className="text-sm font-semibold text-tx mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map(a => (
                <button
                  key={a.label}
                  onClick={a.action}
                  className="flex items-center gap-2 p-3 bg-card2 hover:bg-bdr rounded-lg text-xs font-medium text-tx transition-colors border border-bdr2 hover:border-bdr"
                >
                  <span className="text-base">{a.icon}</span>
                  {a.label}
                </button>
              ))}
            </div>

            {/* Replied leads alert */}
            {replied > 0 && (
              <div className="mt-3 p-2.5 bg-green/5 border border-green/20 rounded-lg flex items-center gap-2">
                <span className="text-green text-sm">💬</span>
                <div>
                  <span className="text-xs font-semibold text-green">{replied} lead{replied !== 1 ? 's' : ''} replied!</span>
                  <span className="text-xs text-dim"> — </span>
                  <button onClick={() => setView('rahul')} className="text-xs text-green hover:underline">Handle with Rahul</button>
                  <span className="text-xs text-dim"> or </span>
                  <button onClick={() => setView('priya')} className="text-xs text-priya hover:underline">Propose with Priya</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
