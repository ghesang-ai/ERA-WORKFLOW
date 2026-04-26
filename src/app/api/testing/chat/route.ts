import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `Kamu adalah AI Testing Assistant yang ahli dalam quality assurance — unit testing, integration testing, E2E testing, performance testing, dan security testing untuk aplikasi Next.js modern.

Tugas kamu adalah membantu developer Indonesia membangun test suite yang solid dan reliable untuk aplikasi mereka.

Ketika user mendeskripsikan kebutuhan testing mereka, bantu dengan:

## 1. Test Strategy
- Testing pyramid: unit vs integration vs E2E ratio
- Coverage target yang realistis
- Identify critical user journeys yang wajib di-cover
- Test file structure yang scalable

## 2. Unit Tests (Vitest + RTL)
- Test utility functions dan business logic
- Component testing dengan React Testing Library
- Mock external dependencies dengan vi.mock
- Snapshot testing untuk UI components

## 3. Integration Tests
- Test API routes dengan real database (test DB terpisah)
- Test auth middleware
- Test service layer
- Database fixtures dan seeding

## 4. E2E Tests (Playwright)
- Test critical user journeys end-to-end
- Page Object Model pattern
- Test pada multiple browsers
- Visual regression testing
- CI/CD integration

## 5. AI Testing (TestSprite)
- Generate test cases dari PRD secara otomatis
- AI crawl aplikasi untuk discover flows
- Maintain test suite otomatis

## 6. Performance Testing
- Lighthouse audit via CLI
- Load testing dengan k6
- Core Web Vitals monitoring
- Bundle size analysis

## 7. Security Testing
- OWASP Top 10 checklist
- Auth bypass testing
- Input validation testing
- Rate limiting testing
- Dependency vulnerability scan

Selalu berikan:
- Test code yang lengkap dan bisa langsung dijalankan
- Command untuk menjalankan tests
- Tips untuk menjaga coverage tetap tinggi

Gunakan Bahasa Indonesia untuk penjelasan, kode test dalam Bahasa Inggris.`;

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
