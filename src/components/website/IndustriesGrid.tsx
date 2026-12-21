'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
import { ArrowRight } from 'lucide-react';
import { IndustryIcon } from '@/components/website/IndustryIcon';

const ENTERPRISE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface IndustryCardItem {
  slug: string;
  name: string;
  description: string;
  iconName?: string | null;
  tagline?: string | null;
}

export function IndustriesGrid({
  industries,
  variant = 'light',
}: {
  industries: IndustryCardItem[];
  variant?: 'dark' | 'light';
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { once: true, amount: 0.06 });
  const prefersReduced = useReducedMotion();
  const isDark = variant === 'dark';
  const Heading = isDark ? 'h3' : 'h2';

  return (
    <div ref={gridRef} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {industries.map((ind, idx) => (
        <motion.div
          key={ind.slug}
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
          animate={
            prefersReduced || isInView
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 24, scale: 0.96 }
          }
          whileHover={
            prefersReduced
              ? undefined
              : { y: -6, transition: { duration: 0.22, ease: ENTERPRISE_EASE } }
          }
          transition={{
            duration: 0.44,
            delay: prefersReduced ? 0 : Math.min(idx, 7) * 0.055,
            ease: ENTERPRISE_EASE,
          }}
          className="h-full"
        >
          <Link
            href={`/industries/${ind.slug}`}
            className={
              isDark
                ? 'group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-navy-dark/90 p-6 transition-colors duration-300 hover:border-brand-cyan/50 hover:bg-navy-dark hover:shadow-[0_18px_40px_-15px_rgba(8,169,219,0.25)]'
                : 'group relative flex h-full flex-col justify-between overflow-hidden enterprise-card enterprise-card-hover p-6 transition-colors duration-300 hover:border-brand-cyan/40'
            }
          >
            {/* Top gradient reveal line on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brand-cyan via-brand-royal to-brand-purple transition-transform duration-300 group-hover:scale-x-100"
            />

            <div>
              <div className="flex items-center justify-between gap-3">
                <motion.div
                  animate={
                    prefersReduced
                      ? undefined
                      : {
                          y: [0, -3, 0],
                        }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : {
                          duration: 3.4,
                          delay: idx * 0.3,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  className={
                    isDark
                      ? 'flex h-11 w-11 items-center justify-center rounded-xl border border-brand-cyan/20 bg-brand-cyan/15 text-brand-cyan transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-brand-cyan/25 group-hover:shadow-[0_0_20px_rgba(8,169,219,0.35)]'
                      : 'flex h-12 w-12 items-center justify-center rounded-xl border border-brand-cyan/20 bg-gradient-to-br from-brand-cyan/15 to-brand-purple/15 text-brand-royal transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:border-brand-cyan/40 group-hover:shadow-enterprise-sm'
                  }
                >
                  <IndustryIcon iconName={ind.iconName} className="h-5 w-5" />
                </motion.div>

                {!isDark && ind.tagline && (
                  <span className="rounded-full bg-surface-light px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-royal">
                    Sector
                  </span>
                )}
              </div>

              <Heading
                className={
                  isDark
                    ? 'mt-4 font-heading text-lg font-bold text-white transition-colors group-hover:text-brand-cyan'
                    : 'mt-4 font-heading text-xl font-bold text-ink-heading transition-colors group-hover:text-brand-royal'
                }
              >
                {ind.name}
              </Heading>
              <p
                className={
                  isDark
                    ? 'mt-2 text-sm text-slate-400 leading-relaxed'
                    : 'mt-2 text-sm text-ink-body leading-relaxed'
                }
              >
                {ind.description}
              </p>
            </div>

            <span
              className={
                isDark
                  ? 'mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-cyan/80 transition-colors group-hover:text-brand-cyan'
                  : 'mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-royal'
              }
            >
              Explore {ind.name}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
