'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { saveProjectAction } from '@/actions/operations';
import { formatINR } from '@/lib/utils';

export function ProjectsManager({
  projects,
  customers,
}: {
  projects: Array<{
    id: string;
    project_code: string;
    project_name: string;
    project_value: number;
    status: string;
    progress_percentage: number;
    expected_delivery_date: string | null;
    customers: { customer_name?: string; company_name?: string } | null;
  }>;
  customers: Array<{ id: string; customer_code: string; customer_name: string; company_name: string | null }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: '',
    projectName: '',
    projectValue: 0,
    startDate: new Date().toISOString().slice(0, 10),
    expectedDeliveryDate: new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10),
    technologyStack: 'Next.js, TypeScript, PostgreSQL',
    description: '',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = await saveProjectAction(form);
      toast.success('Project created');
      setOpen(false);
      router.push(`/admin/projects/${id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="brand"><Plus className="h-4 w-4" /> Create Project</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Delivery Project</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-3.5 mt-2">
              <div className="space-y-1">
                <Label>Customer *</Label>
                <select required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
                  <option value="">Select customer...</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.customer_code} — {c.company_name || c.customer_name}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Project Name *</Label><Input required value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1"><Label>Value (₹)</Label><Input type="number" value={form.projectValue} onChange={(e) => setForm({ ...form, projectValue: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
                <div className="space-y-1"><Label>Target Delivery</Label><Input type="date" value={form.expectedDeliveryDate} onChange={(e) => setForm({ ...form, expectedDeliveryDate: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Tech Stack (comma separated)</Label><Input value={form.technologyStack} onChange={(e) => setForm({ ...form, technologyStack: e.target.value })} /></div>
              <Button type="submit" variant="brand" className="w-full">Save Project</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link key={p.id} href={`/admin/projects/${p.id}`} className="enterprise-card enterprise-card-hover p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-royal">{p.project_code}</span>
              <Badge variant="brand">{p.status.replace(/_/g, ' ')}</Badge>
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-ink-heading">{p.project_name}</h2>
              <p className="text-xs text-ink-body">{p.customers?.company_name || p.customers?.customer_name}</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>Progress</span>
                <span className="font-bold">{p.progress_percentage}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-light overflow-hidden">
                <div className="h-full bg-brand-cta" style={{ width: `${p.progress_percentage}%` }} />
              </div>
            </div>
            <div className="pt-2 border-t border-surface-border flex justify-between text-xs">
              <span className="font-bold">{formatINR(p.project_value)}</span>
              <span className="text-ink-body">Due: {p.expected_delivery_date || '—'}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
