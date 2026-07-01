# 🧠 INTEN AI

> **AI canggih berbasis Next.js + Groq** dengan tampilan cyberpunk, streaming response, pemilihan model, analisis gambar, dan generasi gambar.

![INTEN AI](https://img.shields.io/badge/INTEN_AI-v1.0.0-purple?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![Groq](https://img.shields.io/badge/Groq-Powered-orange?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=for-the-badge&logo=vercel)

---

## ✨ Fitur

| Fitur | Deskripsi |
|-------|-----------|
| 💬 **AI Chat** | Chat dengan multiple model Groq (Llama 3.3, DeepSeek R1, Mixtral, dll) |
| ⚡ **Streaming** | Real-time streaming response ultra cepat dengan Groq LPU |
| 🧠 **Model Selector** | Pilih model sesuai kebutuhan (reasoning, fast, vision, code) |
| 👁️ **Analisis Gambar** | Upload gambar untuk dianalisis oleh model Vision |
| 🎨 **Image Generation** | Generate gambar dari teks menggunakan FLUX.1 Schnell |
| 💻 **Code Expert** | Generate, debug, dan review kode dalam berbagai bahasa |
| 📋 **Template Kode** | Template siap pakai untuk berbagai jenis project |
| 🎨 **Cyberpunk UI** | Tampilan glassmorphism dengan animasi particle dan neon |
| ⚙️ **Kustomisasi** | Sesuaikan temperature, max tokens, dan system prompt |
| 📤 **Export Chat** | Export percakapan sebagai file teks |

---

## 🚀 Deploy ke Vercel (Cara Cepat)

### 1. Fork/Clone Repo

```bash
git clone https://github.com/username/inten-ai.git
cd inten-ai
```

### 2. Dapatkan Groq API Key (Gratis!)

1. Buka [console.groq.com](https://console.groq.com)
2. Daftar / Login
3. Klik "API Keys" → "Create API Key"
4. Copy API key kamu

### 3. Deploy ke Vercel

**Cara A — Via Vercel CLI:**
```bash
npm i -g vercel
vercel
# Ikuti instruksi, pilih "Yes" untuk semua
```

**Cara B — Via Vercel Dashboard:**
1. Buka [vercel.com](https://vercel.com)
2. "Add New Project" → Import repo GitHub
3. Di bagian **Environment Variables**, tambahkan:
   - `GROQ_API_KEY` = `gsk_xxxxxxxxxxxx` (API key Groq kamu)
   - `HUGGINGFACE_API_TOKEN` = `hf_xxxx` (opsional, untuk image generation)
4. Klik **Deploy**

### 4. Selesai! 🎉

URL app kamu: `https://inten-ai-xxxxx.vercel.app`

---

## 💻 Jalankan Lokal

```bash
# Install dependencies
npm install

# Buat file .env.local
cp .env.example .env.local
# Edit .env.local, isi GROQ_API_KEY

# Jalankan dev server
npm run dev

# Buka http://localhost:3000
```

---

## 🧩 Model yang Tersedia

| Model | Keunggulan | Kecepatan |
|-------|------------|-----------|
| **Llama 3.3 70B** ⭐ | General purpose terbaik, coding, analisis | ⚡ Fast |
| **Llama 3.1 8B Instant** | Super cepat, Q&A sederhana | ⚡⚡ Ultra |
| **DeepSeek R1 70B** | Deep reasoning, matematika, logika | 🔮 Deep |
| **Qwen QwQ 32B** | Think mode, analisis mendalam | 🔮 Deep |
| **Mixtral 8x7B** | Balance antara kecepatan & kualitas | ⚡ Fast |
| **Llama 3.2 Vision 90B** | Analisis gambar, multimodal | 🔮 Medium |
| **Llama 3.2 Vision 11B** | Analisis gambar cepat | ⚡ Fast |
| **Gemma 2 9B** | Instruction following, writing | ⚡ Fast |

---

## 🗂️ Struktur Project

```
inten-ai/
├── app/
│   ├── api/
│   │   ├── chat/route.ts        # Groq chat API dengan streaming
│   │   ├── models/route.ts      # Daftar model tersedia
│   │   └── image-gen/route.ts   # Image generation (HuggingFace FLUX)
│   ├── globals.css              # CSS custom dengan animasi cyberpunk
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Halaman utama
├── components/
│   ├── AnimatedBackground.tsx   # Canvas particle animation
│   ├── ChatInterface.tsx        # Main chat UI dengan streaming
│   ├── MessageBubble.tsx        # Bubble pesan dengan markdown
│   ├── CodeBlock.tsx            # Syntax highlighting + copy
│   ├── ModelSelector.tsx        # Dropdown pilih model
│   ├── ImageGenPanel.tsx        # Panel generate gambar
│   └── SettingsPanel.tsx        # Modal pengaturan
├── lib/
│   ├── types.ts                 # TypeScript interfaces
│   └── utils.ts                 # Helper functions
├── vercel.json                  # Konfigurasi Vercel
└── tailwind.config.js           # Konfigurasi Tailwind + custom animations
```

---

## 🔑 Environment Variables

| Variable | Wajib | Deskripsi |
|----------|-------|-----------|
| `GROQ_API_KEY` | ✅ Ya | API key dari console.groq.com |
| `HUGGINGFACE_API_TOKEN` | ⚠️ Opsional | Untuk image generation (huggingface.co/settings/tokens) |

---

## 🛠️ Update & Kustomisasi

### Ganti Identitas AI

Edit `app/api/chat/route.ts`, bagian `INTEN_SYSTEM_PROMPT`:
```typescript
const INTEN_SYSTEM_PROMPT = `You are [NAMA AI KAMU]...`
```

### Tambah Model Baru

Edit `app/api/models/route.ts`, tambahkan di array `CURATED_MODELS`:
```typescript
{
  id: 'model-id-dari-groq',
  name: 'Nama Model',
  description: 'Deskripsi',
  contextWindow: 128000,
  category: 'balanced',
  speed: 'fast',
  color: '#8b5cf6',
}
```

### Ubah Warna Tema

Edit `tailwind.config.js` bagian `colors.cyber` dan `colors.inten`.

---

## 📝 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI Engine**: Groq LPU Inference
- **Models**: Llama 3, DeepSeek, Mixtral, Qwen, Gemma
- **Image Gen**: Hugging Face FLUX.1 Schnell
- **Styling**: Tailwind CSS + custom animations
- **Markdown**: react-markdown + remark-gfm
- **Syntax Highlight**: react-syntax-highlighter (Prism)
- **Deploy**: Vercel (Edge Network Singapore)
- **Language**: TypeScript

---

## 🤝 Kontribusi

Pull requests dan issues sangat diterima!

---

## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi.

---

<div align="center">
<strong>Built with ❤️ — INTEN AI, Powered by Groq</strong>
</div>
