export function renderMarkdown(raw) {
  if (!raw) return ''
  const stored = []

  let t = raw.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, c) => {
    stored.push({ t: 'pre', c: c.trim() })
    return `\x00B${stored.length - 1}\x00`
  })
  t = t.replace(/`([^`\n]+)`/g, (_, c) => {
    stored.push({ t: 'code', c })
    return `\x00B${stored.length - 1}\x00`
  })

  const lines = t.split('\n')
  const out = []
  let lbuf = [], ltype = null

  const fl = () => {
    if (lbuf.length) { out.push(`<${ltype}>${lbuf.join('')}</${ltype}>`); lbuf = []; ltype = null }
  }

  for (const ln of lines) {
    if (/^### (.+)/.test(ln))       { fl(); out.push(`<h3>${ln.slice(4)}</h3>`) }
    else if (/^## (.+)/.test(ln))   { fl(); out.push(`<h2>${ln.slice(3)}</h2>`) }
    else if (/^# (.+)/.test(ln))    { fl(); out.push(`<h1>${ln.slice(2)}</h1>`) }
    else if (/^---+$/.test(ln.trim())) { fl(); out.push('<hr>') }
    else if (/^[-*] .+/.test(ln))   { if (ltype !== 'ul') fl(); ltype = 'ul'; lbuf.push(`<li>${ln.slice(2)}</li>`) }
    else if (/^\d+\. .+/.test(ln))  { if (ltype !== 'ol') fl(); ltype = 'ol'; lbuf.push(`<li>${ln.replace(/^\d+\. /, '')}</li>`) }
    else if (!ln.trim())             { fl(); out.push('<br>') }
    else                             { fl(); out.push(`<p>${ln}</p>`) }
  }
  fl()

  let html = out.join('')
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
  html = html.replace(/\x00B(\d+)\x00/g, (_, i) => {
    const s = stored[+i]
    return s.t === 'pre'
      ? `<pre><code>${esc(s.c)}</code></pre>`
      : `<code>${esc(s.c)}</code>`
  })
  return html.replace(/(<br>\s*){3,}/g, '<br><br>')
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}
