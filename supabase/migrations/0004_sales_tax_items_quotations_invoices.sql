-- ============================================================================
-- Migration 0004: Item Master, Tax, Financial Years, Quotations, Invoices & Credit Notes
-- ============================================================================

-- 1. Item Master & Tax Rates
CREATE TABLE IF NOT EXISTS public.item_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tax_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  rate_percent NUMERIC(5,2) NOT NULL CHECK (rate_percent >= 0 AND rate_percent <= 100),
  cgst_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  sgst_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  igst_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  utgst_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  tax_type TEXT NOT NULL DEFAULT 'gst' CHECK (tax_type IN ('gst', 'exempt', 'non_gst', 'zero_rated')),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_code TEXT NOT NULL UNIQUE,
  item_type TEXT NOT NULL DEFAULT 'service' CHECK (item_type IN ('product', 'service')),
  category_id UUID REFERENCES public.item_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  hsn_sac_code TEXT,
  unit TEXT NOT NULL DEFAULT 'Project' CHECK (unit IN ('Project', 'Service', 'Hour', 'Day', 'Month', 'Year', 'License', 'User', 'Quantity', 'Custom')),
  custom_unit TEXT,
  default_rate NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (default_rate >= 0),
  default_tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (default_tax_rate >= 0),
  default_discount_type TEXT NOT NULL DEFAULT 'percent' CHECK (default_discount_type IN ('percent', 'fixed')),
  default_discount_value NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (default_discount_value >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_items_updated_at
  BEFORE UPDATE ON public.items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Financial Years, Atomic Document Sequences & Templates
CREATE TABLE IF NOT EXISTS public.financial_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE, -- e.g., '26-27'
  label TEXT NOT NULL,       -- e.g., 'FY 2026-2027'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date)
);

CREATE TABLE IF NOT EXISTS public.document_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type TEXT NOT NULL CHECK (doc_type IN ('quotation', 'invoice', 'proforma', 'receipt', 'credit_note', 'expense', 'customer', 'lead', 'project', 'employee')),
  financial_year_code TEXT NOT NULL, -- '26-27' or 'GLOBAL'
  prefix TEXT NOT NULL,
  next_number BIGINT NOT NULL DEFAULT 1 CHECK (next_number >= 1),
  padding INTEGER NOT NULL DEFAULT 4 CHECK (padding BETWEEN 1 AND 10),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (doc_type, financial_year_code)
);

CREATE TABLE IF NOT EXISTS public.document_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN ('premium_corporate', 'modern_minimal', 'classic_professional')),
  name TEXT NOT NULL,
  description TEXT,
  accent_color TEXT DEFAULT '#08A9DB',
  secondary_color TEXT DEFAULT '#7849B5',
  show_logo BOOLEAN NOT NULL DEFAULT TRUE,
  show_qr BOOLEAN NOT NULL DEFAULT TRUE,
  show_signature BOOLEAN NOT NULL DEFAULT TRUE,
  show_stamp BOOLEAN NOT NULL DEFAULT TRUE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Quotations, Versions, Line Items, Milestones & Acceptances
CREATE TABLE IF NOT EXISTS public.quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_number TEXT NOT NULL UNIQUE,
  version_number INTEGER NOT NULL DEFAULT 1,
  parent_quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  financial_year_code TEXT NOT NULL DEFAULT '26-27',
  project_name TEXT NOT NULL,
  quotation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until DATE NOT NULL,
  validity_days INTEGER NOT NULL DEFAULT 7,
  development_timeline_days INTEGER NOT NULL DEFAULT 45,
  currency TEXT NOT NULL DEFAULT 'INR',
  tax_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  tax_mode TEXT NOT NULL DEFAULT 'exclusive' CHECK (tax_mode IN ('exclusive', 'inclusive')),
  place_of_supply_state TEXT DEFAULT 'West Bengal',
  place_of_supply_code TEXT DEFAULT '19',
  overall_discount_type TEXT NOT NULL DEFAULT 'fixed' CHECK (overall_discount_type IN ('fixed', 'percent')),
  overall_discount_value NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  additional_charges NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  rounding_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  subtotal NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  item_discount_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  overall_discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  taxable_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  round_off NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  grand_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  invoiced_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired', 'revised', 'converted', 'cancelled')),
  project_overview TEXT,
  scope_of_work TEXT,
  key_deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  features_modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  technology_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  maintenance_support TEXT,
  exclusions TEXT,
  terms_and_conditions TEXT,
  additional_notes TEXT,
  prepared_by UUID REFERENCES public.profiles(id),
  customer_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  company_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  share_token TEXT UNIQUE,
  share_token_expires_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  pdf_file_path TEXT,
  template_code TEXT NOT NULL DEFAULT 'premium_corporate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_quotations_updated_at
  BEFORE UPDATE ON public.quotations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.quotation_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (quotation_id, version_number)
);

CREATE TABLE IF NOT EXISTS public.quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  description TEXT,
  hsn_sac_code TEXT,
  quantity NUMERIC(12,3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit TEXT NOT NULL DEFAULT 'Project',
  unit_price NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (unit_price >= 0),
  discount_type TEXT NOT NULL DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percent')),
  discount_value NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (discount_value >= 0),
  discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (tax_rate >= 0),
  taxable_value NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  line_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quotation_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  percentage NUMERIC(5,2) NOT NULL CHECK (percentage > 0 AND percentage <= 100),
  amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
  due_stage TEXT,
  invoiced_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quotation_acceptances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('accepted', 'rejected')),
  signer_name TEXT NOT NULL,
  signer_email TEXT,
  signer_designation TEXT,
  remarks TEXT,
  ip_address INET,
  user_agent TEXT,
  acted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Invoices, Items, Quotation Links, Credit Notes & Document Files
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE, -- NULL allowed only for drafts until issued; assigned atomically
  draft_reference TEXT NOT NULL UNIQUE,
  document_type TEXT NOT NULL DEFAULT 'tax_invoice' CHECK (document_type IN ('tax_invoice', 'non_gst_invoice', 'proforma_invoice', 'bill_of_supply')),
  is_proforma BOOLEAN GENERATED ALWAYS AS (document_type = 'proforma_invoice') STORED,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
  financial_year_code TEXT NOT NULL DEFAULT '26-27',
  po_reference TEXT,
  project_name TEXT,
  invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '15 days'),
  currency TEXT NOT NULL DEFAULT 'INR',
  tax_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  tax_mode TEXT NOT NULL DEFAULT 'exclusive' CHECK (tax_mode IN ('exclusive', 'inclusive')),
  reverse_charge BOOLEAN NOT NULL DEFAULT FALSE,
  supplier_state TEXT DEFAULT 'West Bengal',
  supplier_state_code TEXT DEFAULT '19',
  place_of_supply_state TEXT DEFAULT 'West Bengal',
  place_of_supply_code TEXT DEFAULT '19',
  is_interstate BOOLEAN NOT NULL DEFAULT FALSE,
  overall_discount_type TEXT NOT NULL DEFAULT 'fixed' CHECK (overall_discount_type IN ('fixed', 'percent')),
  overall_discount_value NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  additional_charges NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  rounding_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  subtotal NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  item_discount_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  overall_discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  taxable_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  utgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  round_off NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  grand_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  advance_applied NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  amount_paid NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  credited_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  balance_due NUMERIC(14,2) GENERATED ALWAYS AS (GREATEST(grand_total - amount_paid - advance_applied - credited_amount, 0.00)) STORED,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'sent', 'partially_paid', 'paid', 'overdue', 'cancelled', 'credited')),
  payment_terms TEXT,
  terms_and_conditions TEXT,
  notes TEXT,
  bank_account_id UUID,
  customer_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  company_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  bank_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  issued_at TIMESTAMPTZ,
  issued_by UUID REFERENCES public.profiles(id),
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES public.profiles(id),
  cancellation_reason TEXT,
  pdf_file_path TEXT,
  template_code TEXT NOT NULL DEFAULT 'premium_corporate',
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  description TEXT,
  hsn_sac_code TEXT,
  quantity NUMERIC(12,3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit TEXT NOT NULL DEFAULT 'Project',
  unit_price NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (unit_price >= 0),
  discount_type TEXT NOT NULL DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percent')),
  discount_value NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (discount_value >= 0),
  discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (tax_rate >= 0),
  taxable_value NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  utgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  line_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.invoice_quotation_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE RESTRICT,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.quotation_milestones(id) ON DELETE SET NULL,
  conversion_mode TEXT NOT NULL CHECK (conversion_mode IN ('full', 'milestone', 'partial', 'remaining')),
  allocated_amount NUMERIC(14,2) NOT NULL CHECK (allocated_amount > 0),
  idempotency_key TEXT UNIQUE,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (quotation_id, invoice_id)
);

-- 5. Credit Notes
CREATE TABLE IF NOT EXISTS public.credit_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_note_number TEXT NOT NULL UNIQUE,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  financial_year_code TEXT NOT NULL DEFAULT '26-27',
  credit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reason TEXT NOT NULL,
  tax_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  taxable_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  total_amount NUMERIC(14,2) NOT NULL CHECK (total_amount > 0),
  status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('draft', 'issued', 'applied', 'cancelled')),
  notes TEXT,
  pdf_file_path TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.credit_note_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_note_id UUID NOT NULL REFERENCES public.credit_notes(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  hsn_sac_code TEXT,
  quantity NUMERIC(12,3) NOT NULL DEFAULT 1,
  unit_price NUMERIC(14,2) NOT NULL,
  tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  taxable_value NUMERIC(14,2) NOT NULL,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  line_total NUMERIC(14,2) NOT NULL
);

-- 6. Immutable Document Files Archive
CREATE TABLE IF NOT EXISTS public.document_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type TEXT NOT NULL CHECK (doc_type IN ('quotation', 'invoice', 'proforma', 'receipt', 'credit_note', 'statement', 'report')),
  entity_id UUID NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  bucket_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes BIGINT,
  checksum_sha256 TEXT,
  generated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotations_customer ON public.quotations(customer_id);
CREATE INDEX idx_quotations_status ON public.quotations(status);
CREATE INDEX idx_invoices_customer ON public.invoices(customer_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
CREATE INDEX idx_invoices_due_date ON public.invoices(due_date) WHERE status IN ('issued', 'sent', 'partially_paid', 'overdue');
CREATE INDEX idx_credit_notes_invoice ON public.credit_notes(invoice_id);
CREATE INDEX idx_document_files_entity ON public.document_files(doc_type, entity_id);
