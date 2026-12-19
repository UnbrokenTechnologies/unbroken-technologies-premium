'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addProjectTaskAction, updateProjectStatusAction, updateProjectTaskStatusAction } from '@/actions/operations';

export function ProjectDetailClient({
  project,
  tasks,
}: {
  project: { id: string; status: string; progress_percentage: number };
  tasks: Array<{ id: string; title: string; priority: string; status: string; due_date: string | null }>;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(project.status);
  const [progress, setProgress] = useState(project.progress_percentage);
  const [taskTitle, setTaskTitle] = useState('');

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 enterprise-card p-6 space-y-4 h-fit">
        <h2 className="font-heading text-base font-bold">Delivery Status &amp; Progress</h2>
        <div className="space-y-1">
          <Label>Status</Label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
            {['planning', 'in_progress', 'on_hold', 'testing', 'client_review', 'completed', 'delivered', 'cancelled'].map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label>Progress ({progress}%)</Label>
          <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full" />
        </div>
        <Button
          variant="brand"
          className="w-full"
          onClick={async () => {
            await updateProjectStatusAction(project.id, status, progress);
            toast.success('Project updated');
            router.refresh();
          }}
        >
          Update Progress
        </Button>
      </div>

      <div className="lg:col-span-8 enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-base font-bold">Project Tasks ({tasks.length})</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!taskTitle.trim()) return;
            await addProjectTaskAction({ projectId: project.id, title: taskTitle, priority: 'medium' });
            setTaskTitle('');
            toast.success('Task added');
            router.refresh();
          }}
          className="flex gap-2"
        >
          <Input placeholder="Add new deliverable or task..." value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          <Button type="submit" variant="brand" size="sm"><Plus className="h-4 w-4" /> Add</Button>
        </form>

        <div className="space-y-2">
          {tasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-xl border border-surface-border p-3 text-sm">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className={`h-4 w-4 ${t.status === 'done' ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span className={t.status === 'done' ? 'line-through text-ink-body' : 'font-medium'}>{t.title}</span>
              </div>
              <select
                value={t.status}
                onChange={async (e) => {
                  await updateProjectTaskStatusAction(t.id, project.id, e.target.value);
                  router.refresh();
                }}
                className="rounded-lg border border-surface-border px-2 py-1 text-xs"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
