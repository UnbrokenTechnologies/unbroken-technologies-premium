'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { saveJobOpeningAction } from '@/actions/operations';
import { slugify } from '@/lib/utils';

export function CareersAdminClient({
  jobs,
}: {
  jobs: Array<{ id: string; title: string; slug: string; department_name: string; location: string; status: string; is_published: boolean }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    departmentName: 'Engineering',
    location: 'Kolkata / Hybrid',
    employmentType: 'Full-time',
    summary: '',
    isPublished: true,
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="brand"><Plus className="h-4 w-4" /> Post Job Opening</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Job Opening</DialogTitle></DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveJobOpeningAction({ ...form, slug: form.slug || slugify(form.title) });
                toast.success('Job opening saved');
                setOpen(false);
                router.refresh();
              }}
              className="space-y-3 mt-2"
            >
              <div className="space-y-1"><Label>Role Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Department</Label><Input value={form.departmentName} onChange={(e) => setForm({ ...form, departmentName: e.target.value })} /></div>
                <div className="space-y-1"><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Summary *</Label><Textarea rows={3} required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                Publish immediately to /careers
              </label>
              <Button type="submit" variant="brand" className="w-full">Save Job Opening</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((j) => (
          <div key={j.id} className="enterprise-card p-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-bold">{j.title}</h3>
              <p className="text-xs text-ink-body">{j.department_name} • {j.location}</p>
            </div>
            <Badge variant={j.is_published ? 'success' : 'outline'}>{j.is_published ? 'Open' : 'Draft'}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
