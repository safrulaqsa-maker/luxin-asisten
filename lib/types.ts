export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string | ContentPart[]
  timestamp: Date
  model?: string
  error?: boolean
  imageData?: string
  searchMeta?: { performed: boolean; query?: string; resultCount?: number }
  files?: ParsedFile[]
}

export interface ParsedFile {
  path: string
  language: string
  content: string
}

export interface ContentPart {
  type: 'text' | 'image_url'
  text?: string
  url?: string
}

export interface ChatSettings {
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  streamEnabled: boolean
  enableWebSearch: boolean
}

export interface GroqModel {
  id: string
  name: string
  description: string
  contextWindow: number
  category: 'reasoning' | 'fast' | 'vision' | 'code' | 'balanced'
  speed: 'ultra' | 'fast' | 'medium'
  badge?: string
  color: string
}

export type AppMode = 'chat' | 'image-gen' | 'code' | 'settings'

export interface GeneratedImage {
  id: string
  url: string
  prompt: string
  style: string
  timestamp: Date
}
