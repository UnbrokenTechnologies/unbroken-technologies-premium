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
import { saveFaqAction, saveTestimonialAction } from '@/actions/cms-settings';

export function CmsCollectionsClient({
  testimonials,
  faqs,
  clients,
}: {
  testimonials: Array<{ id: string; author_name: string; company_name: string | null; quote: string; is_verified: boolean; is_published: boolean }>;
  faqs: Array<{ id: string; question: string; answer: string; category: string }>;
  clients: Array<{ id: string; name: string; industry: string | null }>;
}) {
  const router = useRouter();
  const [tForm, setTForm] = useState({ authorName: '', authorRole: '', companyName: '', quote: '', rating: 5, isVerified: true, isPublished: true });
  const [fForm, setFForm] = useState({ question: '', answer: '', category: 'General', isPublished: true });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Verified Testimonials */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Verified Testimonials ({testimonials.length})</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveTestimonialAction(tForm);
            toast.success('Testimonial saved');
            setTForm({ authorName: '', authorRole: '', companyName: '', quote: '', rating: 5, isVerified: true, isPublished: true });
            router.refresh();
          }}
          className="space-y-3 border-b border-surface-border pb-4"
        >
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Author Name *" required value={tForm.authorName} onChange={(e) => setTForm({ ...tForm, authorName: e.target.value })} />
            <Input placeholder="Company *" required value={tForm.companyName} onChange={(e) => setTForm({ ...tForm, companyName: e.target.value })} />
          </div>
          <Input placeholder="Role / Designation" value={tForm.authorRole} onChange={(e) => setTForm({ ...tForm, authorRole: e.target.value })} />
          <Textarea rows={2} placeholder="Verified client quote *" required value={tForm.quote} onChange={(e) => setTForm({ ...tForm, quote: e.target.value })} />
          <Button type="submit" size="sm" variant="brand"><Plus className="h-3.5 w-3.5" /> Add Verified Testimonial</Button>
        </form>
        <div className="space-y-2">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-xl border border-surface-border p-3 text-xs">
              <div className="flex justify-between font-bold">
                <span>{t.author_name} ({t.company_name})</span>
                <Badge variant={t.is_verified && t.is_published ? 'success' : 'outline'}>
                  {t.is_verified ? 'Verified' : 'Unverified'}
                </Badge>
              </div>
              <p className="mt-1 text-ink-body">{t.quote}</p>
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
          <div className="space-y-2">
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
  );
}
