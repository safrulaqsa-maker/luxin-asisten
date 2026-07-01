'use client'
import { useState, useEffect } from 'react'
import { X, Sliders, RotateCcw, Save, ExternalLink, Globe, CheckCircle2, XCircle } from 'lucide-react'
import { ChatSettings } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PROVIDER_INFO, ProviderId } from '@/lib/providers'

interface Props {
  settings: ChatSettings
  onSave: (settings: ChatSettings) => void
  onClose: () => void
}

const PRESET_PROMPTS = [
  { name: 'Luxin Asisten (Default)', icon: '🧠', value: '', description: 'Kepribadian penuh Luxin Asisten' },
  { name: 'Senior Developer', icon: '💻', value: 'You are a senior full-stack developer with 15+ years of experience. Focus on clean code, best practices, performance, security, and scalability. Always provide production-ready solutions with proper error handling.', description: 'Programmer expert fokus kode production-grade' },
  { name: 'Indonesian Assistant', icon: '🇮🇩', value: 'Kamu adalah asisten AI yang fasih berbahasa Indonesia. Selalu jawab dalam Bahasa Indonesia yang baik dan benar. Fokus pada membantu dengan penjelasan yang mudah dipahami.', description: 'Asisten full Bahasa Indonesia' },
  { name: 'System Architect', icon: '🏗️', value: 'You are a software architect specializing in distributed systems, microservices, and cloud-native applications. Provide architectural guidance, design patterns, and system design best practices.', description: 'Expert desain arsitektur sistem' },
  { name: 'Code Reviewer', icon: '🔍', value: 'You are an expert code reviewer. Analyze code for bugs, security vulnerabilities, performance issues, and style inconsistencies. Provide detailed, constructive feedback with specific improvements.', description: 'Review kode ketat dan analisis kualitas' },
]

export default function SettingsPanel({ settings, onSave, onClose }: Props) {
  const [local, setLocal] = useState({ ...settings })
  const [activeTab, setActiveTab] = useState<'general' | 'system' | 'about'>('general')
  const [providerStatus, setProviderStatus] = useState<Record<ProviderId, boolean>>({
    groq: false, gemini: false, deepseek: false,
  })

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        if (data.providersConfigured) setProviderStatus(data.providersConfigured)
      })
      .catch(() => {})
  }, [])

  const handleSave = () => {
    onSave(local)
    onClose()
  }

  const handleReset = () => {
    setLocal({
      model: 'groq-llama-3.3-70b',
      temperature: 0.7,
      maxTokens: 8192,
      systemPrompt: '',
      streamEnabled: true,
      enableWebSearch: true,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5, 7, 20, 0.85)', backdropFilter: 'blur(8px)' }}>
      
      <div className="w-full max-w-lg glass-strong rounded-2xl border border-dark-border overflow-hidden shadow-2xl"
        style={{ animation: 'scaleIn 0.2s ease' }}>
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: 'rgba(139,92,246,0.15)' }}>
              <Sliders className="w-4 h-4 text-aqua-300" />
            </div>
            <div>
              <h2 className="font-semibold text-white font-brand tracking-wide">Pengaturan</h2>
              <p className="text-xs text-slate-500">Konfigurasi Luxin Asisten</p>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-dark-border px-6 pt-3 gap-1">
          {(['general', 'system', 'about'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-3 pb-3 text-sm font-medium font-mono capitalize transition-all border-b-2 -mb-px',
                activeTab === tab ? 'text-aqua-300 border-aqua-400' : 'text-slate-500 border-transparent hover:text-slate-300'
              )}>
              {tab === 'general' ? '⚙️ Umum' : tab === 'system' ? '📋 Sistem' : 'ℹ️ Tentang'}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto chat-scroll">
          
          {activeTab === 'general' && (
            <div className="space-y-5">
              
              <div>
                <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">Status API Provider</p>
                <div className="space-y-2">
                  {(['groq', 'gemini', 'deepseek'] as ProviderId[]).map(pid => {
                    const info = PROVIDER_INFO[pid]
                    const isOk = providerStatus[pid]
                    return (
                      <div key={pid} className={cn(
                        'flex items-center gap-3 p-2.5 rounded-xl border',
                        isOk ? 'border-green-800/50 bg-green-950/20' : 'border-dark-border bg-dark-surface/30'
                      )}>
                        <span className="text-base">{info.icon}</span>
                        <span className="text-sm text-slate-300 flex-1">{info.name}</span>
                        {isOk ? (
                          <span className="flex items-center gap-1 text-xs text-green-400 font-mono">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Aktif
                          </span>
                        ) : (
                          <a href={info.docsUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-slate-500 hover:text-aqua-300 font-mono transition-colors">
                            <XCircle className="w-3.5 h-3.5" /> Setup
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-dark-border">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-300">Riset Internet Otomatis</p>
                    <p className="text-xs text-slate-500 mt-0.5">AI cari referensi web saat dibutuhkan</p>
                  </div>
                </div>
                <button
                  onClick={() => setLocal({ ...local, enableWebSearch: !local.enableWebSearch })}
                  className={cn('relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0', local.enableWebSearch ? 'bg-blue-500' : 'bg-dark-border')}>
                  <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow', local.enableWebSearch ? 'left-6' : 'left-1')} />
                </button>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">Kreativitas (Temperature)</label>
                  <span className="text-sm font-mono text-aqua-300">{local.temperature.toFixed(1)}</span>
                </div>
                <input
                  type="range" min="0" max="2" step="0.1"
                  value={local.temperature}
                  onChange={e => setLocal({ ...local, temperature: parseFloat(e.target.value) })}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #8b5cf6 0%, #00f5d4 ${(local.temperature / 2) * 100}%, #21263a ${(local.temperature / 2) * 100}%)` }}
                />
                <div className="flex justify-between mt-1 text-xs text-slate-600 font-mono">
                  <span>Akurat</span><span>Seimbang</span><span>Kreatif</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">Panjang Respons Max</label>
                  <span className="text-sm font-mono text-aqua-300">{local.maxTokens.toLocaleString()}</span>
                </div>
                <input
                  type="range" min="512" max="32768" step="512"
                  value={local.maxTokens}
                  onChange={e => setLocal({ ...local, maxTokens: parseInt(e.target.value) })}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #8b5cf6 0%, #00f5d4 ${((local.maxTokens - 512) / (32768 - 512)) * 100}%, #21263a ${((local.maxTokens - 512) / (32768 - 512)) * 100}%)` }}
                />
                <div className="flex justify-between mt-1 text-xs text-slate-600 font-mono">
                  <span>512</span><span>16K</span><span>32K</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-400">Kustomisasi kepribadian Luxin Asisten dengan system prompt kustom.</p>
              
              <div>
                <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">Preset</p>
                <div className="grid grid-cols-1 gap-2">
                  {PRESET_PROMPTS.map(preset => (
                    <button
                      key={preset.name}
                      onClick={() => setLocal({ ...local, systemPrompt: preset.value })}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                        local.systemPrompt === preset.value ? 'border-luxin-500/50 bg-luxin-900/20' : 'border-dark-border hover:bg-white/3'
                      )}>
                      <span className="text-lg">{preset.icon}</span>
                      <div>
                        <p className="text-sm font-medium text-slate-200">{preset.name}</p>
                        <p className="text-xs text-slate-500">{preset.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Kustom</p>
                  <span className="text-xs text-slate-600 font-mono">{local.systemPrompt.length} chars</span>
                </div>
                <textarea
                  value={local.systemPrompt}
                  onChange={e => setLocal({ ...local, systemPrompt: e.target.value })}
                  placeholder="Tulis system prompt kustom kamu di sini... (kosongkan untuk default Luxin Asisten)"
                  rows={6}
                  className="w-full bg-dark-surface border border-dark-border rounded-xl px-3 py-2.5 text-sm text-slate-300 font-mono resize-none focus:outline-none focus:border-luxin-500/50 placeholder:text-slate-600"
                />
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-brand font-black"
                  style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(0,245,212,0.2))', border: '1px solid rgba(139,92,246,0.3)', boxShadow: '0 0 30px rgba(139,92,246,0.4)' }}>
                  I
                </div>
                <h3 className="text-xl font-bold text-white font-brand gradient-text-brand">Luxin Asisten</h3>
                <p className="text-slate-400 text-sm mt-1">Version 2.0.0</p>
              </div>
              
              <div className="space-y-3">
                {[
                  { icon: '🔀', label: 'Provider', value: 'Groq, Gemini, DeepSeek' },
                  { icon: '🌐', label: 'Riset', value: 'Web search otomatis' },
                  { icon: '📁', label: 'Multi-file', value: 'Generate struktur project' },
                  { icon: '🎨', label: 'Image Gen', value: 'Pollinations + FLUX fallback' },
                  { icon: '🚀', label: 'Framework', value: 'Next.js 14 App Router' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl border border-dark-border bg-dark-surface/50">
                    <span className="text-base">{item.icon}</span>
                    <span className="text-sm text-slate-400 font-mono w-20">{item.label}</span>
                    <span className="text-sm text-slate-200">{item.value}</span>
                  </div>
                ))}
              </div>
              
              <p className="text-center text-xs text-slate-600 font-mono mt-4">
                Built with ❤️ using Next.js + Multi-AI + Tailwind CSS
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-dark-border">
          <button onClick={handleReset}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-slate-300 font-mono hover:bg-white/5 transition-all">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <div className="flex gap-2">
            <button onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white border border-dark-border hover:border-dark-muted transition-all font-mono">
              Batal
            </button>
            <button onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold font-mono transition-all btn-shine"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
              <Save className="w-3.5 h-3.5" />
              Simpan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
