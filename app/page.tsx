'use client'
import { useState, useEffect } from 'react'
import {
  MessageSquare, ImageIcon, Settings, Code2,
  Menu, X, Zap, ChevronRight, Sparkles
} from 'lucide-react'
import AnimatedBackground from '@/components/AnimatedBackground'
import ChatInterface from '@/components/ChatInterface'
import ImageGenPanel from '@/components/ImageGenPanel'
import SettingsPanel from '@/components/SettingsPanel'
import ModelSelector from '@/components/ModelSelector'
import { ChatSettings, AppMode } from '@/lib/types'
import { cn } from '@/lib/utils'

const DEFAULT_SETTINGS: ChatSettings = {
  model: 'groq-llama-3.3-70b',
  temperature: 0.7,
  maxTokens: 8192,
  systemPrompt: '',
  streamEnabled: true,
  enableWebSearch: true,
}

const NAV_ITEMS: Array<{ id: AppMode; icon: any; label: string; color: string }> = [
  { id: 'chat', icon: MessageSquare, label: 'Chat', color: '#8b5cf6' },
  { id: 'image-gen', icon: ImageIcon, label: 'Image Gen', color: "#4fc3bd" },
  { id: 'code', icon: Code2, label: 'Kode', color: '#3b82f6' },
]

export default function HomePage() {
  const [mode, setMode] = useState<AppMode>('chat')
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [hasAnyKey, setHasAnyKey] = useState<boolean | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('luxin-asisten-settings')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.model && !parsed.model.startsWith('groq-') && !parsed.model.startsWith('gemini-') && !parsed.model.startsWith('deepseek-')) {
          parsed.model = 'groq-llama-3.3-70b'
        }
        if (parsed.enableWebSearch === undefined) parsed.enableWebSearch = true
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      } catch (e) {}
    }
    checkProviders()
  }, [])

  const checkProviders = async () => {
    try {
      const res = await fetch('/api/models')
      const data = await res.json()
      setHasAnyKey(!!data.hasAnyKey)
    } catch {
      setHasAnyKey(false)
    }
  }

  const handleSaveSettings = (newSettings: ChatSettings) => {
    setSettings(newSettings)
    localStorage.setItem('luxin-asisten-settings', JSON.stringify(newSettings))
  }

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl font-black font-brand text-aqua-300"
            style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.3)' }}>
            I
          </div>
          <div className="w-8 h-1 bg-gradient-to-r from-luxin-500 to-aqua-300 rounded-full mx-auto animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-bg text-slate-200 flex flex-col overflow-hidden">
      <AnimatedBackground />

      <header className="relative z-30 flex-shrink-0 border-b border-dark-border"
        style={{ background: 'rgba(5, 7, 20, 0.85)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3 px-4 h-14">
          
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-black font-brand text-sm relative"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(0,245,212,0.2))',
                border: '1px solid rgba(139,92,246,0.4)',
                boxShadow: '0 0 15px rgba(139,92,246,0.4)',
                color: "#4fc3bd",
              }}>
              I
              <span className="absolute -inset-0.5 rounded-xl border border-luxin-500/30 animate-ping" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <span className="font-black font-brand text-base tracking-wide gradient-text-brand">
                Luxin Asisten
              </span>
              <div className="flex items-center gap-1">
                <div className={cn('w-1.5 h-1.5 rounded-full', hasAnyKey ? 'bg-green-400 animate-pulse' : 'bg-red-400')} />
                <span className="text-xs text-slate-500 font-mono leading-none">Multi-AI Engine</span>
              </div>
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-1 ml-4">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon
              const active = mode === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setMode(item.id)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200',
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  )}
                  style={active ? {
                    background: item.color + '20',
                    border: `1px solid ${item.color}40`,
                    boxShadow: `0 0 12px ${item.color}30`,
                    color: item.color,
                  } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className={cn(
              'hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono',
              hasAnyKey ? 'text-green-400 bg-green-950/30 border border-green-900/50' : 'text-red-400 bg-red-950/30 border border-red-900/50'
            )}>
              <Zap className="w-3 h-3" />
              {hasAnyKey === null ? '...' : hasAnyKey ? 'Connected' : 'No API Key'}
            </div>

            <ModelSelector
              selectedModel={settings.model}
              onModelChange={model => handleSaveSettings({ ...settings, model })}
            />

            <button
              onClick={() => setShowSettings(true)}
              className={cn(
                'p-2 rounded-xl transition-all',
                showSettings ? 'text-aqua-300 bg-aqua-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'
              )}
              title="Pengaturan"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {hasAnyKey === false && (
        <div className="relative z-20 px-4 py-2 bg-red-950/30 border-b border-red-900/40 text-center">
          <p className="text-xs text-red-300 font-mono">
            ⚠️ Belum ada API key dikonfigurasi. Tambahkan minimal salah satu: GROQ_API_KEY, GEMINI_API_KEY, atau DEEPSEEK_API_KEY di environment variables.
          </p>
        </div>
      )}

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 sm:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0" style={{ background: 'rgba(5,7,20,0.7)', backdropFilter: 'blur(4px)' }} />
          <div className="absolute top-14 left-0 bottom-0 w-64 glass-strong border-r border-dark-border p-4"
            onClick={e => e.stopPropagation()}
            style={{ animation: 'slideInRight 0.2s ease' }}>
            
            <p className="text-xs font-mono text-slate-600 uppercase tracking-wider mb-3">Mode</p>
            <nav className="space-y-1">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => { setMode(item.id); setSidebarOpen(false) }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                    style={active ? { background: item.color + '20', color: item.color } : { color: '#94a3b8' }}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {active && <ChevronRight className="w-3 h-3 ml-auto" />}
                  </button>
                )
              })}
            </nav>

            <div className="mt-6 pt-4 border-t border-dark-border">
              <button
                onClick={() => { setShowSettings(true); setSidebarOpen(false) }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white transition-all"
              >
                <Settings className="w-4 h-4" />
                Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 relative z-10 overflow-hidden flex flex-col">
        {mode === 'chat' && (
          <div className="flex-1 overflow-hidden flex flex-col">
            <ChatInterface
              settings={settings}
              onSettingsChange={handleSaveSettings}
            />
          </div>
        )}

        {mode === 'image-gen' && (
          <div className="flex-1 overflow-y-auto chat-scroll">
            <ImageGenPanel />
          </div>
        )}

        {mode === 'code' && (
          <div className="flex-1 overflow-y-auto chat-scroll">
            <CodeModePanel onStartChat={() => setMode('chat')} />
          </div>
        )}
      </main>

      {showSettings && (
        <SettingsPanel
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}

function CodeModePanel({ onStartChat }: { onStartChat: (prompt: string) => void }) {
  const TEMPLATES = [
    {
      title: 'Next.js Full-Stack App',
      description: 'App Router, Prisma, Auth.js, Tailwind — struktur file lengkap',
      icon: '🚀', color: '#8b5cf6',
      prompt: 'Buatkan saya project Next.js 14 full-stack dengan App Router, Prisma ORM + PostgreSQL, Auth.js untuk authentication, dan Tailwind CSS. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
    {
      title: 'REST API (Python FastAPI)',
      description: 'JWT Auth, SQLAlchemy, Docker — struktur file lengkap',
      icon: '🐍', color: '#10b981',
      prompt: 'Buatkan project REST API dengan Python FastAPI: autentikasi JWT, SQLAlchemy ORM, Pydantic models, Docker configuration. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
    {
      title: 'React Component Library',
      description: 'TypeScript, Tailwind, accessible — struktur file lengkap',
      icon: '⚛️', color: '#3b82f6',
      prompt: 'Buatkan project React component library dengan TypeScript: Button, Input, Modal, Table, Card dengan Tailwind CSS dan ARIA accessibility. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
    {
      title: 'WebSocket Real-time Chat',
      description: 'Socket.IO, Redis, Next.js — struktur file lengkap',
      icon: '💬', color: '#ec4899',
      prompt: 'Buatkan project chat real-time: Next.js frontend, Node.js + Socket.IO backend, Redis untuk pub/sub, dengan fitur rooms dan typing indicator. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
    {
      title: 'AI Chatbot Server',
      description: 'Streaming, multi-model, vision — seperti Luxin Asisten',
      icon: '🤖', color: '#f97316',
      prompt: 'Buatkan project AI chatbot server seperti Luxin Asisten: Next.js 14, streaming response, model selection, system prompt customization, upload gambar untuk vision. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
    {
      title: 'Microservices Architecture',
      description: 'Docker, API Gateway, message queue — struktur file lengkap',
      icon: '🏗️', color: "#4fc3bd",
      prompt: 'Rancang project microservices: API Gateway, beberapa service terpisah, message queue, Docker Compose untuk development. Tampilkan struktur folder lengkap dan isi setiap file.',
    },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-luxin-500/30 bg-luxin-900/15 mb-4">
          <Code2 className="w-4 h-4 text-aqua-300" />
          <span className="text-sm font-mono text-aqua-300">Code Templates</span>
        </div>
        <h2 className="text-2xl font-bold font-brand gradient-text-brand">Template Project</h2>
        <p className="text-slate-400 text-sm mt-2">Klik template — Luxin Asisten generate struktur file lengkap dan siap pakai</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TEMPLATES.map(t => (
          <button
            key={t.title}
            onClick={() => onStartChat(t.prompt)}
            className="group p-4 rounded-2xl border border-dark-border text-left transition-all duration-200 hover:scale-[1.02]"
            style={{ background: 'rgba(22, 27, 39, 0.7)', backdropFilter: 'blur(10px)' }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = t.color + '60'
              e.currentTarget.style.boxShadow = `0 8px 30px ${t.color}20`
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = ''
              e.currentTarget.style.boxShadow = ''
            }}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl mt-0.5">{t.icon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-200 mb-1 text-sm font-brand group-hover:text-white transition-colors">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 flex-shrink-0 mt-0.5 transition-colors" />
            </div>
            <div className="mt-3 pt-3 border-t border-dark-border/50 flex items-center gap-2">
              <Sparkles className="w-3 h-3" style={{ color: t.color }} />
              <span className="text-xs font-mono" style={{ color: t.color }}>
                Generate dengan struktur file
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-slate-600 font-mono mt-6">
        Setiap template otomatis menampilkan file tree interaktif yang bisa di-browse dan di-download
      </p>
    </div>
  )
}
