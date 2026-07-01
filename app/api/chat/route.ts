import { NextRequest, NextResponse } from 'next/server'
import { getModelById } from '@/lib/providers'
import { LUXIN_SYSTEM_PROMPT, shouldTriggerSearch } from '@/lib/prompts'
import { performWebSearch, formatSearchContext } from '@/lib/websearch'

export const maxDuration = 60

// ============ PROVIDER-SPECIFIC STREAM HANDLERS ============

async function* streamGroq(messages: any[], apiModelName: string, temperature: number, maxTokens: number, systemPrompt: string) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY tidak dikonfigurasi.')

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: apiModelName,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new ProviderError(res.status, parseGroqError(errBody, res.status))
  }

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) yield content
      } catch { /* skip malformed chunk */ }
    }
  }
}

async function* streamGemini(messages: any[], apiModelName: string, temperature: number, maxTokens: number, systemPrompt: string) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY tidak dikonfigurasi.')

  // Convert OpenAI-style messages to Gemini format
  const contents = messages.map((msg: any) => {
    const role = msg.role === 'assistant' ? 'model' : 'user'
    if (Array.isArray(msg.content)) {
      const parts = msg.content.map((part: any) => {
        if (part.type === 'image_url') {
          const base64Data = part.url.split(',')[1] || part.url
          const mimeMatch = part.url.match(/data:([^;]+);/)
          return {
            inline_data: {
              mime_type: mimeMatch ? mimeMatch[1] : 'image/jpeg',
              data: base64Data,
            }
          }
        }
        return { text: part.text || '' }
      })
      return { role, parts }
    }
    return { role, parts: [{ text: msg.content }] }
  })

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${apiModelName}:streamGenerateContent?alt=sse&key=${apiKey}`

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    }),
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new ProviderError(res.status, parseGeminiError(errBody, res.status))
  }

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (!data) continue
      try {
        const json = JSON.parse(data)
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) yield text
      } catch { /* skip malformed chunk */ }
    }
  }
}

async function* streamDeepSeek(messages: any[], apiModelName: string, temperature: number, maxTokens: number, systemPrompt: string) {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY tidak dikonfigurasi.')

  // DeepSeek native API is OpenAI-compatible
  const cleanMessages = messages.map((msg: any) => {
    if (Array.isArray(msg.content)) {
      // DeepSeek native chat models don't support vision — extract text only
      const textParts = msg.content.filter((p: any) => p.type === 'text').map((p: any) => p.text)
      return { role: msg.role, content: textParts.join('\n') }
    }
    return msg
  })

  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: apiModelName,
      messages: [{ role: 'system', content: systemPrompt }, ...cleanMessages],
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new ProviderError(res.status, parseDeepSeekError(errBody, res.status))
  }

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) yield content
      } catch { /* skip malformed chunk */ }
    }
  }
}

// ============ ERROR HANDLING ============

class ProviderError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function parseGroqError(body: string, status: number): string {
  try {
    const json = JSON.parse(body)
    const msg = json.error?.message || ''
    if (status === 401) return 'API key Groq tidak valid. Periksa kembali GROQ_API_KEY kamu.'
    if (status === 429) return 'Rate limit Groq tercapai. Tunggu sebentar lalu coba lagi.'
    if (status === 413 || msg.includes('too large')) return 'Pesan terlalu panjang. Coba kurangi atau mulai chat baru.'
    return msg || 'Terjadi kesalahan pada Groq API.'
  } catch {
    return `Groq API error (${status})`
  }
}

function parseGeminiError(body: string, status: number): string {
  try {
    const json = JSON.parse(body)
    const msg = json.error?.message || ''
    if (status === 400 && msg.includes('API key')) return 'API key Gemini tidak valid. Periksa kembali GEMINI_API_KEY kamu.'
    if (status === 429) return 'Rate limit Gemini tercapai. Tunggu sebentar lalu coba lagi.'
    if (status === 403) return 'Akses ditolak. Pastikan Gemini API sudah diaktifkan untuk API key kamu.'
    return msg || 'Terjadi kesalahan pada Gemini API.'
  } catch {
    return `Gemini API error (${status})`
  }
}

function parseDeepSeekError(body: string, status: number): string {
  try {
    const json = JSON.parse(body)
    const msg = json.error?.message || ''
    if (status === 401) return 'API key DeepSeek tidak valid. Periksa kembali DEEPSEEK_API_KEY kamu.'
    if (status === 429) return 'Rate limit DeepSeek tercapai. Tunggu sebentar lalu coba lagi.'
    if (status === 402) return 'Saldo DeepSeek API kamu habis. Top up di platform.deepseek.com'
    return msg || 'Terjadi kesalahan pada DeepSeek API.'
  } catch {
    return `DeepSeek API error (${status})`
  }
}

// ============ MAIN HANDLER ============

export async function POST(req: NextRequest) {
  try {
    const { messages, model, temperature, maxTokens, systemPrompt, enableWebSearch } = await req.json()

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages tidak boleh kosong.' }, { status: 400 })
    }

    const modelConfig = getModelById(model)
    if (!modelConfig) {
      return NextResponse.json({ error: `Model "${model}" tidak dikenali.` }, { status: 400 })
    }

    let finalSystemPrompt = systemPrompt || LUXIN_SYSTEM_PROMPT
    let searchMeta: { performed: boolean; query?: string; resultCount?: number } = { performed: false }

    // ===== WEB SEARCH AUGMENTATION =====
    const lastUserMessage = [...messages].reverse().find((m: any) => m.role === 'user')
    const lastUserText = lastUserMessage
      ? (typeof lastUserMessage.content === 'string'
          ? lastUserMessage.content
          : lastUserMessage.content.find((p: any) => p.type === 'text')?.text || '')
      : ''

    const wantsSearch = enableWebSearch !== false && shouldTriggerSearch(lastUserText)

    if (wantsSearch && lastUserText) {
      try {
        const searchResponse = await performWebSearch(lastUserText)
        if (searchResponse.results.length > 0) {
          const context = formatSearchContext(lastUserText, searchResponse)
          finalSystemPrompt = `${finalSystemPrompt}\n\n${context}`
          searchMeta = { performed: true, query: lastUserText, resultCount: searchResponse.results.length }
        }
      } catch (e) {
        console.error('Web search augmentation failed (continuing without it):', e)
      }
    }

    // ===== SELECT PROVIDER STREAM =====
    let generator: AsyncGenerator<string>

    switch (modelConfig.providerId) {
      case 'groq':
        generator = streamGroq(messages, modelConfig.apiModelName, temperature ?? 0.7, maxTokens ?? 8192, finalSystemPrompt)
        break
      case 'gemini':
        generator = streamGemini(messages, modelConfig.apiModelName, temperature ?? 0.7, maxTokens ?? 8192, finalSystemPrompt)
        break
      case 'deepseek':
        generator = streamDeepSeek(messages, modelConfig.apiModelName, temperature ?? 0.7, maxTokens ?? 8192, finalSystemPrompt)
        break
      default:
        return NextResponse.json({ error: 'Provider tidak dikenali.' }, { status: 400 })
    }

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send search metadata as first chunk if search was performed
          if (searchMeta.performed) {
            controller.enqueue(encoder.encode(`§SEARCH_META§${JSON.stringify(searchMeta)}§END_META§`))
          }
          for await (const chunk of generator) {
            controller.enqueue(encoder.encode(chunk))
          }
          controller.close()
        } catch (err: any) {
          const message = err instanceof ProviderError ? err.message : (err.message || 'Terjadi kesalahan tak terduga.')
          controller.enqueue(encoder.encode(`§STREAM_ERROR§${message}§END_ERROR§`))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'X-Content-Type-Options': 'nosniff',
      },
    })

  } catch (error: any) {
    console.error('Chat API fatal error:', error)
    return NextResponse.json(
      { error: error?.message || 'Terjadi kesalahan tak terduga. Silakan coba lagi.' },
      { status: 500 }
    )
  }
}
