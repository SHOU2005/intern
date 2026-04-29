import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.arjun

function Spinner() {
  return <div className="w-4 h-4 border-2 border-arjun/30 border-t-arjun rounded-full animate-spin-s" />
}

const EXAMPLE_PROFILE = `Mera naam Suresh Kumar hai. Main Sector 45 ke paas rehta hoon. 5 saal se Gurgaon mein kaam kar raha hoon — pehle ek manpower agency mein tha, phir akele freelance kiya. Mere paas sector 45, 46, 47 mein 60+ contacts hain — PG owners, dhabas, aur ek warehouse ka manager. Har mahine 8-10 placements karta hoon. Aapki company ke baare mein ek dost ne bataya. Kya main Switch Captain ban sakta hoon?`

function ScoreBar({ label, score }) {
  const pct = (score / 10) * 100
  const color = score >= 8 ? '#00d68f' : score >= 6 ? '#ffc107' : '#ff4d6d'
  return (
    <div className="flex items-center gap-3">
      <div className="text-xs text-dim w-28 shrink-0">{label}</div>
      <div className="flex-1 h-2 bg-card2 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: pct + '%', background: color }} />
      </div>
      <div className="text-xs font-bold text-tx w-8 text-right">{score}/10</div>
    </div>
  )
}

function extractScore(text) {
  const match = text.match(/total[:\s]*(\d+)\/50/i) || text.match(/(\d+)\/50/)
  return match ? parseInt(match[1]) : null
}

export default function ArjunView() {
  const { apiKey, setModal, openChat } = useApp()
  const [profile, setProfile] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)
  const [copied, setCopied] = useState({})

  useEffect(() => {
    if (apiKey) runAutoTask()
  }, [])

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('arjun', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch {}
    setAutoLoading(false)
  }

  async function screenCandidate() {
    if (!profile.trim() || !apiKey) return
    setLoading(true)
    try {
      const r = await runIntern('arjun', `Arjun, screen this: "${profile}"`, apiKey)
      setResult(r.text)
      const score = extractScore(r.text)
      const rec = r.text.match(/recommendation[:\s]*(HIRE|INTERVIEW|REJECT)/i)?.[1] || null
      setHistory(prev => [{ id: Date.now(), preview: profile.slice(0, 60) + '...', text: r.text, score, rec }, ...prev.slice(0, 9)])
    } catch (e) {
      setResult('Error: ' + e.message)
    }
    setLoading(false)
  }

  function copy(text, key) {
    navigator.clipboard.writeText(text)
    setCopied(p => ({ ...p, [key]: true }))
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1500)
  }

  const recColor = { HIRE: 'text-green bg-green/10 border-green/20', INTERVIEW: 'text-yellow bg-yellow/10 border-yellow/20', REJECT: 'text-red bg-red/10 border-red/20' }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>A</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Arjun — Candidate Screening</h1>
            <div className="text-xs text-muted">Screen Switch Captains and workers · {history.length} screened</div>
          </div>
        </div>
        <button onClick={() => openChat('arjun')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
          💬 Chat with Arjun
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-5 gap-4">
          {/* Left: Input + result */}
          <div className="col-span-3 space-y-4">
            {/* Screening questions tip */}
            <div className="bg-arjun/5 border border-arjun/20 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-arjun">Key Screening Questions</span>
                <button onClick={runAutoTask} className="text-[10px] text-muted hover:text-arjun">{autoLoading ? <Spinner /> : '↺'}</button>
              </div>
              {autoLoading ? (
                <div className="flex items-center gap-2 text-xs text-muted"><Spinner /> Arjun is thinking...</div>
              ) : autoOutput ? (
                <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
              ) : (
                <div className="text-xs text-muted">Add API key to see Arjun's screening framework.</div>
              )}
            </div>

            {/* Input */}
            <div className="bg-card border border-bdr rounded-xl p-4">
              <h3 className="text-sm font-semibold text-tx mb-3">Paste & Screen</h3>
              <textarea
                value={profile}
                onChange={e => setProfile(e.target.value)}
                placeholder={EXAMPLE_PROFILE}
                className="w-full bg-card2 border border-bdr rounded-xl px-3 py-3 text-sm text-tx placeholder-muted/50 resize-none h-32 focus:outline-none focus:border-arjun/40 transition-colors"
              />
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={screenCandidate}
                  disabled={loading || !profile.trim() || !apiKey}
                  className="flex items-center gap-2 px-4 py-2 bg-arjun/10 hover:bg-arjun/20 text-arjun border border-arjun/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {loading ? <><Spinner /> Screening...</> : '🔍 Screen This Candidate'}
                </button>
                <button
                  onClick={() => setProfile(EXAMPLE_PROFILE)}
                  className="px-3 py-2 bg-card2 text-dim rounded-lg text-xs hover:bg-bdr transition-colors"
                >
                  Use Example
                </button>
              </div>
            </div>

            {/* Result */}
            {loading && (
              <div className="bg-arjun/5 border border-arjun/20 rounded-xl p-4 flex items-center gap-2 text-sm text-arjun">
                <Spinner /> Arjun is evaluating the candidate...
              </div>
            )}
            {result && !loading && (
              <div className="bg-card border border-bdr rounded-xl p-4 space-y-3 animate-slide-up">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-tx">Arjun's Assessment</span>
                  <button onClick={() => copy(result, 'result')} className="px-2.5 py-1.5 bg-arjun/10 text-arjun rounded-lg text-xs hover:bg-arjun/20">
                    {copied.result ? '✓ Copied!' : '⎘ Copy Report'}
                  </button>
                </div>
                <div className="bg-card2 border border-bdr rounded-xl p-3 max-h-96 overflow-y-auto">
                  <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(result) }} />
                </div>
              </div>
            )}
          </div>

          {/* Right: History */}
          <div className="col-span-2">
            <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Screened History</h3>
            {history.length === 0 ? (
              <div className="bg-card border border-bdr rounded-xl p-4 text-center text-muted text-xs py-8">
                No screenings yet
              </div>
            ) : (
              <div className="space-y-2">
                {history.map(h => (
                  <div key={h.id} className="bg-card border border-bdr rounded-xl p-3 space-y-2 hover:border-arjun/20 transition-colors cursor-pointer"
                    onClick={() => setResult(h.text)}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-dim line-clamp-2 flex-1">{h.preview}</p>
                      {h.rec && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${recColor[h.rec] || ''}`}>{h.rec}</span>
                      )}
                    </div>
                    {h.score !== null && (
                      <div>
                        <div className="text-[10px] text-muted mb-1">Score</div>
                        <div className="h-1.5 bg-card2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: (h.score / 50 * 100) + '%', background: h.score >= 35 ? '#00d68f' : h.score >= 25 ? '#ffc107' : '#ff4d6d' }}
                          />
                        </div>
                        <div className="text-[10px] text-muted mt-0.5">{h.score}/50</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
