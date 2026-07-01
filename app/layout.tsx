import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Luxin Asisten — AI Cerdas Tanpa Batas',
  description: 'Luxin Asisten: Asisten AI canggih bertenaga Groq, Gemini, dan DeepSeek. Generate kode, analisis gambar, riset internet otomatis, dan bangun aplikasi kompleks dengan cepat.',
  keywords: ['AI', 'artificial intelligence', 'Luxin Asisten', 'Groq', 'Gemini', 'DeepSeek', 'code generation', 'image analysis'],
  authors: [{ name: 'Luxin Asisten Team' }],
  openGraph: {
    title: 'Luxin Asisten — AI Cerdas Tanpa Batas',
    description: 'Asisten AI canggih bertenaga Groq, Gemini, dan DeepSeek',
    type: 'website',
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✦</text></svg>",
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#08090f',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500;700&family=Lexend:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
