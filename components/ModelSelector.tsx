'use client'
import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Zap, Brain, Eye, Sparkles, RefreshCw, Lock, ExternalLink } from 'lucide-react'
import { cn, formatContextWindow } from '@/lib/utils'
import { AI_MODELS, PROVIDER_INFO, ProviderId, getModelById } from '@/lib/providers'

interface Props {
  selectedModel: string
  onModelChange: (model: string) => void
  disabled?: boolean
}

const categoryIcon = {
  reasoning: Brain,
  fast: Zap,
  vision: Eye,
  code: Sparkles,
  balanced: Sparkles,
}

const speedColor = {
  ultra: 'text-aqua-300',
  fast: 'text-green-400',
  medium: 'text-yellow-400',
}

interface ModelWithAvailability {
  available: boolean
  [key: string]: any
}

export default function ModelSelector({ selectedModel, onModelChange, disabled }: Props) {
  const [models, setModels] = useState<ModelWithAvailability[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchModels()
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const fetchModels = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/models')
      const data = await res.json()
      setModels(data.models || AI_MODELS.map(m => ({ ...m, available: false })))
    } catch (e) {
      setModels(AI_MODELS.map(m => ({ ...m, available: false })))
    } finally {
      setLoading(false)
    }
  }

  const current = models.find(m => m.id === selectedModel) || getModelById(selectedModel)
  const CategoryIcon = current ? categoryIcon[current.category as keyof typeof categoryIcon] : Sparkles

  const groupedByProvider = models.reduce((acc, model) => {
    const pid = model.providerId as ProviderId
    if (!acc[pid]) acc[pid] = []
    acc[pid].push(model)
    return acc
  }, {} as Record<ProviderId, ModelWithAvailability[]>)

  const providerOrder: ProviderId[] = ['groq', 'gemini', 'deepseek']

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => !disabled && setOpen(o => !o)}
        disabled={disabled || loading}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
          'glass border border-dark-border hover:border-luxin-500/50',
          'text-slate-300 hover:text-white',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          open && 'border-luxin-500/50 bg-luxin-950/50'
        )}
      >
        {loading ? (
          <RefreshCw className="w-4 h-4 animate-spin text-aqua-300" />
        ) : (
          <CategoryIcon className="w-4 h-4" style={{ color: current?.color || '#8b5cf6' }} />
        )}
        <span className="max-w-[120px] truncate">
          {loading ? 'Loading...' : (current?.name || 'Pilih Model')}
        </span>
        <ChevronDown className={cn('w-3.5 h-3.5 transition-transform ml-auto', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute top-full right-0 sm:left-0 mt-2 w-[22rem] glass-strong rounded-2xl border border-dark-border shadow-2xl z-50 overflow-hidden"
          style={{ animation: 'scaleIn 0.15s ease' }}>
          
          <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Pilih Model AI</span>
            <button onClick={fetchModels} className="text-slate-500 hover:text-aqua-300 transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto chat-scroll py-1">
            {providerOrder.map(providerId => {
              const providerModels = groupedByProvider[providerId]
              if (!providerModels || providerModels.length === 0) return null
              const info = PROVIDER_INFO[providerId]
              const anyAvailable = providerModels.some(m => m.available)

              return (
                <div key={providerId} className="mb-1">
                  {/* Provider header */}
                  <div className="px-4 py-2 flex items-center gap-2 sticky top-0 bg-dark-surface/95 backdrop-blur-sm z-10">
                    <span className="text-sm">{info.icon}</span>
                    <span className="text-xs font-semibold font-mono uppercase tracking-wider" style={{ color: info.color }}>
                      {info.name}
                    </span>
                    {!anyAvailable && (
                      <span className="ml-auto flex items-center gap-1 text-xs text-slate-600">
                        <Lock className="w-3 h-3" />
                        Perlu API Key
                      </span>
                    )}
                  </div>

                  {providerModels.map(model => {
                    const Icon = categoryIcon[model.category as keyof typeof categoryIcon]
                    const isSelected = model.id === selectedModel
                    const isAvailable = model.available

                    return (
                      <button
                        key={model.id}
                        onClick={() => { if (isAvailable) { onModelChange(model.id); setOpen(false) } }}
                        disabled={!isAvailable}
                        className={cn(
                          'w-full px-4 py-2.5 flex items-start gap-3 text-left transition-all duration-150',
                          isAvailable ? 'hover:bg-white/5 cursor-pointer' : 'opacity-40 cursor-not-allowed',
                          isSelected && 'bg-luxin-900/20'
                        )}
                      >
                        <div className="mt-0.5 p-1.5 rounded-lg flex-shrink-0"
                          style={{ backgroundColor: model.color + '20' }}>
                          {isAvailable ? (
                            <Icon className="w-3.5 h-3.5" style={{ color: model.color }} />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-600" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className={cn('text-sm font-semibold', isSelected ? 'text-white' : 'text-slate-200')}>
                              {model.name}
                            </span>
                            {model.badge && (
                              <span className="text-xs px-1.5 py-0.5 rounded font-mono"
                                style={{ backgroundColor: model.color + '20', color: model.color }}>
                                {model.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                            {model.description}
                          </p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <span className="text-xs text-slate-600 font-mono">
                              {formatContextWindow(model.contextWindow)} ctx
                            </span>
                            <span className={cn('text-xs font-mono', speedColor[model.speed as keyof typeof speedColor])}>
                              {model.speed === 'ultra' ? '⚡ Ultra' : model.speed === 'fast' ? '🚀 Fast' : '🔮 Deep'}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: model.color }} />
                        )}
                      </button>
                    )
                  })}

                  {!anyAvailable && (
                    <a href={info.docsUrl} target="_blank" rel="noopener noreferrer"
                      className="mx-4 my-2 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-aqua-300 border border-dark-border hover:border-aqua-500/30 transition-all">
                      <ExternalLink className="w-3 h-3" />
                      Dapatkan {info.name} API Key
                    </a>
                  )}
                </div>
              )
            })}
          </div>

          <div className="px-4 py-2.5 border-t border-dark-border">
            <p className="text-xs text-slate-600 font-mono">
              3 Provider • 11 Model • Pilih sesuai kebutuhan
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
