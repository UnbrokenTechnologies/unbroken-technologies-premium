'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#08A9DB', '#3467C8', '#7849B5', '#B51B83', '#10B981', '#F59E0B'];

interface MonthlyPoint {
  month: string;
  invoiced: number;
  collected: number;
  expenses: number;
}

interface DistributionPoint {
  name: string;
  value: number;
}

export function DashboardCharts({
  monthlySeries,
  leadSources,
  ageingBuckets,
  projectStatuses,
}: {
  monthlySeries: MonthlyPoint[];
  leadSources: DistributionPoint[];
  ageingBuckets: DistributionPoint[];
  projectStatuses: DistributionPoint[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Monthly Invoiced vs Collection vs Expenses */}
      <div className="lg:col-span-8 enterprise-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-base font-bold text-ink-heading">
              Invoiced vs. Cash Collection vs. Expenses
            </h2>
            <p className="text-xs text-ink-body">
              Posted invoices (excluding proforma) compared against actual cash receipts and approved expenses.
            </p>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4EAF2" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475467' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475467' }} />
              <Tooltip
                formatter={(value: number) =>
                  `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                }
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="invoiced" name="Invoiced (₹)" fill="#3467C8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="collected" name="Collected (₹)" fill="#08A9DB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses (₹)" fill="#B51B83" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Outstanding Ageing */}
      <div className="lg:col-span-4 enterprise-card p-6">
        <h2 className="font-heading text-base font-bold text-ink-heading">Outstanding Ageing</h2>
        <p className="text-xs text-ink-body mb-4">Receivables grouped by due date bucket</p>
        <div className="h-72 w-full">
          {ageingBuckets.every((b) => b.value === 0) ? (
            <div className="flex h-full items-center justify-center text-xs text-ink-body">
              No outstanding receivables in current view.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ageingBuckets.filter((b) => b.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {ageingBuckets.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) =>
                    `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                  }
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Lead Sources */}
      <div className="lg:col-span-6 enterprise-card p-6">
        <h2 className="font-heading text-base font-bold text-ink-heading mb-4">
          Lead Source Analysis
        </h2>
        <div className="h-60 w-full">
          {leadSources.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-ink-body">
              No leads recorded for selected period.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadSources} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAF2" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Leads" fill="#7849B5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Project Status Distribution */}
      <div className="lg:col-span-6 enterprise-card p-6">
        <h2 className="font-heading text-base font-bold text-ink-heading mb-4">
          Project Status Distribution
        </h2>
        <div className="h-60 w-full">
          {projectStatuses.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-ink-body">
              No projects recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatuses}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAF2" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Projects" fill="#08A9DB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
