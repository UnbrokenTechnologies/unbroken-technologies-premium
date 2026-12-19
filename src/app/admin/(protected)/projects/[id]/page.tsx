import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ProjectDetailClient } from '@/components/admin/ProjectDetailClient';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('projects.view');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const [projRes, tasksRes] = await Promise.all([
    admin.from('projects').select('*, customers(customer_name, company_name)').eq('id', id).maybeSingle(),
    admin.from('project_tasks').select('*').eq('project_id', id).order('created_at', { ascending: true }),
  ]);

  const project = projRes.data;
  if (!project) notFound();
  const cust = project.customers as { customer_name?: string; company_name?: string };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          {project.project_code} — {project.project_name}
        </h1>
        <p className="text-xs text-ink-body">
          {cust?.company_name || cust?.customer_name} • Value: {formatINR(project.project_value)}
        </p>
      </div>
      <ProjectDetailClient project={project} tasks={tasksRes.data || []} />
    </div>
  );
}
