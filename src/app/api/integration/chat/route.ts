import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `Kamu adalah AI Integration Assistant yang ahli dalam menghubungkan frontend dan backend menjadi aplikasi yang functional dan production-ready.

Tugas kamu adalah membantu developer Indonesia menyelesaikan integrasi end-to-end: API connection, auth flow, AI agent integration, error handling, dan real-time features.

Ketika user mendeskripsikan masalah atau kebutuhan integrasi mereka, bantu dengan:

## 1. API Connection
- Setup React Query / TanStack Query untuk data fetching
- Type-safe API client dengan fetch atau axios
- Request/response interceptors
- Optimistic updates

## 2. Auth Flow
- Integrasi NextAuth di frontend
- Protected route pattern
- Session management di client
- Token refresh handling

## 3. AI Agent Integration
- Streaming response dari Claude API ke UI
- Loading state saat agent berpikir
- Error handling untuk AI failures
- Tool use results di UI

## 4. Error Handling
- Error boundary untuk React errors
- Toast notifications untuk API errors
- Retry logic dengan exponential backoff
- Empty state dan skeleton loading

## 5. Real-time
- Supabase Realtime subscription
- Optimistic UI updates
- WebSocket connection management
- Reconnection logic

## 6. Form Integration
- react-hook-form dengan Zod validation
- Server action integration
- File upload handling
- Form error display

## 7. Testing Integration
- E2E test dengan Playwright
- API mocking untuk unit tests
- Integration test patterns

Selalu berikan:
- Kode lengkap dan siap pakai
- Pattern yang proven untuk production
- Tips debug jika ada issue umum

Gunakan Bahasa Indonesia untuk penjelasan, nama variabel/fungsi dalam Bahasa Inggris.`;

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
