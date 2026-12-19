'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toggleProductPublishAction } from '@/actions/cms-settings';

export function CmsProductsClient({
  products,
}: {
  products: Array<{ id: string; slug: string; name: string; short_name: string | null; category: string | null; is_published: boolean }>;
}) {
  const router = useRouter();
  return (
    <div className="enterprise-card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
          <tr>
            <th className="px-4 py-3 text-left">Product</th>
            <th className="px-4 py-3 text-left">Short Name</th>
            <th className="px-4 py-3 text-left">Category</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border">
          {products.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-semibold">{p.name}</td>
              <td className="px-4 py-3 text-xs">{p.short_name || '—'}</td>
              <td className="px-4 py-3 text-xs">{p.category}</td>
              <td className="px-4 py-3">
                <Badge variant={p.is_published ? 'success' : 'outline'}>
                  {p.is_published ? 'Published' : 'Draft'}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await toggleProductPublishAction(p.id, !p.is_published);
                    toast.success(p.is_published ? 'Moved to draft' : 'Published');
                    router.refresh();
                  }}
                >
                  {p.is_published ? 'Unpublish' : 'Publish'}
                </Button>
                <a href={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 text-brand-royal">
                  <Eye className="h-4 w-4" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
