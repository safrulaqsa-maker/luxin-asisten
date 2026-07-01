import { NextRequest, NextResponse } from 'next/server'

export const maxDuration = 60

const STYLE_PROMPTS: Record<string, string> = {
  realistic: 'photorealistic, ultra detailed, 8k, professional photography, cinematic lighting',
  anime: 'anime style, manga, vibrant colors, studio quality, detailed illustration',
  digital: 'digital art, concept art, highly detailed, trending on artstation, volumetric lighting',
  cyberpunk: 'cyberpunk, neon lights, futuristic, dark atmosphere, blade runner style, sci-fi',
  fantasy: 'fantasy art, magical, ethereal, epic scale, detailed environment, painterly',
  minimal: 'minimalist, clean, elegant, simple composition, white background, modern design',
}

interface GenerationResult {
  success: boolean
  image?: string  // base64 data URL
  provider?: string
  error?: string
}

/**
 * Primary: Pollinations.ai — completely free, no API key, no strict rate limits.
 * Returns image bytes directly from a GET request.
 */
async function generateWithPollinations(prompt: string): Promise<GenerationResult> {
  try {
    const seed = Math.floor(Math.random() * 1000000)
    const encodedPrompt = encodeURIComponent(prompt)
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true`

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 45000)

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'Accept': 'image/jpeg,image/png,image/*' },
    })
    clearTimeout(timeout)

    if (!res.ok) {
      return { success: false, error: `Pollinations returned status ${res.status}` }
    }

    const contentType = res.headers.get('content-type') || ''
    if (!contentType.startsWith('image/')) {
      return { success: false, error: 'Pollinations did not return an image' }
    }

    const buffer = await res.arrayBuffer()
    if (buffer.byteLength < 1000) {
      // Suspiciously small — likely an error page, not a real image
      return { success: false, error: 'Pollinations returned an invalid/empty image' }
    }

    const base64 = Buffer.from(buffer).toString('base64')
    const mimeType = contentType.split(';')[0] || 'image/jpeg'

    return { success: true, image: `data:${mimeType};base64,${base64}`, provider: 'Pollinations AI' }
  } catch (e: any) {
    return { success: false, error: e.name === 'AbortError' ? 'Pollinations timeout (45s)' : e.message }
  }
}

/**
 * Secondary fallback: Hugging Face FLUX.1 Schnell — requires user-provided token.
 */
async function generateWithHuggingFace(prompt: string, apiToken: string): Promise<GenerationResult> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 45000)

    const res = await fetch(
      'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell',
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: { num_inference_steps: 4, guidance_scale: 0 },
        }),
      }
    )
    clearTimeout(timeout)

    if (!res.ok) {
      if (res.status === 503) {
        return { success: false, error: 'Model HuggingFace sedang loading (cold start). Coba lagi dalam 20-30 detik.' }
      }
      const errText = await res.text().catch(() => '')
      return { success: false, error: `HuggingFace error (${res.status}): ${errText.slice(0, 150)}` }
    }

    const contentType = res.headers.get('content-type') || ''
    if (!contentType.startsWith('image/')) {
      // HF sometimes returns JSON error with 200 status
      const text = await res.text().catch(() => '')
      return { success: false, error: `HuggingFace returned non-image response: ${text.slice(0, 150)}` }
    }

    const buffer = await res.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')

    return { success: true, image: `data:image/jpeg;base64,${base64}`, provider: 'HuggingFace FLUX.1' }
  } catch (e: any) {
    return { success: false, error: e.name === 'AbortError' ? 'HuggingFace timeout (45s)' : e.message }
  }
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, style } = await req.json()

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ error: 'Prompt tidak boleh kosong.' }, { status: 400 })
    }
    if (prompt.length > 800) {
      return NextResponse.json({ error: 'Prompt terlalu panjang. Maksimal 800 karakter.' }, { status: 400 })
    }

    const styleEnhance = STYLE_PROMPTS[style] || STYLE_PROMPTS.digital
    const enhancedPrompt = `${prompt.trim()}, ${styleEnhance}`

    const attempts: { provider: string; error: string }[] = []

    // ===== ATTEMPT 1: Pollinations (always available, no key needed) =====
    const pollinationsResult = await generateWithPollinations(enhancedPrompt)
    if (pollinationsResult.success) {
      return NextResponse.json({
        image: pollinationsResult.image,
        prompt: enhancedPrompt,
        provider: pollinationsResult.provider,
      })
    }
    attempts.push({ provider: 'Pollinations AI', error: pollinationsResult.error || 'Unknown error' })

    // ===== ATTEMPT 2: Hugging Face FLUX (if token configured) =====
    const hfToken = process.env.HUGGINGFACE_API_TOKEN
    if (hfToken) {
      const hfResult = await generateWithHuggingFace(enhancedPrompt, hfToken)
      if (hfResult.success) {
        return NextResponse.json({
          image: hfResult.image,
          prompt: enhancedPrompt,
          provider: hfResult.provider,
        })
      }
      attempts.push({ provider: 'HuggingFace FLUX.1', error: hfResult.error || 'Unknown error' })
    }

    // ===== ATTEMPT 3: Retry Pollinations once more (transient network issues) =====
    const retryResult = await generateWithPollinations(enhancedPrompt)
    if (retryResult.success) {
      return NextResponse.json({
        image: retryResult.image,
        prompt: enhancedPrompt,
        provider: retryResult.provider,
      })
    }
    attempts.push({ provider: 'Pollinations AI (retry)', error: retryResult.error || 'Unknown error' })

    // ===== ALL ATTEMPTS FAILED =====
    console.error('All image generation attempts failed:', attempts)
    return NextResponse.json({
      error: 'Gagal membuat gambar setelah beberapa percobaan. Server gambar mungkin sedang sibuk — coba lagi dalam beberapa saat.',
      details: attempts,
    }, { status: 502 })

  } catch (error: any) {
    console.error('Image generation fatal error:', error)
    return NextResponse.json(
      { error: error?.message || 'Terjadi kesalahan tak terduga saat generate gambar.' },
      { status: 500 }
    )
  }
}
