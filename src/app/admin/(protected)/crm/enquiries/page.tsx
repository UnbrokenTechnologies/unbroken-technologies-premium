import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Badge } from '@/components/ui/badge';
import { formatIndianDateTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminEnquiriesPage() {
  await requireStaffSession('leads.view');
  const admin = createSupabaseAdminClient();

  const [consultRes, demoRes, quoteReqRes] = admin
    ? await Promise.all([
        admin.from('consultation_requests').select('*').order('created_at', { ascending: false }).limit(50),
        admin.from('demo_requests').select('*').order('created_at', { ascending: false }).limit(50),
        admin.from('quotation_requests').select('*').order('created_at', { ascending: false }).limit(50),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  const consultations = consultRes.data || [];
  const demos = demoRes.data || [];
  const quotes = quoteReqRes.data || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Consultations, Product Demos &amp; Quote Requests
        </h1>
        <p className="text-xs text-ink-body">
          Specialized inbound requests automatically linked to CRM leads.
        </p>
      </div>

      {/* Quote Requests */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink-heading">
          Quote Requests ({quotes.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">Client</th>
                <th className="px-4 py-2.5 text-left">Service / Project</th>
                <th className="px-4 py-2.5 text-left">Budget &amp; Timeline</th>
                <th className="px-4 py-2.5 text-left">Status</th>
                <th className="px-4 py-2.5 text-left">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {quotes.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-body">No quote requests yet.</td></tr>
              ) : (
                quotes.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{q.full_name}</div>
                      <div className="text-xs text-ink-body">{q.email} • {q.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{q.project_title}</div>
                      <div className="text-xs text-ink-body line-clamp-1">{q.requirements}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">{q.budget_range || '—'} / {q.timeline_expectation || '—'}</td>
                    <td className="px-4 py-3"><Badge variant="brand">{q.status}</Badge></td>
                    <td className="px-4 py-3 text-xs text-ink-body">{formatIndianDateTime(q.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Demo Requests */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink-heading">
          Product Demo Requests ({demos.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">Prospect</th>
                <th className="px-4 py-2.5 text-left">Product</th>
                <th className="px-4 py-2.5 text-left">Preferred Date</th>
                <th className="px-4 py-2.5 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {demos.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-ink-body">No demo requests yet.</td></tr>
              ) : (
                demos.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{d.full_name}</div>
                      <div className="text-xs text-ink-body">{d.company_name || 'Individual'} • {d.phone}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{d.product_name}</td>
                    <td className="px-4 py-3 text-xs">{d.preferred_date || 'Flexible'}</td>
                    <td className="px-4 py-3"><Badge variant="purple">{d.status}</Badge></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consultation Requests */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink-heading">
          Consultation Bookings ({consultations.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">Client</th>
                <th className="px-4 py-2.5 text-left">Topic</th>
                <th className="px-4 py-2.5 text-left">Preferred Slot</th>
                <th className="px-4 py-2.5 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {consultations.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-ink-body">No consultations booked yet.</td></tr>
              ) : (
                consultations.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{c.full_name}</div>
                      <div className="text-xs text-ink-body">{c.email} • {c.phone}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{c.topic}</td>
                    <td className="px-4 py-3 text-xs">{c.preferred_date || '—'} {c.preferred_time_slot || ''}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{c.status}</Badge></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
