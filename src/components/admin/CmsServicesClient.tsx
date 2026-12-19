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
import { saveServiceCmsAction, toggleServicePublishAction } from '@/actions/cms-settings';
import { slugify } from '@/lib/utils';

export function CmsServicesClient({
  services,
}: {
  services: Array<{ id: string; slug: string; title: string; tagline: string | null; description: string; category: string | null; is_published: boolean }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    id: undefined as string | undefined,
    title: '',
    slug: '',
    tagline: '',
    description: '',
    category: 'Software Engineering',
    isPublished: false,
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              variant="brand"
              onClick={() =>
                setForm({ id: undefined, title: '', slug: '', tagline: '', description: '', category: 'Software Engineering', isPublished: false })
              }
            >
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{form.id ? 'Edit Service' : 'New Service'}</DialogTitle></DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveServiceCmsAction(form);
                toast.success('Service saved');
                setOpen(false);
                router.refresh();
              }}
              className="space-y-3 mt-2"
            >
              <div className="space-y-1"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} /></div>
              <div className="space-y-1"><Label>URL Slug *</Label><Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
              <div className="space-y-1"><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div className="space-y-1"><Label>Tagline</Label><Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
              <div className="space-y-1"><Label>Description *</Label><Textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                Published on Website
              </label>
              <Button type="submit" variant="brand" className="w-full">Save Service</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Service</th>
              <th className="px-4 py-3 text-left">Slug</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {services.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-semibold">{s.title}</td>
                <td className="px-4 py-3 font-mono text-xs text-ink-body">/services/{s.slug}</td>
                <td className="px-4 py-3 text-xs">{s.category}</td>
                <td className="px-4 py-3">
                  <Badge variant={s.is_published ? 'success' : 'outline'}>
                    {s.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await toggleServicePublishAction(s.id, !s.is_published);
                      toast.success(s.is_published ? 'Moved to draft' : 'Published');
                      router.refresh();
                    }}
                  >
                    {s.is_published ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setForm({
                        id: s.id,
                        title: s.title,
                        slug: s.slug,
                        tagline: s.tagline || '',
                        description: s.description,
                        category: s.category || 'Software Engineering',
                        isPublished: s.is_published,
                      });
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <a href={`/services/${s.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 text-brand-royal">
                    <Eye className="h-4 w-4" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
