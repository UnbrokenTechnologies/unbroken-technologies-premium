'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  LayoutList,
  Kanban,
  UserCheck,
  FileText,
  CalendarClock,
  Phone,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  createLeadAction,
  updateLeadStatusAction,
  convertLeadToCustomerAction,
  addLeadNoteAndFollowupAction,
} from '@/actions/crm';
import { formatIndianDateTime } from '@/lib/utils';

export interface LeadRow {
  id: string;
  lead_code: string;
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string;
  source: string;
  status: string;
  priority: string;
  service_interest: string | null;
  product_interest: string | null;
  requirements: string | null;
  converted_customer_id: string | null;
  next_followup_at: string | null;
  created_at: string;
}

const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'follow_up',
  'meeting_scheduled',
  'quotation_sent',
  'negotiation',
  'won',
  'lost',
];

export function LeadsManager({ initialLeads }: { initialLeads: LeadRow[] }) {
  const router = useRouter();
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [followupLead, setFollowupLead] = useState<LeadRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [newForm, setNewForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    source: 'direct',
    priority: 'medium',
    serviceInterest: '',
    requirements: '',
  });

  const [noteForm, setNoteForm] = useState({
    note: '',
    followupAt: '',
    channel: 'call',
    agenda: '',
  });

  const filtered = initialLeads.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.full_name.toLowerCase().includes(q) ||
        (l.company_name || '').toLowerCase().includes(q) ||
        l.lead_code.toLowerCase().includes(q) ||
        l.phone.includes(q)
      );
    }
    return true;
  });

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createLeadAction(newForm);
      toast.success('Lead added to CRM');
      setNewOpen(false);
      setNewForm({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        source: 'direct',
        priority: 'medium',
        serviceInterest: '',
        requirements: '',
      });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create lead');
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async (lead: LeadRow) => {
    try {
      const res = await convertLeadToCustomerAction(lead.id);
      toast.success(res.alreadyConverted ? 'Customer already linked' : 'Converted lead to Customer');
      router.push(`/admin/customers/${res.customerId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Conversion failed');
    }
  };

  const handleCreateQuote = async (lead: LeadRow) => {
    try {
      const res = await convertLeadToCustomerAction(lead.id);
      router.push(`/admin/quotations/new?customerId=${res.customerId}&leadId=${lead.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open quotation builder');
    }
  };

  const handleSaveFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupLead) return;
    setSaving(true);
    try {
      await addLeadNoteAndFollowupAction({
        leadId: followupLead.id,
        note: noteForm.note,
        followupAt: noteForm.followupAt || undefined,
        channel: noteForm.channel,
        agenda: noteForm.agenda,
      });
      toast.success('Activity & follow-up saved');
      setFollowupLead(null);
      setNoteForm({ note: '', followupAt: '', channel: 'call', agenda: '' });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save follow-up');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Input
            placeholder="Search leads by name, company, phone..."
            className="w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-surface-border bg-white px-3 text-xs font-medium text-ink-heading"
          >
            <option value="all">All Stages ({initialLeads.length})</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-surface-border bg-white p-1">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 ${
                view === 'list' ? 'bg-navy-deep text-white' : 'text-ink-body'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 ${
                view === 'kanban' ? 'bg-navy-deep text-white' : 'text-ink-body'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>

          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button variant="brand" size="sm">
                <Plus className="h-4 w-4" /> Add Lead
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New CRM Lead</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateLead} className="space-y-3.5 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Full Name *</Label>
                    <Input required value={newForm.fullName} onChange={(e) => setNewForm({ ...newForm, fullName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Phone *</Label>
                    <Input required value={newForm.phone} onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Company</Label>
                    <Input value={newForm.companyName} onChange={(e) => setNewForm({ ...newForm, companyName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input type="email" value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Source</Label>
                    <select
                      value={newForm.source}
                      onChange={(e) => setNewForm({ ...newForm, source: e.target.value })}
                      className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                    >
                      <option value="direct">Direct</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="referral">Referral</option>
                      <option value="google">Google</option>
                      <option value="facebook">Facebook</option>
                      <option value="instagram">Instagram</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Priority</Label>
                    <select
                      value={newForm.priority}
                      onChange={(e) => setNewForm({ ...newForm, priority: e.target.value })}
                      className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Service / Product Interest</Label>
                  <Input value={newForm.serviceInterest} onChange={(e) => setNewForm({ ...newForm, serviceInterest: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Requirements</Label>
                  <Textarea rows={3} value={newForm.requirements} onChange={(e) => setNewForm({ ...newForm, requirements: e.target.value })} />
                </div>
                <Button type="submit" variant="brand" className="w-full" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Lead'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* List View */}
      {view === 'list' ? (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-surface-border bg-surface-light text-xs uppercase text-ink-body">
                <tr>
                  <th className="px-4 py-3 text-left">Lead</th>
                  <th className="px-4 py-3 text-left">Contact</th>
                  <th className="px-4 py-3 text-left">Interest / Source</th>
                  <th className="px-4 py-3 text-left">Stage</th>
                  <th className="px-4 py-3 text-left">Follow-Up</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-body">
                      No leads match your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-surface-light/40">
                      <td className="px-4 py-3.5">
                        <div className="text-xs font-bold text-brand-royal">{lead.lead_code}</div>
                        <div className="font-semibold text-ink-heading">{lead.full_name}</div>
                        {lead.company_name && (
                          <div className="text-xs text-ink-body">{lead.company_name}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-body space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-brand-cyan" /> {lead.phone}
                        </div>
                        {lead.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-brand-purple" /> {lead.email}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-medium text-ink-heading">
                          {lead.service_interest || lead.product_interest || 'General Enquiry'}
                        </div>
                        <div className="mt-1 flex gap-1.5">
                          <Badge variant="outline">{lead.source.replace(/_/g, ' ')}</Badge>
                          <Badge variant={lead.priority === 'high' || lead.priority === 'urgent' ? 'danger' : 'brand'}>
                            {lead.priority}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={lead.status}
                          onChange={async (e) => {
                            await updateLeadStatusAction(lead.id, e.target.value);
                            toast.success('Stage updated');
                            router.refresh();
                          }}
                          className="rounded-lg border border-surface-border bg-white px-2.5 py-1 text-xs font-semibold text-ink-heading"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ').toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-body">
                        {lead.next_followup_at ? formatIndianDateTime(lead.next_followup_at) : 'Not scheduled'}
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setFollowupLead(lead)}
                        >
                          <CalendarClock className="h-3.5 w-3.5" /> Follow-up
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCreateQuote(lead)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Quote
                        </Button>
                        <Button
                          size="sm"
                          variant="brand"
                          onClick={() => handleConvert(lead)}
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          {lead.converted_customer_id ? 'Customer' : 'Convert'}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Kanban Pipeline View */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STATUSES.map((stage) => {
            const colLeads = filtered.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                className="w-72 shrink-0 rounded-2xl border border-surface-border bg-white p-3.5"
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-surface-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-heading">
                    {stage.replace(/_/g, ' ')}
                  </span>
                  <Badge variant="outline">{colLeads.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {colLeads.map((l) => (
                    <div key={l.id} className="rounded-xl border border-surface-border bg-surface-light p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-brand-royal">{l.lead_code}</div>
                      <div className="text-sm font-semibold text-ink-heading">{l.full_name}</div>
                      {l.company_name && <div className="text-xs text-ink-body">{l.company_name}</div>}
                      <div className="text-xs text-ink-body">{l.phone}</div>
                      <div className="pt-2 flex gap-1.5">
                        <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setFollowupLead(l)}>
                          Note
                        </Button>
                        <Button size="sm" variant="brand" className="h-7 px-2 text-[11px]" onClick={() => handleCreateQuote(l)}>
                          Quote
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Follow-up & Note Dialog */}
      <Dialog open={Boolean(followupLead)} onOpenChange={(o) => !o && setFollowupLead(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Note &amp; Follow-up: {followupLead?.full_name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveFollowup} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label>Activity / Communication Note</Label>
              <Textarea
                rows={3}
                placeholder="Call summary, discussion points..."
                value={noteForm.note}
                onChange={(e) => setNoteForm({ ...noteForm, note: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Next Follow-up Date/Time</Label>
                <Input
                  type="datetime-local"
                  value={noteForm.followupAt}
                  onChange={(e) => setNoteForm({ ...noteForm, followupAt: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Channel</Label>
                <select
                  value={noteForm.channel}
                  onChange={(e) => setNoteForm({ ...noteForm, channel: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                >
                  <option value="call">Phone Call</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="meeting">Meeting</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Follow-up Agenda</Label>
              <Input
                placeholder="e.g. Review quotation feedback"
                value={noteForm.agenda}
                onChange={(e) => setNoteForm({ ...noteForm, agenda: e.target.value })}
              />
            </div>
            <Button type="submit" variant="brand" className="w-full" disabled={saving}>
              {saving ? 'Saving...' : 'Save Activity'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
