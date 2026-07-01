'use client'
import { useState } from 'react'
import { Check, Copy, Terminal, Download } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { cn } from '@/lib/utils'

// Custom dark theme matching Luxin Asisten's refined violet/aqua palette
const luxinTheme = {
  'code[class*="language-"]': {
    color: '#e7e9f3',
    background: 'none',
    fontFamily: '"JetBrains Mono", "Fira Code", monospace',
    fontSize: '0.85rem',
    lineHeight: '1.65',
    tabSize: '2',
  },
  'pre[class*="language-"]': {
    background: 'transparent',
    margin: '0',
    overflow: 'auto',
  },
  'comment': { color: '#71768a', fontStyle: 'italic' },
  'prolog': { color: '#71768a' },
  'doctype': { color: '#71768a' },
  'cdata': { color: '#71768a' },
  'punctuation': { color: '#9ca0b5' },
  'property': { color: '#4fc3bd' },
  'tag': { color: '#9575ff' },
  'boolean': { color: '#f0b94d' },
  'number': { color: '#fbd97a' },
  'constant': { color: '#4fc3bd' },
  'symbol': { color: '#ec8fc0' },
  'deleted': { color: '#f87171' },
  'selector': { color: '#4fc3bd' },
  'attr-name': { color: '#34d399' },
  'string': { color: '#86efac' },
  'char': { color: '#86efac' },
  'builtin': { color: '#a5b4fc' },
  'inserted': { color: '#86efac' },
  'operator': { color: '#9ca0b5' },
  'entity': { color: '#fbd97a', cursor: 'help' },
  'url': { color: '#4fc3bd' },
  'atrule': { color: '#9575ff' },
  'attr-value': { color: '#86efac' },
  'keyword': { color: '#9575ff', fontWeight: '600' },
  'function': { color: '#60a5fa' },
  'class-name': { color: '#ec8fc0' },
  'regex': { color: '#4fc3bd' },
  'important': { color: '#f0b94d', fontWeight: 'bold' },
  'variable': { color: '#e7e9f3' },
}

interface Props {
  language: string
  code: string
}

export default function CodeBlock({ language, code }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const ext: Record<string, string> = {
      javascript: 'js', typescript: 'ts', python: 'py',
      rust: 'rs', go: 'go', java: 'java', css: 'css',
      html: 'html', bash: 'sh', shell: 'sh', sql: 'sql',
      json: 'json', yaml: 'yml', markdown: 'md',
    }
    const extension = ext[language.toLowerCase()] || 'txt'
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `code.${extension}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const lineCount = code.split('\n').length

  return (
    <div className="my-3 rounded-2xl overflow-hidden border border-dark-border shadow-elevated"
      style={{ background: 'rgba(8, 9, 15, 0.85)' }}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-dark-border"
        style={{ background: 'rgba(15, 17, 23, 0.95)' }}>
        <div className="flex items-center gap-3">
          {/* Traffic lights */}
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-gold-500/60" />
            <div className="w-3 h-3 rounded-full bg-aqua-500/60" />
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-aqua-400" />
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              {language || 'code'}
            </span>
            <span className="text-xs font-mono text-slate-600">
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all"
          >
            <Download className="w-3 h-3" />
          </button>
          <button
            onClick={handleCopy}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all duration-200',
              copied
                ? 'text-aqua-400 bg-aqua-500/10 border border-aqua-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )}
          >
            {copied ? (
              <><Check className="w-3 h-3" /> Tersalin</>
            ) : (
              <><Copy className="w-3 h-3" /> Salin</>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      <div className="overflow-x-auto p-4 code-block">
        <SyntaxHighlighter
          language={language || 'text'}
          style={luxinTheme as any}
          showLineNumbers={lineCount > 5}
          lineNumberStyle={{
            color: '#374151',
            fontSize: '0.75rem',
            minWidth: '2.5rem',
            paddingRight: '1rem',
            userSelect: 'none',
          }}
          wrapLines
          customStyle={{
            background: 'transparent',
            margin: 0,
            padding: 0,
            fontSize: '0.85rem',
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
