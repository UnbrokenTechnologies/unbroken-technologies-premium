'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  deleteTestimonialAction,
  importGmbReviewsAction,
  saveFaqAction,
  saveTestimonialAction,
  toggleTestimonialPublishAction,
} from '@/actions/cms-settings';

interface GmbProfileRef {
  placeId: string;
  mapsUrl: string;
  writeReviewUrl: string;
}

export function CmsCollectionsClient({
  testimonials,
  faqs,
  clients,
  gmbProfile,
}: {
  testimonials: Array<{
    id: string;
    author_name: string;
    author_role: string | null;
    company_name: string | null;
    quote: string;
    rating: number;
    is_verified: boolean;
    is_published: boolean;
  }>;
  faqs: Array<{ id: string; question: string; answer: string; category: string }>;
  clients: Array<{ id: string; name: string; industry: string | null }>;
  gmbProfile?: GmbProfileRef;
}) {
  const router = useRouter();
  const [sourceType, setSourceType] = useState<'gmb' | 'cms'>('gmb');
  const [tForm, setTForm] = useState({
    authorName: '',
    authorRole: 'Google Review',
    companyName: 'Google Business Profile',
    quote: '',
    rating: 5,
    isVerified: true,
    isPublished: true,
  });
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkInput, setBulkInput] = useState('');
  const [importing, setImporting] = useState(false);
  const [fForm, setFForm] = useState({ question: '', answer: '', category: 'General', isPublished: true });

  const handleSourceSwitch = (next: 'gmb' | 'cms') => {
    setSourceType(next);
    if (next === 'gmb') {
      setTForm((prev) => ({
        ...prev,
        authorRole: 'Google Review',
        companyName: 'Google Business Profile',
      }));
    } else {
      setTForm((prev) => ({
        ...prev,
        authorRole: '',
        companyName: '',
      }));
    }
  };

  const handleBulkImport = async () => {
    const raw = bulkInput.trim();
    if (!raw) return;
    setImporting(true);
    try {
      let parsed: Array<{ authorName: string; rating?: number; quote: string; relativeTime?: string }> = [];
      if (raw.startsWith('[')) {
        const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
        parsed = arr.map((item) => ({
          authorName: String(item.authorName || item.author_name || item.name || ''),
          rating: Number(item.rating || 5),
          quote: String(item.quote || item.comment || item.text || item.review || ''),
          relativeTime: item.relativeTime ? String(item.relativeTime) : 'Google Review',
        }));
      } else {
        // Supports one review per line: Reviewer Name | Rating (1-5) | Review Text
        parsed = raw
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const parts = line.split('|').map((p) => p.trim());
            if (parts.length >= 3) {
              return {
                authorName: parts[0],
                rating: Number(parts[1]) || 5,
                quote: parts.slice(2).join(' | '),
                relativeTime: 'Google Review',
              };
            }
            return {
              authorName: parts[0] || 'Google User',
              rating: 5,
              quote: parts[1] || parts[0],
              relativeTime: 'Google Review',
            };
          });
      }

      const res = await importGmbReviewsAction(parsed);
      toast.success(`Imported ${res.imported} reviews (${res.skipped} skipped)`);
      setBulkInput('');
      setShowBulkImport(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid format for bulk import');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {gmbProfile && (
        <div className="enterprise-card p-5 bg-surface-light/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-base font-bold text-ink-heading">
                Google Business Profile (GMB) Review Data
              </span>
              <Badge variant="brand">Database + Static Data</Badge>
            </div>
            <p className="text-xs text-ink-body">
              GMB Place ID: <code className="font-mono">{gmbProfile.placeId}</code> • Store and
              manage verified GMB reviews directly in Supabase without external API keys.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={gmbProfile.mapsUrl} target="_blank" rel="noopener noreferrer">
                Open GMB Listing <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button
              type="button"
              variant="brand"
              size="sm"
              onClick={() => setShowBulkImport((prev) => !prev)}
            >
              <Upload className="h-3.5 w-3.5" /> Bulk Import GMB Data
            </Button>
          </div>
        </div>
      )}

      {showBulkImport && (
        <div className="enterprise-card p-6 space-y-3 border-brand-cyan/40">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-ink-heading">
              Bulk Import GMB Reviews
            </h3>
            <span className="text-xs text-ink-body">
              Format: JSON array or lines of <code>Name | 5 | Review text</code>
            </span>
          </div>
          <Textarea
            rows={5}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder={`Example line format:\nSubhajit Das | 5 | Excellent custom billing software and fast technical support.\n\nOr JSON array:\n[{"authorName":"Subhajit Das","rating":5,"quote":"Excellent software delivery."}]`}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowBulkImport(false)}>
              Cancel
            </Button>
            <Button type="button" variant="brand" size="sm" disabled={importing} onClick={handleBulkImport}>
              {importing ? 'Importing...' : 'Import Reviews to Database'}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Verified Testimonials */}
        <div className="enterprise-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold">
              Testimonials &amp; GMB Reviews ({testimonials.length})
            </h2>
            <div className="flex gap-1 rounded-lg border border-surface-border p-0.5 text-xs">
              <button
                type="button"
                onClick={() => handleSourceSwitch('gmb')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  sourceType === 'gmb' ? 'bg-navy-deep text-white' : 'text-ink-body'
                }`}
              >
                GMB Review
              </button>
              <button
                type="button"
                onClick={() => handleSourceSwitch('cms')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  sourceType === 'cms' ? 'bg-navy-deep text-white' : 'text-ink-body'
                }`}
              >
                Client Quote
              </button>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveTestimonialAction(tForm);
              toast.success('Review saved and published');
              handleSourceSwitch(sourceType);
              setTForm((prev) => ({ ...prev, authorName: '', quote: '', rating: 5 }));
              router.refresh();
            }}
            className="space-y-3 border-b border-surface-border pb-4"
          >
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Reviewer / Author Name *"
                required
                value={tForm.authorName}
                onChange={(e) => setTForm({ ...tForm, authorName: e.target.value })}
              />
              <Input
                placeholder={sourceType === 'gmb' ? 'Source (Google Business Profile)' : 'Company *'}
                required
                value={tForm.companyName}
                onChange={(e) => setTForm({ ...tForm, companyName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder={sourceType === 'gmb' ? 'Time / Label (e.g. Google Review)' : 'Role / Designation'}
                value={tForm.authorRole}
                onChange={(e) => setTForm({ ...tForm, authorRole: e.target.value })}
              />
              <select
                value={tForm.rating}
                onChange={(e) => setTForm({ ...tForm, rating: Number(e.target.value) })}
                aria-label="Star Rating"
                className="h-9 rounded-md border border-surface-border bg-white px-3 text-sm"
              >
                {[5, 4, 3, 2, 1].map((stars) => (
                  <option key={stars} value={stars}>
                    {stars} Stars
                  </option>
                ))}
              </select>
            </div>
            <Textarea
              rows={2}
              placeholder="Review / Client quote *"
              required
              value={tForm.quote}
              onChange={(e) => setTForm({ ...tForm, quote: e.target.value })}
            />
            <Button type="submit" size="sm" variant="brand">
              <Plus className="h-3.5 w-3.5" /> Add {sourceType === 'gmb' ? 'GMB Review' : 'Client Testimonial'}
            </Button>
          </form>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {testimonials.map((t) => (
              <div key={t.id} className="rounded-xl border border-surface-border p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold truncate">
                    {t.author_name} ({t.company_name || 'Verified Client'}) • {t.rating || 5}★
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant={t.is_verified && t.is_published ? 'success' : 'outline'}>
                      {t.is_published ? 'Published' : 'Hidden'}
                    </Badge>
                    <button
                      type="button"
                      title={t.is_published ? 'Hide review' : 'Publish review'}
                      onClick={async () => {
                        await toggleTestimonialPublishAction(t.id, !t.is_published);
                        router.refresh();
                      }}
                      className="rounded p-1 hover:bg-surface-light text-ink-body"
                    >
                      {t.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      title="Delete review"
                      onClick={async () => {
                        await deleteTestimonialAction(t.id);
                        toast.success('Deleted review');
                        router.refresh();
                      }}
                      className="rounded p-1 hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-ink-body leading-relaxed">{t.quote}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs & Clients */}
        <div className="space-y-6">
          <div className="enterprise-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">FAQs ({faqs.length})</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveFaqAction(fForm);
                toast.success('FAQ added');
                setFForm({ question: '', answer: '', category: 'General', isPublished: true });
                router.refresh();
              }}
              className="space-y-3 border-b border-surface-border pb-4"
            >
              <Label className="text-xs">Add FAQ</Label>
              <Input placeholder="Question *" required value={fForm.question} onChange={(e) => setFForm({ ...fForm, question: e.target.value })} />
              <Textarea rows={2} placeholder="Answer *" required value={fForm.answer} onChange={(e) => setFForm({ ...fForm, answer: e.target.value })} />
              <Button type="submit" size="sm" variant="brand"><Plus className="h-3.5 w-3.5" /> Add FAQ</Button>
            </form>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {faqs.map((f) => (
                <div key={f.id} className="rounded-xl border border-surface-border p-3 text-xs">
                  <div className="font-bold">{f.question}</div>
                  <p className="mt-1 text-ink-body">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="enterprise-card p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold">Verified Clients ({clients.length})</h2>
            <div className="flex flex-wrap gap-2">
              {clients.map((c) => (
                <Badge key={c.id} variant="outline">{c.name}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
