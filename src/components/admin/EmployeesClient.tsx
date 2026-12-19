'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { saveEmployeeAction } from '@/actions/operations';

export function EmployeesClient({
  employees,
  departments,
}: {
  employees: Array<{
    id: string;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string | null;
    designation: string;
    employment_type: string;
    status: string;
    departments: { name: string } | null;
  }>;
  departments: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    departmentId: departments[0]?.id || '',
    designation: '',
    employmentType: 'full_time',
    joiningDate: new Date().toISOString().slice(0, 10),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveEmployeeAction(form);
      toast.success('Employee created');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="brand"><Plus className="h-4 w-4" /> Add Employee</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Employee Record</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-3.5 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>First Name *</Label><Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
                <div className="space-y-1"><Label>Last Name *</Label><Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Email *</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-1"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Department</Label>
                  <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1"><Label>Designation *</Label><Input required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Employment Type</Label>
                  <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
                    <option value="full_time">Full-time</option>
                    <option value="part_time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="intern">Intern</option>
                  </select>
                </div>
                <div className="space-y-1"><Label>Joining Date</Label><Input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} /></div>
              </div>
              <Button type="submit" variant="brand" className="w-full">Save Employee</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Code</th>
              <th className="px-4 py-3 text-left">Employee</th>
              <th className="px-4 py-3 text-left">Department</th>
              <th className="px-4 py-3 text-left">Designation</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {employees.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-ink-body">No employees added yet.</td></tr>
            ) : (
              employees.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-brand-royal">{e.employee_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{e.full_name}</div>
                    <div className="text-xs text-ink-body">{e.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{e.departments?.name || '—'}</td>
                  <td className="px-4 py-3 text-xs">{e.designation}</td>
                  <td className="px-4 py-3"><Badge variant="success">{e.status}</Badge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
