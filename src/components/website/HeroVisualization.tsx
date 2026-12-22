import React from 'react';
import { Activity, Cloud, Layers, ShieldCheck, Smartphone, BarChart3, CheckCircle2 } from 'lucide-react';

export function HeroVisualization() {

  return (
    <div className="relative mx-auto w-full max-w-[580px]">
      {/* Subtle Ambient Glow */}
      <div data-fx="glow"
        aria-hidden="true"
        className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-brand-cyan/25 via-brand-royal/20 to-brand-magenta/25 blur-2xl"
      />

      {/* Main Enterprise Control Tower Mockup */}
      <div data-fx="float"
        className="relative rounded-2xl border border-white/15 bg-navy-dark/95 p-5 shadow-enterprise-lg backdrop-blur-md text-white"
      >
        {/* Top Window Chrome */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-magenta" />
            <span className="h-2.5 w-2.5 rounded-full bg-brand-cyan" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs font-medium text-slate-300">
              Unbroken Enterprise Suite • Live Architecture
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Operational
          </span>
        </div>

        {/* Interactive Module Grid */}
        <div className="mt-4 grid grid-cols-12 gap-3.5">
          {/* Left Panel: Analytics Bar */}
          <div className="col-span-7 rounded-xl border border-white/10 bg-navy-deep/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-brand-cyan" />
                Operations &amp; Delivery Pipeline
              </span>
              <span className="text-[11px] text-brand-cyan font-semibold">Real-Time Sync</span>
            </div>
            <div className="mt-4 flex items-end gap-2 h-24">
              {[42, 65, 54, 78, 68, 92, 85].map((height, i) => (
                <div data-fx="bar"
                  key={i}
                  style={{ height: `${height}%`, transformOrigin: "bottom", animationDelay: `${i * 180}ms` }}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-brand-royal via-brand-cyan to-brand-purple/90"
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>CRM &amp; Quotes</span>
              <span>Invoicing</span>
              <span>Cloud Deploy</span>
            </div>
          </div>

          {/* Right Panel: Cloud & Security */}
          <div className="col-span-5 space-y-3">
            <div data-fx="pop"
              className="rounded-xl border border-white/10 bg-navy-deep/90 p-3.5 transition-colors hover:border-brand-cyan/40"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Cloud className="h-4 w-4 text-brand-cyan" />
                Cloud Connectivity
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                PostgreSQL + Edge Functions + Signed Storage
              </p>
            </div>
            <div data-fx="pop"
              className="rounded-xl border border-white/10 bg-navy-deep/90 p-3.5 transition-colors hover:border-brand-purple/40"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-brand-purple" />
                RBAC &amp; Audit Trail
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Role-verified transactions &amp; row-level isolation
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Capability Strip */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {[
            { icon: Layers, label: 'ERP & CRM Modules' },
            { icon: Smartphone, label: 'Web & Mobile Apps' },
            { icon: Activity, label: 'AI & Automation' },
          ].map((item, idx) => (
            <div data-fx="chip"
              style={{ animationDelay: `${idx * 80}ms` }}
              key={item.label}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-brand-cyan/30 hover:bg-white/10"
            >
              <item.icon className="h-3.5 w-3.5 shrink-0 text-brand-cyan" />
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Floating Bottom Confirmation Card */}
        <div data-fx="pop"
          className="mt-4 flex items-center justify-between rounded-xl border border-brand-cyan/25 bg-gradient-to-r from-brand-cyan/15 to-brand-purple/15 px-4 py-2.5 text-xs"
        >
          <span className="flex items-center gap-2 text-slate-100 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Custom Architecture • Scalable &amp; Production-Ready
          </span>
          <span className="font-semibold text-brand-cyan">India &amp; Global</span>
        </div>
      </div>
    </div>
  );
}
