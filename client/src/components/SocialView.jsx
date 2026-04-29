import { useApp } from '../store'
import { INTERNS } from '../config'

export default function SocialView() {
  const { setView, setIntern } = useApp()

  const openMaya = (prompt) => {
    setIntern('maya')
    setView('chat')
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('team-prompt', { detail: prompt }))
    }, 100)
  }

  const platforms = [
    {
      icon: '📘', name: 'Facebook Groups',
      desc: 'Post in job seeker groups to find candidates',
      color: '#3b82f6',
      actions: [
        { label: 'Recruit housekeeping workers',   prompt: 'Maya, create social post — target: housekeeping workers looking for PG/hotel jobs in Gurgaon, platform: Facebook groups like "Jobs in Gurgaon", "Maids helpers Delhi NCR", goal: get applications on WhatsApp 9205617375' },
        { label: 'Recruit security guards',         prompt: 'Maya, create social post — target: unemployed security guards in Gurgaon/Faridabad, platform: Facebook groups, goal: register with Switch for placements' },
        { label: 'Recruit cooks and helpers',       prompt: 'Maya, create social post — target: cooks and kitchen helpers looking for restaurant work, platform: Facebook groups, goal: WhatsApp applications' },
        { label: 'Target business owners',          prompt: 'Maya, create social post — target: PG owners and restaurant owners in Gurgaon Facebook groups, platform: Facebook community groups, goal: generate business inquiries for Switch' },
      ],
    },
    {
      icon: '📸', name: 'Instagram',
      desc: 'Reels and posts to build brand awareness',
      color: '#ec4899',
      actions: [
        { label: 'Brand story reel',               prompt: 'Maya, create social post — target: young job seekers in Gurgaon on Instagram, platform: Instagram Reels, goal: make Switch go viral as the trusted platform for blue-collar jobs' },
        { label: 'Employer success story',          prompt: 'Maya, create social post — target: small business owners on Instagram, platform: Instagram post + story, goal: make business owners DM Switch for hiring help' },
        { label: 'Behind the scenes',               prompt: 'Maya, create social post — target: general audience interested in startups/social impact, platform: Instagram Reels, goal: show the human side of Switch' },
      ],
    },
    {
      icon: '💼', name: 'Naukri / Apna App',
      desc: 'Job listings to attract verified candidates',
      color: '#f59e0b',
      actions: [
        { label: 'Housekeeping job listing',        prompt: 'Maya, create social post — target: housekeeping job seekers, platform: Naukri.com and Apna app, goal: attract quality candidates for PG placements in Gurgaon' },
        { label: 'Security guard listing',          prompt: 'Maya, create social post — target: security guard job seekers, platform: Naukri.com and Apna app, goal: build Switch candidate pool for society/office placements' },
        { label: 'Multiple roles combined',         prompt: 'Maya, create social post — target: all blue-collar job seekers in Gurgaon, platform: Apna app, goal: mass registration with Switch for multiple roles' },
      ],
    },
    {
      icon: '💬', name: 'WhatsApp Groups',
      desc: 'Status updates and broadcast messages',
      color: '#10b981',
      actions: [
        { label: 'Candidate drive broadcast',      prompt: 'Maya, create social post — target: workers in informal WhatsApp groups, platform: WhatsApp status and broadcast, goal: spread word that Switch is placing workers in Gurgaon right now' },
        { label: 'Employer alert broadcast',        prompt: 'Maya, create social post — target: business owners in trade WhatsApp groups, platform: WhatsApp broadcast, goal: get them to contact Switch for hiring needs' },
      ],
    },
    {
      icon: '🔗', name: 'LinkedIn',
      desc: 'Professional content for business clients',
      color: '#3b82f6',
      actions: [
        { label: 'Founder story post',             prompt: 'Maya, create social post — target: startup ecosystem and business owners on LinkedIn, platform: LinkedIn, goal: build founder credibility for Switch and attract early clients' },
        { label: 'Blue-collar hiring insight',      prompt: 'Maya, create social post — target: HR professionals and business owners on LinkedIn, platform: LinkedIn, goal: position Switch as the expert in blue-collar hiring in Gurgaon' },
      ],
    },
  ]

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto">
      {/* Header */}
      <div className="h-[60px] px-5 flex items-center gap-3.5 border-b border-bdr bg-surface shrink-0 sticky top-0 z-10">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 bg-maya">
          M
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-bold text-tx">Maya</div>
          <div className="text-[11px] text-muted">Social Media Marketing Intern</div>
        </div>
        <button
          onClick={() => openMaya('Maya, give me a full social media strategy for Switch this week — cover Facebook groups for candidates, Instagram for brand, WhatsApp for viral spread, and LinkedIn for business clients. Be specific with group names, post timing, and content mix.')}
          className="px-3 py-1.5 rounded-lg bg-maya/10 border border-maya/30 text-xs text-maya hover:bg-maya/15 transition-all font-semibold"
        >
          Weekly Strategy →
        </button>
      </div>

      {/* Content */}
      <div className="p-5 space-y-5 max-w-3xl mx-auto w-full">
        <div className="text-center py-6">
          <div className="text-3xl mb-3">📣</div>
          <h3 className="text-lg font-bold text-tx mb-1">Maya — Social Media Marketing</h3>
          <p className="text-sm text-dim max-w-md mx-auto leading-relaxed">
            Maya posts in Facebook groups to recruit workers, creates Instagram content for brand awareness,
            writes Naukri/Apna listings, and builds Switch's presence where your candidates and clients actually are.
          </p>
        </div>

        {platforms.map(p => (
          <div key={p.name} className="bg-card border border-bdr rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-bdr2">
              <span className="text-xl">{p.icon}</span>
              <div className="flex-1">
                <div className="font-semibold text-tx text-sm">{p.name}</div>
                <div className="text-xs text-muted">{p.desc}</div>
              </div>
            </div>
            <div className="p-3 flex flex-wrap gap-2">
              {p.actions.map(a => (
                <button
                  key={a.label}
                  onClick={() => openMaya(a.prompt)}
                  className="px-3 py-2 rounded-lg border border-bdr text-xs text-dim hover:bg-card2 hover:text-tx transition-all text-left leading-relaxed"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-maya/5 border border-maya/20 rounded-xl p-4 text-center">
          <div className="text-xs text-dim mb-3">Ask Maya anything about social media for Switch</div>
          <button
            onClick={() => { setIntern('maya'); setView('chat') }}
            className="px-4 py-2 rounded-lg bg-maya/15 border border-maya/30 text-sm text-maya font-semibold hover:bg-maya/20 transition-all"
          >
            Open Maya's Chat →
          </button>
        </div>
      </div>
    </div>
  )
}
