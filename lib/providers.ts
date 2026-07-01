// Luxin Asisten — Multi-Provider System
// Supports Groq, Google Gemini, and DeepSeek with a unified interface

export type ProviderId = 'groq' | 'gemini' | 'deepseek'

export interface AIModel {
  id: string                // Internal unique ID (provider-prefixed)
  providerId: ProviderId
  apiModelName: string      // The actual model name sent to the provider's API
  name: string
  description: string
  contextWindow: number
  category: 'reasoning' | 'fast' | 'vision' | 'code' | 'balanced'
  speed: 'ultra' | 'fast' | 'medium'
  badge?: string
  color: string
  supportsVision: boolean
  requiresKey: 'GROQ_API_KEY' | 'GEMINI_API_KEY' | 'DEEPSEEK_API_KEY'
}

export const PROVIDER_INFO: Record<ProviderId, { name: string; icon: string; color: string; docsUrl: string }> = {
  groq: {
    name: 'Groq',
    icon: '⚡',
    color: '#f97316',
    docsUrl: 'https://console.groq.com',
  },
  gemini: {
    name: 'Google Gemini',
    icon: '✨',
    color: '#4285f4',
    docsUrl: 'https://aistudio.google.com/apikey',
  },
  deepseek: {
    name: 'DeepSeek',
    icon: '🐋',
    color: '#536af5',
    docsUrl: 'https://platform.deepseek.com/api_keys',
  },
}

export const AI_MODELS: AIModel[] = [
  // ===== GROQ =====
  {
    id: 'groq-llama-3.3-70b',
    providerId: 'groq',
    apiModelName: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    description: 'Model serbaguna terbaik untuk reasoning kompleks, coding, dan analisis mendalam.',
    contextWindow: 128000,
    category: 'balanced',
    speed: 'fast',
    badge: '⭐ Recommended',
    color: '#8b5cf6',
    supportsVision: false,
    requiresKey: 'GROQ_API_KEY',
  },
  {
    id: 'groq-llama-3.1-8b',
    providerId: 'groq',
    apiModelName: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    description: 'Super cepat untuk respons instan, Q&A sederhana, dan high-throughput.',
    contextWindow: 128000,
    category: 'fast',
    speed: 'ultra',
    badge: '⚡ Ultra Fast',
    color: '#00f5d4',
    supportsVision: false,
    requiresKey: 'GROQ_API_KEY',
  },
  {
    id: 'groq-deepseek-r1-70b',
    providerId: 'groq',
    apiModelName: 'deepseek-r1-distill-llama-70b',
    name: 'DeepSeek R1 70B (via Groq)',
    description: 'Reasoning mendalam dengan chain-of-thought, jalan di infrastruktur Groq super cepat.',
    contextWindow: 128000,
    category: 'reasoning',
    speed: 'medium',
    badge: '🧠 Deep Reasoning',
    color: '#3b82f6',
    supportsVision: false,
    requiresKey: 'GROQ_API_KEY',
  },
  {
    id: 'groq-qwen-qwq-32b',
    providerId: 'groq',
    apiModelName: 'qwen-qwq-32b',
    name: 'Qwen QwQ 32B',
    description: 'Model think-mode untuk analisis step-by-step yang mendalam.',
    contextWindow: 128000,
    category: 'reasoning',
    speed: 'medium',
    badge: '🔮 Think Mode',
    color: '#ec4899',
    supportsVision: false,
    requiresKey: 'GROQ_API_KEY',
  },
  {
    id: 'groq-llama-3.2-90b-vision',
    providerId: 'groq',
    apiModelName: 'llama-3.2-90b-vision-preview',
    name: 'Llama 3.2 90B Vision',
    description: 'Multimodal — analisis gambar, screenshot, diagram dengan akurasi tinggi.',
    contextWindow: 128000,
    category: 'vision',
    speed: 'medium',
    badge: '👁️ Vision',
    color: '#10b981',
    supportsVision: true,
    requiresKey: 'GROQ_API_KEY',
  },
  {
    id: 'groq-mixtral-8x7b',
    providerId: 'groq',
    apiModelName: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7B',
    description: 'Mixture of experts — balance antara kecepatan dan kualitas.',
    contextWindow: 32768,
    category: 'balanced',
    speed: 'fast',
    color: '#f97316',
    supportsVision: false,
    requiresKey: 'GROQ_API_KEY',
  },

  // ===== GOOGLE GEMINI =====
  {
    id: 'gemini-2.0-flash',
    providerId: 'gemini',
    apiModelName: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    description: 'Model terbaru Google — cepat, multimodal native, jago coding dan reasoning.',
    contextWindow: 1000000,
    category: 'balanced',
    speed: 'fast',
    badge: '✨ Latest',
    color: '#4285f4',
    supportsVision: true,
    requiresKey: 'GEMINI_API_KEY',
  },
  {
    id: 'gemini-1.5-pro',
    providerId: 'gemini',
    apiModelName: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    description: 'Context window raksasa 2M token — ideal untuk dokumen panjang dan codebase besar.',
    contextWindow: 2000000,
    category: 'reasoning',
    speed: 'medium',
    badge: '📚 2M Context',
    color: '#4285f4',
    supportsVision: true,
    requiresKey: 'GEMINI_API_KEY',
  },
  {
    id: 'gemini-1.5-flash',
    providerId: 'gemini',
    apiModelName: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    description: 'Versi cepat Gemini 1.5 — multimodal, ekonomis, tetap bertenaga.',
    contextWindow: 1000000,
    category: 'fast',
    speed: 'ultra',
    color: '#34a853',
    supportsVision: true,
    requiresKey: 'GEMINI_API_KEY',
  },

  // ===== DEEPSEEK (Native API) =====
  {
    id: 'deepseek-chat',
    providerId: 'deepseek',
    apiModelName: 'deepseek-chat',
    name: 'DeepSeek V3 Chat',
    description: 'Model general-purpose DeepSeek terbaru — sangat kuat untuk coding dan percakapan natural.',
    contextWindow: 64000,
    category: 'balanced',
    speed: 'fast',
    badge: '🐋 V3',
    color: '#536af5',
    supportsVision: false,
    requiresKey: 'DEEPSEEK_API_KEY',
  },
  {
    id: 'deepseek-reasoner',
    providerId: 'deepseek',
    apiModelName: 'deepseek-reasoner',
    name: 'DeepSeek R1 Reasoner',
    description: 'Model reasoning native DeepSeek dengan chain-of-thought eksplisit — terbaik untuk matematika dan logika kompleks.',
    contextWindow: 64000,
    category: 'reasoning',
    speed: 'medium',
    badge: '🧠 Native R1',
    color: '#536af5',
    supportsVision: false,
    requiresKey: 'DEEPSEEK_API_KEY',
  },
]

export function getModelById(id: string): AIModel | undefined {
  return AI_MODELS.find(m => m.id === id)
}

export function getModelsByProvider(providerId: ProviderId): AIModel[] {
  return AI_MODELS.filter(m => m.providerId === providerId)
}

export function getAvailableModels(availableKeys: Set<string>): AIModel[] {
  return AI_MODELS.filter(m => availableKeys.has(m.requiresKey))
}
