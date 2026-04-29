import { useState, useEffect } from 'react'
import { useApp } from '../store'
import { INTERNS } from '../config'
import { runIntern } from '../utils/api'
import { renderMarkdown } from '../utils/markdown'

const cfg = INTERNS.maya

function Spinner() {
  return <div className="w-4 h-4 border-2 border-maya/30 border-t-maya rounded-full animate-spin-s" />
}

const PLATFORMS = [
  { id: 'facebook',  label: 'Facebook',     icon: '👥', color: '#3b8eff', desc: 'Worker recruitment via groups', target: 'Workers' },
  { id: 'instagram', label: 'Instagram',    icon: '📸', color: '#ff69b4', desc: 'Brand awareness via Reels',     target: 'Both' },
  { id: 'naukri',    label: 'Naukri/Apna',  icon: '🔍', color: '#ffc107', desc: 'Job listings for candidates',  target: 'Workers' },
  { id: 'whatsapp',  label: 'WhatsApp',     icon: '💬', color: '#00d68f', desc: 'Status & broadcast posts',     target: 'Both' },
  { id: 'linkedin',  label: 'LinkedIn',     icon: '💼', color: '#00bfff', desc: 'Business client acquisition',  target: 'Clients' },
]

const PLATFORM_ACTIONS = {
  facebook: [
    { label: 'Housekeeping Jobs Post', prompt: 'Maya, create social post — target: workers/candidates looking for housekeeping jobs in Gurgaon, platform: Facebook groups, goal: get them to WhatsApp us' },
    { label: 'Security Guard Jobs', prompt: 'Maya, create social post — target: unemployed security guards in Gurgaon/Faridabad, platform: Facebook groups, goal: register with Switch' },
    { label: 'Cook Jobs Post', prompt: 'Maya, create social post — target: cooks and kitchen helpers looking for restaurant work in Gurgaon, platform: Facebook groups, goal: WhatsApp us' },
    { label: 'For Business Clients', prompt: 'Maya, create social post — target: PG owners and restaurant owners in Gurgaon Facebook groups, platform: Facebook, goal: generate business inquiries for Switch' },
  ],
  instagram: [
    { label: 'Brand Story Reel', prompt: 'Maya, create social post — target: small business owners in Gurgaon, platform: Instagram, goal: awareness that Switch places verified workers. Focus on Reel script.' },
    { label: 'Worker Success Story', prompt: 'Maya, create social post — target: job seekers in Gurgaon, platform: Instagram, goal: show workers that Switch gets results. Show real story.' },
    { label: '30-Day Guarantee Reel', prompt: 'Maya, create social post — target: business owners, platform: Instagram Reels, goal: build trust for Switch\'s 30-day replacement guarantee. 15-second reel.' },
  ],
  naukri: [
    { label: 'Housekeeping Listing', prompt: 'Maya, create social post — target: experienced housekeeping staff looking for work, platform: Naukri.com and Apna app, goal: attract quality candidates. Create full job listing.' },
    { label: 'Security Guard Listing', prompt: 'Maya, create social post — target: security guards in Delhi NCR, platform: Naukri and Apna, goal: attract verified guards for Switch placements.' },
    { label: 'Cook/Helper Listing', prompt: 'Maya, create social post — target: experienced cooks looking for restaurant work, platform: Naukri.com and Apna app, goal: attract quality candidates' },
  ],
  whatsapp: [
    { label: 'Worker Broadcast', prompt: 'Maya, create social post — target: candidates from informal networks, platform: WhatsApp groups and status, goal: spread word about Switch job placement' },
    { label: 'Client Broadcast', prompt: 'Maya, create social post — target: business owners we\'ve contacted before, platform: WhatsApp broadcast, goal: remind them Switch is the best hiring solution in Gurgaon' },
    { label: 'Status Series (3 posts)', prompt: 'Maya, create social post — target: everyone in our WhatsApp network, platform: WhatsApp Status, goal: build daily awareness about Switch. 3-post story series.' },
  ],
  linkedin: [
    { label: 'Business Client Post', prompt: 'Maya, create social post — target: small business owners and HR managers in Gurgaon, platform: LinkedIn, goal: position Switch as the go-to hiring solution for blue-collar workers' },
    { label: 'Founder Story', prompt: 'Maya, create social post — target: entrepreneurs and HR professionals on LinkedIn, platform: LinkedIn, goal: build founder credibility and Switch brand story. Personal, honest.' },
    { label: 'Problem-Solution', prompt: 'Maya, create social post — target: PG owners and restaurant owners on LinkedIn, platform: LinkedIn, goal: call out the real hiring pain and show Switch as the answer' },
  ],
}

const FB_GROUPS = [
  'Job Seekers in Gurgaon',
  'Delhi NCR Naukri',
  'Security Guard Jobs Delhi',
  'Maids Helpers Jobs Delhi NCR',
  'Gurgaon Jobs',
  'Housekeeping Staff Delhi NCR',
  'Workers in Gurgaon Haryana',
  'Faridabad Jobs Facebook Group',
]

export default function MayaView() {
  const { apiKey, setModal, openChat } = useApp()
  const [activePlatform, setActivePlatform] = useState('facebook')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState({})
  const [autoOutput, setAutoOutput] = useState('')
  const [autoLoading, setAutoLoading] = useState(false)
  const [copied, setCopied] = useState({})

  useEffect(() => {
    if (apiKey) runAutoTask()
  }, [])

  async function runAutoTask() {
    setAutoLoading(true)
    try {
      const r = await runIntern('maya', cfg.autoTask, apiKey)
      setAutoOutput(r.text)
    } catch {}
    setAutoLoading(false)
  }

  async function generatePlatformContent(action) {
    if (!apiKey) return setModal('settings')
    const key = action.label
    setLoading(p => ({ ...p, [key]: true }))
    try {
      const r = await runIntern('maya', action.prompt, apiKey)
      setResults(prev => [{ id: Date.now(), platform: activePlatform, label: action.label, text: r.text }, ...prev])
    } catch (e) {
      setResults(prev => [{ id: Date.now(), platform: activePlatform, label: action.label, text: 'Error: ' + e.message }, ...prev])
    }
    setLoading(p => ({ ...p, [key]: false }))
  }

  function copy(text, key) {
    navigator.clipboard.writeText(text)
    setCopied(p => ({ ...p, [key]: true }))
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1500)
  }

  const platform = PLATFORMS.find(p => p.id === activePlatform)
  const actions = PLATFORM_ACTIONS[activePlatform] || []
  const platformResults = results.filter(r => r.platform === activePlatform)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-bdr flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: cfg.color + '22', color: cfg.color }}>M</div>
          <div>
            <h1 className="text-sm font-bold text-tx">Maya — Social Media Marketing</h1>
            <div className="text-xs text-muted">Facebook · Instagram · Naukri · WhatsApp · LinkedIn</div>
          </div>
        </div>
        <button onClick={() => openChat('maya')} className="px-3 py-2 bg-card2 hover:bg-bdr text-dim border border-bdr rounded-lg text-xs transition-colors">
          💬 Chat with Maya
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Platform tabs */}
        <div className="flex gap-1.5 px-6 py-3 border-b border-bdr shrink-0 overflow-x-auto">
          {PLATFORMS.map(p => (
            <button
              key={p.id}
              onClick={() => setActivePlatform(p.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activePlatform === p.id
                  ? 'text-tx border'
                  : 'bg-card2 text-muted border border-bdr hover:text-tx'
              }`}
              style={activePlatform === p.id ? { background: p.color + '15', borderColor: p.color + '40', color: p.color } : {}}
            >
              <span>{p.icon}</span> {p.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${p.target === 'Workers' ? 'bg-arjun/10 text-arjun' : p.target === 'Clients' ? 'bg-priya/10 text-priya' : 'bg-muted/20 text-muted'}`}>
                {p.target}
              </span>
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* Auto-task output (Facebook only on mount) */}
          {activePlatform === 'facebook' && (
            <div className="mb-4 bg-maya/5 border border-maya/20 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-maya">Maya's Ready-to-Post Templates</span>
                <button onClick={runAutoTask} disabled={!apiKey} className="text-[10px] text-muted hover:text-maya">{autoLoading ? <Spinner /> : '↺ Refresh'}</button>
              </div>
              {autoLoading ? (
                <div className="flex items-center gap-2 text-xs text-maya"><Spinner /> Maya is creating posts...</div>
              ) : autoOutput ? (
                <div className="space-y-2">
                  <div className="bg-card2 border border-bdr rounded-xl p-3 max-h-64 overflow-y-auto">
                    <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(autoOutput) }} />
                  </div>
                  <button onClick={() => copy(autoOutput, 'auto')} className="px-2.5 py-1.5 bg-maya/10 text-maya rounded-lg text-xs hover:bg-maya/20">
                    {copied.auto ? '✓ Copied!' : '⎘ Copy Templates'}
                  </button>
                </div>
              ) : (
                <div className="text-xs text-muted">Add API key to see Maya's ready-to-post Facebook templates.</div>
              )}
            </div>
          )}

          <div className="grid grid-cols-5 gap-4">
            {/* Left: Actions + Results */}
            <div className="col-span-3 space-y-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-base">{platform?.icon}</span>
                  <span className="text-sm font-semibold text-tx">{platform?.label}</span>
                  <span className="text-xs text-muted">— {platform?.desc}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {actions.map(action => (
                    <button
                      key={action.label}
                      onClick={() => generatePlatformContent(action)}
                      disabled={loading[action.label] || !apiKey}
                      className="flex items-center gap-2 p-3 bg-card2 hover:bg-bdr border border-bdr rounded-xl text-xs font-medium text-tx transition-colors disabled:opacity-50 text-left"
                      style={loading[action.label] ? { borderColor: platform?.color + '40' } : {}}
                    >
                      {loading[action.label] ? <><Spinner /> <span style={{ color: platform?.color }}>Generating...</span></> : action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platform results */}
              {platformResults.length > 0 && (
                <div className="space-y-3">
                  {platformResults.map(r => (
                    <div key={r.id} className="bg-card border border-bdr rounded-xl p-4 space-y-2 animate-slide-up">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-tx">{r.label}</span>
                        <button onClick={() => copy(r.text, r.id)} className="px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                          style={{ background: platform?.color + '15', color: platform?.color }}>
                          {copied[r.id] ? '✓ Copied!' : '⎘ Copy'}
                        </button>
                      </div>
                      <div className="bg-card2 border border-bdr2 rounded-xl p-3 max-h-64 overflow-y-auto">
                        <div className="md text-xs text-dim" dangerouslySetInnerHTML={{ __html: renderMarkdown(r.text) }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Facebook groups / strategy */}
            <div className="col-span-2 space-y-3">
              {activePlatform === 'facebook' && (
                <div className="bg-card border border-bdr rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Target Groups in Gurgaon</h3>
                  <div className="space-y-1.5">
                    {FB_GROUPS.map(g => (
                      <div key={g} className="flex items-center justify-between gap-2 px-2 py-1.5 bg-card2 rounded-lg">
                        <span className="text-xs text-dim truncate">{g}</span>
                        <button
                          onClick={() => autoOutput && copy(autoOutput, 'group_' + g)}
                          className="text-[10px] text-maya hover:text-tx transition-colors shrink-0"
                        >
                          {copied['group_' + g] ? '✓' : '⎘ Copy Post'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePlatform === 'naukri' && (
                <div className="bg-card border border-bdr rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Top Search Keywords</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {['housekeeping staff', 'security guard', 'cook helper', 'peon', 'delivery boy', 'driver', 'helper', 'warehouse worker', 'guard gurgaon', 'maid gurgaon'].map(k => (
                      <span key={k} className="text-[11px] bg-yellow/10 text-yellow border border-yellow/20 px-2 py-1 rounded-lg">{k}</span>
                    ))}
                  </div>
                  <div className="mt-3 text-[10px] text-muted">Use these in job titles for max search visibility on Naukri & Apna</div>
                </div>
              )}

              {activePlatform === 'linkedin' && (
                <div className="bg-card border border-bdr rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">LinkedIn Strategy</h3>
                  <ul className="space-y-2 text-xs text-dim">
                    <li className="flex items-start gap-2"><span className="text-maya mt-0.5">•</span> Post at 8-9 AM or 12-1 PM on weekdays</li>
                    <li className="flex items-start gap-2"><span className="text-maya mt-0.5">•</span> Target: HR managers, PG owners, restaurant chains</li>
                    <li className="flex items-start gap-2"><span className="text-maya mt-0.5">•</span> Use max 3 hashtags per post</li>
                    <li className="flex items-start gap-2"><span className="text-maya mt-0.5">•</span> Never start with "Excited to announce"</li>
                    <li className="flex items-start gap-2"><span className="text-maya mt-0.5">•</span> Personal stories outperform company updates 4x</li>
                  </ul>
                </div>
              )}

              {activePlatform === 'instagram' && (
                <div className="bg-card border border-bdr rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">Reel Strategy</h3>
                  <ul className="space-y-2 text-xs text-dim">
                    <li className="flex items-start gap-2"><span className="text-kavya mt-0.5">•</span> Hook must work in 3 seconds (no sound)</li>
                    <li className="flex items-start gap-2"><span className="text-kavya mt-0.5">•</span> Best times: 7-9 AM, 12-2 PM, 7-9 PM</li>
                    <li className="flex items-start gap-2"><span className="text-kavya mt-0.5">•</span> Use Hindi/Hinglish for wider reach</li>
                    <li className="flex items-start gap-2"><span className="text-kavya mt-0.5">•</span> CTA: Always "DM us" or "WhatsApp 9205617375"</li>
                  </ul>
                </div>
              )}

              {activePlatform === 'whatsapp' && (
                <div className="bg-card border border-bdr rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-dim uppercase tracking-wide mb-3">WA Broadcast Tips</h3>
                  <ul className="space-y-2 text-xs text-dim">
                    <li className="flex items-start gap-2"><span className="text-green mt-0.5">•</span> Send between 10 AM - 12 PM or 5 PM - 7 PM</li>
                    <li className="flex items-start gap-2"><span className="text-green mt-0.5">•</span> Under 60 words — long messages get ignored</li>
                    <li className="flex items-start gap-2"><span className="text-green mt-0.5">•</span> One clear CTA per message</li>
                    <li className="flex items-start gap-2"><span className="text-green mt-0.5">•</span> Status posts: post at 8 AM daily for max views</li>
                    <li className="flex items-start gap-2"><span className="text-green mt-0.5">•</span> Use bold (*text*) sparingly for key info</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
