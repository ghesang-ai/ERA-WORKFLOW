"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Server, ChevronRight, Send, Database, Shield, Zap, Key, Bot, Code2, Lightbulb, ArrowRight, Sparkles, GitBranch } from "lucide-react";

const backendSections = [
  { id: "schema", label: "Database Schema", icon: Database },
  { id: "api", label: "API Routes", icon: Code2 },
  { id: "auth", label: "Authentication", icon: Key },
  { id: "ai-agent", label: "AI Agent", icon: Bot },
  { id: "business", label: "Business Logic", icon: GitBranch },
  { id: "security", label: "Security", icon: Shield },
  { id: "performance", label: "Performance", icon: Zap },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🖥️",
    desc: "Schema & API untuk web dashboard dengan analytics",
    prompt: "Buatkan Prisma schema dan API routes Next.js untuk web dashboard analytics. Butuh tabel: users, projects, events (tracking), dan reports. Sertakan auth dengan NextAuth dan query untuk aggregate data chart.",
  },
  {
    label: "Productivity",
    emoji: "⚡",
    desc: "Backend untuk task management & team collaboration",
    prompt: "Buatkan backend lengkap untuk productivity app: Prisma schema (users, workspaces, tasks, comments), API routes CRUD untuk tasks, authentication dengan NextAuth, dan AI agent yang bisa auto-prioritize tasks menggunakan Claude API.",
  },
  {
    label: "Cost Saving",
    emoji: "💰",
    desc: "API untuk tracking expense dan budget management",
    prompt: "Buatkan backend untuk cost tracking app: Prisma schema (users, budgets, expenses, categories), API routes untuk expense CRUD dan budget analytics, serta AI agent yang bisa analisis pola pengeluaran dan kasih rekomendasi penghematan.",
  },
];

const sampleBackend: Record<string, string> = {
  schema: `## Prisma Schema

\`\`\`prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  avatar    String?
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  projects  Project[]
  tasks     Task[]    @relation("assignee")
  sessions  Session[]

  @@index([email])
}

enum Role {
  ADMIN
  USER
}

model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  status      ProjectStatus @default(ACTIVE)
  ownerId     String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  owner    User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  tasks    Task[]
  insights AiInsight[]

  @@index([ownerId])
}

enum ProjectStatus {
  ACTIVE
  ARCHIVED
  COMPLETED
}

model Task {
  id          String     @id @default(cuid())
  title       String
  description String?
  status      TaskStatus @default(TODO)
  priority    Priority   @default(MEDIUM)
  dueDate     DateTime?
  projectId   String
  assigneeId  String?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  project  Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  assignee User?   @relation("assignee", fields: [assigneeId], references: [id])

  @@index([projectId, status])
  @@index([assigneeId])
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

model AiInsight {
  id          String   @id @default(cuid())
  projectId   String
  type        String
  content     String   @db.Text
  generatedAt DateTime @default(now())

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId])
}
\`\`\`

**Setup:**
\`\`\`bash
npx prisma migrate dev --name init
npx prisma generate
\`\`\``,

  api: `## API Routes — Tasks CRUD

\`\`\`ts
// app/api/tasks/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().datetime().optional(),
  projectId: z.string().cuid(),
  assigneeId: z.string().cuid().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page") ?? 1);
  const limit = 20;

  const tasks = await prisma.task.findMany({
    where: {
      ...(projectId ? { projectId } : {}),
      ...(status ? { status: status as never } : {}),
    },
    include: { assignee: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const task = await prisma.task.create({ data: parsed.data });
  return NextResponse.json({ task }, { status: 201 });
}
\`\`\`

\`\`\`ts
// app/api/tasks/[id]/route.ts
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const task = await prisma.task.update({
    where: { id: params.id },
    data: body,
  });
  return NextResponse.json({ task });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
\`\`\``,

  auth: `## NextAuth Setup

\`\`\`ts
// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    session({ session, user }) {
      if (session.user) session.user.id = user.id;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
\`\`\`

## Middleware — Protected Routes

\`\`\`ts
// middleware.ts
import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/tasks/:path*", "/api/projects/:path*"],
};
\`\`\`

## Prisma Client Singleton

\`\`\`ts
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error"] : ["error"],
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
\`\`\``,

  "ai-agent": `## Claude AI Agent dengan Tool Use

\`\`\`ts
// app/api/ai/agent/route.ts
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/prisma";

const client = new Anthropic();

const tools: Anthropic.Tool[] = [
  {
    name: "get_tasks",
    description: "Ambil semua task dalam sebuah project",
    input_schema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "ID project" },
        status: { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"] },
      },
      required: ["projectId"],
    },
  },
  {
    name: "update_task_priority",
    description: "Update prioritas task",
    input_schema: {
      type: "object",
      properties: {
        taskId: { type: "string" },
        priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] },
        reason: { type: "string" },
      },
      required: ["taskId", "priority"],
    },
  },
  {
    name: "create_insight",
    description: "Simpan insight AI ke database",
    input_schema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        type: { type: "string" },
        content: { type: "string" },
      },
      required: ["projectId", "type", "content"],
    },
  },
];

async function executeTool(name: string, input: Record<string, string>) {
  if (name === "get_tasks") {
    return prisma.task.findMany({ where: { projectId: input.projectId, ...(input.status ? { status: input.status as never } : {}) } });
  }
  if (name === "update_task_priority") {
    return prisma.task.update({ where: { id: input.taskId }, data: { priority: input.priority as never } });
  }
  if (name === "create_insight") {
    return prisma.aIInsight.create({ data: { projectId: input.projectId, type: input.type, content: input.content } });
  }
}

export async function POST(req: Request) {
  const { projectId, userMessage } = await req.json();

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  // Agent loop
  while (true) {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: \`Kamu adalah Task Intelligence Agent untuk project ID: \${projectId}. Bantu user analisis dan optimasi task mereka.\`,
      tools,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "end_turn") {
      const text = response.content.find((b) => b.type === "text");
      return Response.json({ result: text?.text ?? "" });
    }

    // Proses tool calls
    const toolUses = response.content.filter((b) => b.type === "tool_use");
    const toolResults: Anthropic.ToolResultBlockParam[] = [];

    for (const toolUse of toolUses) {
      if (toolUse.type !== "tool_use") continue;
      const result = await executeTool(toolUse.name, toolUse.input as Record<string, string>);
      toolResults.push({ type: "tool_result", tool_use_id: toolUse.id, content: JSON.stringify(result) });
    }

    messages.push({ role: "user", content: toolResults });
  }
}
\`\`\``,

  business: `## Service Layer Pattern

\`\`\`ts
// services/taskService.ts
import { prisma } from "@/lib/prisma";
import { Priority, TaskStatus } from "@prisma/client";

export const taskService = {
  async getProjectTasks(projectId: string, filters?: { status?: TaskStatus }) {
    return prisma.task.findMany({
      where: { projectId, ...filters },
      include: { assignee: { select: { id: true, name: true, avatar: true } } },
      orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
    });
  },

  async createTask(data: {
    title: string;
    projectId: string;
    priority?: Priority;
    dueDate?: Date;
    assigneeId?: string;
  }) {
    return prisma.task.create({ data });
  },

  async bulkUpdateStatus(taskIds: string[], status: TaskStatus) {
    return prisma.task.updateMany({
      where: { id: { in: taskIds } },
      data: { status },
    });
  },

  async getOverdueTasks(projectId: string) {
    return prisma.task.findMany({
      where: {
        projectId,
        status: { not: "DONE" },
        dueDate: { lt: new Date() },
      },
    });
  },
};
\`\`\`

## Zod Validation Schemas

\`\`\`ts
// lib/validations.ts
import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(1, "Title wajib diisi").max(255),
  description: z.string().max(2000).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.coerce.date().min(new Date(), "Due date harus di masa depan").optional(),
  assigneeId: z.string().cuid().optional(),
});

export type TaskInput = z.infer<typeof taskSchema>;
\`\`\``,

  security: `## Rate Limiting

\`\`\`ts
// lib/rateLimit.ts
import { NextRequest, NextResponse } from "next/server";

const requests = new Map<string, { count: number; reset: number }>();

export function rateLimit(limit = 60, windowMs = 60_000) {
  return function (req: NextRequest) {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";
    const now = Date.now();
    const entry = requests.get(ip);

    if (!entry || now > entry.reset) {
      requests.set(ip, { count: 1, reset: now + windowMs });
      return null;
    }

    if (entry.count >= limit) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    entry.count++;
    return null;
  };
}
\`\`\`

## Environment Variables

\`\`\`bash
# .env.local
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="generate-dengan-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
ANTHROPIC_API_KEY="sk-ant-..."
\`\`\`

## Input Sanitization

\`\`\`ts
// Selalu parse input dengan Zod sebelum masuk ke DB
const parsed = taskSchema.safeParse(await req.json());
if (!parsed.success) {
  return NextResponse.json(
    { error: parsed.error.flatten().fieldErrors },
    { status: 400 }
  );
}
// Prisma otomatis prevent SQL injection — jangan pakai raw query kecuali perlu
\`\`\``,

  performance: `## Query Optimization

\`\`\`ts
// Gunakan select untuk ambil field yang diperlukan saja
const tasks = await prisma.task.findMany({
  where: { projectId },
  select: {
    id: true,
    title: true,
    status: true,
    priority: true,
    assignee: { select: { name: true, avatar: true } },
  },
});

// Pagination — jangan ambil semua data sekaligus
const [tasks, total] = await prisma.$transaction([
  prisma.task.findMany({ skip: (page - 1) * 20, take: 20, where }),
  prisma.task.count({ where }),
]);
\`\`\`

## Caching dengan unstable_cache (Next.js)

\`\`\`ts
import { unstable_cache } from "next/cache";

export const getCachedProjectStats = unstable_cache(
  async (projectId: string) => {
    return prisma.task.groupBy({
      by: ["status"],
      where: { projectId },
      _count: true,
    });
  },
  ["project-stats"],
  { revalidate: 60 } // cache 60 detik
);
\`\`\`

## Connection Pooling

\`\`\`bash
# Untuk production di Vercel — gunakan connection pooler Supabase
DATABASE_URL="postgresql://...pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://...supabase.com:5432/postgres"
\`\`\`

\`\`\`prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
\`\`\``,
};

export default function BackendPage() {
  const [activeSection, setActiveSection] = useState("schema");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu build backend yang solid — schema database, API routes, auth, sampai AI agent integration. Ceritakan kebutuhan backend kamu, atau pilih template di atas." },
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
      const res = await fetch("/api/backend/chat", {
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
          <div className="w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center flex-shrink-0">
            <Server className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-emerald-600 uppercase">Phase 03</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Backend</span>
              <span className="text-xs text-slate-400">— API & Database Generator</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.prompt)}
                title={t.desc}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 transition-all hover:-translate-y-px"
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
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Backend Sections</span>
            </div>
            {backendSections.map((section, i) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-r-2 ${
                    isActive
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  <span className={`text-[9px] font-black flex-shrink-0 ${isActive ? "text-emerald-400" : "text-slate-300"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-emerald-500" : "text-slate-400"}`} />
                  <span className={`text-xs font-semibold ${isActive ? "text-emerald-700" : "text-slate-600"}`}>
                    {section.label}
                  </span>
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto text-emerald-400" />}
                </button>
              );
            })}
            <div className="mx-3 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-emerald-500" />
                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-emerald-700 leading-relaxed">
                Mulai dari Schema — definisikan database dulu sebelum buat API routes.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                  BACKEND — {backendSections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {sampleBackend[activeSection]}
              </pre>
            </div>
          </div>

          {/* Chat */}
          <div className="w-full md:w-80 lg:w-96 border-l border-slate-100 flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Backend Assistant</div>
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
                    Pilih jenis backend kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleSend(t.prompt)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all text-left group"
                    >
                      <span className="text-xl flex-shrink-0">{t.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-700 group-hover:text-emerald-700">{t.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-400 flex-shrink-0 ml-auto group-hover:translate-x-0.5 transition-all" />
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
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-emerald-600" />
                    </div>
                  )}
                  <div className={`max-w-[88%] p-3 text-xs leading-relaxed ${msg.role === "user" ? "chat-user" : "chat-ai rounded-2xl"}`}>
                    {msg.content.split("\n").map((line, j) => (
                      <span key={j}>
                        {line.startsWith("- ") ? (
                          <span className="flex items-start gap-1.5 my-0.5">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-400 flex-shrink-0" />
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
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot className="w-3 h-3 text-emerald-600" />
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
                  placeholder="Ceritakan kebutuhan backend kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-emerald-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-all"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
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
