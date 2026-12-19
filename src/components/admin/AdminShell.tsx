'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Globe,
  Users,
  FileText,
  Receipt,
  CreditCard,
  Wallet,
  FolderKanban,
  UserCog,
  BarChart3,
  Megaphone,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  LogOut,
  Plus,
  Menu,
  X,
} from 'lucide-react';
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { PermissionCode } from '@/lib/permissions/rbac';

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionCode;
  href?: string;
  children?: { label: string; href: string; permission?: PermissionCode }[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
  {
    id: 'website',
    label: 'Website Management',
    icon: Globe,
    permission: 'cms.view',
    children: [
      { label: 'Pages & Homepage', href: '/admin/cms/pages' },
      { label: 'Services', href: '/admin/cms/services' },
      { label: 'Products', href: '/admin/cms/products' },
      { label: 'Portfolio & Case Studies', href: '/admin/cms/portfolio' },
      { label: 'Blog & Insights', href: '/admin/cms/blog' },
      { label: 'Clients, Testimonials & FAQ', href: '/admin/cms/collections' },
      { label: 'Media Library', href: '/admin/cms/media' },
    ],
  },
  {
    id: 'crm',
    label: 'CRM',
    icon: Users,
    permission: 'leads.view',
    children: [
      { label: 'Leads Pipeline', href: '/admin/crm/leads' },
      { label: 'Customers', href: '/admin/customers', permission: 'customers.view' },
      { label: 'Consultations & Demos', href: '/admin/crm/enquiries' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    icon: FileText,
    permission: 'quotations.view',
    children: [
      { label: 'Quotations', href: '/admin/quotations' },
      { label: 'Invoices & Credit Notes', href: '/admin/invoices', permission: 'invoices.view' },
      { label: 'Payment Receipts', href: '/admin/receipts', permission: 'payments.view' },
      { label: 'Item & Service Master', href: '/admin/sales/items' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: Wallet,
    permission: 'payments.view',
    children: [
      { label: 'Payments & Outstanding', href: '/admin/payments' },
      { label: 'Expenses', href: '/admin/finance/expenses', permission: 'expenses.view' },
      { label: 'Bank Accounts', href: '/admin/finance/bank-accounts' },
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderKanban,
    permission: 'projects.view',
    children: [
      { label: 'All Projects', href: '/admin/projects' },
    ],
  },
  {
    id: 'hr',
    label: 'Human Resources',
    icon: UserCog,
    permission: 'hr.view',
    children: [
      { label: 'Employees & Departments', href: '/admin/hr/employees' },
      { label: 'Roles & Permissions', href: '/admin/hr/roles', permission: 'permissions.manage' },
      { label: 'Careers & Applications', href: '/admin/hr/careers' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: BarChart3,
    permission: 'reports.view',
    href: '/admin/reports',
  },
  {
    id: 'marketing',
    label: 'Marketing & SEO',
    icon: Megaphone,
    permission: 'seo.view',
    href: '/admin/marketing/seo',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    permission: 'settings.manage',
    href: '/admin/settings',
  },
];

interface AdminShellProps {
  user: { fullName: string; email: string; roles: string[]; permissions: string[]; isSuperAdmin: boolean };
  unreadNotifications: number;
  children: React.ReactNode;
}

function findActiveGroupId(pathname: string): string | null {
  for (const g of SIDEBAR_GROUPS) {
    if (g.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + '/'))) {
      return g.id;
    }
  }
  return null;
}

export function AdminShell({ user, unreadNotifications, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>(() => findActiveGroupId(pathname));
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setOpenGroupId(findActiveGroupId(pathname));
  }, [pathname]);

  const can = (perm?: PermissionCode) => {
    if (!perm || user.isSuperAdmin) return true;
    return user.permissions.includes(perm);
  };

  const toggleGroup = (id: string) => {
    setOpenGroupId((prev) => (prev === id ? null : id));
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/admin/customers?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const visibleGroups = SIDEBAR_GROUPS.filter((g) => can(g.permission));

  const renderNav = () => (
    <nav className="admin-sidebar-scroll min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {visibleGroups.map((group) => {
        const Icon = group.icon;
        if (group.href) {
          const active = pathname === group.href || pathname.startsWith(group.href + '/');
          return (
            <Link
              key={group.id}
              href={group.href}
              title={collapsed ? group.label : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-cyan/20 text-white border-l-2 border-brand-cyan'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-brand-cyan" />
              {!collapsed && <span>{group.label}</span>}
            </Link>
          );
        }

        const children = (group.children || []).filter((c) => can(c.permission));
        if (children.length === 0) return null;
        const isOpen = openGroupId === group.id;

        return (
          <div key={group.id}>
            <button
              type="button"
              title={collapsed ? group.label : undefined}
              aria-expanded={isOpen}
              onClick={() => {
                if (collapsed) {
                  setCollapsed(false);
                  setOpenGroupId(group.id);
                } else {
                  toggleGroup(group.id);
                }
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0 text-brand-cyan" />
                {!collapsed && <span>{group.label}</span>}
              </span>
              {!collapsed && (
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')} />
              )}
            </button>
            {!collapsed && isOpen && (
              <div className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-3">
                {children.map((child) => {
                  const active = pathname === child.href || pathname.startsWith(child.href + '/');
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                        active
                          ? 'bg-brand-cyan/15 text-brand-cyan'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      )}
                    >
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const segments = pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen bg-surface-light">
      {/* Fixed Desktop Collapsible Deep Navy Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col bg-navy-deep text-white border-r border-white/10 transition-all duration-200',
          collapsed ? 'w-[74px]' : 'w-[268px]'
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <Link href="/admin/dashboard" className="rounded-lg bg-white px-2.5 py-1">
              <img
                src={BRAND.logoWebp}
                alt={BRAND.name}
                width={150}
                height={46}
                className="h-7 w-auto object-contain"
              />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderNav()}

        <div className="shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? 'Sign Out' : undefined}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4 text-brand-magenta shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-deep/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col bg-navy-deep text-white">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <div className="rounded-lg bg-white px-2.5 py-1">
                <img src={BRAND.logoWebp} alt={BRAND.name} className="h-7 w-auto object-contain" />
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="shrink-0 border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4 text-brand-magenta shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div
        className={cn(
          'flex min-h-screen flex-1 flex-col min-w-0 transition-all duration-200',
          collapsed ? 'lg:pl-[74px]' : 'lg:pl-[268px]'
        )}
      >
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-surface-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-surface-border p-2 text-ink-heading"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center relative w-72">
              <Search className="absolute left-3 h-4 w-4 text-ink-body/50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customers, invoices, quotes..."
                className="h-9 w-full rounded-xl border border-surface-border bg-surface-light pl-9 pr-3 text-xs text-ink-heading placeholder:text-ink-body/50 focus:border-brand-cyan focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          {/* Quick Actions & User */}
          <div className="flex items-center gap-2.5">
            {can('quotations.create') && (
              <Link
                href="/admin/quotations/new"
                className="hidden md:inline-flex items-center gap-1 rounded-lg border border-surface-border bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-heading hover:bg-surface-light"
              >
                <Plus className="h-3.5 w-3.5 text-brand-cyan" /> Quote
              </Link>
            )}
            {can('invoices.create') && (
              <Link
                href="/admin/invoices/new"
                className="hidden md:inline-flex items-center gap-1 rounded-lg border border-surface-border bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-heading hover:bg-surface-light"
              >
                <Receipt className="h-3.5 w-3.5 text-brand-purple" /> Invoice
              </Link>
            )}
            {can('payments.record') && (
              <Link
                href="/admin/payments"
                className="hidden md:inline-flex items-center gap-1 rounded-lg bg-brand-cta px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <CreditCard className="h-3.5 w-3.5" /> Record Payment
              </Link>
            )}

            <Link
              href="/admin/crm/leads"
              className="relative rounded-xl border border-surface-border p-2 text-ink-body hover:bg-surface-light"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-magenta px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface-light px-3 py-1.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-deep text-[11px] font-bold text-white">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-semibold text-ink-heading">{user.fullName}</div>
                <div className="text-[10px] text-ink-body uppercase">{user.roles[0] || 'staff'}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Breadcrumb Bar */}
        <div className="border-b border-surface-border bg-white/60 px-4 sm:px-6 py-2 text-xs text-ink-body flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {segments.map((seg, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span>/</span>}
                <span className={i === segments.length - 1 ? 'font-semibold text-ink-heading capitalize' : 'capitalize'}>
                  {seg.replace(/-/g, ' ')}
                </span>
              </React.Fragment>
            ))}
          </div>
          <Link href="/" target="_blank" className="text-brand-royal hover:underline">
            View Public Website &rarr;
          </Link>
        </div>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
