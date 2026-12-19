import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Database Migrations & Security Integrity', () => {
  const migrationsDir = path.join(process.cwd(), 'supabase', 'migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  it('contains all 8 version-controlled migrations and seed.sql', () => {
    expect(files.length).toBeGreaterThanOrEqual(8);
    expect(fs.existsSync(path.join(process.cwd(), 'supabase', 'seed.sql'))).toBe(true);
  });

  it('defines all required transactional PL/pgSQL functions', () => {
    const sql = fs.readFileSync(path.join(migrationsDir, '0007_transactional_functions_and_views.sql'), 'utf8');
    const requiredFns = [
      'generate_document_number',
      'issue_invoice',
      'convert_quotation_to_invoice',
      'record_payment',
      'allocate_payment',
      'reverse_payment',
      'calculate_outstanding',
      'create_credit_note',
      'generate_customer_ledger',
    ];
    for (const fn of requiredFns) {
      expect(sql).toContain(`FUNCTION public.${fn}`);
    }
  });

  it('uses schema-qualified extensions.gen_random_bytes in 0006 without stray test queries or syntax defects', () => {
    const sql0006 = fs.readFileSync(path.join(migrationsDir, '0006_projects_hr_ops_audit.sql'), 'utf8');
    expect(sql0006).toContain('CREATE EXTENSION IF NOT EXISTS pgcrypto');
    expect(sql0006).toContain('WITH SCHEMA extensions');
    expect(sql0006).toContain("encode(extensions.gen_random_bytes(24), 'hex')");
    expect(sql0006).not.toMatch(/(?<!extensions\.)gen_random_bytes\(/);
    expect(sql0006).not.toMatch(/^\s*SELECT\s+encode\(/m);
    expect(sql0006).not.toMatch(/;\s*\(/);
    expect(sql0006).toContain('CREATE TABLE IF NOT EXISTS public.project_documents (');
    expect(sql0006).toContain('CREATE TABLE IF NOT EXISTS public.job_applications (');
  });

  it('enables RLS on every table defined in migrations and defines storage buckets', () => {
    const rlsSql = fs.readFileSync(path.join(migrationsDir, '0008_rls_and_storage_policies.sql'), 'utf8');
    for (const file of files) {
      if (file.startsWith('0007_') || file.startsWith('0008_')) continue;
      const migrationSql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      const tableMatches = migrationSql.matchAll(/CREATE TABLE IF NOT EXISTS public\.([a-z0-9_]+)/g);
      for (const match of tableMatches) {
        expect(rlsSql).toContain(`ALTER TABLE public.${match[1]} ENABLE ROW LEVEL SECURITY`);
      }
    }
    expect(rlsSql).toContain("('quotations', 'quotations', FALSE)");
    expect(rlsSql).toContain("('invoices', 'invoices', FALSE)");
    expect(rlsSql).toContain("('branding', 'branding', TRUE)");
  });

  it('provides independent supabase/config.toml and empty .env.example placeholders', () => {
    const configToml = fs.readFileSync(path.join(process.cwd(), 'supabase', 'config.toml'), 'utf8');
    expect(configToml).toContain('project_id = "vvubfswyycgcarsjzxud"');

    const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8');
    expect(envExample).toMatch(/NEXT_PUBLIC_SUPABASE_URL=\s*$/m);
    expect(envExample).toMatch(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=\s*$/m);
    expect(envExample).toMatch(/SUPABASE_SECRET_KEY=\s*$/m);
    expect(envExample).toMatch(/RESEND_API_KEY=\s*$/m);
    expect(envExample).toMatch(/CRON_SECRET=\s*$/m);
  });
});
