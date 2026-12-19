'use client';

import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function MediaLibraryClient({
  items,
}: {
  items: Array<{ id: string; bucket_name: string; storage_path: string; file_name: string; mime_type: string; file_size_bytes: number }>;
}) {
  const [bucket, setBucket] = useState('website-images');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await fetch('/api/admin/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket,
          fileName: file.name,
          contentType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
        }),
      });
      const json = (await res.json()) as { signedUrl?: string; error?: string; storagePath?: string };
      if (!res.ok || !json.signedUrl) throw new Error(json.error || 'Could not request upload URL');

      const putRes = await fetch(json.signedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (!putRes.ok) throw new Error('Storage upload failed');
      toast.success(`Uploaded to ${bucket}/${json.storagePath}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="enterprise-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <select value={bucket} onChange={(e) => setBucket(e.target.value)} className="h-10 rounded-xl border border-surface-border px-3 text-sm">
            <option value="website-images">Public: website-images</option>
            <option value="product-images">Public: product-images</option>
            <option value="portfolio-images">Public: portfolio-images</option>
            <option value="blog-images">Public: blog-images</option>
            <option value="brochures">Public: brochures</option>
          </select>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-cta px-4 py-2.5 text-sm font-semibold text-white">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload via Signed URL'}
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
        <Button size="sm" variant="outline" onClick={() => window.location.reload()}>Refresh</Button>
      </div>

      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">File Name</th>
              <th className="px-4 py-3 text-left">Bucket</th>
              <th className="px-4 py-3 text-left">Path</th>
              <th className="px-4 py-3 text-right">Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {items.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-body">No media assets uploaded yet.</td></tr>
            ) : (
              items.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-semibold">{m.file_name}</td>
                  <td className="px-4 py-3 text-xs">{m.bucket_name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{m.storage_path}</td>
                  <td className="px-4 py-3 text-right text-xs">{Math.round(m.file_size_bytes / 1024)} KB</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
