'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { saveBlogPostAction } from '@/actions/cms-settings';
import { slugify } from '@/lib/utils';

export function CmsBlogClient({
  posts,
}: {
  posts: Array<{ id: string; slug: string; title: string; excerpt: string; content_html: string; is_published: boolean }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ id: undefined as string | undefined, title: '', slug: '', excerpt: '', contentHtml: '', isPublished: true });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="brand" onClick={() => setForm({ id: undefined, title: '', slug: '', excerpt: '', contentHtml: '<p></p>', isPublished: true })}>
              <Plus className="h-4 w-4" /> New Article
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{form.id ? 'Edit Article' : 'Publish Blog Article'}</DialogTitle></DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveBlogPostAction(form);
                toast.success('Article saved');
                setOpen(false);
                router.refresh();
              }}
              className="space-y-3 mt-2"
            >
              <div className="space-y-1"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Slug *</Label><Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
              <div className="space-y-1"><Label>Excerpt *</Label><Textarea rows={2} required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} /></div>
              <div className="space-y-1"><Label>HTML Content *</Label><Textarea rows={6} required value={form.contentHtml} onChange={(e) => setForm({ ...form, contentHtml: e.target.value })} /></div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                Published
              </label>
              <Button type="submit" variant="brand" className="w-full">Save Article</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Slug</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {posts.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-semibold">{b.title}</td>
                <td className="px-4 py-3 font-mono text-xs">/blog/{b.slug}</td>
                <td className="px-4 py-3"><Badge variant={b.is_published ? 'success' : 'outline'}>{b.is_published ? 'Published' : 'Draft'}</Badge></td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Button size="sm" variant="ghost" onClick={() => { setForm({ id: b.id, title: b.title, slug: b.slug, excerpt: b.excerpt, contentHtml: b.content_html, isPublished: b.is_published }); setOpen(true); }}>Edit</Button>
                  <a href={`/blog/${b.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex text-brand-royal"><Eye className="h-4 w-4" /></a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
