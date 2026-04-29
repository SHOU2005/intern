import { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { INTERNS } from '../config'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export function AppProvider({ children }) {
  const [view, setView]           = useState('dashboard')
  const [convs, setConvs]         = useState(() =>
    Object.fromEntries(Object.keys(INTERNS).map(k => [k, []]))
  )
  const [apiKey, setApiKeyState]  = useState(() => localStorage.getItem('switch_api_key') || '')
  const [leads, setLeads]         = useState([])
  const [log, setLog]             = useState([])
  const [groups, setGroups]       = useState([])
  const [waState, setWaState]     = useState({ connected: false, qrImage: null, initializing: false })
  const [toast, setToastMsg]      = useState(null)
  const [modal, setModal]         = useState(null)
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false)
  const [chatDrawerIntern, setChatDrawerIntern] = useState('leena')
  const toastTimer = useRef(null)
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)

  const showToast = useCallback((msg, type = 'info') => {
    setToastMsg({ msg, type })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 3500)
  }, [])

  // WebSocket connection
  const connectWS = useCallback(() => {
    try {
      const ws = new WebSocket('ws://localhost:3000')
      wsRef.current = ws

      ws.onopen = () => {
        console.log('[WS] Connected')
        clearTimeout(reconnectTimer.current)
      }

      ws.onmessage = (e) => {
        try {
          const { event, data } = JSON.parse(e.data)
          switch (event) {
            case 'init':
              if (data.leads) setLeads(data.leads)
              if (data.log)   setLog(data.log)
              if (data.waState) setWaState(data.waState)
              if (data.groups) setGroups(data.groups)
              break
            case 'group_added':
              setGroups(prev => [...prev, data])
              break
            case 'group_updated':
              setGroups(prev => prev.map(g => g.id === data.id ? data : g))
              break
            case 'lead_added':
              setLeads(prev => [data, ...prev.filter(l => l.id !== data.id)])
              break
            case 'lead_updated':
              setLeads(prev => prev.map(l => l.id === data.id ? data : l))
              break
            case 'log_entry':
              setLog(prev => [data, ...prev].slice(0, 200))
              break
            case 'wa_status':
              setWaState(data)
              break
            case 'message_sent':
              showToast(`Sent to ${data.lead} (${data.type})`, 'success')
              break
            case 'message_received':
              showToast(`${data.lead} replied on WhatsApp!`, 'success')
              setLeads(prev => prev.map(l => l.id === data.id ? data : l))
              break
          }
        } catch {}
      }

      ws.onclose = () => {
        console.log('[WS] Disconnected — reconnecting in 3s')
        reconnectTimer.current = setTimeout(connectWS, 3000)
      }

      ws.onerror = () => ws.close()
    } catch {}
  }, [showToast])

  useEffect(() => {
    connectWS()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connectWS])

  const saveApiKey = useCallback((key) => {
    setApiKeyState(key)
    localStorage.setItem('switch_api_key', key)
    showToast('API key saved', 'success')
  }, [showToast])

  const pushMsg = useCallback((internId, msg) => {
    setConvs(prev => ({ ...prev, [internId]: [...prev[internId], msg] }))
  }, [])

  const updateLastMsg = useCallback((internId, updater) => {
    setConvs(prev => {
      const arr = [...prev[internId]]
      const last = arr[arr.length - 1]
      const newContent = typeof updater === 'function' ? updater(last.content) : updater
      arr[arr.length - 1] = { ...last, content: newContent }
      return { ...prev, [internId]: arr }
    })
  }, [])

  const clearConv = useCallback((internId) => {
    setConvs(prev => ({ ...prev, [internId]: [] }))
  }, [])

  const openChat = useCallback((internId) => {
    setChatDrawerIntern(internId)
    setChatDrawerOpen(true)
  }, [])

  const fetchLeads = useCallback(async () => {
    try {
      const data = await fetch('/api/leads').then(r => r.json())
      setLeads(data)
    } catch {}
  }, [])

  const fetchLog = useCallback(async () => {
    try {
      const data = await fetch('/api/log').then(r => r.json())
      setLog(data)
    } catch {}
  }, [])

  // Intern notification badges
  const internBadges = useMemo(() => ({
    leena: leads.filter(l => l.status === 'new' && !l.msg0).length,
    priya: leads.filter(l => l.replied).length,
    rahul: leads.filter(l => l.replied).length,
    kavya: 0,
    arjun: 0,
    maya: 0,
    riya: groups.filter(g => !g.lastEngagedAt).length,
  }), [leads, groups])

  return (
    <Ctx.Provider value={{
      view, setView,
      convs, pushMsg, updateLastMsg, clearConv,
      apiKey, saveApiKey,
      leads, setLeads, fetchLeads,
      groups, setGroups,
      log, fetchLog,
      waState, setWaState,
      toast, showToast,
      modal, setModal,
      chatDrawerOpen, setChatDrawerOpen,
      chatDrawerIntern, setChatDrawerIntern,
      openChat,
      internBadges,
    }}>
      {children}
    </Ctx.Provider>
  )
}
