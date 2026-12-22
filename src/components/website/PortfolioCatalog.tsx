'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface PortfolioCatalogItem {
  slug: string;
  title: string;
  subtitle: string;
  clientName: string;
  clientLogoUrl?: string | null;
  coverImageUrl?: string | null;
  industry: string;
  serviceCategory: string;
  summary: string;
  techStack: string[];
}

const ITEMS_PER_PAGE = 6;

export function PortfolioCatalog({ projects }: { projects: PortfolioCatalogItem[] }) {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const catalogTopRef = useRef<HTMLDivElement>(null);

  const industries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      counts.set(p.industry, (counts.get(p.industry) || 0) + 1);
    }
    return [
      { label: 'All', count: projects.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [projects]);

  const serviceCategories = useMemo(() => {
    return ['All', ...Array.from(new Set(projects.map((p) => p.serviceCategory).filter(Boolean)))];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedIndustry !== 'All' && p.industry !== selectedIndustry) return false;
      if (selectedCategory !== 'All' && p.serviceCategory !== selectedCategory) return false;
      if (q) {
        const haystack = [
          p.title,
          p.subtitle,
          p.clientName,
          p.industry,
          p.serviceCategory,
          p.summary,
          ...p.techStack,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedIndustry, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const hasActiveFilters =
    selectedIndustry !== 'All' || selectedCategory !== 'All' || searchQuery.trim() !== '';

  const handleIndustryChange = (industry: string) => {
    setSelectedIndustry(industry);
    setCurrentPage(1);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSelectedIndustry('All');
    setSelectedCategory('All');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
    catalogTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={catalogTopRef} className="space-y-8 scroll-mt-24">
      {/* Filter Toolbar */}
      <div className="enterprise-card bg-surface-light/70 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search & Category Select */}
          <div className="flex flex-1 flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-body/60" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by project, client, or tech (e.g. React, POS)..."
                aria-label="Search portfolio projects"
                className="h-10 w-full rounded-xl border border-surface-border bg-white pl-10 pr-4 text-sm text-ink-heading placeholder:text-ink-body/60 focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div className="relative min-w-[210px]">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-body/60" />
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Filter by service category"
                className="h-10 w-full appearance-none rounded-xl border border-surface-border bg-white pl-10 pr-8 text-sm font-medium text-ink-heading focus:border-brand-cyan focus:outline-none"
              >
                {serviceCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Service Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-ink-body">
            <span>
              <strong className="text-ink-heading">{filteredProjects.length}</strong>{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'} found
            </span>
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            )}
          </div>
        </div>

        {/* Industry Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-surface-border/70">
          {industries.map((ind) => {
            const active = selectedIndustry === ind.label;
            return (
              <button
                key={ind.label}
                type="button"
                onClick={() => handleIndustryChange(ind.label)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-brand-cta text-white shadow-xs'
                    : 'border border-surface-border bg-white text-ink-body hover:border-brand-cyan/50 hover:text-ink-heading'
                }`}
              >
                <span>{ind.label === 'All' ? 'All Industries' : ind.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-surface-light text-ink-body'
                  }`}
                >
                  {ind.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Portfolio Grid */}
      {paginatedProjects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginatedProjects.map((p, index) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="group enterprise-card enterprise-card-hover overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-surface-border bg-navy-deep">
                  <Image
                    src={p.coverImageUrl || `/og/project/${p.slug}`}
                    alt={p.title}
                    width={640}
                    height={360}
                    priority={index === 0}
                    sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 95vw"
                    unoptimized={Boolean(p.coverImageUrl && !/^\/(images|og)\//.test(p.coverImageUrl))}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {p.clientLogoUrl && (
                    <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 shadow-sm">
                      <Image
                        src={p.clientLogoUrl}
                        alt={p.clientName}
                        width={84}
                        height={28}
                        className="h-6 w-auto object-contain"
                      />
                    </div>
                  )}
                </div>
                <div className="p-7 pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="brand">{p.industry}</Badge>
                    <ArrowRight className="h-4 w-4 text-ink-body/40 group-hover:translate-x-1 group-hover:text-brand-cyan transition-transform" />
                  </div>
                  <h2 className="mt-3 font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                    {p.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-body leading-relaxed">{p.summary}</p>
                </div>
              </div>
              <div className="m-7 mt-6 pt-4 border-t border-surface-border flex flex-wrap gap-1.5">
                {p.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-surface-light px-2.5 py-0.5 text-xs font-medium text-ink-body"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="enterprise-card p-12 text-center space-y-3 bg-surface-light/40">
          <h3 className="font-heading text-lg font-bold text-ink-heading">
            No matching projects found
          </h3>
          <p className="text-sm text-ink-body">
            Try clearing your search keyword or selecting a different industry filter.
          </p>
          <div className="pt-2">
            <Button type="button" variant="brand" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" /> Clear Filters
            </Button>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-surface-border pt-8">
          <p className="text-sm text-ink-body">
            Showing <strong className="text-ink-heading">{startIndex + 1}</strong>–
            <strong className="text-ink-heading">
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredProjects.length)}
            </strong>{' '}
            of <strong className="text-ink-heading">{filteredProjects.length}</strong> projects
          </p>

          <nav aria-label="Portfolio pagination" className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage <= 1}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const page = idx + 1;
              const isCurrent = page === safePage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                    isCurrent
                      ? 'bg-brand-cta text-white shadow-xs'
                      : 'border border-surface-border bg-white text-ink-body hover:border-brand-cyan hover:text-ink-heading'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(safePage + 1)}
              disabled={safePage >= totalPages}
              className="gap-1"
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      )}
    </div>
  );
}
