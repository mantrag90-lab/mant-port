import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GoogleGenAI } from '@google/genai'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const suggestions = ['What are Mantra’s skills?', 'Tell me about his projects', 'What is Mantra studying?', 'How can I connect with Mantra?']
const welcomeMessage = { id: 'welcome', role: 'assistant', text: 'Hi! I’m Mantra’s portfolio assistant. Ask me about his skills, projects, education, or experience.' }

function TypingIndicator() {
  return <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-slate-800/80 px-4 py-3" aria-label="Assistant is typing"><span className="chat-dot" /><span className="chat-dot [animation-delay:150ms]" /><span className="chat-dot [animation-delay:300ms]" /></div>
}

function Message({ message }) {
  const isUser = message.role === 'user'
  return <motion.div initial={{ opacity: 0, y: 10, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .2 }} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-lg ${isUser ? 'rounded-br-md bg-gradient-to-br from-orange-500 to-rose-500 text-white' : 'rounded-bl-md border border-white/10 bg-slate-800/80 text-slate-200'}`}><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code({ className, children, ...properties }) { const block = Boolean(className); return block ? <pre className="my-2 overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs text-cyan-200"><code className={className} {...properties}>{children}</code></pre> : <code className="rounded bg-black/25 px-1 py-0.5 text-cyan-200" {...properties}>{children}</code> }, a({ href, children }) { return <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-cyan-300 underline underline-offset-2">{children}</a> }, p({ children }) { return <p className="last:mb-0">{children}</p> } }}>{message.text}</ReactMarkdown></div></motion.div>
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([welcomeMessage])
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, status, open])
  useEffect(() => { if (open) window.setTimeout(() => inputRef.current?.focus(), 180) }, [open])

  const ask = async (question) => {
    const text = question.trim()
    if (!text || status === 'loading') return
    const userMessage = { id: crypto.randomUUID(), role: 'user', text }
    const history = messages.filter((message) => message.id !== 'welcome').map((message) => ({ role: message.role === 'assistant' ? 'model' : 'user', text: message.text }))
    const assistantId = crypto.randomUUID()
    setMessages((current) => [...current, userMessage])
    setInput('')
    setError('')
    setStatus('loading')
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, history }) })
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || 'Unable to reach the assistant.')
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let created = false
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() || ''
        for (const event of events) {
          const eventName = event.split('\n').find((line) => line.startsWith('event: '))?.slice(7)
          const payload = event.split('\n').find((line) => line.startsWith('data: '))?.slice(6)
          if (!payload) continue
          const data = JSON.parse(payload)
          if (eventName === 'error') throw new Error(data.message)
          if (eventName === 'chunk') {
            if (!created) { setMessages((current) => [...current, { id: assistantId, role: 'assistant', text: data.text }]); created = true }
            else setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, text: message.text + data.text } : message))
          }
          if (eventName === 'done' && !created) setMessages((current) => [...current, { id: assistantId, role: 'assistant', text: data.text }])
        }
      }
    } catch (requestError) {
      const message = requestError?.message === 'Failed to fetch'
        ? 'Chat API is unavailable. Run npm run dev locally, or add GEMINI_API_KEY in Vercel before deploying.'
        : requestError.message || 'Unable to reach the assistant.'
      setError(message)
    }
    finally { setStatus('idle') }
  }

  return <div className="fixed bottom-5 right-5 z-[90] sm:bottom-6 sm:right-6"><AnimatePresence>{open && <motion.section initial={{ opacity: 0, y: 20, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .94 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} aria-label="Mantra's portfolio assistant" className="mb-4 flex h-[min(38rem,calc(100dvh-7.5rem))] w-[calc(100vw-2.5rem)] max-w-[25rem] flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-950/85 shadow-2xl shadow-black/50 backdrop-blur-2xl"><header className="relative overflow-hidden border-b border-white/10 bg-gradient-to-r from-orange-500/20 via-rose-500/15 to-cyan-400/15 px-5 py-4"><div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-400/20 blur-2xl" /><div className="relative flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 font-bold text-white shadow-lg shadow-orange-500/30">MG</div><div><h2 className="font-bold text-white">Ask Mantra</h2><p className="text-xs text-emerald-300"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />Portfolio assistant</p></div></div><button onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white">×</button></div></header><div className="chat-scrollbar flex-1 overflow-y-auto px-4 py-4"><div className="space-y-3">{messages.map((message) => <Message key={message.id} message={message} />)}{status === 'loading' && <TypingIndicator />}{error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</p>}<div ref={endRef} /></div></div>{messages.length === 1 && <div className="border-t border-white/10 px-4 py-3"><p className="mb-2 text-xs font-medium text-slate-400">Try asking</p><div className="flex gap-2 overflow-x-auto pb-1">{suggestions.map((suggestion) => <button key={suggestion} onClick={() => ask(suggestion)} className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-white">{suggestion}</button>)}</div></div>}<form onSubmit={(event) => { event.preventDefault(); ask(input) }} className="border-t border-white/10 p-3"><div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 focus-within:border-orange-400/60 focus-within:ring-2 focus-within:ring-orange-500/15"><textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value.slice(0, 1000))} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); ask(input) } }} rows="1" maxLength="1000" placeholder="Ask about Mantra..." className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500" /><motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: .94 }} disabled={!input.trim() || status === 'loading'} aria-label="Send message" className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-lg font-bold text-white shadow-lg shadow-orange-500/20 disabled:cursor-not-allowed disabled:opacity-40">↑</motion.button></div></form></motion.section>}</AnimatePresence><motion.button onClick={() => setOpen((current) => !current)} aria-label={open ? 'Close chat' : 'Open chat'} animate={{ rotate: open ? 0 : [0, -8, 8, 0], y: [0, -4, 0] }} transition={open ? { duration: .2 } : { duration: 4, repeat: Infinity, repeatDelay: 2 }} whileHover={{ scale: 1.08 }} whileTap={{ scale: .94 }} className="ml-auto grid h-15 w-15 place-items-center rounded-full border border-white/30 bg-gradient-to-br from-orange-500 via-rose-500 to-cyan-500 text-2xl text-white shadow-2xl shadow-orange-500/40 sm:h-16 sm:w-16">{open ? '×' : '✦'}</motion.button></div>
}
