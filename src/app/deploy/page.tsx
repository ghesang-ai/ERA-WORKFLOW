"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Rocket, ChevronRight, Send, Bot, Lightbulb, ArrowRight, Sparkles, Settings2, Database, GitBranch, Globe, Activity, ShieldCheck, Zap } from "lucide-react";

const deploySections = [
  { id: "env", label: "Environment Setup", icon: Settings2 },
  { id: "vercel", label: "Vercel Deploy", icon: Rocket },
  { id: "database", label: "Database Production", icon: Database },
  { id: "cicd", label: "CI/CD Pipeline", icon: GitBranch },
  { id: "domain", label: "Domain & DNS", icon: Globe },
  { id: "monitoring", label: "Monitoring", icon: Activity },
  { id: "security", label: "Performance & Security", icon: ShieldCheck },
];

const promptTemplates = [
  {
    label: "Dashboard/Web",
    emoji: "🖥️",
    desc: "Deploy dashboard analytics ke Vercel production",
    prompt: "Bantu saya deploy web dashboard analytics ke Vercel production. Butuh setup env vars (DATABASE_URL, NEXTAUTH_SECRET, ANTHROPIC_API_KEY), GitHub Actions CI/CD, custom domain, dan monitoring dengan Sentry + Vercel Analytics.",
  },
  {
    label: "Productivity",
    emoji: "⚡",
    desc: "Deploy productivity app dengan realtime & auth",
    prompt: "Bantu deploy productivity app ke production: Next.js di Vercel, Supabase production database dengan connection pooling, NextAuth setup, Supabase Realtime, dan GitHub Actions workflow untuk auto-deploy.",
  },
  {
    label: "Cost Saving",
    emoji: "💰",
    desc: "Deploy cost tracker dengan production checklist",
    prompt: "Bantu deploy cost tracking app ke production dengan full checklist: Vercel config, env vars, Prisma migrate production, custom domain DNS setup, Sentry error monitoring, dan security headers.",
  },
];

const sampleDeploy: Record<string, string> = {
  env: `## Environment Variables

\`\`\`bash
# .env.example — commit ini ke repo (tanpa nilai aslinya)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"

NEXTAUTH_SECRET="generate-dengan: openssl rand -base64 32"
NEXTAUTH_URL="https://yourdomain.com"

GOOGLE_CLIENT_ID="dari-google-console"
GOOGLE_CLIENT_SECRET="dari-google-console"

ANTHROPIC_API_KEY="sk-ant-..."

NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."

SENTRY_DSN="https://xxx@sentry.io/xxx"
\`\`\`

## Setup di Vercel

1. Buka **Vercel Dashboard → Project → Settings → Environment Variables**
2. Tambahkan setiap variable di atas untuk environment **Production**
3. Untuk Preview & Development, bisa set nilai yang berbeda

\`\`\`bash
# Atau via Vercel CLI
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_SECRET production
vercel env add ANTHROPIC_API_KEY production
\`\`\`

## Validasi Env di Startup

\`\`\`ts
// lib/env.ts — validasi saat server start
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
});

export const env = envSchema.parse(process.env);
\`\`\``,

  vercel: `## vercel.json Configuration

\`\`\`json
{
  "framework": "nextjs",
  "buildCommand": "prisma generate && next build",
  "functions": {
    "app/api/ai/**": {
      "maxDuration": 60
    },
    "app/api/**": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
\`\`\`

## Deploy via CLI

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Login dan link project
vercel login
vercel link

# Deploy ke production
vercel --prod

# Lihat logs
vercel logs --follow
\`\`\`

## next.config.ts untuk Production

\`\`\`ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  experimental: {
    serverActions: { allowedOrigins: ["yourdomain.com"] },
  },
};

export default nextConfig;
\`\`\``,

  database: `## Prisma Migrate Production

\`\`\`bash
# Jangan jalankan migrate dev di production!
# Gunakan migrate deploy

# 1. Generate Prisma client
npx prisma generate

# 2. Deploy migrations
npx prisma migrate deploy

# 3. Seed data awal (jika diperlukan)
npx prisma db seed
\`\`\`

## Tambahkan ke Build Command Vercel

\`\`\`bash
# Di Vercel → Settings → Build & Development Settings
# Build Command:
prisma generate && prisma migrate deploy && next build
\`\`\`

## Connection Pooling dengan Supabase

\`\`\`bash
# .env.production
# Gunakan port 6543 (pgBouncer) untuk DATABASE_URL
DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"

# Gunakan port 5432 (direct) untuk DIRECT_URL — untuk migrations
DIRECT_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"
\`\`\`

\`\`\`prisma
// schema.prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
\`\`\`

## Backup Otomatis

Supabase sudah include **daily backup** secara otomatis di plan Pro.
Untuk tambahan, bisa setup pg_dump via GitHub Actions weekly:

\`\`\`yaml
- name: Backup Database
  run: |
    pg_dump $DIRECT_URL > backup-$(date +%Y%m%d).sql
    # Upload ke S3 atau Supabase Storage
\`\`\``,

  cicd: `## GitHub Actions — Full CI/CD Pipeline

\`\`\`yaml
# .github/workflows/deploy.yml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci

      - name: Type Check
        run: npx tsc --noEmit

      - name: Lint
        run: npm run lint

      - name: Unit Tests
        run: npm test
        env:
          DATABASE_URL: \${{ secrets.DATABASE_URL }}

  deploy:
    needs: ci
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: \${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: \${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: \${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
\`\`\`

## Branch Protection Rules

Di GitHub → Settings → Branches → Add rule untuk \`main\`:
- ✅ Require status checks (ci job harus pass)
- ✅ Require pull request reviews (1 approval)
- ✅ Dismiss stale reviews
- ✅ Require branches up to date`,

  domain: `## Setup Custom Domain di Vercel

\`\`\`bash
# Via Vercel CLI
vercel domains add yourdomain.com
\`\`\`

Atau di **Vercel Dashboard → Project → Settings → Domains**

## DNS Records

Tambahkan di provider domain kamu (Namecheap, Cloudflare, GoDaddy):

\`\`\`
# Untuk root domain (yourdomain.com)
Type: A
Name: @
Value: 76.76.21.21   ← Vercel IP

# Untuk www
Type: CNAME
Name: www
Value: cname.vercel-dns.com

# Redirect www → non-www (atau sebaliknya)
# Vercel handle ini otomatis setelah domain verified
\`\`\`

## Verifikasi Domain

\`\`\`bash
# Cek DNS propagation (bisa butuh 24-48 jam)
dig yourdomain.com A
nslookup yourdomain.com

# Cek SSL certificate
curl -I https://yourdomain.com
\`\`\`

## Update NEXTAUTH_URL

Setelah domain aktif, update env var:
\`\`\`bash
NEXTAUTH_URL="https://yourdomain.com"
\`\`\`

Dan update **Authorized redirect URIs** di Google Console:
\`https://yourdomain.com/api/auth/callback/google\``,

  monitoring: `## Sentry Setup

\`\`\`bash
npx @sentry/wizard@latest -i nextjs
\`\`\`

\`\`\`ts
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1,        // 10% dari requests
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0, // 100% saat error
  environment: process.env.NODE_ENV,
});
\`\`\`

## Custom Error Tracking

\`\`\`ts
// Capture error manual
import * as Sentry from "@sentry/nextjs";

try {
  await riskyOperation();
} catch (error) {
  Sentry.captureException(error, {
    tags: { feature: "ai-agent" },
    user: { id: session.user.id },
  });
  throw error;
}
\`\`\`

## Uptime Monitoring

Gunakan **Better Uptime** atau **UptimeRobot** (gratis):
1. Daftar di uptimerobot.com
2. Add monitor → HTTP(s)
3. URL: \`https://yourdomain.com/api/health\`
4. Interval: setiap 5 menit
5. Alert ke email / Telegram

\`\`\`ts
// app/api/health/route.ts
export async function GET() {
  return Response.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
  });
}
\`\`\``,

  security: `## Security Headers (next.config.ts)

\`\`\`ts
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' blob: data: https:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.anthropic.com",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};
\`\`\`

## ISR — Incremental Static Regeneration

\`\`\`ts
// Untuk halaman yang datanya jarang berubah
export const revalidate = 3600; // revalidate setiap 1 jam

// Atau per-fetch
const data = await fetch("/api/stats", {
  next: { revalidate: 60 },
});
\`\`\`

## Production Checklist ✅

\`\`\`
□ Semua env vars sudah diset di Vercel
□ Database migration sudah dijalankan
□ Custom domain aktif + SSL verified
□ NEXTAUTH_URL updated ke domain production
□ Google OAuth redirect URI updated
□ Sentry DSN dikonfigurasi
□ Uptime monitoring aktif
□ GitHub Actions CI/CD berjalan
□ Preview deployments tested
□ Lighthouse score ≥ 90
□ Error tracking verified (lempar test error)
□ Rate limiting aktif di API routes
\`\`\``,
};

export default function DeployPage() {
  const [activeSection, setActiveSection] = useState("env");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Halo! Saya siap bantu kamu deploy ke production — setup Vercel, CI/CD pipeline, custom domain, monitoring, sampai security hardening. Ceritakan kebutuhan deployment kamu, atau pilih template di atas." },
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
      const res = await fetch("/api/deploy/chat", {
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
          <div className="w-7 h-7 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center flex-shrink-0">
            <Rocket className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-rose-600 uppercase">Phase 05</span>
              <span className="w-px h-3 bg-slate-200" />
              <span className="text-sm font-bold text-slate-800">Deploy</span>
              <span className="text-xs text-slate-400">— Production Deployment</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Start:</span>
            {promptTemplates.map((t) => (
              <button
                key={t.label}
                onClick={() => handleSend(t.prompt)}
                title={t.desc}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 hover:border-rose-300 transition-all hover:-translate-y-px"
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
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Deploy Sections</span>
            </div>
            {deploySections.map((section, i) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-r-2 ${
                    isActive
                      ? "bg-rose-50 border-rose-500 text-rose-700"
                      : "border-transparent text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  <span className={`text-[9px] font-black flex-shrink-0 ${isActive ? "text-rose-400" : "text-slate-300"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-rose-500" : "text-slate-400"}`} />
                  <span className={`text-xs font-semibold ${isActive ? "text-rose-700" : "text-slate-600"}`}>
                    {section.label}
                  </span>
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto text-rose-400" />}
                </button>
              );
            })}
            <div className="mx-3 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200">
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb className="w-3 h-3 text-rose-500" />
                <span className="text-[9px] font-black text-rose-600 uppercase tracking-wide">Tip</span>
              </div>
              <p className="text-[10px] text-rose-700 leading-relaxed">
                Setup env vars dan database migration dulu sebelum trigger deploy ke Vercel.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 hidden md:block bg-white">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">
                  DEPLOY — {deploySections.find((s) => s.id === activeSection)?.label}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 leading-[1.9] font-sans">
                {sampleDeploy[activeSection]}
              </pre>
            </div>
          </div>

          {/* Chat */}
          <div className="w-full md:w-80 lg:w-96 border-l border-slate-100 flex flex-col bg-slate-50">
            <div className="p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-rose-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Deploy Assistant</div>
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
                    Pilih jenis deployment kamu
                  </p>
                  {promptTemplates.map((t) => (
                    <button
                      key={t.label}
                      onClick={() => handleSend(t.prompt)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:bg-rose-50 transition-all text-left group"
                    >
                      <span className="text-xl flex-shrink-0">{t.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-700 group-hover:text-rose-700">{t.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-rose-400 flex-shrink-0 ml-auto group-hover:translate-x-0.5 transition-all" />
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
                    <div className="w-6 h-6 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                      <Bot className="w-3 h-3 text-rose-600" />
                    </div>
                  )}
                  <div className={`max-w-[88%] p-3 text-xs leading-relaxed ${msg.role === "user" ? "chat-user" : "chat-ai rounded-2xl"}`}>
                    {msg.content.split("\n").map((line, j) => (
                      <span key={j}>
                        {line.startsWith("- ") ? (
                          <span className="flex items-start gap-1.5 my-0.5">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-rose-400 flex-shrink-0" />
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
                  <div className="w-6 h-6 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center mr-2 flex-shrink-0">
                    <Bot className="w-3 h-3 text-rose-600" />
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
                  placeholder="Ceritakan kebutuhan deployment kamu..."
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-rose-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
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
