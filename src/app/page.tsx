import Link from "next/link";
import { ArrowRight, Zap, GitBranch, Brain, Layers, Code2, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import WorkflowDiagram from "@/components/WorkflowDiagram";

const aiTools = [
  { name: "Claude Code", color: "bg-orange-50 border-orange-200 text-orange-700" },
  { name: "Codex", color: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  { name: "Stitch", color: "bg-blue-50 border-blue-200 text-blue-700" },
  { name: "TestSprite", color: "bg-violet-50 border-violet-200 text-violet-700" },
  { name: "v0.dev", color: "bg-slate-50 border-slate-200 text-slate-700" },
];

const stats = [
  { value: "6", label: "Phase Workflow" },
  { value: "30+", label: "Checklist Steps" },
  { value: "15+", label: "AI Tools" },
];

const features = [
  {
    icon: GitBranch,
    title: "Structured Workflow",
    desc: "6 fase terstruktur dari Planning hingga Testing. Tidak ada langkah yang terlewat dalam proses development.",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    border: "border-indigo-100",
  },
  {
    icon: Brain,
    title: "AI-First Approach",
    desc: "Claude Code, Codex, v0, TestSprite — setiap fase punya AI tools terbaik yang direkomendasikan.",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    border: "border-purple-100",
  },
  {
    icon: Layers,
    title: "Scalable Foundation",
    desc: "Mulai dari solo project, scale ke tim besar. Adaptable untuk semua tingkat kompleksitas project.",
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-600",
    border: "border-cyan-100",
  },
  {
    icon: Code2,
    title: "PRD Generator",
    desc: "Buat PRD lengkap dengan AI — Overview, Architecture, Database Schema, hingga AI Agent Design.",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    border: "border-emerald-100",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ── */}
      <section className="hero-bg hero-glow dot-pattern pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-full px-4 py-1.5 mb-8">
            <Star className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
            <span className="text-xs font-bold text-indigo-600">AI Agent Project Framework</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-tight mb-6">
            Build AI Projects
            <br />
            <span className="text-gradient">Structured & Fast</span>
          </h1>

          <p className="text-lg text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
            ERA-WORKFLOW adalah pondasi terstruktur untuk membangun project AI Agent —
            dari konsep hingga production dengan workflow yang clear.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
            <Link
              href="/planning"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all hover:-translate-y-0.5"
            >
              <Zap className="w-4 h-4" />
              Mulai dari Planning
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="#workflow"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border-2 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
            >
              Lihat Workflow
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-12 mb-10">
            {stats.map((s, i) => (
              <div key={s.label} className="text-center flex items-center gap-5">
                <div>
                  <div className="text-3xl font-black text-gradient">{s.value}</div>
                  <div className="text-xs text-slate-400 font-medium mt-0.5">{s.label}</div>
                </div>
                {i < stats.length - 1 && <div className="w-px h-8 bg-slate-200" />}
              </div>
            ))}
          </div>

          {/* AI Tools */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-400 font-medium mr-1">Powered by:</span>
            {aiTools.map((tool) => (
              <span
                key={tool.name}
                className={`inline-flex items-center border rounded-full px-3 py-1 text-xs font-semibold ${tool.color}`}
              >
                {tool.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Workflow ── */}
      <section id="workflow" className="py-20 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">The Framework</p>
              <h2 className="text-3xl font-black text-slate-900">
                ERA-<span className="text-gradient">WORKFLOW</span>
              </h2>
              <p className="text-slate-500 text-sm mt-1.5">
                6 fase terhubung — dari ide menjadi product di production
              </p>
            </div>
            <Link
              href="/planning"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Mulai Phase 1 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <WorkflowDiagram />
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Why ERA-WORKFLOW</p>
            <h2 className="text-3xl font-black text-slate-900">
              Dirancang untuk <span className="text-gradient">AI Developer</span>
            </h2>
            <p className="text-slate-500 mt-3 max-w-md mx-auto">
              Framework yang mempercepat development project AI Agent dari awal hingga production.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className={`card-clean rounded-2xl p-6 border ${feat.border}`}>
                  <div className={`w-10 h-10 ${feat.iconBg} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${feat.iconColor}`} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 bg-slate-50 border-t border-slate-100">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-12 shadow-2xl shadow-indigo-200">
            <div className="inline-flex items-center gap-1.5 bg-white/15 rounded-full px-3.5 py-1.5 text-xs font-bold text-white mb-5">
              <Star className="w-3 h-3 fill-white" />
              Ready to Build?
            </div>
            <h2 className="text-3xl font-black text-white mb-4">
              Mulai project AI Agent kamu sekarang
            </h2>
            <p className="text-indigo-200 text-sm mb-8 max-w-md mx-auto leading-relaxed">
              Buat PRD terstruktur dan mulai build dengan framework yang sudah teruji.
            </p>
            <Link
              href="/planning"
              className="inline-flex items-center gap-2.5 bg-white text-indigo-700 font-bold text-sm px-8 py-3.5 rounded-xl transition-all hover:bg-indigo-50 shadow-lg hover:-translate-y-0.5 border border-white/20"
            >
              <Zap className="w-4 h-4" />
              Buat PRD Sekarang
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 py-8 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-bold text-slate-700">ERA-WORKFLOW</span>
          </div>
          <p className="text-xs text-slate-400">
            AI Agent Project Framework · Built with Next.js · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
