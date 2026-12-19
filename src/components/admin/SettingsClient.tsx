'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, DatabaseBackup } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { saveCompanyAndSiteSettingsAction, triggerManualBackupAction } from '@/actions/cms-settings';
import { INDIAN_STATES } from '@/lib/tax/indian-states';
import { formatIndianDateTime } from '@/lib/utils';

export function SettingsClient({
  company,
  site,
  auditLogs,
  backupLogs,
}: {
  company: Record<string, unknown> | null;
  site: Record<string, unknown> | null;
  auditLogs: Array<{ id: string; action: string; entity_type: string; created_at: string }>;
  backupLogs: Array<{ id: string; backup_type: string; status: string; storage_path: string | null; created_at: string }>;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  const [form, setForm] = useState({
    companyName: String(company?.company_name || 'Unbroken Technologies'),
    legalName: String(company?.legal_name || 'Unbroken Technologies'),
    email: String(company?.email || 'info@unbroken-tech.in'),
    phone: String(company?.phone || '+91 8918035775'),
    whatsapp: String(company?.whatsapp || '+91 8918035775'),
    registeredAddress: String(company?.registered_address || ''),
    corporateAddress: String(company?.corporate_address || ''),
    gstRegistered: Boolean(company?.gst_registered),
    gstin: String(company?.gstin || ''),
    pan: String(company?.pan || ''),
    stateCode: String(company?.state_code || '19'),
    quotationPrefix: String(site?.quotation_prefix || 'UT/QTN'),
    invoicePrefix: String(site?.invoice_prefix || 'UT'),
    receiptPrefix: String(site?.receipt_prefix || 'UT/RCPT'),
    defaultQuotationValidityDays: Number(site?.default_quotation_validity_days || 7),
    defaultDevelopmentTimelineDays: Number(site?.default_development_timeline_days || 45),
    defaultPdfTemplate: String(site?.default_pdf_template || 'premium_corporate'),
    defaultQuotationTerms: String(site?.default_quotation_terms || ''),
    defaultInvoiceTerms: String(site?.default_invoice_terms || ''),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCompanyAndSiteSettingsAction(form);
      toast.success('Settings saved & audited');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="enterprise-card p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1"><Label>Company Name</Label><Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
          <div className="space-y-1"><Label>Legal Name</Label><Input value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} /></div>
          <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="space-y-1"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="space-y-1"><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></div>
          <div className="space-y-1">
            <Label>Supplier State (GST Place of Supply)</Label>
            <select value={form.stateCode} onChange={(e) => setForm({ ...form, stateCode: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
              {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.code} — {s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1"><Label>Corporate Office Address</Label><Input value={form.corporateAddress} onChange={(e) => setForm({ ...form, corporateAddress: e.target.value })} /></div>
          <div className="space-y-1"><Label>Registered Address</Label><Input value={form.registeredAddress} onChange={(e) => setForm({ ...form, registeredAddress: e.target.value })} /></div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 items-end border-t border-surface-border pt-4">
          <label className="flex items-center gap-2 text-sm font-semibold h-10">
            <input type="checkbox" checked={form.gstRegistered} onChange={(e) => setForm({ ...form, gstRegistered: e.target.checked })} />
            Company is GST Registered
          </label>
          <div className="space-y-1"><Label>Supplier GSTIN</Label><Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} placeholder="19ABCDE1234F1Z5" /></div>
          <div className="space-y-1"><Label>Company PAN</Label><Input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" /></div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 border-t border-surface-border pt-4">
          <div className="space-y-1"><Label>Quotation Prefix</Label><Input value={form.quotationPrefix} onChange={(e) => setForm({ ...form, quotationPrefix: e.target.value })} /></div>
          <div className="space-y-1"><Label>Invoice Prefix</Label><Input value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} /></div>
          <div className="space-y-1"><Label>Receipt Prefix</Label><Input value={form.receiptPrefix} onChange={(e) => setForm({ ...form, receiptPrefix: e.target.value })} /></div>
          <div className="space-y-1"><Label>Default Validity (Days)</Label><Input type="number" value={form.defaultQuotationValidityDays} onChange={(e) => setForm({ ...form, defaultQuotationValidityDays: Number(e.target.value) })} /></div>
          <div className="space-y-1"><Label>Default Timeline (Days)</Label><Input type="number" value={form.defaultDevelopmentTimelineDays} onChange={(e) => setForm({ ...form, defaultDevelopmentTimelineDays: Number(e.target.value) })} /></div>
          <div className="space-y-1">
            <Label>Default PDF Template</Label>
            <select value={form.defaultPdfTemplate} onChange={(e) => setForm({ ...form, defaultPdfTemplate: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
              <option value="premium_corporate">Premium Corporate</option>
              <option value="modern_minimal">Modern Minimal</option>
              <option value="classic_professional">Classic Professional</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1"><Label>Default Quotation Terms</Label><Textarea rows={3} value={form.defaultQuotationTerms} onChange={(e) => setForm({ ...form, defaultQuotationTerms: e.target.value })} /></div>
          <div className="space-y-1"><Label>Default Invoice Terms</Label><Textarea rows={3} value={form.defaultInvoiceTerms} onChange={(e) => setForm({ ...form, defaultInvoiceTerms: e.target.value })} /></div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="brand" disabled={saving}><Save className="h-4 w-4" /> Save Settings</Button>
        </div>
      </form>

      {/* Backups & Audit Trail */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="enterprise-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Backup &amp; Export History</h2>
            <Button
              size="sm"
              variant="outline"
              disabled={backingUp}
              onClick={async () => {
                setBackingUp(true);
                try {
                  const res = await triggerManualBackupAction();
                  if (res.ok) toast.success('Backup exported to private storage');
                  else toast.warning(res.error || 'Backup logged with storage warning');
                  router.refresh();
                } finally {
                  setBackingUp(false);
                }
              }}
            >
              <DatabaseBackup className="h-4 w-4" /> {backingUp ? 'Exporting...' : 'Run Manual Backup'}
            </Button>
          </div>
          <div className="space-y-2">
            {backupLogs.map((b) => (
              <div key={b.id} className="rounded-xl border border-surface-border p-3 text-xs flex justify-between">
                <div>
                  <span className="font-bold">{b.backup_type}</span>
                  <div className="text-ink-body">{formatIndianDateTime(b.created_at)}</div>
                </div>
                <Badge variant={b.status === 'completed' ? 'success' : 'danger'}>{b.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="enterprise-card p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">Recent Audit Logs</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="rounded-xl border border-surface-border p-2.5 text-xs flex justify-between">
                <span><strong>{log.action}</strong> ({log.entity_type})</span>
                <span className="text-ink-body">{formatIndianDateTime(log.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
