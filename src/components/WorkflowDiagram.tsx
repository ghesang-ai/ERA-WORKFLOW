"use client";

import Link from "next/link";
import { FileText, Layout, Server, Link2, Rocket, TestTube2, ArrowRight } from "lucide-react";

const phases = [
  {
    id: 1, name: "Planning", subtitle: "PRD", href: "/planning",
    icon: FileText,
    gradient: "from-violet-500 to-purple-600",
    light: "bg-violet-50 border-violet-200",
    text: "text-violet-600",
    bar: "bg-gradient-to-r from-violet-500 to-purple-500",
    items: ["PRD", "User Flow", "Tech Stack"],
  },
  {
    id: 2, name: "Frontend", subtitle: "UI/UX Dev", href: "/frontend",
    icon: Layout,
    gradient: "from-blue-500 to-cyan-500",
    light: "bg-blue-50 border-blue-200",
    text: "text-blue-600",
    bar: "bg-gradient-to-r from-blue-500 to-cyan-500",
    items: ["UI Design", "Next.js", "React"],
  },
  {
    id: 3, name: "Backend", subtitle: "API Layer", href: "/backend",
    icon: Server,
    gradient: "from-emerald-500 to-teal-500",
    light: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-600",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    items: ["Database", "API", "Auth"],
  },
  {
    id: 4, name: "Integration", subtitle: "Connect", href: "/integration",
    icon: Link2,
    gradient: "from-orange-500 to-amber-500",
    light: "bg-orange-50 border-orange-200",
    text: "text-orange-600",
    bar: "bg-gradient-to-r from-orange-500 to-amber-500",
    items: ["API Connect", "AI Agent", "E2E"],
  },
  {
    id: 5, name: "Deploy", subtitle: "Production", href: "/deploy",
    icon: Rocket,
    gradient: "from-rose-500 to-pink-500",
    light: "bg-rose-50 border-rose-200",
    text: "text-rose-600",
    bar: "bg-gradient-to-r from-rose-500 to-pink-500",
    items: ["Vercel", "CI/CD", "Monitor"],
  },
  {
    id: 6, name: "Testing", subtitle: "QA", href: "/testing",
    icon: TestTube2,
    gradient: "from-indigo-500 to-violet-500",
    light: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-600",
    bar: "bg-gradient-to-r from-indigo-500 to-violet-500",
    items: ["Unit", "E2E", "AI Test"],
  },
];

export default function WorkflowDiagram() {
  return (
    <div className="w-full">
      {/* Desktop */}
      <div className="hidden lg:flex items-stretch gap-0 w-full">
        {phases.map((phase, index) => {
          const Icon = phase.icon;
          return (
            <div key={phase.id} className="flex items-center flex-1 min-w-0">
              <Link
                href={phase.href}
                className="flex-1 card-phase rounded-xl overflow-hidden group cursor-pointer"
              >
                {/* Top color bar */}
                <div className={`h-1 ${phase.bar} relative overflow-hidden phase-bar-shine`} />

                <div className="p-4">
                  {/* Number */}
                  <div className={`text-[9px] font-black tracking-[0.15em] uppercase ${phase.text} mb-3 opacity-60`}>
                    {String(phase.id).padStart(2, "0")}
                  </div>

                  {/* Icon */}
                  <div className={`w-9 h-9 rounded-xl ${phase.light} border flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-4.5 h-4.5 ${phase.text}`} size={18} />
                  </div>

                  {/* Label */}
                  <div className="font-bold text-slate-800 text-sm mb-0.5">{phase.name}</div>
                  <div className={`text-[10px] font-semibold ${phase.text} mb-3 opacity-70`}>{phase.subtitle}</div>

                  {/* Items */}
                  <ul className="space-y-1">
                    {phase.items.map((item) => (
                      <li key={item} className="flex items-center gap-1.5 text-[10px] text-slate-500">
                        <span className={`w-1 h-1 rounded-full ${phase.bar}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>

              {index < phases.length - 1 && (
                <div className="flex items-center px-1.5 flex-shrink-0">
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile */}
      <div className="lg:hidden grid grid-cols-2 sm:grid-cols-3 gap-3">
        {phases.map((phase) => {
          const Icon = phase.icon;
          return (
            <Link key={phase.id} href={phase.href} className="card-phase rounded-xl overflow-hidden group">
              <div className={`h-1 ${phase.bar}`} />
              <div className="p-4">
                <div className={`text-[9px] font-black tracking-widest uppercase ${phase.text} mb-2 opacity-60`}>
                  {String(phase.id).padStart(2, "0")}
                </div>
                <div className={`w-8 h-8 rounded-lg ${phase.light} border flex items-center justify-center mb-2`}>
                  <Icon className={`w-4 h-4 ${phase.text}`} />
                </div>
                <div className="font-bold text-slate-800 text-sm">{phase.name}</div>
                <div className={`text-[10px] ${phase.text} opacity-70`}>{phase.subtitle}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export { phases };
