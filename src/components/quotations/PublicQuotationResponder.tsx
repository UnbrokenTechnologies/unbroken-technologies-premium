'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function PublicQuotationResponder({
  token,
  currentStatus,
}: {
  token: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (['accepted', 'converted', 'rejected'].includes(currentStatus)) {
    return (
      <div className="enterprise-card p-6 text-center">
        <p className="font-heading text-lg font-bold text-ink-heading">
          Quotation Status: <span className="uppercase text-brand-royal">{currentStatus}</span>
        </p>
        <p className="mt-1 text-xs text-ink-body">Confirmation details have been recorded.</p>
      </div>
    );
  }

  const respond = async (action: 'accepted' | 'rejected') => {
    if (!signerName.trim()) {
      toast.error('Please enter your full name to confirm');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/quotations/${encodeURIComponent(token)}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, signerName, signerEmail, remarks }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Could not record response');
      toast.success(action === 'accepted' ? 'Quotation accepted!' : 'Response recorded');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="enterprise-card p-6 sm:p-8 space-y-4">
      <h2 className="font-heading text-lg font-bold text-ink-heading">
        Confirm Quotation Response
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Authorized Signer Name *</Label>
          <Input required value={signerName} onChange={(e) => setSignerName(e.target.value)} placeholder="Your full name" />
        </div>
        <div className="space-y-1.5">
          <Label>Email Address</Label>
          <Input type="email" value={signerEmail} onChange={(e) => setSignerEmail(e.target.value)} placeholder="you@company.com" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Remarks / Notes</Label>
        <Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional confirmation remarks or feedback..." />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="brand" disabled={submitting} onClick={() => respond('accepted')}>
          <CheckCircle2 className="h-4 w-4" /> Accept Quotation
        </Button>
        <Button type="button" variant="outline" disabled={submitting} onClick={() => respond('rejected')}>
          <XCircle className="h-4 w-4 text-rose-600" /> Decline Quotation
        </Button>
      </div>
    </div>
  );
}
