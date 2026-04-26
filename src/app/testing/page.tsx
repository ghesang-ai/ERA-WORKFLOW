"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { TestTube2, ChevronRight, Send, Bot, Lightbulb, ArrowRight, Sparkles, Target, Component, Puzzle, MonitorPlay, Cpu, Gauge, ShieldCheck } from "lucide-react";

const testingSections = [
  { id: "strategy", label: "Test Strategy", icon: Target },
  { id: "unit", label: "Unit Tests", icon: Component },
  { id: "integration", label: "Integration Tests", icon: Puzzle },
  { id: "e2e", label: "E2E Tests", icon: MonitorPlay },
  { id: "ai-testing", label: "AI Testing", icon: Cpu },
  { id: "performance", label: "Performance", icon: Gauge },
  { id: "security", label: "Security Testing", icon: ShieldCheck },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🖥️",
    desc: "Test suite untuk dashboard analytics",
    prompt: "Buatkan test suite lengkap untuk web dashboard analytics: unit tests untuk utility functions (format angka, filter data), RTL tests untuk StatsCard dan Chart components, Playwright E2E untuk user login → lihat dashboard → filter data, dan Lighthouse performance audit script.",
  },
  {
    label: "Productivity",
    emoji: "⚡",
    desc: "Testing untuk task management app",
    prompt: "Buatkan test suite untuk productivity app: Vitest unit tests untuk task business logic (prioritize, sort, filter), integration tests untuk API /api/tasks CRUD, Playwright E2E untuk full flow buat task → drag kanban → mark done, dan security test untuk auth protection.",
  },
  {
    label: "Cost Saving",
    emoji: "💰",
    desc: "QA untuk expense tracker app",
    prompt: "Buatkan test suite untuk cost tracking app: unit tests untuk kalkulasi budget dan kategorisasi expense, integration tests untuk API expense CRUD, E2E test untuk add expense → lihat report → filter by category, dan validasi input security (SQL injection, XSS prevention).",
  },
];

const sampleTesting: Record<string, string> = {
  strategy: `## Testing Pyramid

\`\`\`
         /\\
        /E2E\\       ← 10% — critical journeys saja
       /──────\\
      /  Integ  \\    ← 20% — API & service layer
     /────────────\\
    /  Unit Tests  \\  ← 70% — logic, utils, components
   /────────────────\\
\`\`\`

## Coverage Target

| Layer       | Target | Tools                    |
|-------------|--------|--------------------------|
| Unit        | ≥ 80%  | Vitest + RTL             |
| Integration | ≥ 70%  | Vitest + Supertest       |
| E2E         | Top 5 journeys | Playwright        |
| Performance | LCP < 2.5s | Lighthouse CLI     |

## Critical User Journeys (wajib E2E)

1. **Auth Flow** — Sign up → Login → Logout
2. **Core Feature** — Create → Read → Update → Delete
3. **AI Agent** — Trigger → Streaming response → Result displayed
4. **Error Recovery** — Invalid input → Error shown → Retry berhasil
5. **Protected Routes** — Akses tanpa login → Redirect ke /login

## Setup

\`\`\`bash
# Install semua testing tools
npm install -D vitest @vitejs/plugin-react jsdom
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install -D @playwright/test
npx playwright install chromium firefox
\`\`\`

\`\`\`ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      thresholds: { lines: 80, functions: 80 },
    },
  },
});
\`\`\`

\`\`\`ts
// tests/setup.ts
import "@testing-library/jest-dom";
\`\`\``,

  unit: `## Unit Test — Utility Functions

\`\`\`ts
// tests/unit/utils.test.ts
import { describe, it, expect } from "vitest";
import { formatCurrency, prioritizeTask, calcBudgetUsage } from "@/lib/utils";

describe("formatCurrency", () => {
  it("format angka ke Rupiah", () => {
    expect(formatCurrency(50000)).toBe("Rp 50.000");
    expect(formatCurrency(1500000)).toBe("Rp 1.500.000");
  });

  it("handle 0 dan negatif", () => {
    expect(formatCurrency(0)).toBe("Rp 0");
    expect(formatCurrency(-10000)).toBe("-Rp 10.000");
  });
});

describe("prioritizeTask", () => {
  it("URGENT selalu di atas HIGH", () => {
    const tasks = [
      { id: "1", priority: "HIGH" },
      { id: "2", priority: "URGENT" },
      { id: "3", priority: "LOW" },
    ];
    const sorted = prioritizeTask(tasks);
    expect(sorted[0].priority).toBe("URGENT");
    expect(sorted[1].priority).toBe("HIGH");
  });
});
\`\`\`

## Component Test — React Testing Library

\`\`\`tsx
// tests/unit/StatsCard.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatsCard } from "@/components/dashboard/StatsCard";

describe("StatsCard", () => {
  const props = {
    label: "Total Revenue",
    value: "Rp 48.2jt",
    change: "+12%",
    positive: true,
  };

  it("render label dan value dengan benar", () => {
    render(<StatsCard {...props} />);
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("Rp 48.2jt")).toBeInTheDocument();
  });

  it("tampilkan badge hijau untuk perubahan positif", () => {
    render(<StatsCard {...props} />);
    const badge = screen.getByText("+12%");
    expect(badge).toHaveClass("text-emerald-600");
  });

  it("tampilkan badge merah untuk perubahan negatif", () => {
    render(<StatsCard {...props} change="-5%" positive={false} />);
    const badge = screen.getByText("-5%");
    expect(badge).toHaveClass("text-red-600");
  });
});
\`\`\`

\`\`\`bash
# Jalankan unit tests
npx vitest run
npx vitest --coverage   # dengan coverage report
npx vitest watch        # watch mode saat development
\`\`\``,

  integration: `## Integration Test — API Routes

\`\`\`ts
// tests/integration/tasks.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";

// Setup test database
beforeAll(async () => {
  await prisma.$connect();
  // Seed test data
  await prisma.user.create({
    data: { id: "test-user", email: "test@example.com", name: "Test User" },
  });
});

afterAll(async () => {
  await prisma.task.deleteMany({ where: { projectId: "test-project" } });
  await prisma.user.delete({ where: { id: "test-user" } });
  await prisma.$disconnect();
});

describe("POST /api/tasks", () => {
  it("buat task baru dengan data valid", async () => {
    const res = await fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: "next-auth.session-token=test-token",
      },
      body: JSON.stringify({
        title: "Test Task",
        priority: "HIGH",
        projectId: "test-project",
      }),
    });

    expect(res.status).toBe(201);
    const { task } = await res.json();
    expect(task.title).toBe("Test Task");
    expect(task.priority).toBe("HIGH");
  });

  it("tolak task tanpa title", async () => {
    const res = await fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priority: "HIGH", projectId: "test-project" }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeDefined();
  });

  it("tolak request tanpa auth", async () => {
    const res = await fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "No Auth Task", projectId: "test-project" }),
    });

    expect(res.status).toBe(401);
  });
});
\`\`\``,

  e2e: `## Page Object Model — Playwright

\`\`\`ts
// tests/e2e/pages/DashboardPage.ts
import { Page, Locator } from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly addTaskBtn: Locator;
  readonly taskForm: Locator;
  readonly taskList: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addTaskBtn = page.getByRole("button", { name: /Tambah Task/i });
    this.taskForm = page.getByRole("dialog");
    this.taskList = page.getByTestId("task-list");
  }

  async goto() {
    await this.page.goto("/dashboard");
    await this.page.waitForLoadState("networkidle");
  }

  async createTask(title: string, priority = "HIGH") {
    await this.addTaskBtn.click();
    await this.taskForm.getByPlaceholder("Nama task...").fill(title);
    await this.taskForm.getByRole("combobox").selectOption(priority);
    await this.taskForm.getByRole("button", { name: /Simpan/i }).click();
  }
}
\`\`\`

## E2E Test Suite

\`\`\`ts
// tests/e2e/tasks.spec.ts
import { test, expect } from "@playwright/test";
import { DashboardPage } from "./pages/DashboardPage";

test.use({ storageState: "tests/e2e/.auth/user.json" });

test.describe("Task Management Flow", () => {
  test("buat, edit, dan selesaikan task", async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    // Buat task baru
    await dashboard.createTask("Integrasi payment gateway", "URGENT");
    await expect(page.getByText("Integrasi payment gateway")).toBeVisible();

    // Drag ke In Progress
    const card = page.getByText("Integrasi payment gateway").locator("..");
    const inProgressCol = page.getByTestId("column-in-progress");
    await card.dragTo(inProgressCol);

    // Verifikasi status berubah
    await expect(inProgressCol.getByText("Integrasi payment gateway")).toBeVisible();
  });

  test("filter task by priority", async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await page.getByRole("combobox", { name: /Filter/i }).selectOption("URGENT");
    const tasks = page.getByTestId("task-card");
    const count = await tasks.count();

    for (let i = 0; i < count; i++) {
      await expect(tasks.nth(i).getByText("URGENT")).toBeVisible();
    }
  });
});
\`\`\`

## Auth Setup untuk E2E

\`\`\`ts
// tests/e2e/auth.setup.ts
import { test as setup } from "@playwright/test";

setup("authenticate", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Google/i }).click();
  // ... handle OAuth
  await page.waitForURL("/dashboard");
  await page.context().storageState({ path: "tests/e2e/.auth/user.json" });
});
\`\`\`

\`\`\`bash
npx playwright test              # semua tests
npx playwright test --ui         # interactive UI mode
npx playwright test --headed     # lihat browser saat test
npx playwright show-report       # lihat HTML report
\`\`\``,

  "ai-testing": `## TestSprite — AI-Powered Testing

TestSprite crawl aplikasi kamu dan generate test cases otomatis dari PRD.

\`\`\`bash
# Install TestSprite CLI
npm install -D @testsprite/cli

# Init dan connect ke project
npx testsprite init
npx testsprite login
\`\`\`

\`\`\`yaml
# testsprite.config.yml
project: my-app
baseUrl: http://localhost:3000
prd: ./docs/prd.md          # TestSprite baca PRD untuk generate test cases
coverage:
  critical:
    - auth-flow
    - core-crud
    - ai-agent-response
  optional:
    - settings
    - profile
\`\`\`

\`\`\`bash
# Generate test cases dari PRD otomatis
npx testsprite generate

# Jalankan AI test suite
npx testsprite run

# Update test cases setelah fitur berubah
npx testsprite update
\`\`\`

## AI Test dengan Claude (Custom)

Kalau belum pakai TestSprite, bisa generate test cases via Claude:

\`\`\`ts
// scripts/generate-tests.ts
import Anthropic from "@anthropic-ai/sdk";
import fs from "fs";

const client = new Anthropic();
const prd = fs.readFileSync("./docs/prd.md", "utf-8");

const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 4096,
  messages: [{
    role: "user",
    content: \`Berdasarkan PRD ini, generate Playwright E2E test cases untuk semua critical user journeys:

\${prd}

Format output sebagai TypeScript Playwright test file yang siap dijalankan.\`,
  }],
});

const testCode = response.content[0].type === "text" ? response.content[0].text : "";
fs.writeFileSync("./tests/e2e/ai-generated.spec.ts", testCode);
console.log("Test cases generated!");
\`\`\``,

  performance: `## Lighthouse CLI Audit

\`\`\`bash
# Install
npm install -D lighthouse

# Jalankan audit
npx lighthouse http://localhost:3000 --output=json --output-path=./lighthouse-report.json

# Atau via script
npx lighthouse http://localhost:3000 \\
  --only-categories=performance,accessibility,best-practices,seo \\
  --chrome-flags="--headless"
\`\`\`

## Lighthouse dalam CI/CD

\`\`\`yaml
# .github/workflows/lighthouse.yml
- name: Run Lighthouse
  uses: treosh/lighthouse-ci-action@v10
  with:
    urls: |
      https://yourdomain.com
      https://yourdomain.com/dashboard
    budgetPath: ./lighthouse-budget.json
    uploadArtifacts: true
\`\`\`

\`\`\`json
// lighthouse-budget.json
[{
  "path": "/*",
  "timings": [
    { "metric": "interactive", "budget": 3000 },
    { "metric": "first-contentful-paint", "budget": 1500 }
  ],
  "resourceSizes": [
    { "resourceType": "script", "budget": 300 }
  ],
  "resourceCounts": [
    { "resourceType": "third-party", "budget": 10 }
  ]
}]
\`\`\`

## Load Testing dengan k6

\`\`\`js
// tests/load/api.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 50,          // 50 virtual users
  duration: "30s",  // selama 30 detik
  thresholds: {
    http_req_duration: ["p(95)<500"], // 95% request < 500ms
    http_req_failed: ["rate<0.01"],   // error rate < 1%
  },
};

export default function () {
  const res = http.get("https://yourdomain.com/api/tasks?projectId=xxx", {
    headers: { Authorization: "Bearer \${__ENV.TEST_TOKEN}" },
  });

  check(res, {
    "status 200": (r) => r.status === 200,
    "response time < 500ms": (r) => r.timings.duration < 500,
  });

  sleep(1);
}
\`\`\`

\`\`\`bash
# Install k6: https://k6.io/docs/getting-started/installation
k6 run tests/load/api.js
\`\`\``,

  security: `## OWASP Top 10 Checklist

\`\`\`ts
// tests/security/auth.test.ts
import { test, expect } from "@playwright/test";

test.describe("Security — Auth Protection", () => {
  test("halaman dashboard tidak bisa diakses tanpa login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/login");
  });

  test("API routes return 401 tanpa session", async ({ request }) => {
    const res = await request.get("/api/tasks");
    expect(res.status()).toBe(401);
  });

  test("tidak bisa akses data user lain", async ({ request }) => {
    const res = await request.get("/api/tasks?projectId=other-user-project", {
      headers: { Cookie: "next-auth.session-token=valid-token" },
    });
    expect(res.status()).toBe(403);
  });
});
\`\`\`

## Input Validation Security Test

\`\`\`ts
// tests/security/input.test.ts
const maliciousInputs = [
  "<script>alert('xss')</script>",
  "'; DROP TABLE users; --",
  "../../../etc/passwd",
  "a".repeat(10000), // oversized input
];

test.describe("Input Sanitization", () => {
  for (const input of maliciousInputs) {
    test(\`handle input berbahaya: \${input.slice(0, 30)}...\`, async ({ request }) => {
      const res = await request.post("/api/tasks", {
        data: { title: input, projectId: "test" },
        headers: { Cookie: "next-auth.session-token=valid-token" },
      });
      // Harus 400 (validasi gagal) atau 201 (tersimpan aman, bukan dieksekusi)
      expect([400, 201]).toContain(res.status());

      if (res.status() === 201) {
        const { task } = await res.json();
        // Pastikan script tag tidak ada di response
        expect(task.title).not.toContain("<script>");
      }
    });
  }
});
\`\`\`

## Dependency Vulnerability Scan

\`\`\`bash
# Cek vulnerabilities di dependencies
npm audit
npm audit fix       # auto fix yang aman
npm audit --fix     # fix semua (hati-hati breaking changes)

# Atau gunakan Snyk
npx snyk test
\`\`\`

## Security Headers Test

\`\`\`ts
test("security headers ada di response", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["strict-transport-security"]).toBeDefined();
});
\`\`\``,
};

export default function TestingPage() {
  const [activeSection, setActiveSection] = useState("strategy");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu build test suite yang solid — unit tests, integration, E2E Playwright, performance audit, sampai security testing. Ceritakan kebutuhan testing kamu, atau pilih template di atas." },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (text?: string) => {
    const msg = text ?? input;
    if (!msg.trim()) return;

    const newMessages = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/testing/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.filter((m) => m.role !== "ai" || newMessages.indexOf(m) > 0),
        }),
      });

      if (!res.ok || !res.body) throw new Error("API error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = "";

      setIsLoading(false);
      setMessages((prev) => [...prev, { role: "ai", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiContent += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "ai", content: aiContent };
          return updated;
        });
      }
    } catch {
      setIsLoading(false);
      setMessages((prev) => [...prev, {
        role: "ai",
        content: "Maaf, terjadi error saat menghubungi AI. Pastikan ANTHROPIC_API_KEY sudah diset di .env.local",
      }]);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-14 h-screen flex flex-col">

        {/* Header */}
        <div className="border-b border-slate-100 bg-white px-5 py-3 flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center flex-shrink-0">
            <TestTube2 className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-indigo-600 uppercase">Phase 06</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Testing</span>
              <span className="text-xs text-slate-400">— Quality Assurance</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.prompt)}
                title={t.desc}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 transition-all hover:-translate-y-px"
              >
                <span>{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-52 border-r border-slate-100 bg-slate-50 overflow-y-auto py-3 hidden md:block">
            <div className="px-4 mb-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Testing Sections</span>
            </div>
            {testingSections.map((section, i) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-r-2 ${
                    isActive
                      ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  <span className={`text-[9px] font-black flex-shrink-0 ${isActive ? "text-indigo-400" : "text-slate-300"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-indigo-500" : "text-slate-400"}`} />
                  <span className={`text-xs font-semibold ${isActive ? "text-indigo-700" : "text-slate-600"}`}>
                    {section.label}
                  </span>
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto text-indigo-400" />}
                </button>
              );
            })}
            <div className="mx-3 mt-4 p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-indigo-500" />
                <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-indigo-700 leading-relaxed">
                Mulai dari Strategy — tentukan coverage target sebelum nulis test pertama.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                  TESTING — {testingSections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {sampleTesting[activeSection]}
              </pre>
            </div>
          </div>

          {/* Chat */}
          <div className="w-full md:w-80 lg:w-96 border-l border-slate-100 flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Testing Assistant</div>
                  <div className="text-[9px] text-slate-400">claude-sonnet-4-6</div>
                </div>
                <div className="ml-auto flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  ONLINE
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 1 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-3">
                    Pilih jenis app kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleSend(t.prompt)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left group"
                    >
                      <span className="text-xl flex-shrink-0">{t.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-700 group-hover:text-indigo-700">{t.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-400 flex-shrink-0 ml-auto group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[9px] text-slate-400 font-medium">atau ketik sendiri</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "ai" && (
                    <div className="w-6 h-6 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-indigo-600" />
                    </div>
                  )}
                  <div className={`max-w-[88%] p-3 text-xs leading-relaxed ${msg.role === "user" ? "chat-user" : "chat-ai rounded-2xl"}`}>
                    {msg.content.split("\n").map((line, j) => (
                      <span key={j}>
                        {line.startsWith("- ") ? (
                          <span className="flex items-start gap-1.5 my-0.5">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-400 flex-shrink-0" />
                            {line.slice(2)}
                          </span>
                        ) : line}
                        {j < msg.content.split("\n").length - 1 && <br />}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="w-6 h-6 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot className="w-3 h-3 text-indigo-600" />
                  </div>
                  <div className="chat-ai p-3 rounded-2xl">
                    <div className="flex gap-1.5">
                      {[0, 150, 300].map((d) => (
                        <span key={d} className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-white">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ceritakan kebutuhan testing kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-indigo-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
              <p className="text-[9px] text-slate-400 mt-2 text-center font-medium">
                Powered by Claude claude-sonnet-4-6
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
