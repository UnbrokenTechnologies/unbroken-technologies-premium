# Unbroken Technologies — Complete Setup, Deployment & Operations Guide

This guide walks through every step from local setup to production Vercel + Supabase deployment, backup/recovery, and verification.

---

## 1. Installing Node.js
1. Download **Node.js 20 LTS or 22 LTS** from [nodejs.org](https://nodejs.org/).
2. Verify installation in PowerShell / Terminal:
   ```bash
   node -v
   npm -v
   ```

## 2. Installing Dependencies
Inside `unbroken-technologies-premium`:
```bash
npm ci
```

## 3. Creating a Supabase Project
1. Sign in to [supabase.com](https://supabase.com/) and create a new organization and project (`unbroken-technologies-prod`) in the **Mumbai (`ap-south-1`)** region for lowest latency in India.
2. Open **Project Settings → API** and note:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon` / `publishable` key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
   - `service_role` / `secret` key (`SUPABASE_SECRET_KEY` — **never expose publicly**)

## 4. Applying SQL Migrations
Run the SQL files in `supabase/migrations/` **in numerical order** (`0001` through `0008`) inside **Supabase Dashboard → SQL Editor** (or via Supabase CLI `supabase db push`):
1. `0001_auth_rbac_employees.sql`
2. `0002_company_website_cms_seo.sql`
3. `0003_crm_customers_leads.sql`
4. `0004_sales_tax_items_quotations_invoices.sql`
5. `0005_finance_payments_expenses_ledger.sql`
6. `0006_projects_hr_ops_audit.sql`
7. `0007_transactional_functions_and_views.sql`
8. `0008_rls_and_storage_policies.sql`

Then run `supabase/seed.sql` to populate Unbroken Technologies company settings, 11 RBAC roles, permissions, tax rates, financial years, document sequences, templates, services, products, portfolio, FAQs, and legal pages.

## 5. Setting Up Storage
Migration `0008_rls_and_storage_policies.sql` automatically creates:
- **Public buckets**: `branding`, `website-images`, `product-images`, `portfolio-images`, `blog-images`, `brochures`
- **Private buckets**: `quotations`, `invoices`, `receipts`, `credit-notes`, `customer-documents`, `payment-proofs`, `expense-receipts`, `resumes`, `signatures`, `company-stamps`, `business-exports`

## 6. Creating the First Super Admin
1. Go to **Supabase Dashboard → Authentication → Users → Add User** and create your admin email + strong password (check *Auto Confirm User*).
2. Run this SQL in **Supabase SQL Editor** (replace with your admin email):
   ```sql
   INSERT INTO public.user_roles (user_id, role_id)
   SELECT p.id, r.id
   FROM public.profiles p
   CROSS JOIN public.roles r
   WHERE p.email = 'your-admin@unbroken-tech.in'
     AND r.slug = 'super_admin'
   ON CONFLICT DO NOTHING;
   ```
3. Optional: Enable **TOTP MFA** in your Supabase profile settings for hardware/app 2FA on `/admin/login`.

## 7. Running Locally
1. Copy `.env.example` to `.env.local` and fill in your credentials.
2. Start development server:
   ```bash
   npm run dev
   ```
3. Visit `http://localhost:3000` (Public Site) and `http://localhost:3000/admin/login` (Admin Portal).

## 8. Connecting GitHub
1. Initialize Git (if not already) and push to a **private** GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial production release"
   git branch -M main
   git remote add origin <your-private-repo-url>
   git push -u origin main
   ```

## 9. Importing Project into Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Framework Preset: **Next.js**
3. Root Directory: `.` (Project Root)
4. Install Command: `npm ci`
5. Build Command: `npm run build`
6. Output Directory: Next.js default (`.next`)

## 10. Configuring Environment Variables
Configure separate sets for **Development**, **Preview**, and **Production** in Vercel → **Project Settings → Environment Variables**:
- `NEXT_PUBLIC_SITE_URL` (`https://www.unbroken-tech.in` in Production)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (Server-only; never prefix with `NEXT_PUBLIC_`)
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
- `CRON_SECRET` (Generate with `openssl rand -hex 32`)
- Optional analytics & Turnstile: `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`

## 11. Deploying Application
Trigger a deployment from Vercel or push to `main`. Verify `vercel.json` cron `/api/cron/jobs` registers cleanly.

## 12. Connecting Custom Domain
1. In Vercel → **Domains**, add `www.unbroken-tech.in` and `unbroken-tech.in` (redirect apex to `www`).
2. Update DNS `A` / `CNAME` records at your domain registrar as instructed by Vercel.

## 13. Configuring Authentication Redirects
In **Supabase Dashboard → Authentication → URL Configuration**:
- Set **Site URL** to `https://www.unbroken-tech.in`
- Add **Redirect URLs**:
  - `https://www.unbroken-tech.in/admin/**`
  - `http://localhost:3000/admin/**`

## 14. Setting Up Email Delivery
1. Verify your domain (`unbroken-tech.in`) in [Resend](https://resend.com/) (SPF, DKIM, DMARC) OR configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.
2. Set `RESEND_API_KEY` and `EMAIL_FROM="Unbroken Technologies <noreply@unbroken-tech.in>"`.

## 15. Testing PDF Generation
1. Log into `/admin/login`.
2. Open any Quotation, Invoice, or Payment Receipt and click **Download PDF**.
3. Verify the official logo, `₹` Rupee symbol formatting, UPI QR code, and multi-page wrapping render cleanly.

## 16. Testing Quotations and Invoices
1. Create a test customer in `/admin/customers`.
2. Create a quotation in `/admin/quotations/new` (e.g., ₹70,000, 7-day validity, 45-day timeline, 50/30/20 milestones).
3. Accept quotation, convert to Invoice draft, click **Issue Invoice**, record payments in `/admin/payments`, and inspect `/admin/customers/[id]` ledger.

## 17. Configuring Google Analytics & Clarity
Add `NEXT_PUBLIC_GA_MEASUREMENT_ID` (`G-XXXXXXXXXX`), `NEXT_PUBLIC_GTM_ID`, and/or `NEXT_PUBLIC_CLARITY_ID` in Vercel. Conversion events fire without transmitting customer PII or monetary totals.

## 18. Configuring Search Console
1. Add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` from Google Search Console.
2. Submit `https://www.unbroken-tech.in/sitemap.xml` in Search Console.
3. Confirm `/admin/`, `/documents/`, and `/api/` are disallowed in `/robots.txt` and tagged `X-Robots-Tag: noindex`.

## 19. Backup and Recovery
- **Application-Level Manual Export**: `/admin/settings` → **Run Manual Backup** exports core tables (`customers`, `leads`, `quotations`, `invoices`, `payments`, `expenses`, `projects`) as timestamped JSON into the private `business-exports` bucket and logs to `backup_logs`.
- **Database & Storage Plan Limitations**:
  - **Supabase Free Plan**: Daily automated database snapshots are *not* included; use manual `pg_dump` or `/admin/settings` exports regularly.
  - **Supabase Pro Plan (Recommended for Production)**: Includes automated daily database backups and Point-in-Time Recovery (PITR).
  - **Vercel Hobby vs. Pro**: Hobby allows 1 daily cron job (configured in `vercel.json` at `0 2 * * *`). Higher-frequency cron schedules and commercial SLA uptime require **Vercel Pro**.
- **Pre-Restore Protocol**: Always export a pre-restore snapshot before any destructive restore, test restores on a staging Supabase branch first, and verify ledger balances (`calculate_outstanding`) post-restore.

## 20. Production Verification Checklist
- [ ] All 8 migrations + `seed.sql` applied
- [ ] Super Admin assigned and MFA enabled
- [ ] Bank account & GST registration status verified in `/admin/settings`
- [ ] Email domain SPF/DKIM verified and test quotation email delivered
- [ ] `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` pass
