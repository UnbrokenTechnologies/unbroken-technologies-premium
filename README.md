# Unbroken Technologies — Corporate Website & Business Management System

Integrated Next.js App Router + Supabase PostgreSQL single-company corporate website, CMS, CRM, quotation, GST invoicing, payment collection, expense, project, HR/RBAC, reporting, and A4 PDF platform for **Unbroken Technologies**.

## Quick Commands

```bash
npm ci              # Install exact locked dependencies
npm run dev         # Start local development server
npm run typecheck   # Run TypeScript strict typecheck
npm run lint        # Run ESLint
npm run test        # Run Vitest unit & integration suites
npm run test:e2e    # Run Playwright E2E tests
npm run build       # Production Next.js build
npm run start       # Start production server
```

## Key Documentation
- Environment variables: [`.env.example`](.env.example)
- Database migrations & seed: [`supabase/migrations/`](supabase/migrations/) and [`supabase/seed.sql`](supabase/seed.sql)
- Complete 20-step deployment, backup & operations guide: [`docs/DEPLOYMENT_AND_SETUP.md`](docs/DEPLOYMENT_AND_SETUP.md)
- Implementation tracker: [`TASKS.md`](TASKS.md)
