"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { FileText, ChevronRight, Send, Sparkles, BookOpen, Database, Code2, Users, Layers, Bot, Lightbulb, GitBranch, ArrowRight } from "lucide-react";

const prdSections = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "requirements", label: "Requirements", icon: FileText },
  { id: "features", label: "Core Features", icon: Sparkles },
  { id: "userflow", label: "User Flow", icon: Users },
  { id: "architecture", label: "Architecture", icon: Layers },
  { id: "database", label: "Database Schema", icon: Database },
  { id: "techstack", label: "Tech Stack", icon: Code2 },
  { id: "ai-agent", label: "AI Agent Design", icon: Bot },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🛒",
    desc: "Toko online / marketplace dengan AI recommendation",
    prompt: "Buat PRD untuk aplikasi e-commerce dengan fitur AI product recommendation dan smart search",
  },
  {
    label: "Productivity",
    emoji: "📊",
    desc: "Web app subscription dengan AI analytics",
    prompt: "Buat PRD untuk SaaS analytics dashboard dengan AI insights dan automated reporting",
  },
  {
    label: "Cost Saving",
    emoji: "📱",
    desc: "Aplikasi mobile dengan AI assistant",
    prompt: "Buat PRD untuk mobile app kesehatan dengan AI assistant dan personalized recommendations",
  },
];

const samplePRD: Record<string, string> = {
  overview: `## Overview

**Nama Project:** AI Task Manager Pro

AI Task Manager Pro adalah aplikasi web berbasis AI yang membantu individu dan tim mengelola task dan project secara lebih cerdas menggunakan AI Agent.

**Problem Statement:**
Banyak developer dan tim yang kesulitan mengorganisir task harian karena:
- Tidak ada prioritisasi otomatis
- Manual tracking yang menyita waktu
- Kurang insight tentang bottleneck productivity

**Vision:**
Menjadi project management tool yang paling intelligent — dimana AI memahami context pekerjaan dan secara proaktif membantu user mencapai goal-nya.`,

  requirements: `## Requirements

**Platform:** Web Application (Next.js) + Mobile PWA

**Target User:**
- Solo developer dan freelancer
- Tim kecil (2–10 orang)
- Project manager yang ingin insights berbasis data

**Non-Functional Requirements:**
- Response time < 2 detik
- Uptime 99.9%
- Support 1000+ concurrent users
- GDPR compliant`,

  features: `## Core Features

### 1. AI Task Prioritization
- Auto-sort task berdasarkan deadline, urgency, dan dependency
- Smart suggestions untuk task breakdown
- AI mendeteksi bottleneck dan memberikan rekomendasi

### 2. Natural Language Task Creation
- Buat task dengan bahasa natural
- AI parse intent dan set proper fields otomatis

### 3. Team AI Insights
- Weekly AI report untuk team performance
- Identify blocked team members
- Predict project completion date

### 4. AI Meeting Notes
- Transcribe meeting → generate action items otomatis
- Assign task ke team member yang relevan`,

  userflow: `## User Flow

Sign Up → Onboarding → Dashboard
     ↓
Create Project → Add Tasks (NL / manual)
     ↓
AI Prioritization → Sprint Planning → Execute
     ↓
Daily AI Summary → Review → Ship

**Key Screens:**
1. Landing Page → Sign Up/Login
2. Dashboard (overview semua project)
3. Project Board (Kanban + List view)
4. Task Detail (AI suggestions, comments)
5. AI Insights Page
6. Settings & Integrations`,

  architecture: `## Architecture

┌─────────────────────────────────┐
│       Next.js Frontend          │
│    (App Router + React 19)      │
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│       API Layer (tRPC)          │
│   Authentication (NextAuth)     │
└──────┬──────────────┬───────────┘
       │              │
┌──────▼─────┐  ┌─────▼──────────┐
│ PostgreSQL  │  │  AI Agent      │
│ (Supabase)  │  │  (Claude API)  │
└────────────┘  └────────────────┘

Pattern: Server-first, Edge Functions untuk real-time`,

  database: `## Database Schema

users (id, email, name, avatar_url, created_at)

projects (id, name, description, owner_id, status)

tasks (
  id, project_id, title, description,
  status, priority, assignee_id,
  due_date, ai_priority_score,
  created_at, updated_at
)

ai_insights (
  id, project_id, type, content, generated_at
)

project_members (project_id, user_id, role)`,

  techstack: `## Tech Stack

| Layer      | Technology              |
|------------|------------------------|
| Frontend   | Next.js 14 + TypeScript|
| Styling    | Tailwind CSS + shadcn  |
| Database   | PostgreSQL (Supabase)  |
| Auth       | NextAuth.js            |
| API        | tRPC                   |
| AI         | Claude API (Sonnet)    |
| Deployment | Vercel                 |
| Testing    | Vitest + Playwright    |`,

  "ai-agent": `## AI Agent Design

**Agent:** Task Intelligence Agent

**Capabilities:**
1. Task Parser — Ekstrak intent dari natural language
2. Priority Engine — Score task berdasarkan urgency × impact
3. Blocker Detector — Identify dependency yang blocking
4. Report Generator — Weekly insights dalam bahasa natural

**Tool Use:**
- get_tasks(project_id)
- update_priority(task_id, score)
- create_insight(project_id, type, content)
- send_notification(user_id, message)

**Model:** claude-sonnet-4-6
**Strategy:** System prompt berisi project context, tool use untuk backend calls`,
};

export default function PlanningPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu buat PRD untuk project AI Agent. Ceritakan ide project kamu, atau pilih template di atas." },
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
      const res = await fetch("/api/planning/chat", {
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

  const handleTemplate = (prompt: string) => {
    handleSend(prompt);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-14 h-screen flex flex-col">

        {/* Header */}
        <div className="border-b border-slate-100 bg-white px-5 py-3 flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-violet-100 border border-violet-200 flex items-center justify-center flex-shrink-0">
            <FileText className="w-3.5 h-3.5 text-violet-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-violet-600 uppercase">Phase 01</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Planning</span>
              <span className="text-xs text-slate-400">— PRD Generator</span>
            </div>
          </div>
          {/* Template quick-start buttons */}
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleTemplate(t.prompt)}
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
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PRD Sections</span>
            </div>
            {prdSections.map((section, i) => {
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
            <div className="mx-3 mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-amber-500" />
                <span className="text-[9px] font-black text-amber-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-amber-700 leading-relaxed">
                Mulai dari Overview — pastikan problem statement jelas sebelum lanjut ke Requirements.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <GitBranch className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                  PRD — {prdSections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {samplePRD[activeSection]}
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
                  <div className="text-xs font-bold text-slate-800">AI Planning Assistant</div>
                  <div className="text-[9px] text-slate-400">claude-sonnet-4-6</div>
                </div>
                <div className="ml-auto flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  ONLINE
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Template cards — hanya tampil saat belum ada percakapan */}
              {messages.length === 1 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-3">
                    Pilih jenis project kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleTemplate(t.prompt)}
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
                    <div className="w-6 h-6 rounded-lg bg-orange-100 border border-orange-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-orange-600" />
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
                <input value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ceritakan ide project kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-indigo-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all" />
                <button onClick={() => handleSend()} disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm">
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
