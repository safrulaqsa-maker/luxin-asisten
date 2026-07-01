'use client'
import { useState, useMemo } from 'react'
import {
  Folder, FolderOpen, File, FileCode, FileJson, FileText,
  ChevronRight, Download, Copy, Check, FolderDown, Package
} from 'lucide-react'
import CodeBlock from './CodeBlock'
import { ParsedFile } from '@/lib/types'
import { cn } from '@/lib/utils'

interface TreeNode {
  name: string
  isFile: boolean
  path: string
  children: Map<string, TreeNode>
  fileData?: ParsedFile
}

function buildTree(files: ParsedFile[]): TreeNode {
  const root: TreeNode = { name: 'root', isFile: false, path: '', children: new Map() }

  for (const file of files) {
    const parts = file.path.split('/').filter(Boolean)
    let current = root

    parts.forEach((part, idx) => {
      const isLast = idx === parts.length - 1
      const pathSoFar = parts.slice(0, idx + 1).join('/')

      if (!current.children.has(part)) {
        current.children.set(part, {
          name: part,
          isFile: isLast,
          path: pathSoFar,
          children: new Map(),
          fileData: isLast ? file : undefined,
        })
      }
      current = current.children.get(part)!
    })
  }

  return root
}

function getFileIcon(filename: string) {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  if (['json'].includes(ext)) return { Icon: FileJson, color: '#fbbf24' }
  if (['ts', 'tsx', 'js', 'jsx'].includes(ext)) return { Icon: FileCode, color: '#3b82f6' }
  if (['py'].includes(ext)) return { Icon: FileCode, color: '#10b981' }
  if (['md', 'txt'].includes(ext)) return { Icon: FileText, color: '#94a3b8' }
  if (['css', 'scss'].includes(ext)) return { Icon: FileCode, color: '#ec4899' }
  return { Icon: File, color: '#64748b' }
}

interface TreeItemProps {
  node: TreeNode
  depth: number
  selectedPath: string | null
  onSelect: (path: string) => void
  expandedPaths: Set<string>
  onToggle: (path: string) => void
}

function TreeItem({ node, depth, selectedPath, onSelect, expandedPaths, onToggle }: TreeItemProps) {
  const isExpanded = expandedPaths.has(node.path) || depth === 0
  const sortedChildren = Array.from(node.children.values()).sort((a: TreeNode, b: TreeNode) => {
    if (a.isFile !== b.isFile) return a.isFile ? 1 : -1
    return a.name.localeCompare(b.name)
  })

  if (node.isFile) {
    const { Icon, color } = getFileIcon(node.name)
    const isSelected = selectedPath === node.path
    return (
      <button
        onClick={() => onSelect(node.path)}
        className={cn(
          'w-full flex items-center gap-2 py-1.5 rounded-lg text-left text-sm transition-all',
          isSelected ? 'bg-luxin-900/25 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color }} />
        <span className="truncate font-mono text-xs">{node.name}</span>
      </button>
    )
  }

  return (
    <div>
      {depth > 0 && (
        <button
          onClick={() => onToggle(node.path)}
          className="w-full flex items-center gap-1.5 py-1.5 rounded-lg text-left text-sm text-slate-300 hover:bg-white/5 transition-all"
          style={{ paddingLeft: `${depth * 16}px` }}
        >
          <ChevronRight className={cn('w-3 h-3 flex-shrink-0 transition-transform', isExpanded && 'rotate-90')} />
          {isExpanded ? <FolderOpen className="w-3.5 h-3.5 flex-shrink-0 text-aqua-300" /> : <Folder className="w-3.5 h-3.5 flex-shrink-0 text-aqua-300" />}
          <span className="truncate font-mono text-xs font-medium">{node.name}/</span>
        </button>
      )}
      {isExpanded && (
        <div>
          {sortedChildren.map((child: TreeNode) => (
            <TreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
              expandedPaths={expandedPaths}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface Props {
  files: ParsedFile[]
  projectName?: string
}

export default function FileExplorer({ files, projectName = 'project' }: Props) {
  const tree = useMemo(() => buildTree(files), [files])
  const [selectedPath, setSelectedPath] = useState<string | null>(files[0]?.path || null)
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set())
  const [copiedAll, setCopiedAll] = useState(false)

  const selectedFile = files.find(f => f.path === selectedPath)

  const handleToggle = (path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const handleDownloadAll = () => {
    // Build a simple concatenated download since we can't zip client-side without a library.
    // Each file is downloaded individually via sequential triggers — simplest robust approach.
    files.forEach((file, i) => {
      setTimeout(() => {
        const blob = new Blob([file.content], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = file.path.split('/').pop() || `file-${i}.txt`
        a.click()
        URL.revokeObjectURL(url)
      }, i * 150)
    })
  }

  const handleCopyAll = async () => {
    const combined = files.map(f => `// ===== ${f.path} =====\n\n${f.content}`).join('\n\n\n')
    await navigator.clipboard.writeText(combined)
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 2000)
  }

  if (files.length === 0) return null

  return (
    <div className="my-4 rounded-2xl border border-dark-border overflow-hidden"
      style={{ background: 'rgba(13, 17, 23, 0.6)' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-dark-border"
        style={{ background: 'rgba(22, 27, 39, 0.8)' }}>
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg" style={{ background: 'rgba(0,245,212,0.15)' }}>
            <Package className="w-4 h-4 text-aqua-300" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white font-brand">{projectName}</p>
            <p className="text-xs text-slate-500 font-mono">{files.length} file{files.length > 1 ? 's' : ''} dibuat</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyAll}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all',
              copiedAll ? 'text-aqua-300 bg-aqua-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )}
          >
            {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedAll ? 'Disalin' : 'Copy Semua'}</span>
          </button>
          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
          >
            <FolderDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download Semua</span>
          </button>
        </div>
      </div>

      {/* Body: tree + content */}
      <div className="flex flex-col sm:flex-row" style={{ minHeight: '320px', maxHeight: '480px' }}>
        
        {/* File tree sidebar */}
        <div className="sm:w-56 flex-shrink-0 border-b sm:border-b-0 sm:border-r border-dark-border p-2 overflow-y-auto chat-scroll"
          style={{ maxHeight: '480px' }}>
          {Array.from(tree.children.values())
            .sort((a: TreeNode, b: TreeNode) => {
              if (a.isFile !== b.isFile) return a.isFile ? 1 : -1
              return a.name.localeCompare(b.name)
            })
            .map((child: TreeNode) => (
              <TreeItem
                key={child.path}
                node={child}
                depth={0}
                selectedPath={selectedPath}
                onSelect={setSelectedPath}
                expandedPaths={expandedPaths}
                onToggle={handleToggle}
              />
            ))}
        </div>

        {/* File content preview */}
        <div className="flex-1 overflow-y-auto chat-scroll p-3" style={{ maxHeight: '480px' }}>
          {selectedFile ? (
            <div>
              <p className="text-xs font-mono text-slate-500 mb-2 px-1">{selectedFile.path}</p>
              <CodeBlock language={selectedFile.language} code={selectedFile.content} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-600 text-sm">
              Pilih file untuk melihat isinya
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
