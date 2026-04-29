import { useState } from 'react'
import { useApp } from '../store'
import { LEAD_TYPES } from '../config'
import { api } from '../utils/api'

function Overlay({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm animate-fade-in"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      {children}
    </div>
  )
}

function Modal({ children, title, sub }) {
  return (
    <div className="bg-card border border-bdr rounded-2xl p-6 w-[480px] max-w-[92vw] max-h-[90vh] overflow-y-auto animate-slide-up shadow-2xl">
      {title && <h2 className="text-base font-bold text-tx mb-1">{title}</h2>}
      {sub && <p className="text-xs text-muted mb-5 leading-relaxed">{sub}</p>}
      {children}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="mb-4">
      <label className="block text-[11px] font-semibold text-dim uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function Input({ ...props }) {
  return (
    <input
      className="w-full bg-card border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx placeholder-muted outline-none focus:border-orange transition-colors"
      {...props}
    />
  )
}

function Select({ children, ...props }) {
  return (
    <select
      className="w-full bg-card border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx outline-none focus:border-orange transition-colors"
      {...props}
    >
      {children}
    </select>
  )
}

function Textarea({ ...props }) {
  return (
    <textarea
      className="w-full bg-card border border-bdr rounded-lg px-3 py-2 text-[13px] text-tx placeholder-muted outline-none focus:border-orange transition-colors min-h-[70px]"
      {...props}
    />
  )
}

// ── ADD LEAD ───────────────────────────────────────────────────────────
function AddLeadModal({ onClose }) {
  const { apiKey, showToast } = useApp()
  const [form, setForm] = useState({ name: '', phone: '', type: '', area: '', pain: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const save = async () => {
    if (!form.name.trim()) { showToast('Enter business name'); return }
    setSaving(true)
    try {
      await api.post('/api/leads', { ...form, apiKey })
      onClose()
      showToast('Lead added — Leena is generating messages...', 'success')
    } catch (e) { showToast('Error: ' + e.message, 'error') }
    finally { setSaving(false) }
  }

  return (
    <Modal title="Add New Lead" sub="AI messages are auto-generated and sent via WhatsApp when you save.">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Business Name">
          <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Sharma PG, Sector 46" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9XXXXXXXXX" maxLength={12} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Business Type">
          <Select value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="">Select type</option>
            {LEAD_TYPES.map(t => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Area">
          <Input value={form.area} onChange={e => set('area', e.target.value)} placeholder="Sector 46, Gurgaon" />
        </Field>
      </div>
      <Field label="Hiring Pain (optional)">
        <Textarea value={form.pain} onChange={e => set('pain', e.target.value)} placeholder="What problem do they have finding staff?" />
      </Field>
      <Field label="Notes (optional)">
        <Input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="How did you find them? Any context?" />
      </Field>
      <div className="flex gap-2 justify-end mt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-bdr text-sm text-dim hover:bg-card hover:text-tx transition-all">Cancel</button>
        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-orange text-white text-sm font-semibold hover:bg-olight disabled:opacity-50 transition-all"
        >
          {saving ? 'Saving...' : 'Save & Auto-Generate'}
        </button>
      </div>
    </Modal>
  )
}

// ── BULK GEN ───────────────────────────────────────────────────────────
function BulkModal({ onClose }) {
  const { apiKey, showToast } = useApp()
  const [type, setType] = useState('PG owners')
  const [area, setArea] = useState('Sector 40-50, Gurgaon')
  const [running, setRunning] = useState(false)

  const run = async () => {
    setRunning(true)
    try {
      const r = await api.post('/api/leads/bulk-generate', { businessType: type, area, apiKey })
      if (r.error) { showToast('Error: ' + r.error, 'error'); return }
      onClose()
      showToast(`${r.leads?.length || 0} leads added by Leena!`, 'success')
    } catch (e) { showToast('Error: ' + e.message, 'error') }
    finally { setRunning(false) }
  }

  return (
    <Modal title="Leena: Bulk Lead Generation" sub="Leena generates 10 realistic leads and adds them to your pipeline automatically.">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Business Type">
          <Select value={type} onChange={e => setType(e.target.value)}>
            {['PG owners','Restaurants and dhabas','Warehouses and factories','Security firms','Hospitals and clinics','Shops and retail'].map(t => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Area">
          <Select value={area} onChange={e => setArea(e.target.value)}>
            {['Sector 40-50, Gurgaon','Cyber City / Udyog Vihar','IMT Manesar','MG Road belt','Sohna Road','Faridabad','Noida'].map(a => <option key={a}>{a}</option>)}
          </Select>
        </Field>
      </div>
      <div className="flex gap-2 justify-end mt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-bdr text-sm text-dim hover:bg-card hover:text-tx transition-all">Cancel</button>
        <button
          onClick={run}
          disabled={running}
          className="px-4 py-2 rounded-lg bg-orange text-white text-sm font-semibold hover:bg-olight disabled:opacity-50 transition-all"
        >
          {running ? 'Generating...' : 'Generate & Add All'}
        </button>
      </div>
    </Modal>
  )
}

// ── WHATSAPP ───────────────────────────────────────────────────────────
function WaModal({ onClose }) {
  const { waState } = useApp()

  return (
    <Modal>
      <div className="text-center">
        <h2 className="text-[17px] font-bold mb-2">Connect WhatsApp</h2>
        <div className="bg-yellow/8 border border-yellow/20 rounded-xl px-4 py-3 text-[12px] text-yellow text-left mb-5 leading-relaxed">
          ⚠️ Using a dedicated SIM for outreach reduces ban risk. Cold outreach from a personal number may trigger WhatsApp's spam detection.
        </div>
        <div className="w-[220px] h-[220px] mx-auto bg-white rounded-xl flex items-center justify-center mb-4 overflow-hidden">
          {waState.connected ? (
            <span className="text-5xl">✅</span>
          ) : waState.qrImage ? (
            <img src={waState.qrImage} alt="QR" className="w-full h-full" />
          ) : (
            <div className="dots flex gap-1.5"><span /><span /><span /></div>
          )}
        </div>
        <p className="text-[13px] text-dim leading-relaxed mb-5">
          {waState.connected
            ? 'WhatsApp is connected! You can close this.'
            : 'Open WhatsApp → Linked Devices → Link a Device → Scan QR'}
        </p>
        <button onClick={onClose} className="px-6 py-2 rounded-lg border border-bdr text-sm text-dim hover:bg-card hover:text-tx transition-all">
          Close
        </button>
      </div>
    </Modal>
  )
}

// ── SETTINGS ───────────────────────────────────────────────────────────
function SettingsModal({ onClose }) {
  const { apiKey, saveApiKey } = useApp()
  const [key, setKey] = useState(apiKey)

  const save = () => { if (key.trim()) saveApiKey(key.trim()); onClose() }

  return (
    <Modal title="API Key Settings" sub="Your Anthropic API key powers all 6 interns. Stored in your browser only.">
      <Field label="Anthropic API Key">
        <Input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="sk-ant-..." />
      </Field>
      <p className="text-[11px] text-muted mb-5">Get your key at console.anthropic.com</p>
      <div className="flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-bdr text-sm text-dim hover:bg-card hover:text-tx transition-all">Cancel</button>
        <button onClick={save} className="px-4 py-2 rounded-lg bg-orange text-white text-sm font-semibold hover:bg-olight transition-all">Save</button>
      </div>
    </Modal>
  )
}

// ── ROUTER ─────────────────────────────────────────────────────────────
export default function Modals() {
  const { modal, setModal } = useApp()
  if (!modal) return null
  const close = () => setModal(null)
  return (
    <Overlay onClose={close}>
      {modal === 'add-lead' && <AddLeadModal onClose={close} />}
      {modal === 'bulk'     && <BulkModal    onClose={close} />}
      {modal === 'wa'       && <WaModal      onClose={close} />}
      {modal === 'settings' && <SettingsModal onClose={close} />}
    </Overlay>
  )
}
