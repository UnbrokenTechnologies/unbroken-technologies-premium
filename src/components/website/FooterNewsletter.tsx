'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || 'Could not subscribe right now.');
      } else {
        setSubscribed(true);
        setEmail('');
        toast.success('Subscribed to Unbroken Technologies insights.');
      }
    } catch {
      toast.error('Network error while subscribing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thank you for subscribing to our updates.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email"
                  aria-label="Work email for newsletter"
                  className="h-11 flex-1 rounded-xl border border-white/15 bg-navy-deep px-4 text-sm text-white placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-cta px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  {submitting ? 'Subscribing...' : 'Subscribe'}
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
    </>
  );
}
