'use client'
import { useState, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Copy, Check, RotateCcw, AlertCircle, Search, Sparkles } from 'lucide-react'
import CodeBlock from './CodeBlock'
import FileExplorer from './FileExplorer'
import { Message } from '@/lib/types'
import { cn, formatTime, getMessageText, copyToClipboard } from '@/lib/utils'
import { parseMultiFileResponse, extractNarrative } from '@/lib/fileParser'

interface Props {
  message: Message
  onRetry?: () => void
  isLatest?: boolean
}

export default function MessageBubble({ message, onRetry, isLatest }: Props) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'
  const rawText = getMessageText(message.content)

  const { files } = useMemo(() => {
    if (isUser) return { files: [] }
    return parseMultiFileResponse(rawText)
  }, [rawText, isUser])

  const narrativeText = useMemo(() => {
    if (isUser || files.length === 0) return rawText
    return extractNarrative(rawText)
  }, [rawText, files, isUser])

  const handleCopy = async () => {
    await copyToClipboard(rawText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const imageUrl = typeof message.content !== 'string'
    ? (message.content as any[]).find((p: any) => p.type === 'image_url')?.url
    : message.imageData

  return (
    <div className={cn(
      'group flex gap-3 px-4 message-appear',
      isUser ? 'flex-row-reverse' : 'flex-row'
    )}>
      
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold font-brand',
        isUser
          ? 'bg-luxin-600/25 border border-luxin-500/35 text-luxin-300'
          : 'text-aqua-300'
      )} style={!isUser ? {
        background: 'linear-gradient(135deg, rgba(124,77,255,0.22), rgba(79,195,189,0.18))',
        border: '1px solid rgba(124,77,255,0.3)',
        boxShadow: '0 0 14px rgba(124,77,255,0.28)',
      } : {}}>
        {isUser ? 'U' : 'L'}
      </div>

      {/* Content */}
      <div className={cn('flex-1 max-w-[90%]', isUser && 'flex flex-col items-end')}>
        {/* Name + time */}
        <div className={cn(
          'flex items-center gap-2 mb-1.5 flex-wrap',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          <span className="text-xs font-semibold font-brand tracking-wide"
            style={{ color: isUser ? '#b8a6ff' : '#4fc3bd' }}>
            {isUser ? 'Kamu' : 'Luxin Asisten'}
          </span>
          {message.model && !isUser && (
            <span className="text-xs text-slate-600 font-mono">
              via {message.model}
            </span>
          )}
          <span className="text-xs text-slate-600 font-mono">
            {formatTime(new Date(message.timestamp))}
          </span>
          {message.searchMeta?.performed && !isUser && (
            <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md bg-blue-950/40 text-blue-400 border border-blue-900/50 font-mono">
              <Search className="w-2.5 h-2.5" />
              {message.searchMeta.resultCount} referensi
            </span>
          )}
        </div>

        {/* Bubble */}
        <div className={cn(
          'rounded-2xl px-4 py-3 relative w-full',
          isUser
            ? 'bg-luxin-600/15 border border-luxin-500/25 rounded-tr-md text-slate-200'
            : 'rounded-tl-md text-slate-200',
          message.error && 'border-red-500/30 bg-red-950/20'
        )} style={!isUser && !message.error ? {
          background: 'rgba(23, 26, 36, 0.65)',
          border: '1px solid rgba(38, 42, 58, 0.85)',
          backdropFilter: 'blur(12px)',
        } : {}}>
          
          {/* Image attachment */}
          {imageUrl && (
            <div className="mb-3">
              <img
                src={imageUrl}
                alt="Attached image"
                className="max-w-sm max-h-64 rounded-xl object-cover border border-dark-border"
              />
            </div>
          )}

          {/* Error state */}
          {message.error ? (
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-red-300 text-sm">{rawText}</p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="mt-2 flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-mono transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Coba lagi
                  </button>
                )}
              </div>
            </div>
          ) : isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{rawText}</p>
          ) : (
            <>
              {message.searchMeta?.performed && narrativeText.length < 5 && (
                <div className="flex items-center gap-2 text-xs text-blue-400 font-mono mb-2">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  Mencari referensi terkini di internet...
                </div>
              )}

              <div className="prose-luxin text-sm">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, className, children, ...props }: any) {
                      const inline = !className
                      const lang = (className || '').replace('language-', '')
                      const codeStr = String(children).replace(/\n$/, '')

                      if (lang === 'filetree') {
                        return (
                          <div className="my-3 rounded-xl border border-dark-border bg-dark-surface/60 p-4 overflow-x-auto">
                            <pre className="font-mono text-xs text-aqua-300 leading-relaxed">{codeStr}</pre>
                          </div>
                        )
                      }

                      if (!inline && lang) {
                        return <CodeBlock language={lang} code={codeStr} />
                      }
                      if (!inline && codeStr.includes('\n')) {
                        return <CodeBlock language="text" code={codeStr} />
                      }
                      return (
                        <code className="bg-luxin-900/40 text-aqua-300 px-1.5 py-0.5 rounded font-mono text-[0.82em] border border-luxin-800/40" {...props}>
                          {children}
                        </code>
                      )
                    },
                    pre({ children }: any) {
                      return <>{children}</>
                    },
                    a({ href, children }: any) {
                      return (
                        <a href={href} target="_blank" rel="noopener noreferrer"
                          className="text-luxin-400 hover:text-aqua-300 underline decoration-luxin-600 underline-offset-2 transition-colors">
                          {children}
                        </a>
                      )
                    },
                    img({ src, alt }: any) {
                      return src ? (
                        <img src={src} alt={alt} className="max-w-full rounded-xl border border-dark-border my-2" />
                      ) : null
                    },
                    table({ children }: any) {
                      return (
                        <div className="overflow-x-auto my-3 rounded-xl border border-dark-border">
                          <table className="w-full">{children}</table>
                        </div>
                      )
                    },
                  }}
                >
                  {narrativeText}
                </ReactMarkdown>
              </div>

              {files.length > 0 && <FileExplorer files={files} />}
            </>
          )}
        </div>

        {/* Actions (AI messages only) */}
        {!isUser && !message.error && (
          <div className="flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono transition-all',
                copied
                  ? 'text-aqua-300 bg-aqua-500/10'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              )}
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Disalin' : 'Salin'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
