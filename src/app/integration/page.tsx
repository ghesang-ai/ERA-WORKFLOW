"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Link2, ChevronRight, Send, Bot, Lightbulb, ArrowRight, Sparkles, Plug, ShieldCheck, Wifi, AlertTriangle, FileCode2, TestTube2, GitMerge } from "lucide-react";

const integrationSections = [
  { id: "api-connect", label: "API Connection", icon: Plug },
  { id: "auth-flow", label: "Auth Flow", icon: ShieldCheck },
  { id: "ai-integration", label: "AI Integration", icon: Bot },
  { id: "error-handling", label: "Error Handling", icon: AlertTriangle },
  { id: "realtime", label: "Real-time", icon: Wifi },
  { id: "forms", label: "Form Integration", icon: FileCode2 },
  { id: "testing", label: "Integration Testing", icon: TestTube2 },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🖥️",
    desc: "Integrasikan data fetching & charts ke dashboard",
    prompt: "Bantu saya integrasikan dashboard analytics: setup React Query untuk fetch data dari API /api/projects dan /api/tasks, tampilkan di chart dengan loading skeleton, dan handle error state dengan toast notification.",
  },
  {
    label: "Productivity",
    emoji: "⚡",
    desc: "Connect kanban board ke backend + AI agent",
    prompt: "Bantu integrasikan kanban board ke backend: React Query untuk CRUD tasks, optimistic update saat drag-drop, realtime update via Supabase, dan streaming response dari AI agent untuk auto-prioritize tasks.",
  },
  {
    label: "Cost Saving",
    emoji: "💰",
    desc: "Hubungkan form expense ke API + AI analysis",
    prompt: "Bantu integrasikan cost tracker: form tambah expense dengan react-hook-form + Zod validation, submit ke API, update list secara optimistic, dan trigger AI agent untuk analisis pola pengeluaran setelah data masuk.",
  },
];

const sampleIntegration: Record<string, string> = {
  "api-connect": `## React Query Setup

\`\`\`ts
// lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});
\`\`\`

\`\`\`tsx
// app/providers.tsx
"use client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function Providers({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
\`\`\`

## Type-safe API Client

\`\`\`ts
// lib/api.ts
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error ?? "Request failed");
  }
  return res.json();
}

export const api = {
  tasks: {
    list: (projectId: string) =>
      apiFetch<{ tasks: Task[] }>(\`/api/tasks?projectId=\${projectId}\`),
    create: (data: TaskInput) =>
      apiFetch<{ task: Task }>("/api/tasks", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Partial<TaskInput>) =>
      apiFetch<{ task: Task }>(\`/api/tasks/\${id}\`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) =>
      apiFetch(\`/api/tasks/\${id}\`, { method: "DELETE" }),
  },
};
\`\`\`

## Hooks

\`\`\`ts
// hooks/useTasks.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useTasks(projectId: string) {
  return useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => api.tasks.list(projectId),
    enabled: !!projectId,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.tasks.create,
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["tasks", vars.projectId] }),
  });
}
\`\`\``,

  "auth-flow": `## NextAuth Client Integration

\`\`\`tsx
// components/AuthGuard.tsx
"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return <>{children}</>;
}
\`\`\`

## Login Page

\`\`\`tsx
// app/login/page.tsx
"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 w-full max-w-sm shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 mb-1">Masuk</h1>
        <p className="text-sm text-slate-500 mb-6">Lanjutkan dengan akun Google kamu</p>
        <button onClick={handleGoogle} disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all text-sm font-semibold text-slate-700 disabled:opacity-50">
          {loading ? (
            <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>G</span>
          )}
          Masuk dengan Google
        </button>
      </div>
    </div>
  );
}
\`\`\`

## Session di Server Component

\`\`\`ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return <div>Halo, {session.user?.name}</div>;
}
\`\`\``,

  "ai-integration": `## Streaming AI Response di UI

\`\`\`tsx
// hooks/useAIStream.ts
"use client";
import { useState } from "react";

export function useAIStream(endpoint: string) {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (messages: { role: string; content: string }[]) => {
    setOutput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      if (!res.ok || !res.body) throw new Error("Stream error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      setLoading(false);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch (e) {
      setLoading(false);
      setError(e instanceof Error ? e.message : "Terjadi error");
    }
  };

  return { output, loading, error, run };
}
\`\`\`

## AI Chat Component

\`\`\`tsx
// components/AIChat.tsx
import { useAIStream } from "@/hooks/useAIStream";
import { useState } from "react";
import { Bot, Send } from "lucide-react";

export function AIChat({ endpoint }: { endpoint: string }) {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const { output, loading, run } = useAIStream(endpoint);

  const handleSend = async () => {
    if (!input.trim()) return;
    const newMsgs = [...messages, { role: "user", content: input }];
    setMessages(newMsgs);
    setInput("");
    await run(newMsgs);
    setMessages((prev) => [...prev, { role: "ai", content: output }]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className="inline-block px-3 py-2 rounded-xl text-sm bg-slate-100">
              {m.content}
            </span>
          </div>
        ))}
        {(loading || output) && (
          <div className="flex items-start gap-2">
            <Bot className="w-4 h-4 text-orange-500 mt-0.5" />
            <span className="text-sm text-slate-600">{loading ? "..." : output}</span>
          </div>
        )}
      </div>
      <div className="flex gap-2 p-4 border-t border-slate-100">
        <input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm"
          placeholder="Tanya AI..." />
        <button onClick={handleSend} disabled={loading}
          className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center">
          <Send className="w-3.5 h-3.5 text-white" />
        </button>
      </div>
    </div>
  );
}
\`\`\``,

  "error-handling": `## Error Boundary

\`\`\`tsx
// components/ErrorBoundary.tsx
"use client";
import { Component, ReactNode } from "react";

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error?: Error; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-center">
          <p className="text-sm font-semibold text-red-700">Terjadi kesalahan</p>
          <p className="text-xs text-red-500 mt-1">{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false })}
            className="mt-3 text-xs px-3 py-1.5 bg-red-600 text-white rounded-lg">
            Coba Lagi
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
\`\`\`

## Toast Notifications

\`\`\`tsx
// hooks/useToast.ts — atau gunakan library sonner
import { toast } from "sonner";

// Di mutation
const createTask = useMutation({
  mutationFn: api.tasks.create,
  onSuccess: () => toast.success("Task berhasil dibuat!"),
  onError: (e) => toast.error(e.message),
});
\`\`\`

## Skeleton Loading

\`\`\`tsx
// components/TaskSkeleton.tsx
export function TaskSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
      ))}
    </div>
  );
}

// Pakai di component
const { data, isLoading, isError } = useTasks(projectId);

if (isLoading) return <TaskSkeleton />;
if (isError) return <ErrorState />;
if (!data?.tasks.length) return <EmptyState />;
\`\`\`

## Retry dengan Exponential Backoff

\`\`\`ts
async function fetchWithRetry<T>(url: string, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await apiFetch<T>(url);
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise((r) => setTimeout(r, 2 ** i * 1000));
    }
  }
  throw new Error("Max retries reached");
}
\`\`\``,

  realtime: `## Supabase Realtime

\`\`\`ts
// hooks/useRealtimeTasks.ts
"use client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export function useRealtimeTasks(projectId: string) {
  const qc = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(\`tasks:\${projectId}\`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks", filter: \`project_id=eq.\${projectId}\` },
        () => {
          qc.invalidateQueries({ queryKey: ["tasks", projectId] });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [projectId, qc, supabase]);
}
\`\`\`

## Supabase Client Setup

\`\`\`ts
// lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
\`\`\`

## Optimistic Update

\`\`\`ts
const updateTask = useMutation({
  mutationFn: ({ id, data }: { id: string; data: Partial<Task> }) =>
    api.tasks.update(id, data),

  // Update UI dulu sebelum server konfirmasi
  onMutate: async ({ id, data }) => {
    await qc.cancelQueries({ queryKey: ["tasks", projectId] });
    const prev = qc.getQueryData(["tasks", projectId]);
    qc.setQueryData(["tasks", projectId], (old: { tasks: Task[] }) => ({
      tasks: old.tasks.map((t) => t.id === id ? { ...t, ...data } : t),
    }));
    return { prev };
  },

  // Rollback jika error
  onError: (_, __, ctx) => {
    qc.setQueryData(["tasks", projectId], ctx?.prev);
    toast.error("Gagal update task");
  },
});
\`\`\``,

  forms: `## react-hook-form + Zod

\`\`\`tsx
// components/TaskForm.tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateTask } from "@/hooks/useTasks";

const schema = z.object({
  title: z.string().min(1, "Title wajib diisi").max(255),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export function TaskForm({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "MEDIUM" },
  });
  const create = useCreateTask();

  const onSubmit = async (data: FormValues) => {
    await create.mutateAsync({ ...data, projectId });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <input {...register("title")}
          placeholder="Nama task..."
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-300" />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
      </div>

      <select {...register("priority")}
        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm">
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="URGENT">Urgent</option>
      </select>

      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onClose}
          className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl">
          Batal
        </button>
        <button type="submit" disabled={create.isPending}
          className="px-4 py-2 text-sm font-semibold bg-orange-500 text-white rounded-xl disabled:opacity-50">
          {create.isPending ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}
\`\`\``,

  testing: `## Playwright E2E Test

\`\`\`ts
// tests/e2e/tasks.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Task Management", () => {
  test.beforeEach(async ({ page }) => {
    // Login dulu
    await page.goto("/login");
    await page.getByRole("button", { name: /Google/i }).click();
    // ... handle OAuth mock
  });

  test("user bisa buat task baru", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /Tambah Task/i }).click();

    await page.getByPlaceholder("Nama task...").fill("Integrasi API payment");
    await page.getByRole("combobox").selectOption("HIGH");
    await page.getByRole("button", { name: /Simpan/i }).click();

    await expect(page.getByText("Integrasi API payment")).toBeVisible();
  });

  test("task muncul realtime di user lain", async ({ browser }) => {
    const ctx1 = await browser.newContext();
    const ctx2 = await browser.newContext();
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    await page1.goto("/dashboard");
    await page2.goto("/dashboard");

    // User 1 buat task
    await page1.getByRole("button", { name: /Tambah/i }).click();
    await page1.getByPlaceholder("Nama task...").fill("Realtime test");
    await page1.getByRole("button", { name: /Simpan/i }).click();

    // User 2 harus lihat task baru
    await expect(page2.getByText("Realtime test")).toBeVisible({ timeout: 5000 });
  });
});
\`\`\`

## Playwright Config

\`\`\`ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
\`\`\`

\`\`\`bash
# Jalankan E2E tests
npx playwright test
npx playwright test --ui   # Mode interaktif
\`\`\``,
};

export default function IntegrationPage() {
  const [activeSection, setActiveSection] = useState("api-connect");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu connect frontend dan backend — API integration, auth flow, AI streaming, error handling, sampai realtime. Ceritakan kebutuhan integrasi kamu, atau pilih template di atas." },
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
      const res = await fetch("/api/integration/chat", {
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
          <div className="w-7 h-7 rounded-lg bg-orange-100 border border-orange-200 flex items-center justify-center flex-shrink-0">
            <Link2 className="w-3.5 h-3.5 text-orange-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-orange-600 uppercase">Phase 04</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Integration</span>
              <span className="text-xs text-slate-400">— Connect Everything</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.prompt)}
                title={t.desc}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-orange-50 text-slate-600 hover:text-orange-700 border border-slate-200 hover:border-orange-300 transition-all hover:-translate-y-px"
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
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Integration Sections</span>
            </div>
            {integrationSections.map((section, i) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-r-2 ${
                    isActive
                      ? "bg-orange-50 border-orange-500 text-orange-700"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  <span className={`text-[9px] font-black flex-shrink-0 ${isActive ? "text-orange-400" : "text-slate-300"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-orange-500" : "text-slate-400"}`} />
                  <span className={`text-xs font-semibold ${isActive ? "text-orange-700" : "text-slate-600"}`}>
                    {section.label}
                  </span>
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto text-orange-400" />}
                </button>
              );
            })}
            <div className="mx-3 mt-4 p-3 rounded-xl bg-orange-50 border border-orange-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-orange-500" />
                <span className="text-[9px] font-black text-orange-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-orange-700 leading-relaxed">
                Mulai dari API Connection — pastikan data flow berjalan sebelum handle error & realtime.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <GitMerge className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                  INTEGRATION — {integrationSections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {sampleIntegration[activeSection]}
              </pre>
            </div>
          </div>

          {/* Chat */}
          <div className="w-full md:w-80 lg:w-96 border-l border-slate-100 flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-orange-100 border border-orange-200 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-orange-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Integration Assistant</div>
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
                    Pilih jenis integrasi kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleSend(t.prompt)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-orange-300 hover:bg-orange-50 transition-all text-left group"
                    >
                      <span className="text-xl flex-shrink-0">{t.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-700 group-hover:text-orange-700">{t.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-orange-400 flex-shrink-0 ml-auto group-hover:translate-x-0.5 transition-all" />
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
                    <div className="w-6 h-6 rounded-lg bg-orange-100 border border-orange-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-orange-600" />
                    </div>
                  )}
                  <div className={`max-w-[88%] p-3 text-xs leading-relaxed ${msg.role === "user" ? "chat-user" : "chat-ai rounded-2xl"}`}>
                    {msg.content.split("\n").map((line, j) => (
                      <span key={j}>
                        {line.startsWith("- ") ? (
                          <span className="flex items-start gap-1.5 my-0.5">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-orange-400 flex-shrink-0" />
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
                  <div className="w-6 h-6 rounded-lg bg-orange-100 border border-orange-200 flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot className="w-3 h-3 text-orange-600" />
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
                  placeholder="Ceritakan kebutuhan integrasi kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-orange-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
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
