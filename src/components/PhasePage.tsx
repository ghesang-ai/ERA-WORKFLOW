"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, ExternalLink, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";

interface Tool { name: string; desc: string; badge?: string; }
interface Step { title: string; desc: string; done?: boolean; }
interface Resource { title: string; desc: string; href: string; }

interface PhasePageProps {
  phaseNumber: number;
  title: string;
  subtitle: string;
  description: string;
  gradient: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  icon: React.ReactNode;
  tools: Tool[];
  steps: Step[];
  resources: Resource[];
  prevHref?: string;
  prevLabel?: string;
  nextHref?: string;
  nextLabel?: string;
}

export default function PhasePage({
  phaseNumber, title, subtitle, description,
  gradient, accentText, accentBg, accentBorder,
  icon, tools, steps, resources,
  prevHref, prevLabel, nextHref, nextLabel,
}: PhasePageProps) {
  const doneCount = steps.filter((s) => s.done).length;
  const progress = Math.round((doneCount / steps.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="pt-20 pb-20 px-6">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6 overflow-hidden relative">
            <div className={`absolute top-0 left-0 right-0 h-1 ${gradient}`} />
            <div className="flex items-start gap-5">
              <div className={`w-12 h-12 rounded-xl ${accentBg} border ${accentBorder} flex items-center justify-center flex-shrink-0`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-black tracking-widest uppercase ${accentText}`}>
                    Phase {String(phaseNumber).padStart(2, "0")}
                  </span>
                  <span className="w-px h-3 bg-slate-200" />
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{subtitle}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-1.5">{title}</h1>
                <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">{description}</p>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1.5 flex-shrink-0">
                <div className={`text-2xl font-black ${accentText}`}>{progress}%</div>
                <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${gradient} rounded-full transition-all duration-700`} style={{ width: `${progress}%` }} />
                </div>
                <div className="text-xs text-slate-400">{doneCount}/{steps.length} selesai</div>
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Steps + Resources */}
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Checklist Steps</h2>
                  <span className={`text-xs font-bold ${accentText}`}>{doneCount}/{steps.length} done</span>
                </div>
                <div className="space-y-2.5">
                  {steps.map((step, i) => (
                    <div key={i} className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                      step.done
                        ? "bg-emerald-50 border-emerald-200"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-white"
                    }`}>
                      {step.done
                        ? <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500 flex-shrink-0 mt-0.5" />
                        : <Circle className="w-[18px] h-[18px] text-slate-300 flex-shrink-0 mt-0.5" />
                      }
                      <div>
                        <div className={`text-sm font-semibold mb-0.5 ${step.done ? "text-emerald-700" : "text-slate-800"}`}>
                          {step.title}
                        </div>
                        <div className="text-xs text-slate-500 leading-relaxed">{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {resources.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Resources</h2>
                  <div className="space-y-1.5">
                    {resources.map((res, i) => (
                      <a key={i} href={res.href} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all group">
                        <div>
                          <div className="text-sm font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">{res.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{res.desc}</div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-400 flex-shrink-0 transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Recommended Tools</h2>
                <div className="space-y-2.5">
                  {tools.map((tool, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all">
                      <div className={`w-8 h-8 rounded-lg ${accentBg} border ${accentBorder} flex items-center justify-center flex-shrink-0 text-[10px] font-black ${accentText}`}>
                        {tool.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-xs font-bold text-slate-800">{tool.name}</span>
                          {tool.badge && (
                            <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black border ${accentBg} ${accentText} ${accentBorder}`}>
                              {tool.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{tool.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Navigation</h2>
                <div className="space-y-2">
                  {prevHref && (
                    <Link href={prevHref}
                      className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 p-2.5 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200">
                      <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{prevLabel}</span>
                    </Link>
                  )}
                  {nextHref && (
                    <Link href={nextHref}
                      className={`flex items-center justify-between gap-2 text-xs font-bold ${accentText} ${accentBg} border ${accentBorder} p-2.5 rounded-xl transition-all group hover:opacity-80`}>
                      <span>{nextLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  )}
                </div>
              </div>

              <Link href="/" className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-indigo-600 transition-colors font-medium">
                <Zap className="w-3.5 h-3.5" />
                Kembali ke ERA-WORKFLOW
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
