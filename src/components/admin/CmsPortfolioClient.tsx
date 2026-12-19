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
import { savePortfolioAction } from '@/actions/cms-settings';
import { slugify } from '@/lib/utils';

export function CmsPortfolioClient({
  items,
}: {
  items: Array<{ id: string; slug: string; title: string; client_name: string | null; industry: string | null; is_published: boolean }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', slug: '', clientName: '', industry: '', summary: '', isPublished: true });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" variant="brand"><Plus className="h-4 w-4" /> Add Project</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Portfolio Project</DialogTitle></DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await savePortfolioAction(form);
                toast.success('Portfolio project added');
                setOpen(false);
                router.refresh();
              }}
              className="space-y-3 mt-2"
            >
              <div className="space-y-1"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Client *</Label><Input required value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
                <div className="space-y-1"><Label>Industry *</Label><Input required value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Summary *</Label><Textarea rows={3} required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
              <Button type="submit" variant="brand" className="w-full">Save Portfolio Project</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Project</th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Industry</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">{p.title}</td>
                <td className="px-4 py-3 text-xs">{p.client_name}</td>
                <td className="px-4 py-3 text-xs">{p.industry}</td>
                <td className="px-4 py-3"><Badge variant={p.is_published ? 'success' : 'outline'}>{p.is_published ? 'Published' : 'Draft'}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex text-brand-royal"><Eye className="h-4 w-4" /></a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
