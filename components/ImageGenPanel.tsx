'use client'
import { useState } from 'react'
import { ImageIcon, Sparkles, Download, RefreshCw, AlertTriangle, Wand2, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

const STYLE_OPTIONS = [
  { id: 'digital', label: 'Digital Art', icon: '🎨', color: '#8b5cf6' },
  { id: 'realistic', label: 'Realistic', icon: '📸', color: '#3b82f6' },
  { id: 'anime', label: 'Anime', icon: '✨', color: '#ec4899' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: '🌆', color: '#00f5d4' },
  { id: 'fantasy', label: 'Fantasy', icon: '🔮', color: '#f97316' },
  { id: 'minimal', label: 'Minimal', icon: '⬜', color: '#94a3b8' },
]

const EXAMPLE_PROMPTS = [
  'A futuristic city at night with neon lights reflecting on rain-wet streets',
  'A mystical dragon made of crystal and light in an ancient forest',
  'Abstract visualization of artificial intelligence as flowing neural networks',
  'Indonesian archipelago from space with aurora borealis',
  'A cyberpunk samurai warrior in a tech-noir Tokyo',
]

export default function ImageGenPanel() {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('digital')
  const [loading, setLoading] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requiresToken, setRequiresToken] = useState(false)
  const [history, setHistory] = useState<Array<{ url: string; prompt: string; style: string }>>([])

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return

    setLoading(true)
    setError(null)
    setGeneratedImage(null)

    try {
      const res = await fetch('/api/image-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), style }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error)
        setRequiresToken(data.requiresToken || false)
        return
      }

      setGeneratedImage(data.image)
      setHistory(prev => [{ url: data.image, prompt: prompt.trim(), style }, ...prev.slice(0, 5)])
    } catch (e) {
      setError('Gagal membuat gambar. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!generatedImage) return
    const a = document.createElement('a')
    a.href = generatedImage
    a.download = `luxin-asisten-image-${Date.now()}.jpg`
    a.click()
  }

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto px-4 py-6 gap-6">
      
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-luxin-500/30 bg-luxin-900/15 mb-4">
          <Wand2 className="w-4 h-4 text-aqua-300" />
          <span className="text-sm font-mono text-aqua-300">Image Generation</span>
        </div>
        <h2 className="text-2xl font-bold font-brand gradient-text-brand">Buat Gambar AI</h2>
        <p className="text-slate-400 text-sm mt-1">Powered by FLUX.1 Schnell — Generate gambar dari teks</p>
      </div>

      {/* Style selector */}
      <div>
        <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-3">Pilih Style</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STYLE_OPTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className={cn(
                'flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all',
                style === s.id
                  ? 'border-opacity-60 bg-opacity-20'
                  : 'border-dark-border hover:border-dark-muted'
              )}
              style={style === s.id ? {
                borderColor: s.color,
                background: s.color + '20',
              } : {}}>
              <span className="text-xl">{s.icon}</span>
              <span className="text-xs font-medium" style={{ color: style === s.id ? s.color : '#94a3b8' }}>
                {s.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Input */}
      <div>
        <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">Prompt</p>
        <div className="relative">
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleGenerate() }}
            placeholder="Deskripsikan gambar yang ingin kamu buat... (Ctrl+Enter untuk generate)"
            rows={3}
            className="w-full bg-dark-surface border border-dark-border rounded-xl px-4 py-3 text-sm text-slate-200 resize-none focus:outline-none focus:border-luxin-500/50 placeholder:text-slate-600 transition-colors"
          />
          <div className="absolute bottom-3 right-3 text-xs text-slate-600 font-mono">
            {prompt.length}/500
          </div>
        </div>

        {/* Example prompts */}
        <div className="mt-2">
          <p className="text-xs text-slate-600 mb-1.5">Contoh prompt:</p>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.slice(0, 3).map((ex, i) => (
              <button
                key={i}
                onClick={() => setPrompt(ex)}
                className="text-xs px-2.5 py-1 rounded-lg border border-dark-border text-slate-500 hover:text-slate-300 hover:border-luxin-700/50 transition-all truncate max-w-[200px]"
              >
                {ex.substring(0, 40)}...
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={!prompt.trim() || loading}
        className={cn(
          'w-full py-3.5 rounded-xl font-semibold font-brand text-sm transition-all btn-shine',
          'flex items-center justify-center gap-2',
          !prompt.trim() || loading
            ? 'opacity-50 cursor-not-allowed bg-dark-card border border-dark-border text-slate-500'
            : 'text-white'
        )}
        style={prompt.trim() && !loading ? {
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #00f5d4)',
          backgroundSize: '200% 200%',
          animation: 'gradientShift 3s ease infinite',
          boxShadow: '0 0 30px rgba(139,92,246,0.5)',
        } : {}}>
        {loading ? (
          <><RefreshCw className="w-4 h-4 animate-spin" /> Generating...</>
        ) : (
          <><Sparkles className="w-4 h-4" /> Generate Gambar</>
        )}
      </button>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl border border-red-800/50 bg-red-950/20 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-red-300">{error}</p>
            {requiresToken && (
              <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-luxin-400 hover:text-aqua-300 mt-2 transition-colors">
                Dapatkan HuggingFace Token gratis
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="aspect-square max-h-80 w-full rounded-2xl border border-dark-border overflow-hidden relative">
          <div className="absolute inset-0 loading-bar animate-pulse" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-luxin-500 border-t-transparent animate-spin" />
            <p className="text-sm text-slate-400 font-mono">Generating with FLUX.1...</p>
            <p className="text-xs text-slate-600 font-mono">Biasanya 10-30 detik</p>
          </div>
        </div>
      )}

      {/* Generated Image */}
      {generatedImage && !loading && (
        <div className="rounded-2xl border border-dark-border overflow-hidden"
          style={{ animation: 'scaleIn 0.4s ease' }}>
          <img
            src={generatedImage}
            alt="Generated"
            className="w-full object-cover"
            style={{ maxHeight: '512px' }}
          />
          <div className="p-4 bg-dark-card flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 font-mono flex-1 truncate">
              🎨 {prompt}
            </p>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-mono text-slate-300 hover:text-white border border-dark-border hover:border-luxin-500/50 transition-all flex-shrink-0"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
