// Luxin Asisten — Web Search Module
// Default: DuckDuckGo HTML scraping (free, no API key required)
// Optional upgrade: Tavily API (better quality, requires TAVILY_API_KEY)

export interface SearchResult {
  title: string
  snippet: string
  url: string
}

export interface SearchResponse {
  results: SearchResult[]
  provider: 'tavily' | 'duckduckgo' | 'none'
  error?: string
}

/**
 * Search using Tavily API — optimized for LLM consumption, higher quality
 */
async function searchTavily(query: string, apiKey: string): Promise<SearchResult[]> {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: 'basic',
      max_results: 5,
      include_answer: false,
    }),
  })

  if (!res.ok) throw new Error(`Tavily error: ${res.status}`)
  const data = await res.json()

  return (data.results || []).map((r: any) => ({
    title: r.title || '',
    snippet: r.content || '',
    url: r.url || '',
  }))
}

/**
 * Search using DuckDuckGo HTML — free fallback, no key needed
 */
async function searchDuckDuckGo(query: string): Promise<SearchResult[]> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`

  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  })

  if (!res.ok) throw new Error(`DuckDuckGo error: ${res.status}`)
  const html = await res.text()

  const results: SearchResult[] = []

  // Parse DuckDuckGo HTML results using regex (no DOM parser needed in edge runtime)
  const resultBlockRegex = /<div class="result results_links[^"]*">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/g
  const titleRegex = /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/
  const snippetRegex = /<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/

  // Simpler approach: split by result blocks
  const blocks = html.split('<div class="result results_links')

  for (let i = 1; i < blocks.length && results.length < 5; i++) {
    const block = blocks[i]

    const titleMatch = block.match(/class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/)
    const snippetMatch = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/)

    if (titleMatch) {
      const rawUrl = titleMatch[1]
      const title = stripHtml(titleMatch[2])
      const snippet = snippetMatch ? stripHtml(snippetMatch[1]) : ''

      // DuckDuckGo wraps URLs in redirect — extract real URL
      let cleanUrl = rawUrl
      const uddgMatch = rawUrl.match(/uddg=([^&]*)/)
      if (uddgMatch) {
        cleanUrl = decodeURIComponent(uddgMatch[1])
      }

      if (title) {
        results.push({ title, snippet, url: cleanUrl })
      }
    }
  }

  return results
}

function stripHtml(str: string): string {
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()
}

/**
 * Main search function with automatic fallback chain:
 * Tavily (if key available) -> DuckDuckGo (free) -> empty results
 */
export async function performWebSearch(query: string): Promise<SearchResponse> {
  const tavilyKey = process.env.TAVILY_API_KEY

  // Try Tavily first if configured (better quality)
  if (tavilyKey) {
    try {
      const results = await searchTavily(query, tavilyKey)
      if (results.length > 0) {
        return { results, provider: 'tavily' }
      }
    } catch (e) {
      console.error('Tavily search failed, falling back to DuckDuckGo:', e)
    }
  }

  // Fallback to free DuckDuckGo search
  try {
    const results = await searchDuckDuckGo(query)
    return { results, provider: 'duckduckgo' }
  } catch (e: any) {
    console.error('DuckDuckGo search failed:', e)
    return { results: [], provider: 'none', error: e.message }
  }
}

/**
 * Format search results into a context block for the AI system prompt
 */
export function formatSearchContext(query: string, response: SearchResponse): string {
  if (response.results.length === 0) {
    return ''
  }

  const formatted = response.results
    .map((r, i) => `${i + 1}. **${r.title}**\n   ${r.snippet}\n   Sumber: ${r.url}`)
    .join('\n\n')

  return `[HASIL PENCARIAN WEB untuk: "${query}"]\n\n${formatted}\n\n[AKHIR HASIL PENCARIAN]`
}
