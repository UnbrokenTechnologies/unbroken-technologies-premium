'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export function JobApplicationForm({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    experienceYears: '',
    coverLetter: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, ...form }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || 'Could not submit application');
        return;
      }
      setDone(true);
      toast.success('Application submitted!');
    } catch {
      toast.error('Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="mt-2 font-semibold text-ink-heading">Application received for {jobTitle}</p>
        <p className="mt-1 text-xs text-ink-body">Our HR team will review your profile shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Full Name *</Label>
        <Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Email Address *</Label>
        <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Phone Number *</Label>
        <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Years of Experience</Label>
        <Input placeholder="e.g. 3 years" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Portfolio / LinkedIn / Resume URL</Label>
        <Input type="url" placeholder="https://..." value={form.portfolioUrl} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Cover Note</Label>
        <Textarea rows={4} value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} />
      </div>
      <Button type="submit" variant="brand" className="w-full" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Application'} <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
