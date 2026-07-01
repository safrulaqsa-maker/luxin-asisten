import { NextResponse } from 'next/server'
import { AI_MODELS } from '@/lib/providers'

export async function GET() {
  const availableKeys = new Set<string>()
  if (process.env.GROQ_API_KEY) availableKeys.add('GROQ_API_KEY')
  if (process.env.GEMINI_API_KEY) availableKeys.add('GEMINI_API_KEY')
  if (process.env.DEEPSEEK_API_KEY) availableKeys.add('DEEPSEEK_API_KEY')

  // Mark each model with availability rather than hiding unavailable ones —
  // this lets the UI show users what they *could* unlock by adding a key.
  const models = AI_MODELS.map(m => ({
    ...m,
    available: availableKeys.has(m.requiresKey),
  }))

  const hasAnyKey = availableKeys.size > 0

  return NextResponse.json({
    models,
    providersConfigured: {
      groq: availableKeys.has('GROQ_API_KEY'),
      gemini: availableKeys.has('GEMINI_API_KEY'),
      deepseek: availableKeys.has('DEEPSEEK_API_KEY'),
    },
    hasAnyKey,
  })
}
