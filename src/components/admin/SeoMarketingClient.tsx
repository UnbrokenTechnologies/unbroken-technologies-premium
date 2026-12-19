'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { saveRedirectAction } from '@/actions/cms-settings';

export function SeoMarketingClient({
  redirects,
  subscribers,
}: {
  redirects: Array<{ id: string; source_path: string; destination_path: string; status_code: number; notes: string | null }>;
  subscribers: Array<{ id: string; email: string; status: string; subscribed_at: string }>;
}) {
  const router = useRouter();
  const [sourcePath, setSourcePath] = useState('');
  const [destinationPath, setDestinationPath] = useState('');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">301 / 302 URL Redirects ({redirects.length})</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveRedirectAction({ sourcePath, destinationPath, statusCode: 301 });
            toast.success('Redirect saved');
            setSourcePath('');
            setDestinationPath('');
            router.refresh();
          }}
          className="flex gap-2"
        >
          <Input placeholder="/old-path" required value={sourcePath} onChange={(e) => setSourcePath(e.target.value)} />
          <Input placeholder="/new-path" required value={destinationPath} onChange={(e) => setDestinationPath(e.target.value)} />
          <Button type="submit" size="sm" variant="brand"><Plus className="h-4 w-4" /></Button>
        </form>

        <div className="space-y-2">
          {redirects.map((r) => (
            <div key={r.id} className="rounded-xl border border-surface-border p-3 text-xs flex items-center justify-between">
              <span className="font-mono">{r.source_path} &rarr; {r.destination_path}</span>
              <Badge variant="brand">{r.status_code}</Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Newsletter Subscribers ({subscribers.length})</h2>
        <div className="space-y-2">
          {subscribers.length === 0 ? (
            <p className="text-xs text-ink-body">No subscribers yet.</p>
          ) : (
            subscribers.map((s) => (
              <div key={s.id} className="rounded-xl border border-surface-border p-3 text-xs flex items-center justify-between">
                <span>{s.email}</span>
                <Badge variant={s.status === 'subscribed' ? 'success' : 'outline'}>{s.status}</Badge>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
