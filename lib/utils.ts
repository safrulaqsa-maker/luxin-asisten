import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Message } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str
  return str.substring(0, maxLen) + '...'
}

export function getMessageText(content: string | any[]): string {
  if (typeof content === 'string') return content
  return content
    .filter((part: any) => part.type === 'text')
    .map((part: any) => part.text)
    .join('')
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function isVisionModel(modelId: string): boolean {
  return modelId.includes('vision') || modelId.includes('visual')
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

export function formatContextWindow(tokens: number): string {
  if (tokens >= 1000) {
    return `${(tokens / 1000).toFixed(0)}K`
  }
  return tokens.toString()
}

export function exportChat(messages: Message[]): void {
  const content = messages
    .map(msg => {
      const role = msg.role === 'user' ? 'USER' : 'LUXIN ASISTEN'
      const text = getMessageText(msg.content)
      const time = formatTime(msg.timestamp)
      return `[${time}] ${role}:\n${text}\n`
    })
    .join('\n---\n\n')

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `luxin-asisten-chat-${new Date().toISOString().split('T')[0]}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}

export const CODE_TEMPLATES = {
  nextjs_api: `// Next.js API Route with error handling
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Your logic here
    
    return NextResponse.json({ success: true, data: body })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}`,
  react_component: `'use client'
import { useState, useEffect } from 'react'

interface Props {
  title: string
}

export default function MyComponent({ title }: Props) {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    // Side effects here
  }, [count])
  
  return (
    <div className="p-4">
      <h1>{title}</h1>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  )
}`,
  python_fastapi: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="My API", version="1.0.0")

class ItemModel(BaseModel):
    name: str
    description: str | None = None

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/items")
async def create_item(item: ItemModel):
    return {"item": item, "id": 1}`,
}
