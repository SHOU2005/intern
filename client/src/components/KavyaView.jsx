import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.kavya

function Spinner() {
  return <div className="w-4 h-4 border-2 border-kavya/30 border-t-kavya rounded-full animate-spin-s" />
}

const CONTENT_ACTIONS = [
  { label: 'LinkedIn Post',     icon: '💼', prompt: 'Kavya, create content — 1 LinkedIn post about Switch helping small businesses in Gurgaon find reliable workers. Professional but human. 150-200 words.' },
  { label: 'WhatsApp Broadcast',icon: '📱', prompt: 'Kavya, create content — 1 WhatsApp broadcast for Switch. Topic: announcing new worker placements in Gurgaon. <60 words, real person tone.' },
  { label: 'Instagram Reel',    icon: '🎬', prompt: 'Kavya, create content — 1 Instagram Reel hook and caption for Switch. Target: business owners in Gurgaon who struggle to hire. Stops the scroll.' },
  { label: 'Success Story',     icon: '⭐', prompt: 'Kavya, create content — 1 success story template for Switch about a PG owner in Gurgaon who found a reliable housekeeper. Fill-in-blank format, emotional, shareable.' },
  { label: '30-Day Guarantee',  icon: '🛡', prompt: 'Kavya, create content — topic: Switch\'s 30-day free replacement guarantee, goal: make PG owners feel safe hiring through us. 1 LinkedIn post + 1 WhatsApp broadcast.' },
  { label: 'Worker Story',      icon: '👤', prompt: 'Kavya, create content — topic: a young man from village found stable security guard job in Gurgaon through Switch, goal: emotional trust building. 1 Instagram caption + 1 LinkedIn post.' },
]

export default function KavyaView() {
  const { apiKey, setModal, openChat } = useApp()
  const [queue, setQueue] = useState(null)
  const [queueLoading, setQueueLoading] = useState(false)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState({})
  const [copied, setCopied] = useState({})

  useEffect(() => {
    if (apiKey) generateQueue()
  }, [])

  async function generateQueue() {
    setQueueLoading(true)
    try {
      const r = await runIntern('kavya', cfg.autoTask, apiKey)
      setQueue(r.text)
    } catch (e) {
      setQueue('Error: ' + e.message)
    }
    setQueueLoading(false)
  }

  async function generateContent(action) {
    if (!apiKey) return setModal('settings')
    setLoading(p => ({ ...p, [action.label]: true }))
    try {
      const r = await runIntern('kavya', action.prompt, apiKey)
      setResults(prev => [{ id: Date.now(), label: action.label, icon: action.icon, text: r.text }, ...prev])
    } catch (e) {
      setResults(prev => [{ id: Date.now(), label: action.label, icon: action.icon, text: 'Error: ' + e.message }, ...prev])
    }
    setLoading(p => ({ ...p, [action.label]: false }))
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
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>K</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Kavya — Content & Brand</h1>
            <div className="text-xs text-muted">Builds Switch's voice across platforms</div>
          </div>
        </div>
        <button onClick={() => openChat('kavya')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
          💬 Chat with Kavya
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Today's queue */}
        <div className="mb-5 bg-kavya/5 border border-kavya/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm font-semibold text-kavya">Today's Content Queue</span>
              <div className="text-xs text-muted mt-0.5">Auto-generated every day</div>
            </div>
            <button
              onClick={generateQueue}
              disabled={!apiKey}
              className="px-3 py-1.5 bg-kavya/10 hover:bg-kavya/20 text-kavya border border-kavya/20 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              {queueLoading ? <Spinner /> : '↺'} Refresh
            </button>
          </div>
          {queueLoading ? (
            <div className="flex items-center gap-2 text-xs text-kavya"><Spinner /> <span>Kavya is creating today's content...</span></div>
          ) : queue ? (
            <div className="space-y-2">
              <div className="bg-card2 border border-bdr rounded-xl p-3 max-h-64 overflow-y-auto">
                <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(queue) }} />
              </div>
              <button onClick={() => copy(queue, 'queue')} className="px-2.5 py-1.5 bg-kavya/10 text-kavya rounded-lg text-xs hover:bg-kavya/20 transition-colors">
                {copied.queue ? '✓ Copied!' : '⎘ Copy Queue'}
              </button>
            </div>
          ) : (
            <div className="text-xs text-muted">Add API key in Settings to see Kavya's daily content queue.</div>
          )}
        </div>

        {/* Generate more */}
        <div className="mb-5">
          <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Generate More Content</h3>
          <div className="grid grid-cols-3 gap-2">
            {CONTENT_ACTIONS.map(action => (
              <button
                key={action.label}
                onClick={() => generateContent(action)}
                disabled={loading[action.label] || !apiKey}
                className="flex items-center gap-2 p-3 bg-card2 hover:bg-bdr border border-bdr rounded-xl text-xs font-medium text-tx transition-colors disabled:opacity-50"
              >
                <span>{action.icon}</span>
                {loading[action.label] ? (
                  <><Spinner /> <span className="text-kavya">Writing...</span></>
                ) : (
                  action.label
                )}
              </button>
            ))}
          </div>
        </div>

        {/* History */}
        {results.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Content History</h3>
            <div className="space-y-3">
              {results.map(r => (
                <div key={r.id} className="bg-card border border-bdr rounded-xl p-4 space-y-2 animate-slide-up">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-tx flex items-center gap-1.5">
                      <span>{r.icon}</span> {r.label}
                    </span>
                    <button onClick={() => copy(r.text, r.id)} className="px-2.5 py-1.5 bg-kavya/10 text-kavya rounded-lg text-xs hover:bg-kavya/20 transition-colors">
                      {copied[r.id] ? '✓ Copied!' : '⎘ Copy'}
                    </button>
                  </div>
                  <div className="bg-card2 border border-bdr2 rounded-xl p-3 max-h-64 overflow-y-auto">
                    <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(r.text) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
