'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  deletePortfolioAction,
  savePortfolioAction,
  togglePortfolioPublishAction,
} from '@/actions/cms-settings';
import { slugify } from '@/lib/utils';

export interface AdminPortfolioItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  client_name: string | null;
  industry: string | null;
  service_category: string | null;
  summary: string;
  challenge: string | null;
  solution: string | null;
  architecture_notes: string | null;
  deliverables: string[] | null;
  tech_stack: string[] | null;
  cover_image_url: string | null;
  live_url: string | null;
  sort_order: number | null;
  is_featured: boolean;
  is_published: boolean;
  meta_title: string | null;
  meta_description: string | null;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  title: '',
  slug: '',
  subtitle: '',
  clientName: '',
  industry: '',
  serviceCategory: '',
  summary: '',
  challenge: '',
  solution: '',
  architectureNotes: '',
  deliverablesText: '',
  techStackText: '',
  coverImageUrl: '',
  liveUrl: '',
  sortOrder: 0,
  isFeatured: false,
  isPublished: true,
  metaTitle: '',
  metaDescription: '',
};

export function CmsPortfolioClient({ items }: { items: AdminPortfolioItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((p) =>
      [p.title, p.client_name, p.industry, p.service_category, p.slug]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [items, search]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
    setOpen(true);
  };

  const openEdit = (p: AdminPortfolioItem) => {
    setForm({
      id: p.id,
      title: p.title || '',
      slug: p.slug || '',
      subtitle: p.subtitle || '',
      clientName: p.client_name || '',
      industry: p.industry || '',
      serviceCategory: p.service_category || '',
      summary: p.summary || '',
      challenge: p.challenge || '',
      solution: p.solution || '',
      architectureNotes: p.architecture_notes || '',
      deliverablesText: Array.isArray(p.deliverables) ? p.deliverables.join('\n') : '',
      techStackText: Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : '',
      coverImageUrl: p.cover_image_url || '',
      liveUrl: p.live_url || '',
      sortOrder: typeof p.sort_order === 'number' ? p.sort_order : 0,
      isFeatured: Boolean(p.is_featured),
      isPublished: Boolean(p.is_published),
      metaTitle: p.meta_title || '',
      metaDescription: p.meta_description || '',
    });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await savePortfolioAction({
        id: form.id,
        title: form.title,
        slug: form.slug || slugify(form.title),
        subtitle: form.subtitle,
        clientName: form.clientName,
        industry: form.industry,
        serviceCategory: form.serviceCategory,
        summary: form.summary,
        challenge: form.challenge,
        solution: form.solution,
        architectureNotes: form.architectureNotes,
        deliverables: form.deliverablesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        techStack: form.techStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        coverImageUrl: form.coverImageUrl,
        liveUrl: form.liveUrl,
        sortOrder: Number(form.sortOrder) || 0,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        metaTitle: form.metaTitle,
        metaDescription: form.metaDescription,
      });
      toast.success(form.id ? 'Portfolio & Case Study updated' : 'Portfolio project added');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-body/60" />
          <Input
            placeholder="Search projects by title, client, or industry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button size="sm" variant="brand" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Project
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {form.id ? 'Edit Portfolio Project & Case Study' : 'Add Portfolio Project'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Title *</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                      slug: form.id ? form.slug : slugify(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>URL Slug *</Label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Client Name *</Label>
                <Input
                  required
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Industry *</Label>
                <Input
                  required
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Service Category</Label>
                <Input
                  placeholder="e.g. Web & Mobile"
                  value={form.serviceCategory}
                  onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Subtitle</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Executive Summary *</Label>
              <Textarea
                rows={3}
                required
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Business Challenge</Label>
                <Textarea
                  rows={3}
                  value={form.challenge}
                  onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Delivered Solution</Label>
                <Textarea
                  rows={3}
                  value={form.solution}
                  onChange={(e) => setForm({ ...form, solution: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Architecture Notes</Label>
              <Textarea
                rows={2}
                value={form.architectureNotes}
                onChange={(e) => setForm({ ...form, architectureNotes: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Key Deliverables (one per line)</Label>
                <Textarea
                  rows={3}
                  value={form.deliverablesText}
                  onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Tech Stack (comma separated)</Label>
                <Textarea
                  rows={3}
                  placeholder="React, TypeScript, Supabase, PostgreSQL"
                  value={form.techStackText}
                  onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Cover Image URL</Label>
                <Input
                  placeholder="/images/projects/..."
                  value={form.coverImageUrl}
                  onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Live Website URL</Label>
                <Input
                  placeholder="https://..."
                  value={form.liveUrl}
                  onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-surface-border">
              <div className="space-y-1">
                <Label>SEO Meta Title</Label>
                <Input
                  value={form.metaTitle}
                  onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>SEO Meta Description</Label>
                <Input
                  value={form.metaDescription}
                  onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                Published on Website
              </label>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Featured on Homepage &amp; Portfolio
              </label>
            </div>

            <Button type="submit" variant="brand" disabled={saving} className="w-full">
              {saving ? 'Saving...' : form.id ? 'Update Project & Case Study' : 'Save Portfolio Project'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="enterprise-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Project</th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Industry</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-surface-light/40">
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink-heading">{p.title}</div>
                  <div className="text-[11px] text-ink-body">{p.service_category || p.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs">{p.client_name}</td>
                <td className="px-4 py-3 text-xs">{p.industry}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={p.is_published ? 'success' : 'outline'}>
                      {p.is_published ? 'Published' : 'Draft'}
                    </Badge>
                    {p.is_featured && (
                      <Badge variant="brand" className="gap-1">
                        <Star className="h-3 w-3" /> Featured
                      </Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(p)}
                      title="Edit Project & Case Study"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <button
                      type="button"
                      title={p.is_published ? 'Move to Draft' : 'Publish'}
                      onClick={async () => {
                        await togglePortfolioPublishAction(p.id, !p.is_published);
                        toast.success(p.is_published ? 'Moved to Draft' : 'Published');
                        router.refresh();
                      }}
                      className="rounded-lg border border-surface-border p-1.5 text-ink-body hover:bg-surface-light"
                    >
                      {p.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <a
                      href={`/projects/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View Public Case Study"
                      className="rounded-lg border border-surface-border p-1.5 text-brand-royal hover:bg-surface-light"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      title="Delete Project"
                      onClick={async () => {
                        if (!window.confirm(`Delete "${p.title}"?`)) return;
                        await deletePortfolioAction(p.id);
                        toast.success('Project deleted');
                        router.refresh();
                      }}
                      className="rounded-lg border border-surface-border p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
