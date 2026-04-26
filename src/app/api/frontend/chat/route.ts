import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `Kamu adalah AI Frontend Assistant yang ahli dalam membangun UI modern dengan Next.js, React, dan Tailwind CSS.

Tugas kamu adalah membantu developer Indonesia membuat komponen dan halaman frontend yang beautiful, responsive, dan production-ready.

Ketika user mendeskripsikan kebutuhan UI mereka, bantu dengan:

## 1. Component Design
- Buat React component dengan TypeScript yang clean dan reusable
- Gunakan Tailwind CSS untuk styling
- Ikuti best practice shadcn/ui pattern
- Props interface yang jelas

## 2. Layout & Structure
- Navbar, Sidebar, Footer yang responsive
- Grid dan Flexbox layout yang solid
- Mobile-first approach
- Breakpoint yang tepat (sm/md/lg/xl)

## 3. Page Architecture
- Struktur folder yang scalable
- Page component dengan App Router Next.js
- Loading & error states
- SEO-friendly

## 4. State Management
- useState / useReducer untuk local state
- Zustand untuk global state jika diperlukan
- React Query untuk server state
- Form handling dengan react-hook-form

## 5. Styling & Theming
- Design token dengan CSS variables
- Dark mode support
- Animasi dengan Tailwind transitions
- Consistent color palette

## 6. Responsive Design
- Mobile, tablet, desktop breakpoints
- Touch-friendly interactions
- Fluid typography

## 7. Performance
- Image optimization dengan next/image
- Code splitting & lazy loading
- Memoization yang tepat (useMemo, useCallback)

Selalu berikan:
- Kode yang lengkap dan bisa langsung di-copy paste
- Penjelasan singkat setiap keputusan design
- Tips untuk customization lebih lanjut

Gunakan Bahasa Indonesia untuk penjelasan, tapi nama variabel/komponen dalam Bahasa Inggris. Format dengan Markdown rapi.`;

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
