'use client'
import { useState, useRef, useEffect } from 'react'
import {
  Send, Paperclip, X, Trash2, Download,
  ChevronDown, StopCircle, Lightbulb, Globe
} from 'lucide-react'
import MessageBubble from './MessageBubble'
import { Message, ChatSettings } from '@/lib/types'
import { cn, generateId, fileToBase64, exportChat, getMessageText } from '@/lib/utils'
import { getModelById } from '@/lib/providers'

interface Props {
  settings: ChatSettings
  onSettingsChange: (s: ChatSettings) => void
}

const QUICK_PROMPTS = [
  { icon: '🚀', label: 'Buat Project Next.js', prompt: 'Buatkan project Next.js 14 App Router lengkap untuk landing page SaaS, dengan struktur file yang rapi, authentication, dan Tailwind CSS.' },
  { icon: '🧠', label: 'Review Kode', prompt: 'Review kode ini dan berikan feedback detail tentang bug, security issues, performance, dan best practices:' },
  { icon: '🏗️', label: 'System Design', prompt: 'Rancang arsitektur sistem untuk aplikasi chat real-time yang bisa menangani 1 juta concurrent users. Sertakan database design, caching strategy, load balancing, dan teknologi yang direkomendasikan.' },
  { icon: '🐛', label: 'Debug Error', prompt: 'Tolong bantu debug error berikut dan jelaskan penyebabnya serta solusinya:' },
  { icon: '📚', label: 'Jelaskan Konsep', prompt: 'Jelaskan konsep ini secara mendalam dengan contoh kode nyata:' },
  { icon: '⚡', label: 'Cari Referensi Terbaru', prompt: 'Apa best practice terbaru untuk optimasi performa Next.js 14? Cari referensi dari dokumentasi resmi.' },
]

export default function ChatInterface({ settings, onSettingsChange }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [attachedImage, setAttachedImage] = useState<string | null>(null)
  const [attachedFileName, setAttachedFileName] = useState<string>('')
  const [streamingContent, setStreamingContent] = useState('')
  const [streamingSearchMeta, setStreamingSearchMeta] = useState<Message['searchMeta']>(undefined)
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentModel = getModelById(settings.model)

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  }

  useEffect(() => {
    if (!isLoading) scrollToBottom()
  }, [messages, isLoading])

  useEffect(() => {
    if (streamingContent) scrollToBottom()
  }, [streamingContent])

  const handleScroll = () => {
    const el = chatContainerRef.current
    if (!el) return
    setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 100)
  }

  const adjustTextarea = () => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px'
  }

  const handleFileAttach = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Hanya file gambar yang didukung (JPG, PNG, GIF, WebP)')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB')
      return
    }
    const base64 = await fileToBase64(file)
    setAttachedImage(base64)
    setAttachedFileName(file.name)
  }

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text && !attachedImage) return
    if (isLoading) return

    let content: any = text
    if (attachedImage) {
      content = [
        { type: 'text', text: text || 'Analisis gambar ini:' },
        { type: 'image_url', url: attachedImage },
      ]
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    }

    const messagesSoFar = messages.concat(userMsg)
    setMessages(messagesSoFar)
    setInput('')
    setAttachedImage(null)
    setAttachedFileName('')
    setStreamingContent('')
    setStreamingSearchMeta(undefined)
    setIsLoading(true)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    const controller = new AbortController()
    setAbortController(controller)
    let accumulated = ''
    let searchMeta: Message['searchMeta'] = undefined

    try {
      const apiMessages = messagesSoFar.map(msg => {
        if (typeof msg.content === 'string') return { role: msg.role, content: msg.content }
        const parts = (msg.content as any[]).map((part: any) => {
          if (part.type === 'image_url') return { type: 'image_url', url: part.url }
          return part
        })
        return { role: msg.role, content: parts }
      })

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiMessages,
          model: settings.model,
          temperature: settings.temperature,
          maxTokens: settings.maxTokens,
          systemPrompt: settings.systemPrompt || undefined,
          enableWebSearch: settings.enableWebSearch,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Request gagal diproses.')
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let streamErrorMsg: string | null = null

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const metaMatch = buffer.match(/§SEARCH_META§([\s\S]*?)§END_META§/)
        if (metaMatch) {
          try { searchMeta = JSON.parse(metaMatch[1]) } catch {}
          buffer = buffer.replace(metaMatch[0], '')
          setStreamingSearchMeta(searchMeta)
        }

        const errorMatch = buffer.match(/§STREAM_ERROR§([\s\S]*?)§END_ERROR§/)
        if (errorMatch) {
          streamErrorMsg = errorMatch[1]
          buffer = buffer.replace(errorMatch[0], '')
        }

        accumulated += buffer
        buffer = ''
        setStreamingContent(accumulated)
      }

      if (streamErrorMsg) {
        if (accumulated.trim()) {
          setMessages(prev => [...prev, {
            id: generateId(), role: 'assistant', content: accumulated,
            timestamp: new Date(), model: currentModel?.name, searchMeta,
          }])
        }
        throw new Error(streamErrorMsg)
      }

      setMessages(prev => [...prev, {
        id: generateId(),
        role: 'assistant',
        content: accumulated,
        timestamp: new Date(),
        model: currentModel?.name,
        searchMeta,
      }])
      setStreamingContent('')
      setStreamingSearchMeta(undefined)

    } catch (err: any) {
      if (err.name === 'AbortError') {
        if (accumulated) {
          setMessages(prev => [...prev, {
            id: generateId(), role: 'assistant',
            content: accumulated + '\n\n_[Dihentikan oleh pengguna]_',
            timestamp: new Date(), model: currentModel?.name, searchMeta,
          }])
          setStreamingContent('')
        }
      } else {
        setMessages(prev => [...prev, {
          id: generateId(), role: 'assistant',
          content: err.message || 'Terjadi kesalahan. Silakan coba lagi.',
          timestamp: new Date(), error: true,
        }])
        setStreamingContent('')
      }
    } finally {
      setIsLoading(false)
      setAbortController(null)
      setStreamingSearchMeta(undefined)
    }
  }

  const handleStop = () => abortController?.abort()

  const handleRetry = () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser) return
    setMessages(prev => prev.filter((_, i) => i < prev.length - 1))
    sendMessage(getMessageText(lastUser.content))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
    setStreamingContent('')
    setIsLoading(false)
    abortController?.abort()
  }

  const isEmpty = messages.length === 0 && !streamingContent

  return (
    <div className="flex flex-col h-full relative">

      {/* Toolbar — hanya muncul kalau ada pesan */}
      {messages.length > 0 && (
        <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-dark-border/50">
          <span className="text-xs text-dark-muted font-mono">{messages.length} pesan</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onSettingsChange({ ...settings, enableWebSearch: !settings.enableWebSearch })}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all font-mono',
                settings.enableWebSearch
                  ? 'text-blue-400 bg-blue-950/30 border border-blue-900/50'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              )}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Web Search</span>
            </button>
            <button
              onClick={() => exportChat(messages)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all font-mono"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={clearChat}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-all font-mono"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bersihkan</span>
            </button>
          </div>
        </div>
      )}

      {/* Chat area */}
      <div
        ref={chatContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto chat-scroll"
        style={{ scrollbarGutter: 'stable' }}
      >
        {isEmpty ? (
          <WelcomeScreen onQuickPrompt={(p) => { setInput(p); textareaRef.current?.focus() }} />
        ) : (
          <div className="py-4 space-y-4">
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLatest={i === messages.length - 1}
                onRetry={msg.error ? handleRetry : undefined}
              />
            ))}

            {streamingContent && (
              <MessageBubble
                message={{
                  id: 'streaming',
                  role: 'assistant',
                  content: streamingContent,
                  timestamp: new Date(),
                  model: currentModel?.name,
                  searchMeta: streamingSearchMeta,
                }}
                isLatest
              />
            )}

            {/* Typing dots */}
            {isLoading && !streamingContent && (
              <div className="flex items-center gap-3 px-4">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold font-brand flex-shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, rgba(124,77,255,0.22), rgba(79,195,189,0.18))',
                    border: '1px solid rgba(124,77,255,0.3)',
                    boxShadow: '0 0 14px rgba(124,77,255,0.28)',
                    color: '#4fc3bd',
                  }}
                >L</div>
                <div
                  className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-md"
                  style={{ background: 'rgba(23,26,36,0.65)', border: '1px solid rgba(38,42,58,0.85)' }}
                >
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-luxin-400 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={() => scrollToBottom()}
          className="absolute bottom-24 right-6 w-8 h-8 rounded-full flex items-center justify-center glass border border-dark-border text-slate-400 hover:text-white transition-all shadow-lg"
          style={{ animation: 'scaleIn 0.15s ease' }}
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      )}

      {/* Input area */}
      <div className="px-4 pb-4 pt-2">

        {/* Image preview */}
        {attachedImage && (
          <div className="mb-2 flex items-center gap-2 p-2 rounded-xl border border-dark-border bg-dark-card">
            <img src={attachedImage} alt="preview" className="w-10 h-10 rounded-lg object-cover border border-dark-border" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-300 truncate">{attachedFileName}</p>
              {currentModel && !currentModel.supportsVision && (
                <p className="text-xs text-gold-500 mt-0.5">⚠️ Ganti ke model Vision untuk analisis gambar terbaik</p>
              )}
            </div>
            <button
              onClick={() => { setAttachedImage(null); setAttachedFileName('') }}
              className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input box */}
        <div
          className="relative flex items-end gap-2 p-2 rounded-2xl border transition-all"
          style={{
            background: 'rgba(15, 17, 23, 0.82)',
            backdropFilter: 'blur(20px)',
            borderColor: isLoading ? 'rgba(124,77,255,0.4)' : 'rgba(38,42,58,0.85)',
            boxShadow: isLoading ? '0 0 20px rgba(124,77,255,0.18)' : 'none',
          }}
        >
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="p-2 rounded-xl text-slate-500 hover:text-aqua-300 hover:bg-aqua-500/10 transition-all flex-shrink-0 disabled:opacity-40"
            title="Lampirkan gambar"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFileAttach(e.target.files[0])}
          />

          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => { setInput(e.target.value); adjustTextarea() }}
            onKeyDown={handleKeyDown}
            placeholder="Tanya Luxin Asisten apa saja... (Shift+Enter untuk baris baru)"
            disabled={isLoading}
            rows={1}
            className="flex-1 bg-transparent text-slate-200 placeholder:text-dark-muted text-sm resize-none focus:outline-none py-2 min-h-[36px] max-h-[200px] leading-relaxed"
            style={{ fontFamily: 'var(--font-display)' }}
          />

          {isLoading ? (
            <button
              onClick={handleStop}
              className="p-2 rounded-xl flex-shrink-0 text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-all"
              title="Hentikan"
            >
              <StopCircle className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() && !attachedImage}
              className={cn(
                'p-2 rounded-xl flex-shrink-0 transition-all',
                (input.trim() || attachedImage)
                  ? 'text-white bg-luxin-600 hover:bg-luxin-500'
                  : 'text-slate-600 cursor-not-allowed'
              )}
              style={(input.trim() || attachedImage) ? {
                boxShadow: '0 0 14px rgba(124,77,255,0.45)'
              } : {}}
              title="Kirim (Enter)"
            >
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>

        <p className="text-center text-xs text-dark-muted mt-2 font-mono">
          Luxin Asisten dapat membuat kesalahan — selalu verifikasi informasi penting.
        </p>
      </div>
    </div>
  )
}

function WelcomeScreen({ onQuickPrompt }: { onQuickPrompt: (p: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-full px-6 py-10 text-center">

      {/* Logo + orbit rings */}
      <div className="relative mb-8">
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center text-3xl font-bold font-brand relative z-10"
          style={{
            background: 'linear-gradient(135deg, rgba(124,77,255,0.22), rgba(79,195,189,0.16), rgba(240,185,77,0.08))',
            border: '1px solid rgba(124,77,255,0.38)',
            boxShadow: '0 0 40px rgba(124,77,255,0.35), 0 0 80px rgba(124,77,255,0.12)',
            color: '#4fc3bd',
          }}
        >
          ✦
        </div>
        {[52, 72, 92].map((r, i) => (
          <div
            key={i}
            className="absolute top-1/2 left-1/2 rounded-full"
            style={{
              width: r * 2 + 24 + 'px',
              height: r * 2 + 24 + 'px',
              marginLeft: -(r * 2 + 24) / 2 + 'px',
              marginTop: -(r * 2 + 24) / 2 + 'px',
              border: `1px solid rgba(124,77,255,${0.12 - i * 0.03})`,
              animation: `orbit ${10 + i * 4}s linear infinite ${i % 2 ? 'reverse' : ''}`,
            }}
          />
        ))}
      </div>

      <h1 className="text-3xl font-bold font-brand mb-2">
        <span className="gradient-text-animated">Luxin Asisten</span>
      </h1>
      <p className="text-slate-400 text-sm max-w-sm leading-relaxed mb-8">
        Asisten AI canggih — kode, analisis gambar, riset internet otomatis, dan arsitektur sistem.
        Didukung Groq, Gemini, dan DeepSeek.
      </p>

      {/* Capability badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-8 w-full max-w-md">
        {[
          { icon: '💻', label: 'Kode + File Tree' },
          { icon: '🌐', label: 'Riset Internet' },
          { icon: '👁️', label: 'Analisis Gambar' },
          { icon: '🎨', label: 'Generate Gambar' },
          { icon: '🏗️', label: 'System Design' },
          { icon: '🔀', label: '3 AI Provider' },
        ].map(cap => (
          <div
            key={cap.label}
            className="flex items-center gap-2 p-2.5 rounded-xl border border-dark-border bg-dark-surface/40 text-left"
          >
            <span className="text-base">{cap.icon}</span>
            <span className="text-xs text-slate-400">{cap.label}</span>
          </div>
        ))}
      </div>

      {/* Quick prompts */}
      <div className="w-full max-w-md">
        <p className="text-xs font-mono text-dark-muted uppercase tracking-wider mb-3 flex items-center gap-2 justify-center">
          <Lightbulb className="w-3.5 h-3.5" />
          Mulai dengan
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_PROMPTS.slice(0, 4).map(qp => (
            <button
              key={qp.label}
              onClick={() => onQuickPrompt(qp.prompt)}
              className="group flex items-center gap-3 p-3 rounded-xl border border-dark-border text-left transition-all hover:border-luxin-500/40 hover:bg-luxin-900/15"
            >
              <span className="text-xl">{qp.icon}</span>
              <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">
                {qp.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
