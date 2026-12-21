'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { trackConversionEvent } from '@/lib/analytics/events';

interface EnquiryFormProps {
  mode: 'contact' | 'quote' | 'consultation' | 'demo';
  options?: string[];
  defaultOption?: string;
  compact?: boolean;
  submitLabel?: string;
}

export function EnquiryForm({
  mode,
  options = [],
  defaultOption = '',
  compact = false,
  submitLabel = 'Submit Request',
}: EnquiryFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    serviceOrProduct: defaultOption,
    budgetRange: '',
    timeline: '',
    preferredDate: '',
    preferredTimeSlot: '',
    message: '',
    honeypot: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: mode,
          ...form,
          utmSource: searchParams.get('utm_source') || undefined,
          utmMedium: searchParams.get('utm_medium') || undefined,
          utmCampaign: searchParams.get('utm_campaign') || undefined,
          landingPage: window.location.pathname,
        }),
      });
      const json = (await res.json()) as { error?: string; referenceCode?: string };
      if (!res.ok) {
        toast.error(json.error || 'Please check the form fields and try again.');
        return;
      }

      setSubmittedCode(json.referenceCode || 'RECEIVED');
      trackConversionEvent(
        mode === 'quote'
          ? 'quote_request'
          : mode === 'consultation'
          ? 'consultation_booking'
          : mode === 'demo'
          ? 'product_demo_request'
          : 'generate_lead',
        { form_type: mode }
      );
      toast.success('Your request has been submitted successfully.');
    } catch {
      toast.error('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-4 font-heading text-xl font-bold text-ink-heading">
          Thank You! Request Received
        </h3>
        <p className="mt-2 text-sm text-ink-body">
          Reference Code: <strong className="text-ink-heading">{submittedCode}</strong>. Our team
          will review your requirements and respond within 24 business hours.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSubmittedCode(null);
            setForm({
              name: '',
              email: '',
              phone: '',
              company: '',
              serviceOrProduct: defaultOption,
              budgetRange: '',
              timeline: '',
              preferredDate: '',
              preferredTimeSlot: '',
              message: '',
              honeypot: '',
            });
          }}
        >
          Submit Another Request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="enq-name">Full Name *</Label>
          <Input
            id="enq-name"
            required
            placeholder="Your full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="enq-email">Work Email *</Label>
          <Input
            id="enq-email"
            type="email"
            required
            placeholder="name@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
      </div>

      <div className={compact ? undefined : "grid gap-5 sm:grid-cols-2"}>
        <div className="space-y-2">
          <Label htmlFor="enq-phone">Mobile / WhatsApp *</Label>
          <Input
            id="enq-phone"
            type="tel"
            required
            placeholder="+91 98XXXXXXXX"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        {!compact && (
          <div className="space-y-2">
            <Label htmlFor="enq-company">Company / Organization</Label>
            <Input
              id="enq-company"
              placeholder="Company name"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
          </div>
        )}
      </div>

      {options.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="enq-option">
            {mode === 'demo' ? 'Product for Demo *' : 'Service / Solution Interested In *'}
          </Label>
          <select
            id="enq-option"
            required
            value={form.serviceOrProduct}
            onChange={(e) => setForm({ ...form, serviceOrProduct: e.target.value })}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 py-2 text-sm text-ink-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/40"
          >
            <option value="">Select an option</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            <option value="Custom Requirement">Custom Requirement / Other</option>
          </select>
        </div>
      )}

      {mode === 'quote' && !compact && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="enq-budget">Estimated Budget</Label>
            <select
              id="enq-budget"
              value={form.budgetRange}
              onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
              className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 py-2 text-sm text-ink-heading"
            >
              <option value="">Select range</option>
              <option value="Under ₹50,000">Under ₹50,000</option>
              <option value="₹50,000 – ₹1,50,000">₹50,000 – ₹1,50,000</option>
              <option value="₹1,50,000 – ₹5,00,000">₹1,50,000 – ₹5,00,000</option>
              <option value="Above ₹5,00,000">Above ₹5,00,000</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="enq-timeline">Target Timeline</Label>
            <Input
              id="enq-timeline"
              placeholder="e.g. 45 days / Q2"
              value={form.timeline}
              onChange={(e) => setForm({ ...form, timeline: e.target.value })}
            />
          </div>
        </div>
      )}

      {(mode === 'consultation' || mode === 'demo') && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="enq-date">Preferred Date</Label>
            <Input
              id="enq-date"
              type="date"
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="enq-slot">Preferred Time (IST)</Label>
            <select
              id="enq-slot"
              value={form.preferredTimeSlot}
              onChange={(e) => setForm({ ...form, preferredTimeSlot: e.target.value })}
              className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3.5 py-2 text-sm text-ink-heading"
            >
              <option value="">Select slot</option>
              <option value="10:00 AM – 12:00 PM IST">10:00 AM – 12:00 PM IST</option>
              <option value="12:00 PM – 03:00 PM IST">12:00 PM – 03:00 PM IST</option>
              <option value="03:00 PM – 06:00 PM IST">03:00 PM – 06:00 PM IST</option>
            </select>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="enq-message">Project Requirements &amp; Goals *</Label>
        <Textarea
          id="enq-message"
          required
          minLength={10}
          rows={compact ? 3 : 5}
          placeholder="What would you like to build or improve?"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </div>

      <Button type="submit" variant="brand" size="lg" disabled={submitting}>
        {submitting ? 'Submitting...' : submitLabel}
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
