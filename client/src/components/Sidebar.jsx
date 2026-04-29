import { useApp } from '../store'
import { INTERNS, TEAM_MODES } from '../config'

const VIEWS = [
  { id: 'dashboard', label: 'Dashboard', role: 'Overview', initial: '▦', color: '#ff6835' },
  { id: 'leena',     ...INTERNS.leena },
  { id: 'priya',     ...INTERNS.priya },
  { id: 'rahul',     ...INTERNS.rahul },
  { id: 'kavya',     ...INTERNS.kavya },
  { id: 'arjun',     ...INTERNS.arjun },
  { id: 'maya',      ...INTERNS.maya  },
  { id: 'riya',      ...INTERNS.riya  },
]

export default function Sidebar() {
  const { view, setView, waState, setModal, internBadges, openChat } = useApp()

  return (
    <aside className="w-56 shrink-0 flex flex-col h-full border-r border-bdr bg-surface">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-bdr flex items-center justify-between">
        <span className="text-xl font-black tracking-widest text-orange">SWITCH</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${waState.connected ? 'bg-green animate-pulse-dot' : waState.initializing ? 'bg-yellow animate-pulse-dot' : 'bg-muted'}`} />
          <span className="text-[10px] text-dim">{waState.connected ? 'WA' : waState.initializing ? 'init' : 'off'}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {VIEWS.map(v => {
          const active = view === v.id
          const badge = internBadges?.[v.id] || 0
          return (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all relative
                ${active
                  ? 'bg-card text-tx border-l-2 border-orange'
                  : 'text-dim hover:bg-card/50 hover:text-tx border-l-2 border-transparent'
                }`}
            >
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: v.color + '22', color: v.color }}
              >
                {v.initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate">{v.name || v.label}</div>
                <div className="text-[11px] text-muted truncate">{v.role}</div>
              </div>
              {badge > 0 && (
                <span className="w-5 h-5 rounded-full bg-orange text-bg text-[10px] font-bold flex items-center justify-center shrink-0">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </button>
          )
        })}

        {/* Team modes */}
        <div className="mt-3 mx-3 pt-3 border-t border-bdr2">
          <div className="text-[10px] text-muted uppercase tracking-widest px-1 mb-2">Team Modes</div>
          {TEAM_MODES.map(m => (
            <button
              key={m.label}
              onClick={() => { setView('leena'); openChat('leena') }}
              className="w-full text-left px-2 py-1.5 text-xs text-dim hover:text-tx hover:bg-card/50 rounded-md transition-colors flex items-center gap-2"
            >
              <span>{m.icon}</span>
              <span className="truncate">{m.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-bdr p-3 space-y-2">
        <button
          onClick={() => setModal('wa')}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
            ${waState.connected
              ? 'bg-green/10 text-green border border-green/20 hover:bg-green/20'
              : 'bg-orange/10 text-olight border border-orange/20 hover:bg-orange/20'
            }`}
        >
          <span>📱</span>
          <span className="text-xs">{waState.connected ? 'WhatsApp On' : 'Connect WA'}</span>
        </button>
        <button
          onClick={() => setModal('settings')}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-dim hover:text-tx hover:bg-card/50 transition-colors"
        >
          <span>⚙</span>
          <span>API Settings</span>
        </button>
      </div>
    </aside>
  )
}
