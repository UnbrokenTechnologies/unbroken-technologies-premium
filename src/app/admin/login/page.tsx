'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { BRAND } from '@/config/brand';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/config/env';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (mfaFactorId) {
        const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
          factorId: mfaFactorId,
        });
        if (chErr) throw chErr;
        const { error: verErr } = await supabase.auth.mfa.verify({
          factorId: mfaFactorId,
          challengeId: challenge.id,
          code: mfaCode.trim(),
        });
        if (verErr) throw verErr;
        toast.success('Authenticated with MFA');
        router.push('/admin/dashboard');
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;

      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.[0];
        if (totp) {
          setMfaFactorId(totp.id);
          toast.info('Enter your 6-digit authenticator code to complete sign-in.');
          setLoading(false);
          return;
        }
      }

      if (data.user) {
        toast.success('Welcome back');
        router.push('/admin/dashboard');
        router.refresh();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-deep flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="navy-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white p-8 shadow-enterprise-lg">
          <div className="flex flex-col items-center text-center mb-7">
            <img
              src={BRAND.logoWebp}
              alt={BRAND.name}
              width={200}
              height={62}
              className="h-12 w-auto object-contain mb-4"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan/10 px-3 py-1 text-xs font-semibold text-brand-royal">
              <ShieldCheck className="h-3.5 w-3.5" /> Enterprise Admin Portal
            </span>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink-heading">
              Sign In to Workspace
            </h1>
            <p className="mt-1 text-xs text-ink-body">
              Authorized staff access only. Protected by Supabase Auth &amp; RBAC.
            </p>
          </div>

          {!configured && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Supabase Not Configured:</strong> Add{' '}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code>,
                run migrations in <code>supabase/migrations/</code>, and create your Super Admin user.
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {!mfaFactorId ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-email">Work Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-ink-body/50" />
                    <Input
                      id="admin-email"
                      type="email"
                      required
                      className="pl-10"
                      placeholder="admin@unbroken-tech.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-ink-body/50" />
                    <Input
                      id="admin-password"
                      type="password"
                      required
                      className="pl-10"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="admin-mfa">Authenticator 6-Digit Code</Label>
                <Input
                  id="admin-mfa"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                />
              </div>
            )}

            <Button
              type="submit"
              variant="brand"
              size="lg"
              className="w-full"
              disabled={loading || !configured}
            >
              {loading ? 'Signing in...' : mfaFactorId ? 'Verify MFA' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-surface-border text-center">
            <Link href="/" className="text-xs font-medium text-ink-body hover:text-brand-royal">
              &larr; Return to Corporate Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
