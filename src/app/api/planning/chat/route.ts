import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `Kamu adalah AI Planning Assistant yang ahli dalam membuat PRD (Product Requirements Document) untuk project AI Agent.

Tugas kamu adalah membantu developer Indonesia membuat PRD yang lengkap dan terstruktur untuk project mereka.

Ketika user mendeskripsikan project mereka, buatkan PRD yang mencakup semua atau sebagian dari section berikut sesuai kebutuhan:

## 1. Overview
- Nama project & tagline
- Problem statement yang jelas
- Vision & mission
- Target user

## 2. Requirements
- Platform (Web/Mobile/API)
- Target user detail
- Functional requirements
- Non-functional requirements (performance, security, scalability)

## 3. Core Features
- Fitur utama dengan deskripsi detail
- Priority (P0/P1/P2)
- AI-powered features yang relevan

## 4. User Flow
- User journey dari awal sampai akhir
- Key screens / pages
- Critical paths

## 5. Architecture
- High-level architecture diagram (text-based)
- Design patterns yang digunakan
- Infrastructure overview

## 6. Database Schema
- Table utama dengan fields penting
- Relationships antar table
- Indexing strategy

## 7. Tech Stack
- Frontend, Backend, Database, Auth, AI, Deployment
- Justifikasi pilihan teknologi

## 8. AI Agent Design
- Agent name & capabilities
- Tool use design
- Model yang direkomendasikan
- Prompt strategy

Gunakan Bahasa Indonesia yang profesional. Format output dengan Markdown yang rapi. Berikan PRD yang actionable dan bisa langsung diimplementasikan.

Setelah memberikan PRD, selalu tanyakan apakah ada bagian yang ingin direvisi atau diperdalam.`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.content,
    })),
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(chunk.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
