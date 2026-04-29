export async function streamChat({ messages, apiKey, onChunk, onDone, onError }) {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, apiKey }),
    })

    if (!res.ok) {
      const e = await res.json()
      onError(e.error || 'Request failed')
      return
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        if (data === '[DONE]') { onDone(); return }
        try {
          const p = JSON.parse(data)
          if (p.text) onChunk(p.text)
          if (p.error) { onError(p.error); return }
        } catch {}
      }
    }
    onDone()
  } catch (e) {
    onError(e.message)
  }
}

export const api = {
  get:    (url)       => fetch(url).then(r => r.json()),
  post:   (url, body) => fetch(url, { method: 'POST',   headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  patch:  (url, body) => fetch(url, { method: 'PATCH',  headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  delete: (url)       => fetch(url, { method: 'DELETE' }).then(r => r.json()),
}

export async function runIntern(internId, task, apiKey) {
  const res = await fetch('/api/intern/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ internId, task, apiKey }),
  })
  if (!res.ok) {
    const e = await res.json()
    throw new Error(e.error || 'Intern task failed')
  }
  return res.json()
}
