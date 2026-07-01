import { ParsedFile } from './types'

/**
 * Parses an AI response containing §FILE:path§ markers followed by code blocks
 * into a structured list of files, plus extracts the filetree block separately.
 *
 * Expected format:
 * §FILE:app/page.tsx§
 * ```tsx
 * content here
 * ```
 */
export function parseMultiFileResponse(text: string): { files: ParsedFile[]; hasFileTree: boolean } {
  const files: ParsedFile[] = []
  const hasFileTree = /```filetree/.test(text)

  // Match §FILE:path§ followed by a fenced code block
  const fileBlockRegex = /§FILE:([^§]+)§\s*```(\w*)\n([\s\S]*?)```/g

  let match: RegExpExecArray | null
  while ((match = fileBlockRegex.exec(text)) !== null) {
    const [, rawPath, lang, content] = match
    const path = rawPath.trim()
    if (path) {
      files.push({
        path,
        language: lang || inferLanguageFromPath(path),
        content: content.replace(/\n$/, ''),
      })
    }
  }

  return { files, hasFileTree }
}

/**
 * Strips the §FILE:...§ markers and file code blocks from text,
 * leaving only the prose explanation (used to render the "narrative" part separately
 * from the file content, which gets rendered by the FileExplorer component instead).
 */
export function extractNarrative(text: string): string {
  // Remove filetree blocks
  let narrative = text.replace(/```filetree\n[\s\S]*?```/g, '')
  // Remove §FILE:...§ + code block pairs
  narrative = narrative.replace(/§FILE:([^§]+)§\s*```(\w*)\n([\s\S]*?)```/g, '')
  // Clean up extra blank lines left behind
  narrative = narrative.replace(/\n{3,}/g, '\n\n').trim()
  return narrative
}

export function extractFileTree(text: string): string | null {
  const match = text.match(/```filetree\n([\s\S]*?)```/)
  return match ? match[1].trim() : null
}

function inferLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
    py: 'python', rs: 'rust', go: 'go', java: 'java',
    php: 'php', rb: 'ruby', css: 'css', scss: 'scss',
    html: 'html', json: 'json', yaml: 'yaml', yml: 'yaml',
    md: 'markdown', sql: 'sql', sh: 'bash', env: 'bash',
    toml: 'toml', xml: 'xml', vue: 'vue', svelte: 'svelte',
  }
  return map[ext] || 'text'
}

/**
 * Checks if a streaming response (possibly incomplete) looks like it's
 * building a multi-file structure, so the UI can switch to file-tree rendering
 * mode early rather than waiting for the full response.
 */
export function looksLikeMultiFileResponse(text: string): boolean {
  return text.includes('§FILE:') || text.includes('```filetree')
}
