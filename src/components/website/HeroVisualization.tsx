'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
import { Activity, Cloud, Layers, ShieldCheck, Smartphone, BarChart3, CheckCircle2 } from 'lucide-react';

export function HeroVisualization() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[580px]">
      {/* Subtle Ambient Glow */}
      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { opacity: [0.65, 1, 0.65], scale: [0.98, 1.03, 0.98] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-brand-cyan/25 via-brand-royal/20 to-brand-magenta/25 blur-2xl"
      />

      {/* Main Enterprise Control Tower Mockup */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        animate={
          prefersReduced
            ? { opacity: 1, y: 0 }
            : { opacity: 1, y: [0, -5, 0] }
        }
        transition={
          prefersReduced
            ? { duration: 0.3 }
            : {
                opacity: { duration: 0.55 },
                y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
              }
        }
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
              {!prefersReduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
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
                <motion.div
                  key={i}
                  initial={prefersReduced ? false : { scaleY: 0.25, opacity: 0.6 }}
                  animate={
                    prefersReduced
                      ? { scaleY: 1, opacity: 1 }
                      : { scaleY: [0.88, 1, 0.9, 1], opacity: 1 }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.3 }
                      : {
                          opacity: { duration: 0.4, delay: 0.1 + i * 0.05 },
                          scaleY: {
                            duration: 3.2,
                            delay: 0.2 + i * 0.18,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          },
                        }
                  }
                  style={{ height: `${height}%`, originY: 1 }}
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
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="rounded-xl border border-white/10 bg-navy-deep/90 p-3.5 transition-colors hover:border-brand-cyan/40"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Cloud className="h-4 w-4 text-brand-cyan" />
                Cloud Connectivity
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                PostgreSQL + Edge Functions + Signed Storage
              </p>
            </motion.div>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.32 }}
              className="rounded-xl border border-white/10 bg-navy-deep/90 p-3.5 transition-colors hover:border-brand-purple/40"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-brand-purple" />
                RBAC &amp; Audit Trail
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Role-verified transactions &amp; row-level isolation
              </p>
            </motion.div>
          </div>
        </div>

        {/* Bottom Capability Strip */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {[
            { icon: Layers, label: 'ERP & CRM Modules' },
            { icon: Smartphone, label: 'Web & Mobile Apps' },
            { icon: Activity, label: 'AI & Automation' },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.35 + idx * 0.08 }}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-brand-cyan/30 hover:bg-white/10"
            >
              <item.icon className="h-3.5 w-3.5 shrink-0 text-brand-cyan" />
              <span className="truncate">{item.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Floating Bottom Confirmation Card */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.45 }}
          className="mt-4 flex items-center justify-between rounded-xl border border-brand-cyan/25 bg-gradient-to-r from-brand-cyan/15 to-brand-purple/15 px-4 py-2.5 text-xs"
        >
          <span className="flex items-center gap-2 text-slate-100 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Custom Architecture • Scalable &amp; Production-Ready
          </span>
          <span className="font-semibold text-brand-cyan">India &amp; Global</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
