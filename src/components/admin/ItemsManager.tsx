'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { saveItemAction } from '@/actions/sales';
import { formatINR } from '@/lib/utils';

export interface ItemRow {
  id: string;
  item_code: string;
  item_type: 'product' | 'service';
  name: string;
  description: string | null;
  hsn_sac_code: string | null;
  unit: string;
  default_rate: number;
  default_tax_rate: number;
  is_active: boolean;
}

const UNITS = ['Project', 'Service', 'Hour', 'Day', 'Month', 'Year', 'License', 'User', 'Quantity', 'Custom'];

export function ItemsManager({ initialItems }: { initialItems: ItemRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: '' as string | undefined,
    itemCode: '',
    itemType: 'service' as 'product' | 'service',
    name: '',
    description: '',
    hsnSacCode: '998314',
    unit: 'Project',
    defaultRate: 0,
    defaultTaxRate: 18,
    isActive: true,
  });

  const openEdit = (item: ItemRow) => {
    setForm({
      id: item.id,
      itemCode: item.item_code,
      itemType: item.item_type,
      name: item.name,
      description: item.description || '',
      hsnSacCode: item.hsn_sac_code || '',
      unit: item.unit,
      defaultRate: Number(item.default_rate),
      defaultTaxRate: Number(item.default_tax_rate),
      isActive: item.is_active,
    });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveItemAction(form);
      toast.success('Item saved');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="brand"
              size="sm"
              onClick={() =>
                setForm({
                  id: undefined,
                  itemCode: `SRV-${String(initialItems.length + 1).padStart(3, '0')}`,
                  itemType: 'service',
                  name: '',
                  description: '',
                  hsnSacCode: '998314',
                  unit: 'Project',
                  defaultRate: 0,
                  defaultTaxRate: 18,
                  isActive: true,
                })
              }
            >
              <Plus className="h-4 w-4" /> Add Item / Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{form.id ? 'Edit Item / Service' : 'New Item / Service'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3.5 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Item Code *</Label>
                  <Input required value={form.itemCode} onChange={(e) => setForm({ ...form, itemCode: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Type</Label>
                  <select
                    value={form.itemType}
                    onChange={(e) => setForm({ ...form, itemType: e.target.value as 'product' | 'service' })}
                    className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                  >
                    <option value="service">Service</option>
                    <option value="product">Product</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Name *</Label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>HSN / SAC Code</Label>
                  <Input value={form.hsnSacCode} onChange={(e) => setForm({ ...form, hsnSacCode: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Unit</Label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Default Rate (₹)</Label>
                  <Input type="number" step="0.01" value={form.defaultRate} onChange={(e) => setForm({ ...form, defaultRate: Number(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <Label>Default Tax (%)</Label>
                  <Input type="number" step="0.01" value={form.defaultTaxRate} onChange={(e) => setForm({ ...form, defaultTaxRate: Number(e.target.value) })} />
                </div>
              </div>
              <Button type="submit" variant="brand" className="w-full" disabled={saving}>
                {saving ? 'Saving...' : 'Save Master Item'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 text-left">Code</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">HSN/SAC</th>
                <th className="px-4 py-3 text-left">Unit</th>
                <th className="px-4 py-3 text-right">Default Rate</th>
                <th className="px-4 py-3 text-right">Tax %</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {initialItems.map((it) => (
                <tr key={it.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-brand-royal">{it.item_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-ink-heading">{it.name}</div>
                    {it.description && <div className="text-xs text-ink-body line-clamp-1">{it.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs">{it.hsn_sac_code || '—'}</td>
                  <td className="px-4 py-3 text-xs">{it.unit}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(it.default_rate)}</td>
                  <td className="px-4 py-3 text-right text-xs">{it.default_tax_rate}%</td>
                  <td className="px-4 py-3"><Badge variant={it.is_active ? 'success' : 'outline'}>{it.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(it)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
