"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Layout, ChevronRight, Send, Sparkles, Palette, Monitor, Smartphone, Zap, Component, GitBranch, Bot, Lightbulb, ArrowRight } from "lucide-react";

const frontendSections = [
  { id: "components", label: "Components", icon: Component },
  { id: "layout", label: "Layout", icon: Layout },
  { id: "pages", label: "Pages", icon: Monitor },
  { id: "state", label: "State Management", icon: GitBranch },
  { id: "styling", label: "Styling & Theming", icon: Palette },
  { id: "responsive", label: "Responsive", icon: Smartphone },
  { id: "performance", label: "Performance", icon: Zap },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🖥️",
    desc: "Dashboard analytics dengan chart dan data table",
    prompt: "Buatkan komponen Dashboard utama dengan sidebar navigation, stats cards, chart area, dan recent activity table. Gunakan Next.js + Tailwind CSS. Tema warna biru/slate profesional.",
  },
  {
    label: "Productivity",
    emoji: "⚡",
    desc: "Aplikasi produktivitas dengan task & kanban board",
    prompt: "Buatkan komponen Kanban Board untuk productivity app. Ada kolom Todo, In Progress, Done. Setiap card punya title, priority badge, assignee avatar, dan due date. Gunakan Tailwind CSS dengan drag & drop UI.",
  },
  {
    label: "Cost Saving",
    emoji: "💰",
    desc: "UI untuk tracking penghematan dan expense",
    prompt: "Buatkan komponen Cost Tracker UI dengan expense list, summary cards (total spent, saved, budget), filter by category, dan monthly chart area. Clean dan minimalist dengan Tailwind CSS.",
  },
];

const sampleFrontend: Record<string, string> = {
  components: `## Button Component

\`\`\`tsx
// components/ui/Button.tsx
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, children, className, ...props }, ref) => {
    const base = "inline-flex items-center justify-center font-semibold rounded-xl transition-all disabled:opacity-50";
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
      secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
      ghost: "text-slate-600 hover:bg-slate-100",
      danger: "bg-red-600 text-white hover:bg-red-700",
    };
    const sizes = {
      sm: "text-xs px-3 py-1.5 gap-1.5",
      md: "text-sm px-4 py-2 gap-2",
      lg: "text-base px-6 py-3 gap-2.5",
    };

    return (
      <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} {...props}>
        {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
export { Button };
\`\`\`

**Tips:** Gunakan \`forwardRef\` agar bisa di-compose dengan library lain. Tambahkan \`loading\` state untuk UX yang lebih baik saat async action.`,

  layout: `## App Layout

\`\`\`tsx
// components/layout/AppLayout.tsx
import { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar — hidden di mobile */}
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
\`\`\`

\`\`\`tsx
// components/layout/Sidebar.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CheckSquare, BarChart2, Settings } from "lucide-react";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/tasks", icon: CheckSquare, label: "Tasks" },
  { href: "/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-56 bg-white border-r border-slate-100 flex flex-col py-4 hidden md:flex">
      <div className="px-4 mb-6">
        <span className="text-sm font-black text-slate-800">MyApp</span>
      </div>
      <nav className="flex-1 px-2 space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={\`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all \${
                active ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }\`}>
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
\`\`\``,

  pages: `## Dashboard Page

\`\`\`tsx
// app/dashboard/page.tsx
import { TrendingUp, Users, DollarSign, Activity } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import RecentActivity from "@/components/dashboard/RecentActivity";

const stats = [
  { label: "Total Revenue", value: "Rp 48.2jt", change: "+12%", icon: DollarSign, color: "blue" },
  { label: "Active Users", value: "2,340", change: "+8%", icon: Users, color: "emerald" },
  { label: "Conversion", value: "3.6%", change: "+2.1%", icon: TrendingUp, color: "violet" },
  { label: "Uptime", value: "99.9%", change: "stable", icon: Activity, color: "amber" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500">Selamat datang kembali!</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => <StatsCard key={s.label} {...s} />)}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5">
          <h2 className="text-sm font-bold text-slate-700 mb-4">Revenue Chart</h2>
          {/* Pasang recharts / Chart.js di sini */}
          <div className="h-48 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 text-sm">
            Chart Component
          </div>
        </div>
        <RecentActivity />
      </div>
    </div>
  );
}
\`\`\``,

  state: `## Zustand Store

\`\`\`tsx
// store/useAppStore.ts
import { create } from "zustand";

interface Task {
  id: string;
  title: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
}

interface AppStore {
  tasks: Task[];
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  tasks: [],
  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, { ...task, id: crypto.randomUUID() }],
  })),
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === id ? { ...t, ...updates } : t),
  })),
  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter((t) => t.id !== id),
  })),
}));
\`\`\`

## React Query untuk Server State

\`\`\`tsx
// hooks/useTasks.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: () => fetch("/api/tasks").then((r) => r.json()),
    staleTime: 30_000,
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      fetch(\`/api/tasks/\${id}\`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
\`\`\``,

  styling: `## Design Tokens (CSS Variables)

\`\`\`css
/* app/globals.css */
:root {
  --color-primary: 59 130 246;    /* blue-500 */
  --color-surface: 255 255 255;
  --color-bg: 248 250 252;        /* slate-50 */
  --color-border: 226 232 240;    /* slate-200 */
  --color-text: 15 23 42;         /* slate-900 */
  --color-muted: 100 116 139;     /* slate-500 */
  --radius: 0.75rem;
}

.dark {
  --color-surface: 15 23 42;
  --color-bg: 2 6 23;
  --color-border: 30 41 59;
  --color-text: 248 250 252;
  --color-muted: 148 163 184;
}
\`\`\`

## Tailwind Config Extension

\`\`\`ts
// tailwind.config.ts
export default {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--color-primary) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        bg: "rgb(var(--color-bg) / <alpha-value>)",
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
      },
    },
  },
};
\`\`\``,

  responsive: `## Responsive Component Pattern

\`\`\`tsx
// components/ResponsiveNav.tsx
"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function ResponsiveNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <span className="font-bold text-slate-800">Logo</span>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          <a href="/" className="text-sm text-slate-600 hover:text-slate-900">Home</a>
          <a href="/features" className="text-sm text-slate-600 hover:text-slate-900">Features</a>
          <a href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">Pricing</a>
          <button className="text-sm font-semibold px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
            Get Started
          </button>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-100 px-4 py-3 space-y-2 bg-white">
          <a href="/" className="block text-sm text-slate-600 py-2">Home</a>
          <a href="/features" className="block text-sm text-slate-600 py-2">Features</a>
          <a href="/pricing" className="block text-sm text-slate-600 py-2">Pricing</a>
        </div>
      )}
    </nav>
  );
}
\`\`\`

**Breakpoints Tailwind:**
- \`sm\` → 640px (ponsel landscape)
- \`md\` → 768px (tablet)
- \`lg\` → 1024px (laptop)
- \`xl\` → 1280px (desktop)`,

  performance: `## Image Optimization

\`\`\`tsx
import Image from "next/image";

// Selalu gunakan next/image — bukan <img>
<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority // untuk above-the-fold
  className="rounded-2xl object-cover"
/>
\`\`\`

## Lazy Loading Components

\`\`\`tsx
import dynamic from "next/dynamic";

// Chart berat → load hanya saat dibutuhkan
const HeavyChart = dynamic(() => import("@/components/HeavyChart"), {
  loading: () => <div className="h-48 bg-slate-100 rounded-xl animate-pulse" />,
  ssr: false,
});
\`\`\`

## Memoization

\`\`\`tsx
import { memo, useMemo, useCallback } from "react";

// Komponen yang props-nya jarang berubah
const TaskCard = memo(function TaskCard({ task }: { task: Task }) {
  return <div>{task.title}</div>;
});

// Kalkulasi berat
const sortedTasks = useMemo(
  () => tasks.sort((a, b) => a.priority - b.priority),
  [tasks]
);

// Callback yang diteruskan ke child
const handleDelete = useCallback((id: string) => {
  deleteTask(id);
}, [deleteTask]);
\`\`\`

**Target Lighthouse:** Performance ≥ 90, Accessibility ≥ 95, Best Practices 100`,
};

export default function FrontendPage() {
  const [activeSection, setActiveSection] = useState("components");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu build UI yang beautiful dengan Next.js + Tailwind. Ceritakan kebutuhan komponen atau halaman kamu, atau pilih template di atas." },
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
      const res = await fetch("/api/frontend/chat", {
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
          <div className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center flex-shrink-0">
            <Layout className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-blue-600 uppercase">Phase 02</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Frontend</span>
              <span className="text-xs text-slate-400">— UI Code Generator</span>
            </div>
          </div>
          {/* Quick start buttons */}
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.prompt)}
                title={t.desc}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 hover:border-blue-300 transition-all hover:-translate-y-px"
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
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Frontend Sections</span>
            </div>
            {frontendSections.map((section, i) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-r-2 ${
                    isActive
                      ? "bg-blue-50 border-blue-500 text-blue-700"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  <span className={`text-[9px] font-black flex-shrink-0 ${isActive ? "text-blue-400" : "text-slate-300"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-blue-500" : "text-slate-400"}`} />
                  <span className={`text-xs font-semibold ${isActive ? "text-blue-700" : "text-slate-600"}`}>
                    {section.label}
                  </span>
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto text-blue-400" />}
                </button>
              );
            })}
            <div className="mx-3 mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-blue-500" />
                <span className="text-[9px] font-black text-blue-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-blue-700 leading-relaxed">
                Mulai dari Components — bangun design system dulu sebelum buat halaman lengkap.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">
                  FRONTEND — {frontendSections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {sampleFrontend[activeSection]}
              </pre>
            </div>
          </div>

          {/* Chat */}
          <div className="w-full md:w-80 lg:w-96 border-l border-slate-100 flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Frontend Assistant</div>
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
                    Pilih jenis UI kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleSend(t.prompt)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all text-left group"
                    >
                      <span className="text-xl flex-shrink-0">{t.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-700 group-hover:text-blue-700">{t.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400 flex-shrink-0 ml-auto group-hover:translate-x-0.5 transition-all" />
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
                    <div className="w-6 h-6 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-blue-600" />
                    </div>
                  )}
                  <div className={`max-w-[88%] p-3 text-xs leading-relaxed ${msg.role === "user" ? "chat-user" : "chat-ai rounded-2xl"}`}>
                    {msg.content.split("\n").map((line, j) => (
                      <span key={j}>
                        {line.startsWith("- ") ? (
                          <span className="flex items-start gap-1.5 my-0.5">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-blue-400 flex-shrink-0" />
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
                  <div className="w-6 h-6 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot className="w-3 h-3 text-blue-600" />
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
                  placeholder="Ceritakan kebutuhan UI kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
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
