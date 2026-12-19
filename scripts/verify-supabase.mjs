import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = fs.existsSync(path.join(process.cwd(), '.env.local'))
    ? path.join(process.cwd(), '.env.local')
    : path.join(process.cwd(), '.env');

  if (!fs.existsSync(envPath)) {
    throw new Error('Neither .env.local nor .env was found');
  }

  const parsed = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const idx = line.indexOf('=');
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    parsed[key] = val;
  }
  return parsed;
}

async function main() {
  const env = loadEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY are required');
  }

  const host = new URL(url).hostname;
  console.log(`Verifying Supabase project: ${host}`);

  const supabase = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const requiredTables = [
    'company_settings',
    'site_settings',
    'roles',
    'permissions',
    'services',
    'products',
    'portfolio',
    'customers',
    'leads',
    'quotations',
    'invoices',
    'payments',
    'expenses',
    'projects',
    'audit_logs',
  ];

  let failures = 0;
  for (const table of requiredTables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    if (error) {
      console.error(`  [MISSING/ERR] ${table}: ${error.message}`);
      failures += 1;
    } else {
      console.log(`  [OK] ${table} (rows: ${count ?? 0})`);
    }
  }

  const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
  if (bucketErr) {
    console.error(`  [ERR] Storage buckets: ${bucketErr.message}`);
    failures += 1;
  } else {
    console.log(`  [OK] Storage buckets count: ${buckets?.length ?? 0}`);
  }

  if (failures > 0) {
    console.error(`\nVerification failed with ${failures} issue(s). Apply supabase/migrations/0001..0008 and supabase/seed.sql first.`);
    process.exit(1);
  }
  console.log('\nAll verified Supabase tables and storage buckets are ready!');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
