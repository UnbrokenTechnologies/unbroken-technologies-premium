-- ============================================================================
-- Combined Setup Script for Supabase Project: vvubfswyycgcarsjzxud
-- Generated from supabase/migrations/0001..0008 + supabase/seed.sql
-- ============================================================================


-- >>> 0001_auth_rbac_employees.sql
-- ============================================================================
-- Migration 0001: Authentication, Departments, Employees & Granular RBAC
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  head_employee_id UUID,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Roles & Permissions
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT TRUE,
  hierarchy_level INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_roles_updated_at
  BEFORE UPDATE ON public.roles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id)
);

-- 4. Employees
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  employee_code TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  full_name TEXT GENERATED ALWAYS AS (trim(first_name || ' ' || last_name)) STORED,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  whatsapp TEXT,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  designation TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'probation', 'inactive', 'terminated')),
  joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
  exit_date DATE,
  reporting_manager_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  pan_number TEXT,
  bank_account_name TEXT,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  emergency_contact TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

ALTER TABLE public.departments
  ADD CONSTRAINT fk_departments_head_employee
  FOREIGN KEY (head_employee_id) REFERENCES public.employees(id) ON DELETE SET NULL;

CREATE TRIGGER trg_employees_updated_at
  BEFORE UPDATE ON public.employees
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.employee_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('project', 'lead', 'customer', 'department')),
  entity_id UUID NOT NULL,
  role_label TEXT,
  assigned_from DATE DEFAULT CURRENT_DATE,
  assigned_until DATE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id)
);

CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_role_permissions_role_id ON public.role_permissions(role_id);
CREATE INDEX idx_employees_department_id ON public.employees(department_id);
CREATE INDEX idx_employees_status ON public.employees(status);
CREATE INDEX idx_employee_assignments_employee ON public.employee_assignments(employee_id, entity_type);

-- 5. Server-side RBAC helper functions (used in RLS & RPCs)
CREATE OR REPLACE FUNCTION public.has_role(p_user_id UUID, p_role_slug TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.slug = p_role_slug
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(p_user_id, 'super_admin');
$$;

CREATE OR REPLACE FUNCTION public.is_staff_user(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = p_user_id
      AND p.is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(p_user_id UUID, p_permission_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    LEFT JOIN public.role_permissions rp ON rp.role_id = r.id
    LEFT JOIN public.permissions perm ON perm.id = rp.permission_id
    WHERE p.id = p_user_id
      AND p.is_active = TRUE
      AND (r.slug = 'super_admin' OR perm.code = p_permission_code)
  );
$$;


-- >>> 0002_company_website_cms_seo.sql
-- ============================================================================
-- Migration 0002: Company Settings, Website CMS, Products, Portfolio, Blog & SEO
-- ============================================================================

-- 1. Company Settings (single company master record)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL DEFAULT 'Unbroken Technologies',
  legal_name TEXT NOT NULL DEFAULT 'Unbroken Technologies',
  tagline TEXT NOT NULL DEFAULT 'Technology That Moves Business Forward.',
  logo_url TEXT NOT NULL DEFAULT '/branding/unbroken-technologies.webp',
  logo_png_url TEXT NOT NULL DEFAULT '/branding/unbroken-technologies.png',
  signature_url TEXT,
  stamp_url TEXT,
  email TEXT NOT NULL DEFAULT 'info@unbroken-tech.in',
  support_email TEXT DEFAULT 'technologiesunbroken@gmail.com',
  phone TEXT NOT NULL DEFAULT '+91 8918035775',
  whatsapp TEXT DEFAULT '+91 8918035775',
  website TEXT NOT NULL DEFAULT 'https://www.unbroken-tech.in',
  registered_address TEXT NOT NULL DEFAULT 'Adalpur, Mohanpur, Medinipur(W), 721436, WB, INDIA',
  corporate_address TEXT NOT NULL DEFAULT 'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091, WB, INDIA',
  country TEXT NOT NULL DEFAULT 'India',
  state TEXT NOT NULL DEFAULT 'West Bengal',
  state_code TEXT NOT NULL DEFAULT '19',
  city TEXT NOT NULL DEFAULT 'Kolkata',
  pin_code TEXT NOT NULL DEFAULT '700091',
  business_hours JSONB NOT NULL DEFAULT '{"weekdays":"Monday - Friday: 9:00 AM - 6:00 PM IST","saturday":"Saturday: 9:00 AM - 5:00 PM IST","sunday":"Closed"}'::jsonb,
  gst_registered BOOLEAN NOT NULL DEFAULT FALSE,
  gstin TEXT,
  pan TEXT,
  cin TEXT,
  default_currency TEXT NOT NULL DEFAULT 'INR',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  facebook_url TEXT,
  twitter_url TEXT,
  linkedin_url TEXT,
  instagram_url TEXT,
  youtube_url TEXT,
  github_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Site & Document Global Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_prefix TEXT NOT NULL DEFAULT 'UT/QTN',
  invoice_prefix TEXT NOT NULL DEFAULT 'UT',
  proforma_prefix TEXT NOT NULL DEFAULT 'UT/PI',
  receipt_prefix TEXT NOT NULL DEFAULT 'UT/RCPT',
  credit_note_prefix TEXT NOT NULL DEFAULT 'UT/CN',
  expense_prefix TEXT NOT NULL DEFAULT 'UT/EXP',
  default_quotation_validity_days INTEGER NOT NULL DEFAULT 7 CHECK (default_quotation_validity_days > 0),
  default_development_timeline_days INTEGER NOT NULL DEFAULT 45 CHECK (default_development_timeline_days > 0),
  default_advance_pct NUMERIC(5,2) NOT NULL DEFAULT 50.00,
  default_second_pct NUMERIC(5,2) NOT NULL DEFAULT 30.00,
  default_final_pct NUMERIC(5,2) NOT NULL DEFAULT 20.00,
  default_tax_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  default_tax_rate NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  default_pdf_template TEXT NOT NULL DEFAULT 'premium_corporate' CHECK (default_pdf_template IN ('premium_corporate', 'modern_minimal', 'classic_professional')),
  default_payment_terms TEXT NOT NULL DEFAULT '50% Advance, 30% Second Milestone, 20% Final Delivery',
  default_quotation_terms TEXT,
  default_invoice_terms TEXT,
  default_footer_note TEXT DEFAULT 'This is a computer-generated document from Unbroken Technologies.',
  ga_measurement_id TEXT,
  gtm_id TEXT,
  clarity_id TEXT,
  search_console_verification TEXT,
  robots_index_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Navigation Menus & Items
CREATE TABLE IF NOT EXISTS public.navigation_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID NOT NULL REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  badge TEXT,
  column_group TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CMS Pages, Sections & Revisions
CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  page_type TEXT NOT NULL DEFAULT 'standard' CHECK (page_type IN ('home', 'standard', 'legal', 'city', 'landing')),
  hero_eyebrow TEXT,
  hero_heading TEXT,
  hero_description TEXT,
  content_html TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.profiles(id),
  UNIQUE (page_id, section_key)
);

CREATE TABLE IF NOT EXISTS public.content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  snapshot JSONB NOT NULL,
  change_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id)
);

-- 5. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_title TEXT,
  tagline TEXT,
  description TEXT NOT NULL,
  content_html TEXT,
  icon_name TEXT DEFAULT 'Code2',
  cover_image_url TEXT,
  category TEXT DEFAULT 'Software Engineering',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  process_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  primary_keyword TEXT,
  secondary_keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Software Products, Modules, Features & Images
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_name TEXT,
  tagline TEXT,
  overview TEXT NOT NULL,
  description TEXT,
  icon_name TEXT DEFAULT 'Layers',
  cover_image_url TEXT,
  brochure_url TEXT,
  category TEXT DEFAULT 'Enterprise Software',
  deployment_options JSONB NOT NULL DEFAULT '["Cloud SaaS / Dedicated Cloud", "On-Premise Enterprise Server", "Hybrid Deployment"]'::jsonb,
  integrations JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  demo_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.product_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  capabilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Industries & Technologies
CREATE TABLE IF NOT EXISTS public.industries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT NOT NULL,
  challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
  solutions JSONB NOT NULL DEFAULT '[]'::jsonb,
  icon_name TEXT DEFAULT 'Building2',
  cover_image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Frontend', 'Backend', 'Mobile', 'Database', 'Cloud & DevOps', 'AI & Data', 'Security')),
  description TEXT,
  logo_url TEXT,
  official_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Portfolio & Case Studies
CREATE TABLE IF NOT EXISTS public.portfolio (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  client_name TEXT,
  industry TEXT,
  service_category TEXT,
  summary TEXT NOT NULL,
  challenge TEXT,
  solution TEXT,
  architecture_notes TEXT,
  deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  live_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TABLE IF NOT EXISTS public.case_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id UUID REFERENCES public.portfolio(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  client_name TEXT,
  industry TEXT,
  executive_summary TEXT NOT NULL,
  problem_statement TEXT,
  solution_architecture TEXT,
  implementation_timeline TEXT,
  technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
  business_impact JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Clients, Testimonials, Team & FAQs
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  industry TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_role TEXT,
  company_name TEXT,
  avatar_url TEXT,
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  project_slug TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  department TEXT,
  bio TEXT,
  avatar_url TEXT,
  linkedin_url TEXT,
  twitter_url TEXT,
  github_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL DEFAULT 'General',
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  page_scope TEXT NOT NULL DEFAULT 'home',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Blog System
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blog_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  role TEXT,
  bio TEXT,
  avatar_url TEXT,
  linkedin_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content_html TEXT NOT NULL,
  cover_image_url TEXT,
  category_id UUID REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  reading_time_minutes INTEGER NOT NULL DEFAULT 5,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  canonical_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. Media Library, SEO Metadata & 301 Redirects
CREATE TABLE IF NOT EXISTS public.media_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  width INTEGER,
  height INTEGER,
  alt_text TEXT,
  caption TEXT,
  folder TEXT DEFAULT 'general',
  uploaded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (bucket_name, storage_path)
);

CREATE TABLE IF NOT EXISTS public.seo_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_path TEXT NOT NULL UNIQUE,
  page_type TEXT DEFAULT 'page',
  meta_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  canonical_url TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image_url TEXT,
  keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
  noindex BOOLEAN NOT NULL DEFAULT FALSE,
  nofollow BOOLEAN NOT NULL DEFAULT FALSE,
  structured_data JSONB,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TABLE IF NOT EXISTS public.redirects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_path TEXT NOT NULL UNIQUE,
  destination_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302, 307, 308)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  hit_count BIGINT NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id)
);

CREATE INDEX idx_services_published ON public.services(is_published, sort_order);
CREATE INDEX idx_products_published ON public.products(is_published, sort_order);
CREATE INDEX idx_portfolio_published ON public.portfolio(is_published, sort_order);
CREATE INDEX idx_blog_posts_published ON public.blog_posts(is_published, published_at DESC);
CREATE INDEX idx_seo_metadata_route ON public.seo_metadata(route_path);
CREATE INDEX idx_redirects_source ON public.redirects(source_path) WHERE is_active = TRUE;


-- >>> 0003_crm_customers_leads.sql
-- ============================================================================
-- Migration 0003: CRM, Leads, Enquiries & Customer Master
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code TEXT NOT NULL UNIQUE,
  customer_type TEXT NOT NULL DEFAULT 'company' CHECK (customer_type IN ('individual', 'company')),
  customer_name TEXT NOT NULL,
  company_name TEXT,
  contact_person TEXT,
  designation TEXT,
  mobile TEXT NOT NULL,
  whatsapp TEXT,
  email TEXT,
  gstin TEXT,
  pan TEXT,
  billing_address TEXT,
  shipping_address TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  state TEXT NOT NULL DEFAULT 'West Bengal',
  state_code TEXT NOT NULL DEFAULT '19',
  city TEXT,
  pin_code TEXT,
  payment_terms TEXT DEFAULT 'Net 15 Days',
  opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  internal_notes TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
  source_lead_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  address_type TEXT NOT NULL DEFAULT 'billing' CHECK (address_type IN ('billing', 'shipping', 'registered')),
  label TEXT,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  state_code TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  pin_code TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  company_name TEXT,
  email TEXT,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  source TEXT NOT NULL DEFAULT 'website_contact' CHECK (source IN (
    'website_contact', 'request_quote', 'product_demo', 'consultation',
    'google', 'facebook', 'instagram', 'whatsapp', 'referral', 'direct', 'other'
  )),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN (
    'new', 'contacted', 'qualified', 'follow_up', 'meeting_scheduled',
    'quotation_sent', 'negotiation', 'won', 'lost'
  )),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  service_interest TEXT,
  product_interest TEXT,
  estimated_budget NUMERIC(14,2),
  requirements TEXT,
  assigned_to UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  converted_customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  converted_at TIMESTAMPTZ,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  landing_page TEXT,
  ip_address INET,
  lost_reason TEXT,
  next_followup_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id)
);

ALTER TABLE public.customers
  ADD CONSTRAINT fk_customers_source_lead
  FOREIGN KEY (source_lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;

CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('created', 'status_change', 'call', 'email', 'whatsapp', 'meeting', 'note', 'quotation_created', 'converted')),
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  performed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lead_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  followup_at TIMESTAMPTZ NOT NULL,
  channel TEXT NOT NULL DEFAULT 'call' CHECK (channel IN ('call', 'email', 'whatsapp', 'meeting', 'other')),
  agenda TEXT NOT NULL,
  outcome TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'missed', 'cancelled')),
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.consultation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  topic TEXT NOT NULL,
  preferred_date DATE,
  preferred_time_slot TEXT,
  timezone TEXT DEFAULT 'Asia/Kolkata',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  team_size TEXT,
  preferred_date DATE,
  requirements TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quotation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  service_name TEXT,
  project_title TEXT NOT NULL,
  budget_range TEXT,
  timeline_expectation TEXT,
  requirements TEXT NOT NULL,
  attachment_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'quoted', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_customers_name ON public.customers(customer_name);
CREATE INDEX idx_customers_email ON public.customers(email);
CREATE INDEX idx_customers_mobile ON public.customers(mobile);
CREATE INDEX idx_leads_status ON public.leads(status);
CREATE INDEX idx_leads_source ON public.leads(source);
CREATE INDEX idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX idx_lead_followups_due ON public.lead_followups(followup_at) WHERE status = 'scheduled';


-- >>> 0004_sales_tax_items_quotations_invoices.sql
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


-- >>> 0005_finance_payments_expenses_ledger.sql
-- ============================================================================
-- Migration 0005: Bank Accounts, Payments, Receipts, Advances, Expenses & Ledger
-- ============================================================================

-- 1. Bank Accounts & Payment Methods
CREATE TABLE IF NOT EXISTS public.bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_name TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  branch TEXT,
  account_number TEXT NOT NULL,
  ifsc_code TEXT NOT NULL,
  upi_id TEXT,
  qr_code_url TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.profiles(id)
);

CREATE TRIGGER trg_bank_accounts_updated_at
  BEFORE UPDATE ON public.bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.invoices
  ADD CONSTRAINT fk_invoices_bank_account
  FOREIGN KEY (bank_account_id) REFERENCES public.bank_accounts(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  requires_reference BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 2. Payments, Allocations, Reversals & Receipts
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  financial_year_code TEXT NOT NULL DEFAULT '26-27',
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  allocated_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (allocated_amount >= 0),
  unallocated_amount NUMERIC(14,2) GENERATED ALWAYS AS (GREATEST(amount - allocated_amount, 0.00)) STORED,
  payment_method_code TEXT NOT NULL REFERENCES public.payment_methods(code),
  transaction_reference TEXT,
  bank_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
  payment_proof_path TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'posted' CHECK (status IN ('posted', 'reversed', 'refunded')),
  is_advance BOOLEAN NOT NULL DEFAULT FALSE,
  verification_source TEXT NOT NULL DEFAULT 'manual_admin' CHECK (verification_source IN ('manual_admin', 'verified_gateway_webhook')),
  idempotency_key TEXT UNIQUE,
  recorded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE RESTRICT,
  allocated_amount NUMERIC(14,2) NOT NULL CHECK (allocated_amount > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reversed')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payment_reversals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL UNIQUE REFERENCES public.payments(id) ON DELETE RESTRICT,
  reversal_number TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  reversed_amount NUMERIC(14,2) NOT NULL CHECK (reversed_amount > 0),
  reversed_by UUID NOT NULL REFERENCES public.profiles(id),
  reversed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payment_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT NOT NULL UNIQUE,
  payment_id UUID NOT NULL UNIQUE REFERENCES public.payments(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  receipt_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  pdf_file_path TEXT,
  template_code TEXT NOT NULL DEFAULT 'premium_corporate',
  issued_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Customer Advances & Refunds
CREATE TABLE IF NOT EXISTS public.customer_advances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  original_amount NUMERIC(14,2) NOT NULL CHECK (original_amount > 0),
  remaining_amount NUMERIC(14,2) NOT NULL CHECK (remaining_amount >= 0),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'partially_applied', 'exhausted', 'refunded', 'reversed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advance_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advance_id UUID NOT NULL REFERENCES public.customer_advances(id) ON DELETE RESTRICT,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  applied_by UUID REFERENCES public.profiles(id),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  payment_id UUID REFERENCES public.payments(id) ON DELETE RESTRICT,
  advance_id UUID REFERENCES public.customer_advances(id) ON DELETE RESTRICT,
  refund_date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_method_code TEXT NOT NULL REFERENCES public.payment_methods(code),
  transaction_reference TEXT,
  reason TEXT NOT NULL,
  recorded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Expense Categories & Expenses
CREATE TABLE IF NOT EXISTS public.expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_number TEXT NOT NULL UNIQUE,
  financial_year_code TEXT NOT NULL DEFAULT '26-27',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  category_id UUID NOT NULL REFERENCES public.expense_categories(id) ON DELETE RESTRICT,
  vendor_name TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (tax_amount >= 0),
  total_amount NUMERIC(14,2) GENERATED ALWAYS AS (amount + tax_amount) STORED,
  payment_method_code TEXT REFERENCES public.payment_methods(code),
  reference_number TEXT,
  bank_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
  receipt_path TEXT,
  employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  approval_status TEXT NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'submitted', 'approved', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id),
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Double-Entry / Customer & Financial Ledger Entries
CREATE TABLE IF NOT EXISTS public.ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT,
  reference_type TEXT NOT NULL CHECK (reference_type IN ('opening_balance', 'invoice', 'payment', 'payment_reversal', 'credit_note', 'refund', 'advance_allocation', 'expense')),
  reference_id UUID NOT NULL,
  document_number TEXT NOT NULL,
  description TEXT NOT NULL,
  debit_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (debit_amount >= 0),
  credit_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (credit_amount >= 0),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (NOT (debit_amount > 0 AND credit_amount > 0))
);

CREATE INDEX idx_payments_customer ON public.payments(customer_id);
CREATE INDEX idx_payments_date ON public.payments(payment_date DESC);
CREATE INDEX idx_payment_allocations_invoice ON public.payment_allocations(invoice_id);
CREATE INDEX idx_expenses_date ON public.expenses(expense_date DESC);
CREATE INDEX idx_expenses_category ON public.expenses(category_id);
CREATE INDEX idx_ledger_customer_date ON public.ledger_entries(customer_id, entry_date, created_at);


-- >>> 0006_projects_hr_ops_audit.sql
-- ============================================================================
-- Migration 0006: Projects, HR Careers, Notifications, Email Jobs, Audit & Backups
-- ============================================================================

-- 1. Projects Management
CREATE SCHEMA IF NOT EXISTS extensions;

CREATE EXTENSION IF NOT EXISTS pgcrypto
WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
  project_name TEXT NOT NULL,
  description TEXT,
  project_value NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (project_value >= 0),
  advance_received NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (advance_received >= 0),
  start_date DATE,
  expected_delivery_date DATE,
  actual_delivery_date DATE,
  project_manager_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  technology_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'in_progress', 'on_hold', 'testing', 'client_review', 'completed', 'delivered', 'cancelled')),
  progress_percentage INTEGER NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  created_by UUID REFERENCES public.profiles(id),
  updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  role_in_project TEXT NOT NULL DEFAULT 'Developer',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, employee_id)
);

CREATE TABLE IF NOT EXISTS public.project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'delayed')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.project_milestones(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_project_tasks_updated_at ON public.project_tasks;
CREATE TRIGGER trg_project_tasks_updated_at
  BEFORE UPDATE ON public.project_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.project_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  doc_category TEXT NOT NULL DEFAULT 'deliverable' CHECK (doc_category IN ('srs', 'design', 'contract', 'deliverable', 'handover', 'other')),
  bucket_name TEXT NOT NULL DEFAULT 'customer-documents',
  storage_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  uploaded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Careers & Job Applications
CREATE TABLE IF NOT EXISTS public.job_openings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  department_name TEXT NOT NULL DEFAULT 'Engineering',
  location TEXT NOT NULL DEFAULT 'Kolkata / Hybrid',
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  experience_range TEXT,
  salary_range TEXT,
  summary TEXT NOT NULL,
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('draft', 'open', 'paused', 'closed')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_job_openings_updated_at ON public.job_openings;
CREATE TRIGGER trg_job_openings_updated_at
  BEFORE UPDATE ON public.job_openings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.job_openings(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  portfolio_url TEXT,
  linkedin_url TEXT,
  experience_years TEXT,
  current_ctc TEXT,
  expected_ctc TEXT,
  notice_period TEXT,
  cover_letter TEXT,
  resume_storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'screening', 'interview', 'offered', 'hired', 'rejected')),
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_job_applications_updated_at ON public.job_applications;
CREATE TRIGGER trg_job_applications_updated_at
  BEFORE UPDATE ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Newsletter, Notifications, Email Templates, Background Jobs, Audit & Backups
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  status TEXT NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed')),
  source TEXT DEFAULT 'footer',
  unsubscribe_token TEXT NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'system' CHECK (category IN ('lead', 'quotation', 'invoice', 'payment', 'project', 'expense', 'hr', 'system')),
  link_href TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  subject_template TEXT NOT NULL,
  body_html_template TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_email_templates_updated_at ON public.email_templates;
CREATE TRIGGER trg_email_templates_updated_at
  BEFORE UPDATE ON public.email_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_code TEXT,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'resend',
  provider_message_id TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed')),
  error_message TEXT,
  entity_type TEXT,
  entity_id UUID,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.background_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type TEXT NOT NULL CHECK (job_type IN ('send_email', 'generate_pdf', 'mark_overdue_invoices', 'expire_quotations', 'scheduled_backup')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_error TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.backup_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type TEXT NOT NULL CHECK (backup_type IN ('manual_json', 'manual_csv', 'scheduled_snapshot', 'pre_restore_snapshot')),
  storage_path TEXT,
  file_size_bytes BIGINT,
  tables_included JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('running', 'completed', 'failed')),
  notes TEXT,
  triggered_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_customer ON public.projects(customer_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_background_jobs_pending ON public.background_jobs(status, next_run_at) WHERE status IN ('pending', 'failed');
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);


-- >>> 0007_transactional_functions_and_views.sql
-- ============================================================================
-- Migration 0007: Transactional Financial Functions & Reporting Views
-- ============================================================================

-- 1. Helper: Current Indian Financial Year Code (April 1 -> March 31) in Asia/Kolkata
CREATE OR REPLACE FUNCTION public.get_indian_fy_code(p_date DATE DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_year INTEGER := EXTRACT(YEAR FROM p_date)::INTEGER;
  v_month INTEGER := EXTRACT(MONTH FROM p_date)::INTEGER;
  v_start_yr INTEGER;
  v_end_yr INTEGER;
BEGIN
  IF v_month >= 4 THEN
    v_start_yr := v_year;
    v_end_yr := v_year + 1;
  ELSE
    v_start_yr := v_year - 1;
    v_end_yr := v_year;
  END IF;
  RETURN LPAD((v_start_yr % 100)::TEXT, 2, '0') || '-' || LPAD((v_end_yr % 100)::TEXT, 2, '0');
END;
$$;

-- 2. Atomic Sequential Document Number Generator (Row-locked)
CREATE OR REPLACE FUNCTION public.generate_document_number(
  p_doc_type TEXT,
  p_fy_code TEXT DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fy TEXT;
  v_prefix TEXT;
  v_next BIGINT;
  v_pad INTEGER;
  v_seq_id UUID;
  v_number TEXT;
BEGIN
  IF p_doc_type IN ('customer', 'lead', 'project', 'employee') THEN
    v_fy := 'GLOBAL';
  ELSE
    v_fy := COALESCE(NULLIF(TRIM(p_fy_code), ''), public.get_indian_fy_code());
  END IF;

  -- Lock row for atomic increment
  SELECT id, prefix, next_number, padding
  INTO v_seq_id, v_prefix, v_next, v_pad
  FROM public.document_sequences
  WHERE doc_type = p_doc_type
    AND financial_year_code = v_fy
  FOR UPDATE;

  IF NOT FOUND THEN
    -- Initialize sequence safely from site_settings defaults
    SELECT CASE p_doc_type
      WHEN 'quotation' THEN quotation_prefix
      WHEN 'invoice' THEN invoice_prefix
      WHEN 'proforma' THEN proforma_prefix
      WHEN 'receipt' THEN receipt_prefix
      WHEN 'credit_note' THEN credit_note_prefix
      WHEN 'expense' THEN expense_prefix
      WHEN 'customer' THEN 'UT/CUST'
      WHEN 'lead' THEN 'UT/LEAD'
      WHEN 'project' THEN 'UT/PRJ'
      WHEN 'employee' THEN 'UT/EMP'
      ELSE 'UT/DOC'
    END
    INTO v_prefix
    FROM public.site_settings
    LIMIT 1;

    v_prefix := COALESCE(v_prefix, 'UT/DOC');
    v_next := 1;
    v_pad := 4;

    INSERT INTO public.document_sequences (doc_type, financial_year_code, prefix, next_number, padding)
    VALUES (p_doc_type, v_fy, v_prefix, 2, v_pad)
    ON CONFLICT (doc_type, financial_year_code)
    DO UPDATE SET next_number = document_sequences.next_number + 1, updated_at = NOW()
    RETURNING prefix, next_number - 1, padding INTO v_prefix, v_next, v_pad;
  ELSE
    UPDATE public.document_sequences
    SET next_number = next_number + 1, updated_at = NOW()
    WHERE id = v_seq_id;
  END IF;

  IF v_fy = 'GLOBAL' THEN
    v_number := v_prefix || '/' || LPAD(v_next::TEXT, v_pad, '0');
  ELSE
    v_number := v_prefix || '/' || v_fy || '/' || LPAD(v_next::TEXT, v_pad, '0');
  END IF;

  RETURN v_number;
END;
$$;

-- 3. Issue Invoice (validates tax config, freezes snapshots, assigns atomic number, posts ledger)
CREATE OR REPLACE FUNCTION public.issue_invoice(
  p_invoice_id UUID,
  p_actor_id UUID
)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invoices%ROWTYPE;
  v_comp public.company_settings%ROWTYPE;
  v_cust public.customers%ROWTYPE;
  v_bank public.bank_accounts%ROWTYPE;
  v_doc_type TEXT;
  v_number TEXT;
  v_item_count INTEGER;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.issue') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.issue permission';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invoice not found: %', p_invoice_id;
  END IF;
  IF v_inv.status <> 'draft' THEN
    RAISE EXCEPTION 'Only draft invoices can be issued (current status: %)', v_inv.status;
  END IF;

  SELECT COUNT(*) INTO v_item_count FROM public.invoice_items WHERE invoice_id = p_invoice_id;
  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Cannot issue an invoice with zero line items';
  END IF;

  SELECT * INTO v_comp FROM public.company_settings LIMIT 1;
  SELECT * INTO v_cust FROM public.customers WHERE id = v_inv.customer_id;

  IF v_inv.document_type = 'tax_invoice' AND v_inv.tax_enabled THEN
    IF NOT COALESCE(v_comp.gst_registered, FALSE) OR NULLIF(TRIM(COALESCE(v_comp.gstin, '')), '') IS NULL THEN
      RAISE EXCEPTION 'Company GSTIN and GST registration must be configured before issuing a GST Tax Invoice';
    END IF;
  END IF;

  IF v_inv.bank_account_id IS NOT NULL THEN
    SELECT * INTO v_bank FROM public.bank_accounts WHERE id = v_inv.bank_account_id;
  ELSE
    SELECT * INTO v_bank FROM public.bank_accounts WHERE is_default = TRUE AND is_active = TRUE LIMIT 1;
  END IF;

  v_doc_type := CASE WHEN v_inv.document_type = 'proforma_invoice' THEN 'proforma' ELSE 'invoice' END;
  v_number := COALESCE(v_inv.invoice_number, public.generate_document_number(v_doc_type, v_inv.financial_year_code));

  UPDATE public.invoices
  SET
    invoice_number = v_number,
    status = 'issued',
    issued_at = NOW(),
    issued_by = p_actor_id,
    updated_by = p_actor_id,
    bank_account_id = COALESCE(v_inv.bank_account_id, v_bank.id),
    customer_snapshot = to_jsonb(v_cust),
    company_snapshot = to_jsonb(v_comp),
    bank_snapshot = COALESCE(to_jsonb(v_bank), '{}'::jsonb)
  WHERE id = p_invoice_id
  RETURNING * INTO v_inv;

  -- Post to customer ledger ONLY for non-proforma posted invoices
  IF v_inv.document_type <> 'proforma_invoice' THEN
    INSERT INTO public.ledger_entries (
      entry_date, customer_id, reference_type, reference_id,
      document_number, description, debit_amount, credit_amount, created_by
    ) VALUES (
      v_inv.invoice_date, v_inv.customer_id, 'invoice', v_inv.id,
      v_inv.invoice_number, COALESCE(v_inv.project_name, 'Invoice Issued'),
      v_inv.grand_total, 0.00, p_actor_id
    );
  END IF;

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'issue_invoice', 'invoice', v_inv.id, jsonb_build_object('invoice_number', v_inv.invoice_number, 'grand_total', v_inv.grand_total));

  RETURN v_inv;
END;
$$;

-- 4. Convert Quotation to Invoice (idempotent, prevents over-invoicing)
CREATE OR REPLACE FUNCTION public.convert_quotation_to_invoice(
  p_quotation_id UUID,
  p_actor_id UUID,
  p_mode TEXT DEFAULT 'full',
  p_milestone_id UUID DEFAULT NULL,
  p_percentage NUMERIC DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.invoices%ROWTYPE;
  v_qtn public.quotations%ROWTYPE;
  v_ms public.quotation_milestones%ROWTYPE;
  v_inv public.invoices%ROWTYPE;
  v_already_invoiced NUMERIC(14,2);
  v_target_amount NUMERIC(14,2);
  v_ratio NUMERIC(18,8);
  v_doc_type TEXT;
  v_draft_ref TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.create') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.create permission';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT i.* INTO v_existing
    FROM public.invoices i
    WHERE i.idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  SELECT * INTO v_qtn FROM public.quotations WHERE id = p_quotation_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quotation not found: %', p_quotation_id;
  END IF;

  IF v_qtn.status NOT IN ('accepted', 'converted') THEN
    RAISE EXCEPTION 'Quotation must be accepted before converting to invoice (current status: %)', v_qtn.status;
  END IF;

  SELECT COALESCE(SUM(l.allocated_amount), 0.00)
  INTO v_already_invoiced
  FROM public.invoice_quotation_links l
  JOIN public.invoices i ON i.id = l.invoice_id
  WHERE l.quotation_id = p_quotation_id
    AND i.status <> 'cancelled'
    AND i.document_type <> 'proforma_invoice';

  IF p_mode = 'full' THEN
    IF v_already_invoiced > 0 THEN
      RAISE EXCEPTION 'Quotation already has linked invoices (â‚¹%). Use remaining or milestone mode.', v_already_invoiced;
    END IF;
    v_target_amount := v_qtn.grand_total;
    v_ratio := 1.0;
  ELSIF p_mode = 'remaining' THEN
    v_target_amount := ROUND(v_qtn.grand_total - v_already_invoiced, 2);
    IF v_target_amount <= 0 THEN
      RAISE EXCEPTION 'No remaining value left to invoice on quotation %', v_qtn.quotation_number;
    END IF;
    v_ratio := v_target_amount / NULLIF(v_qtn.grand_total, 0);
  ELSIF p_mode = 'milestone' THEN
    SELECT * INTO v_ms FROM public.quotation_milestones WHERE id = p_milestone_id AND quotation_id = p_quotation_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Quotation milestone not found';
    END IF;
    IF v_ms.invoiced_amount >= v_ms.amount THEN
      RAISE EXCEPTION 'Milestone "%" is already fully invoiced', v_ms.title;
    END IF;
    v_target_amount := ROUND(v_ms.amount - v_ms.invoiced_amount, 2);
    v_ratio := v_target_amount / NULLIF(v_qtn.grand_total, 0);
  ELSIF p_mode = 'partial' THEN
    IF p_percentage IS NULL OR p_percentage <= 0 OR p_percentage > 100 THEN
      RAISE EXCEPTION 'Partial conversion requires percentage between 0 and 100';
    END IF;
    v_target_amount := ROUND((v_qtn.grand_total * p_percentage) / 100.0, 2);
    v_ratio := p_percentage / 100.0;
  ELSE
    RAISE EXCEPTION 'Unsupported conversion mode: %', p_mode;
  END IF;

  IF (v_already_invoiced + v_target_amount) > (v_qtn.grand_total + 0.05) THEN
    RAISE EXCEPTION 'Conversion amount (â‚¹%) exceeds remaining authorized quotation balance (â‚¹%)',
      v_target_amount, (v_qtn.grand_total - v_already_invoiced);
  END IF;

  v_doc_type := CASE WHEN v_qtn.tax_enabled THEN 'tax_invoice' ELSE 'non_gst_invoice' END;
  v_draft_ref := 'DRAFT-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.invoices (
    draft_reference, document_type, customer_id, quotation_id, financial_year_code,
    project_name, invoice_date, due_date, currency, tax_enabled, tax_mode,
    place_of_supply_state, place_of_supply_code,
    overall_discount_type, overall_discount_value, additional_charges, rounding_enabled,
    subtotal, item_discount_total, overall_discount_amount, taxable_amount,
    cgst_amount, sgst_amount, igst_amount, tax_amount, round_off, grand_total,
    status, payment_terms, terms_and_conditions, notes,
    customer_snapshot, company_snapshot, template_code, idempotency_key,
    created_by, updated_by
  ) VALUES (
    v_draft_ref, v_doc_type, v_qtn.customer_id, v_qtn.id, v_qtn.financial_year_code,
    CASE WHEN p_mode = 'milestone' THEN v_qtn.project_name || ' â€” ' || v_ms.title ELSE v_qtn.project_name END,
    CURRENT_DATE, CURRENT_DATE + INTERVAL '15 days', v_qtn.currency, v_qtn.tax_enabled, v_qtn.tax_mode,
    v_qtn.place_of_supply_state, v_qtn.place_of_supply_code,
    'fixed', ROUND(v_qtn.overall_discount_amount * v_ratio, 2), ROUND(v_qtn.additional_charges * v_ratio, 2), v_qtn.rounding_enabled,
    ROUND(v_qtn.subtotal * v_ratio, 2), ROUND(v_qtn.item_discount_total * v_ratio, 2), ROUND(v_qtn.overall_discount_amount * v_ratio, 2), ROUND(v_qtn.taxable_amount * v_ratio, 2),
    ROUND(v_qtn.cgst_amount * v_ratio, 2), ROUND(v_qtn.sgst_amount * v_ratio, 2), ROUND(v_qtn.igst_amount * v_ratio, 2), ROUND(v_qtn.tax_amount * v_ratio, 2), 0.00, v_target_amount,
    'draft',
    CASE WHEN p_mode = 'milestone' THEN v_ms.title || ' (' || v_ms.percentage || '%)' ELSE 'As per Quotation ' || v_qtn.quotation_number END,
    v_qtn.terms_and_conditions, v_qtn.additional_notes,
    v_qtn.customer_snapshot, v_qtn.company_snapshot, v_qtn.template_code, p_idempotency_key,
    p_actor_id, p_actor_id
  )
  RETURNING * INTO v_inv;

  IF p_mode = 'full' THEN
    INSERT INTO public.invoice_items (
      invoice_id, item_id, sort_order, name, description, hsn_sac_code,
      quantity, unit, unit_price, discount_type, discount_value, discount_amount,
      tax_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    )
    SELECT
      v_inv.id, item_id, sort_order, name, description, hsn_sac_code,
      quantity, unit, unit_price, discount_type, discount_value, discount_amount,
      tax_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    FROM public.quotation_items
    WHERE quotation_id = p_quotation_id
    ORDER BY sort_order;
  ELSE
    INSERT INTO public.invoice_items (
      invoice_id, sort_order, name, description, quantity, unit, unit_price,
      discount_type, discount_value, discount_amount, tax_rate, taxable_value,
      cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    ) VALUES (
      v_inv.id, 1,
      CASE WHEN p_mode = 'milestone' THEN v_qtn.project_name || ' (' || v_ms.title || ')' ELSE v_qtn.project_name || ' (Partial Billing)' END,
      'Converted from Quotation ' || v_qtn.quotation_number,
      1, 'Project', ROUND(v_inv.taxable_amount, 2),
      'fixed', 0.00, 0.00,
      CASE WHEN v_inv.tax_enabled AND v_inv.taxable_amount > 0 THEN ROUND((v_inv.tax_amount / v_inv.taxable_amount) * 100, 2) ELSE 0.00 END,
      v_inv.taxable_amount, v_inv.cgst_amount, v_inv.sgst_amount, v_inv.igst_amount, v_inv.tax_amount, v_target_amount
    );
  END IF;

  INSERT INTO public.invoice_quotation_links (
    quotation_id, invoice_id, milestone_id, conversion_mode, allocated_amount, idempotency_key, created_by
  ) VALUES (
    p_quotation_id, v_inv.id, p_milestone_id, p_mode, v_target_amount, p_idempotency_key, p_actor_id
  );

  IF p_mode = 'milestone' THEN
    UPDATE public.quotation_milestones
    SET invoiced_amount = invoiced_amount + v_target_amount
    WHERE id = p_milestone_id;
  END IF;

  UPDATE public.quotations
  SET
    invoiced_amount = v_already_invoiced + v_target_amount,
    status = CASE WHEN (v_already_invoiced + v_target_amount) >= (v_qtn.grand_total - 0.05) THEN 'converted' ELSE status END,
    updated_by = p_actor_id
  WHERE id = p_quotation_id;

  RETURN v_inv;
END;
$$;

-- 5. Record Payment & Allocate to Invoices (atomic, idempotent, receipt + ledger)
CREATE OR REPLACE FUNCTION public.record_payment(
  p_customer_id UUID,
  p_amount NUMERIC,
  p_payment_date DATE,
  p_method_code TEXT,
  p_bank_account_id UUID,
  p_allocations JSONB, -- array of {"invoice_id": uuid, "amount": numeric}
  p_actor_id UUID,
  p_transaction_ref TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_payment_proof_path TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.payments%ROWTYPE;
  v_pay public.payments%ROWTYPE;
  v_fy TEXT;
  v_receipt_no TEXT;
  v_alloc JSONB;
  v_inv_id UUID;
  v_alloc_amt NUMERIC(14,2);
  v_total_alloc NUMERIC(14,2) := 0.00;
  v_inv public.invoices%ROWTYPE;
  v_template TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.record') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.record permission';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be greater than zero';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing FROM public.payments WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  v_fy := public.get_indian_fy_code(p_payment_date);
  v_receipt_no := public.generate_document_number('receipt', v_fy);

  SELECT default_pdf_template INTO v_template FROM public.site_settings LIMIT 1;

  INSERT INTO public.payments (
    receipt_number, customer_id, financial_year_code, payment_date, amount,
    allocated_amount, payment_method_code, transaction_reference, bank_account_id,
    payment_proof_path, notes, status, is_advance, idempotency_key, recorded_by
  ) VALUES (
    v_receipt_no, p_customer_id, v_fy, p_payment_date, ROUND(p_amount, 2),
    0.00, p_method_code, p_transaction_ref, p_bank_account_id,
    p_payment_proof_path, p_notes, 'posted', (p_allocations IS NULL OR jsonb_array_length(p_allocations) = 0),
    p_idempotency_key, p_actor_id
  )
  RETURNING * INTO v_pay;

  IF p_allocations IS NOT NULL AND jsonb_array_length(p_allocations) > 0 THEN
    FOR v_alloc IN SELECT * FROM jsonb_array_elements(p_allocations) LOOP
      v_inv_id := (v_alloc ->> 'invoice_id')::UUID;
      v_alloc_amt := ROUND((v_alloc ->> 'amount')::NUMERIC, 2);

      IF v_alloc_amt <= 0 THEN
        CONTINUE;
      END IF;

      SELECT * INTO v_inv FROM public.invoices WHERE id = v_inv_id FOR UPDATE;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'Invoice not found for allocation: %', v_inv_id;
      END IF;
      IF v_inv.customer_id <> p_customer_id THEN
        RAISE EXCEPTION 'Invoice % does not belong to customer %', v_inv.invoice_number, p_customer_id;
      END IF;
      IF v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
        RAISE EXCEPTION 'Cannot allocate payment to draft, cancelled, or proforma invoice %', COALESCE(v_inv.invoice_number, v_inv.draft_reference);
      END IF;
      IF v_alloc_amt > (v_inv.balance_due + 0.01) THEN
        RAISE EXCEPTION 'Allocation (â‚¹%) exceeds invoice % balance due (â‚¹%)', v_alloc_amt, v_inv.invoice_number, v_inv.balance_due;
      END IF;

      v_total_alloc := v_total_alloc + v_alloc_amt;
      IF v_total_alloc > (p_amount + 0.01) THEN
        RAISE EXCEPTION 'Total allocation (â‚¹%) exceeds payment amount (â‚¹%)', v_total_alloc, p_amount;
      END IF;

      INSERT INTO public.payment_allocations (payment_id, invoice_id, allocated_amount, created_by)
      VALUES (v_pay.id, v_inv_id, v_alloc_amt, p_actor_id);

      UPDATE public.invoices
      SET
        amount_paid = amount_paid + v_alloc_amt,
        status = CASE
          WHEN (grand_total - (amount_paid + v_alloc_amt) - advance_applied - credited_amount) <= 0.009 THEN 'paid'
          ELSE 'partially_paid'
        END,
        updated_by = p_actor_id
      WHERE id = v_inv_id;
    END LOOP;
  END IF;

  UPDATE public.payments
  SET
    allocated_amount = v_total_alloc,
    is_advance = (v_total_alloc < amount)
  WHERE id = v_pay.id
  RETURNING * INTO v_pay;

  -- Create customer advance for any unallocated surplus
  IF (v_pay.amount - v_total_alloc) > 0.01 THEN
    INSERT INTO public.customer_advances (
      customer_id, payment_id, original_amount, remaining_amount, status
    ) VALUES (
      p_customer_id, v_pay.id, ROUND(v_pay.amount - v_total_alloc, 2), ROUND(v_pay.amount - v_total_alloc, 2), 'available'
    );
  END IF;

  INSERT INTO public.payment_receipts (
    receipt_number, payment_id, customer_id, receipt_date, amount, template_code, issued_by
  ) VALUES (
    v_pay.receipt_number, v_pay.id, p_customer_id, p_payment_date, v_pay.amount, COALESCE(v_template, 'premium_corporate'), p_actor_id
  );

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    p_payment_date, p_customer_id, 'payment', v_pay.id,
    v_pay.receipt_number, 'Payment Received (' || p_method_code || ')',
    0.00, v_pay.amount, p_actor_id
  );

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'record_payment', 'payment', v_pay.id, jsonb_build_object('receipt_number', v_pay.receipt_number, 'amount', v_pay.amount, 'allocated', v_total_alloc));

  RETURN v_pay;
END;
$$;

-- 6. Allocate Existing Unallocated Payment / Advance
CREATE OR REPLACE FUNCTION public.allocate_payment(
  p_payment_id UUID,
  p_invoice_id UUID,
  p_amount NUMERIC,
  p_actor_id UUID
)
RETURNS public.payment_allocations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pay public.payments%ROWTYPE;
  v_inv public.invoices%ROWTYPE;
  v_alloc public.payment_allocations%ROWTYPE;
  v_amt NUMERIC(14,2) := ROUND(p_amount, 2);
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.record') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.record permission';
  END IF;

  SELECT * INTO v_pay FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND OR v_pay.status <> 'posted' THEN
    RAISE EXCEPTION 'Posted payment not found';
  END IF;
  IF v_amt <= 0 OR v_amt > (v_pay.unallocated_amount + 0.01) THEN
    RAISE EXCEPTION 'Invalid allocation amount';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND OR v_inv.customer_id <> v_pay.customer_id OR v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
    RAISE EXCEPTION 'Invalid target invoice';
  END IF;
  IF v_amt > (v_inv.balance_due + 0.01) THEN
    RAISE EXCEPTION 'Allocation exceeds invoice balance due';
  END IF;

  INSERT INTO public.payment_allocations (payment_id, invoice_id, allocated_amount, created_by)
  VALUES (p_payment_id, p_invoice_id, v_amt, p_actor_id)
  RETURNING * INTO v_alloc;

  UPDATE public.payments
  SET allocated_amount = allocated_amount + v_amt
  WHERE id = p_payment_id;

  UPDATE public.invoices
  SET
    amount_paid = amount_paid + v_amt,
    status = CASE
      WHEN (grand_total - (amount_paid + v_amt) - advance_applied - credited_amount) <= 0.009 THEN 'paid'
      ELSE 'partially_paid'
    END,
    updated_by = p_actor_id
  WHERE id = p_invoice_id;

  UPDATE public.customer_advances
  SET
    remaining_amount = GREATEST(remaining_amount - v_amt, 0.00),
    status = CASE WHEN GREATEST(remaining_amount - v_amt, 0.00) <= 0.009 THEN 'exhausted' ELSE 'partially_applied' END
  WHERE payment_id = p_payment_id;

  RETURN v_alloc;
END;
$$;

-- 7. Reverse Payment (Auditable reversal, restores invoice balances & ledger)
CREATE OR REPLACE FUNCTION public.reverse_payment(
  p_payment_id UUID,
  p_reason TEXT,
  p_actor_id UUID
)
RETURNS public.payment_reversals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pay public.payments%ROWTYPE;
  v_alloc RECORD;
  v_rev public.payment_reversals%ROWTYPE;
  v_rev_no TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.reverse') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.reverse permission';
  END IF;

  SELECT * INTO v_pay FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;
  IF v_pay.status <> 'posted' THEN
    RAISE EXCEPTION 'Payment is already %', v_pay.status;
  END IF;

  FOR v_alloc IN
    SELECT * FROM public.payment_allocations WHERE payment_id = p_payment_id AND status = 'active' FOR UPDATE
  LOOP
    UPDATE public.payment_allocations SET status = 'reversed' WHERE id = v_alloc.id;
    UPDATE public.invoices
    SET
      amount_paid = GREATEST(amount_paid - v_alloc.allocated_amount, 0.00),
      status = CASE
        WHEN GREATEST(amount_paid - v_alloc.allocated_amount, 0.00) + advance_applied <= 0.009 THEN
          CASE WHEN due_date < CURRENT_DATE THEN 'overdue' ELSE 'issued' END
        ELSE 'partially_paid'
      END,
      updated_by = p_actor_id
    WHERE id = v_alloc.invoice_id;
  END LOOP;

  UPDATE public.customer_advances
  SET status = 'reversed', remaining_amount = 0.00
  WHERE payment_id = p_payment_id;

  UPDATE public.payments
  SET status = 'reversed'
  WHERE id = p_payment_id;

  v_rev_no := 'REV-' || v_pay.receipt_number;

  INSERT INTO public.payment_reversals (
    payment_id, reversal_number, reason, reversed_amount, reversed_by
  ) VALUES (
    p_payment_id, v_rev_no, p_reason, v_pay.amount, p_actor_id
  )
  RETURNING * INTO v_rev;

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    CURRENT_DATE, v_pay.customer_id, 'payment_reversal', v_rev.id,
    v_rev_no, 'Payment Reversal: ' || p_reason,
    v_pay.amount, 0.00, p_actor_id
  );

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'reverse_payment', 'payment', p_payment_id, jsonb_build_object('reason', p_reason, 'amount', v_pay.amount));

  RETURN v_rev;
END;
$$;

-- 8. Create Credit Note against an Issued Invoice
CREATE OR REPLACE FUNCTION public.create_credit_note(
  p_invoice_id UUID,
  p_reason TEXT,
  p_items JSONB,
  p_actor_id UUID
)
RETURNS public.credit_notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invoices%ROWTYPE;
  v_cn public.credit_notes%ROWTYPE;
  v_cn_no TEXT;
  v_item JSONB;
  v_taxable NUMERIC(14,2) := 0.00;
  v_tax NUMERIC(14,2) := 0.00;
  v_total NUMERIC(14,2) := 0.00;
  v_line_taxable NUMERIC(14,2);
  v_line_tax NUMERIC(14,2);
  v_line_total NUMERIC(14,2);
  v_qty NUMERIC(12,3);
  v_price NUMERIC(14,2);
  v_rate NUMERIC(5,2);
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.issue') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.issue permission';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND OR v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
    RAISE EXCEPTION 'Credit note can only be raised against an active posted invoice';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::NUMERIC, 1);
    v_price := ROUND((v_item ->> 'unit_price')::NUMERIC, 2);
    v_rate := CASE WHEN v_inv.tax_enabled THEN COALESCE((v_item ->> 'tax_rate')::NUMERIC, 0.00) ELSE 0.00 END;
    v_line_taxable := ROUND(v_qty * v_price, 2);
    v_line_tax := ROUND((v_line_taxable * v_rate) / 100.0, 2);
    v_line_total := v_line_taxable + v_line_tax;
    v_taxable := v_taxable + v_line_taxable;
    v_tax := v_tax + v_line_tax;
    v_total := v_total + v_line_total;
  END LOOP;

  IF v_total <= 0 OR (v_inv.credited_amount + v_total) > (v_inv.grand_total + 0.01) THEN
    RAISE EXCEPTION 'Credit note amount (â‚¹%) exceeds invoice remaining credit limit', v_total;
  END IF;

  v_cn_no := public.generate_document_number('credit_note', v_inv.financial_year_code);

  INSERT INTO public.credit_notes (
    credit_note_number, invoice_id, customer_id, financial_year_code, credit_date,
    reason, tax_enabled, taxable_amount,
    cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount, status, created_by
  ) VALUES (
    v_cn_no, v_inv.id, v_inv.customer_id, v_inv.financial_year_code, CURRENT_DATE,
    p_reason, v_inv.tax_enabled, v_taxable,
    CASE WHEN NOT v_inv.is_interstate THEN ROUND(v_tax / 2.0, 2) ELSE 0.00 END,
    CASE WHEN NOT v_inv.is_interstate THEN v_tax - ROUND(v_tax / 2.0, 2) ELSE 0.00 END,
    CASE WHEN v_inv.is_interstate THEN v_tax ELSE 0.00 END,
    v_tax, v_total, 'issued', p_actor_id
  )
  RETURNING * INTO v_cn;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::NUMERIC, 1);
    v_price := ROUND((v_item ->> 'unit_price')::NUMERIC, 2);
    v_rate := CASE WHEN v_inv.tax_enabled THEN COALESCE((v_item ->> 'tax_rate')::NUMERIC, 0.00) ELSE 0.00 END;
    v_line_taxable := ROUND(v_qty * v_price, 2);
    v_line_tax := ROUND((v_line_taxable * v_rate) / 100.0, 2);
    v_line_total := v_line_taxable + v_line_tax;

    INSERT INTO public.credit_note_items (
      credit_note_id, description, hsn_sac_code, quantity, unit_price, tax_rate, taxable_value, tax_amount, line_total
    ) VALUES (
      v_cn.id, v_item ->> 'description', v_item ->> 'hsn_sac_code', v_qty, v_price, v_rate, v_line_taxable, v_line_tax, v_line_total
    );
  END LOOP;

  UPDATE public.invoices
  SET
    credited_amount = credited_amount + v_total,
    status = CASE
      WHEN (grand_total - amount_paid - advance_applied - (credited_amount + v_total)) <= 0.009 THEN
        CASE WHEN amount_paid > 0 THEN 'paid' ELSE 'credited' END
      ELSE status
    END,
    updated_by = p_actor_id
  WHERE id = v_inv.id;

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    CURRENT_DATE, v_inv.customer_id, 'credit_note', v_cn.id,
    v_cn_no, 'Credit Note: ' || p_reason,
    0.00, v_total, p_actor_id
  );

  RETURN v_cn;
END;
$$;

-- 9. Calculate Outstanding Balance
CREATE OR REPLACE FUNCTION public.calculate_outstanding(p_customer_id UUID DEFAULT NULL)
RETURNS TABLE (
  customer_id UUID,
  total_invoiced NUMERIC(14,2),
  total_paid NUMERIC(14,2),
  total_credited NUMERIC(14,2),
  total_outstanding NUMERIC(14,2),
  overdue_amount NUMERIC(14,2)
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.customer_id,
    COALESCE(SUM(i.grand_total), 0.00)::NUMERIC(14,2) AS total_invoiced,
    COALESCE(SUM(i.amount_paid + i.advance_applied), 0.00)::NUMERIC(14,2) AS total_paid,
    COALESCE(SUM(i.credited_amount), 0.00)::NUMERIC(14,2) AS total_credited,
    COALESCE(SUM(i.balance_due), 0.00)::NUMERIC(14,2) AS total_outstanding,
    COALESCE(SUM(CASE WHEN i.due_date < CURRENT_DATE AND i.balance_due > 0 THEN i.balance_due ELSE 0.00 END), 0.00)::NUMERIC(14,2) AS overdue_amount
  FROM public.invoices i
  WHERE i.status NOT IN ('draft', 'cancelled')
    AND i.document_type <> 'proforma_invoice'
    AND (p_customer_id IS NULL OR i.customer_id = p_customer_id)
  GROUP BY i.customer_id;
$$;

-- 10. Generate Customer Ledger with Running Balance
CREATE OR REPLACE FUNCTION public.generate_customer_ledger(
  p_customer_id UUID,
  p_from_date DATE DEFAULT NULL,
  p_to_date DATE DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  entry_date DATE,
  reference_type TEXT,
  reference_id UUID,
  document_number TEXT,
  description TEXT,
  debit_amount NUMERIC(14,2),
  credit_amount NUMERIC(14,2),
  running_balance NUMERIC(14,2)
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH base AS (
    SELECT
      c.id,
      c.created_at::DATE AS entry_date,
      'opening_balance'::TEXT AS reference_type,
      c.id AS reference_id,
      'OPENING'::TEXT AS document_number,
      'Opening Balance'::TEXT AS description,
      CASE WHEN c.opening_balance >= 0 THEN c.opening_balance ELSE 0.00 END AS debit_amount,
      CASE WHEN c.opening_balance < 0 THEN ABS(c.opening_balance) ELSE 0.00 END AS credit_amount,
      c.created_at
    FROM public.customers c
    WHERE c.id = p_customer_id AND c.opening_balance <> 0

    UNION ALL

    SELECT
      l.id, l.entry_date, l.reference_type, l.reference_id,
      l.document_number, l.description, l.debit_amount, l.credit_amount, l.created_at
    FROM public.ledger_entries l
    WHERE l.customer_id = p_customer_id
  ),
  ordered AS (
    SELECT
      *,
      SUM(debit_amount - credit_amount) OVER (ORDER BY entry_date ASC, created_at ASC, id ASC)::NUMERIC(14,2) AS running_balance
    FROM base
  )
  SELECT id, entry_date, reference_type, reference_id, document_number, description, debit_amount, credit_amount, running_balance
  FROM ordered
  WHERE (p_from_date IS NULL OR entry_date >= p_from_date)
    AND (p_to_date IS NULL OR entry_date <= p_to_date)
  ORDER BY entry_date ASC, id ASC;
$$;

-- 11. Reporting Views
CREATE OR REPLACE VIEW public.v_outstanding_ageing
WITH (security_invoker = true) AS
SELECT
  i.id AS invoice_id,
  i.invoice_number,
  i.customer_id,
  c.customer_name,
  c.company_name,
  i.invoice_date,
  i.due_date,
  i.grand_total,
  i.amount_paid,
  i.credited_amount,
  i.balance_due,
  GREATEST((CURRENT_DATE - i.due_date), 0) AS days_overdue,
  CASE
    WHEN i.due_date >= CURRENT_DATE THEN 'Not Due'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 1 AND 30 THEN '1-30 Days'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 31 AND 60 THEN '31-60 Days'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 61 AND 90 THEN '61-90 Days'
    ELSE 'Above 90 Days'
  END AS ageing_bucket
FROM public.invoices i
JOIN public.customers c ON c.id = i.customer_id
WHERE i.status NOT IN ('draft', 'cancelled', 'paid', 'credited')
  AND i.document_type <> 'proforma_invoice'
  AND i.balance_due > 0;

REVOKE ALL ON public.v_outstanding_ageing FROM anon;
GRANT SELECT ON public.v_outstanding_ageing TO authenticated, service_role;


-- >>> 0008_rls_and_storage_policies.sql
-- ============================================================================
-- Migration 0008: Row Level Security (RLS) & Private/Public Storage Policies
-- ============================================================================

-- Enable RLS across ALL public tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_assignments ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redirects ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.item_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_quotation_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_note_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_files ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reversals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advance_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_entries ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_documents ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.job_openings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PUBLIC WEBSITE READ POLICIES (Strictly published / non-sensitive records)
-- ============================================================================
CREATE POLICY "Public read company settings" ON public.company_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read nav menus" ON public.navigation_menus FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read nav items" ON public.navigation_items FOR SELECT USING (is_visible = TRUE);
CREATE POLICY "Public read published pages" ON public.pages FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read visible sections" ON public.page_sections FOR SELECT USING (is_visible = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published services" ON public.services FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published products" ON public.products FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read product modules" ON public.product_modules FOR SELECT USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'))));
CREATE POLICY "Public read product features" ON public.product_features FOR SELECT USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'))));
CREATE POLICY "Public read product images" ON public.product_images FOR SELECT USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'))));
CREATE POLICY "Public read published industries" ON public.industries FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published technologies" ON public.technologies FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published portfolio" ON public.portfolio FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published case studies" ON public.case_studies FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published clients" ON public.clients FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read verified testimonials" ON public.testimonials FOR SELECT USING ((is_published = TRUE AND is_verified = TRUE) OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published team" ON public.team_members FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read published faqs" ON public.faqs FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read blog categories" ON public.blog_categories FOR SELECT USING (TRUE);
CREATE POLICY "Public read blog tags" ON public.blog_tags FOR SELECT USING (TRUE);
CREATE POLICY "Public read authors" ON public.authors FOR SELECT USING (TRUE);
CREATE POLICY "Public read published blogs" ON public.blog_posts FOR SELECT USING (is_published = TRUE OR public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "Public read active seo" ON public.seo_metadata FOR SELECT USING (is_active = TRUE OR public.has_permission(auth.uid(), 'seo.view'));
CREATE POLICY "Public read active redirects" ON public.redirects FOR SELECT USING (is_active = TRUE OR public.has_permission(auth.uid(), 'seo.view'));
CREATE POLICY "Public read open jobs" ON public.job_openings FOR SELECT USING ((is_published = TRUE AND status = 'open') OR public.has_permission(auth.uid(), 'hr.view'));

-- ============================================================================
-- STAFF / RBAC POLICIES FOR ADMIN & BUSINESS MODULES
-- ============================================================================
CREATE POLICY "Users read own profile or admin" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.has_permission(auth.uid(), 'users.view'));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid() OR public.has_permission(auth.uid(), 'users.manage'));

CREATE POLICY "Staff read roles" ON public.roles FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Manage roles" ON public.roles FOR ALL USING (public.has_permission(auth.uid(), 'permissions.manage'));
CREATE POLICY "Staff read permissions" ON public.permissions FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Manage role permissions" ON public.role_permissions FOR ALL USING (public.has_permission(auth.uid(), 'permissions.manage'));
CREATE POLICY "Read user roles" ON public.user_roles FOR SELECT USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'users.view'));
CREATE POLICY "Manage user roles" ON public.user_roles FOR ALL USING (public.has_permission(auth.uid(), 'users.manage'));

CREATE POLICY "HR view employees" ON public.employees FOR SELECT USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'hr.view'));
CREATE POLICY "HR manage employees" ON public.employees FOR ALL USING (public.has_permission(auth.uid(), 'hr.manage'));
CREATE POLICY "Staff view departments" ON public.departments FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "HR manage departments" ON public.departments FOR ALL USING (public.has_permission(auth.uid(), 'hr.manage'));
CREATE POLICY "View employee assignments" ON public.employee_assignments FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Manage employee assignments" ON public.employee_assignments FOR ALL USING (public.has_permission(auth.uid(), 'hr.manage') OR public.has_permission(auth.uid(), 'projects.manage'));

-- CMS Write Policies
CREATE POLICY "CMS manage company settings" ON public.company_settings FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "CMS manage site settings" ON public.site_settings FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "CMS manage pages" ON public.pages FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage page sections" ON public.page_sections FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS view revisions" ON public.content_revisions FOR SELECT USING (public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "CMS insert revisions" ON public.content_revisions FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage services" ON public.services FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage products" ON public.products FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage product modules" ON public.product_modules FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage product features" ON public.product_features FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage product images" ON public.product_images FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage industries" ON public.industries FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage technologies" ON public.technologies FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage portfolio" ON public.portfolio FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage case studies" ON public.case_studies FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage clients" ON public.clients FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage testimonials" ON public.testimonials FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage team" ON public.team_members FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage faqs" ON public.faqs FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage blog categories" ON public.blog_categories FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage blog tags" ON public.blog_tags FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage authors" ON public.authors FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage blog posts" ON public.blog_posts FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS view media" ON public.media_library FOR SELECT USING (public.has_permission(auth.uid(), 'cms.view'));
CREATE POLICY "CMS manage media" ON public.media_library FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "SEO manage metadata" ON public.seo_metadata FOR ALL USING (public.has_permission(auth.uid(), 'seo.manage'));
CREATE POLICY "SEO manage redirects" ON public.redirects FOR ALL USING (public.has_permission(auth.uid(), 'seo.manage'));
CREATE POLICY "CMS manage nav menus" ON public.navigation_menus FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));
CREATE POLICY "CMS manage nav items" ON public.navigation_items FOR ALL USING (public.has_permission(auth.uid(), 'cms.manage'));

-- CRM & Customers (NO anonymous read/write directly; public enquiries go through Next.js API with server validation & rate limit)
CREATE POLICY "CRM view customers" ON public.customers FOR SELECT USING (public.has_permission(auth.uid(), 'customers.view'));
CREATE POLICY "CRM create customers" ON public.customers FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'customers.create'));
CREATE POLICY "CRM edit customers" ON public.customers FOR UPDATE USING (public.has_permission(auth.uid(), 'customers.edit'));
CREATE POLICY "CRM view customer addresses" ON public.customer_addresses FOR SELECT USING (public.has_permission(auth.uid(), 'customers.view'));
CREATE POLICY "CRM manage customer addresses" ON public.customer_addresses FOR ALL USING (public.has_permission(auth.uid(), 'customers.edit'));

CREATE POLICY "CRM view leads" ON public.leads FOR SELECT USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM create leads" ON public.leads FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'leads.create'));
CREATE POLICY "CRM edit leads" ON public.leads FOR UPDATE USING (public.has_permission(auth.uid(), 'leads.edit'));
CREATE POLICY "CRM view lead activities" ON public.lead_activities FOR SELECT USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM create lead activities" ON public.lead_activities FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'leads.edit'));
CREATE POLICY "CRM view lead notes" ON public.lead_notes FOR SELECT USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM manage lead notes" ON public.lead_notes FOR ALL USING (public.has_permission(auth.uid(), 'leads.edit'));
CREATE POLICY "CRM view lead followups" ON public.lead_followups FOR SELECT USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM manage lead followups" ON public.lead_followups FOR ALL USING (public.has_permission(auth.uid(), 'leads.edit'));
CREATE POLICY "CRM manage consultation requests" ON public.consultation_requests FOR ALL USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM manage demo requests" ON public.demo_requests FOR ALL USING (public.has_permission(auth.uid(), 'leads.view'));
CREATE POLICY "CRM manage quotation requests" ON public.quotation_requests FOR ALL USING (public.has_permission(auth.uid(), 'leads.view'));

-- Sales & Quotations & Invoices
CREATE POLICY "Staff view items" ON public.items FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Sales manage items" ON public.items FOR ALL USING (public.has_permission(auth.uid(), 'quotations.create') OR public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "Staff view item categories" ON public.item_categories FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Staff view tax rates" ON public.tax_rates FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Settings manage tax rates" ON public.tax_rates FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "Staff view financial years" ON public.financial_years FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Settings manage financial years" ON public.financial_years FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "Staff view sequences" ON public.document_sequences FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Settings manage sequences" ON public.document_sequences FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "Staff view templates" ON public.document_templates FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "Settings manage templates" ON public.document_templates FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));

CREATE POLICY "View quotations" ON public.quotations FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view'));
CREATE POLICY "Create quotations" ON public.quotations FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'quotations.create'));
CREATE POLICY "Edit quotations" ON public.quotations FOR UPDATE USING (public.has_permission(auth.uid(), 'quotations.edit'));
CREATE POLICY "View quotation versions" ON public.quotation_versions FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view'));
CREATE POLICY "Manage quotation versions" ON public.quotation_versions FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'quotations.edit'));
CREATE POLICY "View quotation items" ON public.quotation_items FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view'));
CREATE POLICY "Manage quotation items" ON public.quotation_items FOR ALL USING (public.has_permission(auth.uid(), 'quotations.create'));
CREATE POLICY "View quotation milestones" ON public.quotation_milestones FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view'));
CREATE POLICY "Manage quotation milestones" ON public.quotation_milestones FOR ALL USING (public.has_permission(auth.uid(), 'quotations.create'));
CREATE POLICY "View quotation acceptances" ON public.quotation_acceptances FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view'));

CREATE POLICY "View invoices" ON public.invoices FOR SELECT USING (public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "Create invoices" ON public.invoices FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'invoices.create'));
CREATE POLICY "Edit draft invoices only" ON public.invoices FOR UPDATE USING (status = 'draft' AND public.has_permission(auth.uid(), 'invoices.edit'));
CREATE POLICY "View invoice items" ON public.invoice_items FOR SELECT USING (public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "Manage draft invoice items" ON public.invoice_items FOR ALL USING (public.has_permission(auth.uid(), 'invoices.create'));
CREATE POLICY "View invoice quotation links" ON public.invoice_quotation_links FOR SELECT USING (public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "View credit notes" ON public.credit_notes FOR SELECT USING (public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "View credit note items" ON public.credit_note_items FOR SELECT USING (public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "View document files" ON public.document_files FOR SELECT USING (public.has_permission(auth.uid(), 'quotations.view') OR public.has_permission(auth.uid(), 'invoices.view'));

-- Finance
CREATE POLICY "View bank accounts" ON public.bank_accounts FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view') OR public.has_permission(auth.uid(), 'invoices.view'));
CREATE POLICY "Manage bank accounts" ON public.bank_accounts FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "Staff view payment methods" ON public.payment_methods FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "View payments" ON public.payments FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View payment allocations" ON public.payment_allocations FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View payment reversals" ON public.payment_reversals FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View payment receipts" ON public.payment_receipts FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View customer advances" ON public.customer_advances FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View advance allocations" ON public.advance_allocations FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "View refunds" ON public.refunds FOR SELECT USING (public.has_permission(auth.uid(), 'payments.view'));
CREATE POLICY "Staff view expense categories" ON public.expense_categories FOR SELECT USING (public.is_staff_user(auth.uid()));
CREATE POLICY "View expenses" ON public.expenses FOR SELECT USING (public.has_permission(auth.uid(), 'expenses.view'));
CREATE POLICY "Create expenses" ON public.expenses FOR INSERT WITH CHECK (public.has_permission(auth.uid(), 'expenses.create'));
CREATE POLICY "Edit draft expenses" ON public.expenses FOR UPDATE USING (public.has_permission(auth.uid(), 'expenses.edit') OR public.has_permission(auth.uid(), 'expenses.approve'));
CREATE POLICY "View ledger entries" ON public.ledger_entries FOR SELECT USING (public.has_permission(auth.uid(), 'reports.view') OR public.has_permission(auth.uid(), 'payments.view'));

-- Projects
CREATE POLICY "View projects" ON public.projects FOR SELECT USING (public.has_permission(auth.uid(), 'projects.view'));
CREATE POLICY "Manage projects" ON public.projects FOR ALL USING (public.has_permission(auth.uid(), 'projects.manage'));
CREATE POLICY "View project members" ON public.project_members FOR SELECT USING (public.has_permission(auth.uid(), 'projects.view'));
CREATE POLICY "Manage project members" ON public.project_members FOR ALL USING (public.has_permission(auth.uid(), 'projects.manage'));
CREATE POLICY "View project milestones" ON public.project_milestones FOR SELECT USING (public.has_permission(auth.uid(), 'projects.view'));
CREATE POLICY "Manage project milestones" ON public.project_milestones FOR ALL USING (public.has_permission(auth.uid(), 'projects.manage'));
CREATE POLICY "View project tasks" ON public.project_tasks FOR SELECT USING (public.has_permission(auth.uid(), 'projects.view'));
CREATE POLICY "Manage project tasks" ON public.project_tasks FOR ALL USING (public.has_permission(auth.uid(), 'projects.manage'));
CREATE POLICY "View project docs" ON public.project_documents FOR SELECT USING (public.has_permission(auth.uid(), 'projects.view'));
CREATE POLICY "Manage project docs" ON public.project_documents FOR ALL USING (public.has_permission(auth.uid(), 'projects.manage'));

-- Others
CREATE POLICY "HR manage job openings" ON public.job_openings FOR ALL USING (public.has_permission(auth.uid(), 'hr.manage'));
CREATE POLICY "HR view job applications" ON public.job_applications FOR SELECT USING (public.has_permission(auth.uid(), 'hr.view'));
CREATE POLICY "HR manage job applications" ON public.job_applications FOR UPDATE USING (public.has_permission(auth.uid(), 'hr.manage'));
CREATE POLICY "Marketing view subscribers" ON public.newsletter_subscribers FOR SELECT USING (public.has_permission(auth.uid(), 'cms.view') OR public.has_permission(auth.uid(), 'seo.view'));
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (recipient_user_id = auth.uid());
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (recipient_user_id = auth.uid());
CREATE POLICY "Manage email templates" ON public.email_templates FOR ALL USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "View email logs" ON public.email_delivery_logs FOR SELECT USING (public.has_permission(auth.uid(), 'settings.manage') OR public.has_permission(auth.uid(), 'audit.view'));
CREATE POLICY "View background jobs" ON public.background_jobs FOR SELECT USING (public.has_permission(auth.uid(), 'settings.manage'));
CREATE POLICY "View audit logs" ON public.audit_logs FOR SELECT USING (public.has_permission(auth.uid(), 'audit.view'));
CREATE POLICY "View backup logs" ON public.backup_logs FOR SELECT USING (public.has_permission(auth.uid(), 'settings.manage'));

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('branding', 'branding', TRUE),
  ('website-images', 'website-images', TRUE),
  ('product-images', 'product-images', TRUE),
  ('portfolio-images', 'portfolio-images', TRUE),
  ('blog-images', 'blog-images', TRUE),
  ('brochures', 'brochures', TRUE),
  ('quotations', 'quotations', FALSE),
  ('invoices', 'invoices', FALSE),
  ('receipts', 'receipts', FALSE),
  ('credit-notes', 'credit-notes', FALSE),
  ('customer-documents', 'customer-documents', FALSE),
  ('payment-proofs', 'payment-proofs', FALSE),
  ('expense-receipts', 'expense-receipts', FALSE),
  ('resumes', 'resumes', FALSE),
  ('signatures', 'signatures', FALSE),
  ('company-stamps', 'company-stamps', FALSE),
  ('business-exports', 'business-exports', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public buckets read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('branding', 'website-images', 'product-images', 'portfolio-images', 'blog-images', 'brochures'));

CREATE POLICY "CMS upload public media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('branding', 'website-images', 'product-images', 'portfolio-images', 'blog-images', 'brochures')
    AND public.has_permission(auth.uid(), 'cms.manage')
  );

CREATE POLICY "CMS delete public media" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('branding', 'website-images', 'product-images', 'portfolio-images', 'blog-images', 'brochures')
    AND public.has_permission(auth.uid(), 'cms.manage')
  );

CREATE POLICY "Staff read private buckets" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('quotations', 'invoices', 'receipts', 'credit-notes', 'customer-documents', 'payment-proofs', 'expense-receipts', 'resumes', 'signatures', 'company-stamps', 'business-exports')
    AND public.is_staff_user(auth.uid())
  );

CREATE POLICY "Staff upload private buckets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('quotations', 'invoices', 'receipts', 'credit-notes', 'customer-documents', 'payment-proofs', 'expense-receipts', 'signatures', 'company-stamps', 'business-exports')
    AND public.is_staff_user(auth.uid())
  );


-- >>> seed.sql
-- ============================================================================
-- Seed Data for Unbroken Technologies (Single-Company Business System)
-- ============================================================================

-- 1. Default Company & Site Settings
INSERT INTO public.company_settings (
  company_name, legal_name, tagline, logo_url, logo_png_url,
  email, support_email, phone, whatsapp, website,
  registered_address, corporate_address, country, state, state_code, city, pin_code,
  gst_registered, default_currency, timezone
)
SELECT
  'Unbroken Technologies',
  'Unbroken Technologies',
  'Technology That Moves Business Forward.',
  '/branding/unbroken-technologies.webp',
  '/branding/unbroken-technologies.png',
  'info@unbroken-tech.in',
  'technologiesunbroken@gmail.com',
  '+91 8918035775',
  '+91 8918035775',
  'https://www.unbroken-tech.in',
  'Adalpur, Mohanpur, Medinipur(W), 721436, WB, INDIA',
  'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091, WB, INDIA',
  'India',
  'West Bengal',
  '19',
  'Kolkata',
  '700091',
  FALSE,
  'INR',
  'Asia/Kolkata'
WHERE NOT EXISTS (SELECT 1 FROM public.company_settings);

INSERT INTO public.site_settings (
  quotation_prefix, invoice_prefix, proforma_prefix, receipt_prefix, credit_note_prefix, expense_prefix,
  default_quotation_validity_days, default_development_timeline_days,
  default_advance_pct, default_second_pct, default_final_pct,
  default_tax_enabled, default_tax_rate, default_pdf_template,
  default_payment_terms, default_quotation_terms, default_invoice_terms
)
SELECT
  'UT/QTN', 'UT', 'UT/PI', 'UT/RCPT', 'UT/CN', 'UT/EXP',
  7, 45,
  50.00, 30.00, 20.00,
  FALSE, 18.00, 'premium_corporate',
  '50% Advance, 30% Second Milestone, 20% Final Delivery',
  E'1. Quotation Validity: 7 Days from the date of issue.\n2. Development Timeline: 45 Days from advance payment and requirement sign-off.\n3. Payment Schedule: 50% Advance, 30% on Second Milestone, 20% on Final Delivery.\n4. Third-party cloud hosting, domain, SSL, or paid API subscriptions are billed separately unless explicitly included.\n5. Additional scope outside the agreed deliverables will be estimated separately.',
  E'1. Payment is due on or before the due date specified on this invoice.\n2. Please mention the Invoice Number in bank transfer/UPI remarks.\n3. Subject to Kolkata / West Bengal jurisdiction.'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- 2. Departments
INSERT INTO public.departments (name, code, description) VALUES
  ('Executive & Management', 'EXEC', 'Company leadership and strategy'),
  ('Software Engineering', 'ENG', 'Web, mobile, cloud, and custom software engineering'),
  ('Design & UX', 'DES', 'UI/UX architecture and brand systems'),
  ('Sales & Business Development', 'SALES', 'Lead qualification, proposals, and client relationships'),
  ('Finance & Accounts', 'FIN', 'Billing, invoicing, collections, tax, and expenses'),
  ('Project Management', 'PMO', 'Delivery planning, milestones, and QA'),
  ('Human Resources', 'HR', 'Talent acquisition, onboarding, and employee ops'),
  ('Marketing & SEO', 'MKT', 'Digital marketing, content, and search visibility')
ON CONFLICT (code) DO NOTHING;

-- 3. Roles (11 Default Roles)
INSERT INTO public.roles (name, slug, description, hierarchy_level) VALUES
  ('Super Admin', 'super_admin', 'Full unrestricted access across all modules and system settings', 1),
  ('Admin', 'admin', 'Full operational management excluding destructive system overrides', 10),
  ('Accountant', 'accountant', 'Invoices, payments, receipts, credit notes, expenses, and financial reports', 20),
  ('Sales Manager', 'sales_manager', 'CRM leads, customers, quotations, and sales conversion reporting', 30),
  ('Sales Executive', 'sales_executive', 'Create draft quotations and manage assigned leads without reversing transactions', 40),
  ('Project Manager', 'project_manager', 'Projects, milestones, tasks, deliverables, and team assignments', 40),
  ('HR Manager', 'hr_manager', 'Employees, departments, job openings, and candidate applications', 40),
  ('Content Manager', 'content_manager', 'Website pages, services, products, portfolio, blog, and media library', 50),
  ('SEO Manager', 'seo_manager', 'SEO metadata, redirects, sitemap, and analytics settings', 50),
  ('Employee', 'employee', 'Assigned projects, tasks, and personal profile access', 80),
  ('Read-Only Viewer', 'read_only_viewer', 'Read-only visibility into authorized business dashboards and reports', 90)
ON CONFLICT (slug) DO NOTHING;

-- 4. Granular Permissions
INSERT INTO public.permissions (module, action, code, description) VALUES
  ('dashboard', 'view', 'dashboard.view', 'View admin dashboard'),
  ('cms', 'view', 'cms.view', 'View CMS content and drafts'),
  ('cms', 'manage', 'cms.manage', 'Create, edit, publish, and delete CMS content'),
  ('seo', 'view', 'seo.view', 'View SEO metadata and redirects'),
  ('seo', 'manage', 'seo.manage', 'Edit SEO metadata, redirects, and analytics IDs'),
  ('leads', 'view', 'leads.view', 'View CRM leads and enquiries'),
  ('leads', 'create', 'leads.create', 'Create CRM leads'),
  ('leads', 'edit', 'leads.edit', 'Edit and assign leads'),
  ('customers', 'view', 'customers.view', 'View customer master and ledgers'),
  ('customers', 'create', 'customers.create', 'Create customers'),
  ('customers', 'edit', 'customers.edit', 'Edit customer details'),
  ('quotations', 'view', 'quotations.view', 'View quotations'),
  ('quotations', 'create', 'quotations.create', 'Create draft quotations'),
  ('quotations', 'edit', 'quotations.edit', 'Edit and revise quotations'),
  ('quotations', 'approve', 'quotations.approve', 'Approve and send quotations'),
  ('invoices', 'view', 'invoices.view', 'View invoices and credit notes'),
  ('invoices', 'create', 'invoices.create', 'Create draft invoices'),
  ('invoices', 'edit', 'invoices.edit', 'Edit draft invoices'),
  ('invoices', 'issue', 'invoices.issue', 'Issue finalized invoices and credit notes'),
  ('invoices', 'cancel', 'invoices.cancel', 'Cancel issued invoices with reason'),
  ('payments', 'view', 'payments.view', 'View payments and receipts'),
  ('payments', 'record', 'payments.record', 'Record and allocate payments'),
  ('payments', 'reverse', 'payments.reverse', 'Reverse posted payments'),
  ('expenses', 'view', 'expenses.view', 'View expenses'),
  ('expenses', 'create', 'expenses.create', 'Create draft expenses'),
  ('expenses', 'edit', 'expenses.edit', 'Edit draft expenses'),
  ('expenses', 'approve', 'expenses.approve', 'Approve submitted expenses'),
  ('projects', 'view', 'projects.view', 'View projects and deliverables'),
  ('projects', 'manage', 'projects.manage', 'Create and update projects, milestones, and tasks'),
  ('hr', 'view', 'hr.view', 'View employees and job applications'),
  ('hr', 'manage', 'hr.manage', 'Manage employees, departments, and recruitment'),
  ('reports', 'view', 'reports.view', 'View business reports'),
  ('reports', 'export', 'reports.export', 'Export reports to PDF, Excel, and CSV'),
  ('settings', 'manage', 'settings.manage', 'Manage company, tax, numbering, bank, and email settings'),
  ('users', 'view', 'users.view', 'View staff users and roles'),
  ('users', 'manage', 'users.manage', 'Manage staff users and assign roles'),
  ('permissions', 'manage', 'permissions.manage', 'Manage role permission matrix'),
  ('audit', 'view', 'audit.view', 'View system audit logs and backups')
ON CONFLICT (code) DO NOTHING;

-- Assign default role permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permissions p
WHERE r.slug = 'admin' AND p.code <> 'permissions.manage'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'customers.view', 'customers.create', 'customers.edit',
  'quotations.view', 'invoices.view', 'invoices.create', 'invoices.edit', 'invoices.issue', 'invoices.cancel',
  'payments.view', 'payments.record', 'payments.reverse',
  'expenses.view', 'expenses.create', 'expenses.edit', 'expenses.approve',
  'reports.view', 'reports.export'
) WHERE r.slug = 'accountant'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'leads.view', 'leads.create', 'leads.edit',
  'customers.view', 'customers.create', 'customers.edit',
  'quotations.view', 'quotations.create', 'quotations.edit', 'quotations.approve',
  'invoices.view', 'projects.view', 'reports.view', 'reports.export'
) WHERE r.slug = 'sales_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'leads.view', 'leads.create', 'leads.edit',
  'customers.view', 'customers.create',
  'quotations.view', 'quotations.create', 'quotations.edit'
) WHERE r.slug = 'sales_executive'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'customers.view', 'quotations.view', 'projects.view', 'projects.manage', 'reports.view'
) WHERE r.slug = 'project_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'hr.view', 'hr.manage'
) WHERE r.slug = 'hr_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'cms.view', 'cms.manage'
) WHERE r.slug = 'content_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'cms.view', 'seo.view', 'seo.manage'
) WHERE r.slug = 'seo_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'projects.view'
) WHERE r.slug = 'employee'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'leads.view', 'customers.view', 'quotations.view', 'invoices.view', 'payments.view', 'projects.view', 'reports.view'
) WHERE r.slug = 'read_only_viewer'
ON CONFLICT DO NOTHING;

-- 5. Financial Years, Sequences, Templates, Tax Rates, Payment Methods & Expense Categories
INSERT INTO public.financial_years (code, label, start_date, end_date, is_current) VALUES
  ('25-26', 'FY 2025-2026', '2025-04-01', '2026-03-31', FALSE),
  ('26-27', 'FY 2026-2027', '2026-04-01', '2027-03-31', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.document_sequences (doc_type, financial_year_code, prefix, next_number, padding) VALUES
  ('quotation', '26-27', 'UT/QTN', 1, 4),
  ('invoice', '26-27', 'UT', 1, 4),
  ('proforma', '26-27', 'UT/PI', 1, 4),
  ('receipt', '26-27', 'UT/RCPT', 1, 4),
  ('credit_note', '26-27', 'UT/CN', 1, 4),
  ('expense', '26-27', 'UT/EXP', 1, 4),
  ('customer', 'GLOBAL', 'UT/CUST', 1, 4),
  ('lead', 'GLOBAL', 'UT/LEAD', 1, 4),
  ('project', 'GLOBAL', 'UT/PRJ', 1, 4),
  ('employee', 'GLOBAL', 'UT/EMP', 1, 4)
ON CONFLICT (doc_type, financial_year_code) DO NOTHING;

INSERT INTO public.document_templates (code, name, description, accent_color, secondary_color, is_default) VALUES
  ('premium_corporate', 'Premium Corporate', 'Executive white layout with Deep Navy header band and Cyan-to-Purple brand accents', '#08A9DB', '#7849B5', TRUE),
  ('modern_minimal', 'Modern Minimal', 'Clean architectural typography with generous whitespace and subtle border rules', '#328BCB', '#071326', FALSE),
  ('classic_professional', 'Classic Professional', 'Traditional structured enterprise grid tailored for procurement and compliance review', '#3467C8', '#101828', FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.tax_rates (name, rate_percent, cgst_percent, sgst_percent, igst_percent, tax_type, is_default) VALUES
  ('Non-Taxable / 0%', 0.00, 0.00, 0.00, 0.00, 'non_gst', TRUE),
  ('Exempt Supply (0%)', 0.00, 0.00, 0.00, 0.00, 'exempt', FALSE),
  ('GST 5%', 5.00, 2.50, 2.50, 5.00, 'gst', FALSE),
  ('GST 12%', 12.00, 6.00, 6.00, 12.00, 'gst', FALSE),
  ('GST 18% (IT & Software Services)', 18.00, 9.00, 9.00, 18.00, 'gst', FALSE),
  ('GST 28%', 28.00, 14.00, 14.00, 28.00, 'gst', FALSE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.payment_methods (code, name, requires_reference, sort_order) VALUES
  ('bank_transfer', 'Bank Transfer (NEFT / RTGS / IMPS)', TRUE, 1),
  ('upi', 'UPI', TRUE, 2),
  ('cheque', 'Cheque', TRUE, 3),
  ('credit_card', 'Credit Card', TRUE, 4),
  ('debit_card', 'Debit Card', TRUE, 5),
  ('online_payment', 'Online Payment Gateway', TRUE, 6),
  ('cash', 'Cash', FALSE, 7),
  ('other', 'Other', FALSE, 8)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.expense_categories (name, code, description) VALUES
  ('Hosting', 'HOSTING', 'Cloud hosting, Vercel, AWS, and server infrastructure'),
  ('Domain', 'DOMAIN', 'Domain registrations and DNS renewals'),
  ('Software License', 'LICENSE', 'SaaS subscriptions, developer licenses, and design tools'),
  ('Marketing', 'MARKETING', 'Content, branding, and promotional campaigns'),
  ('Advertising', 'ADVERTISING', 'Paid search and social media advertising'),
  ('Salary', 'SALARY', 'Employee salaries, stipends, and contractor payouts'),
  ('Internet', 'INTERNET', 'Office broadband and leased line connectivity'),
  ('Office Rent', 'RENT', 'Corporate office lease and coworking charges'),
  ('Hardware', 'HARDWARE', 'Laptops, workstations, and networking gear'),
  ('Travel', 'TRAVEL', 'Client visits and business travel'),
  ('Maintenance', 'MAINTENANCE', 'Office repairs and IT upkeep'),
  ('Miscellaneous', 'MISC', 'Other approved operational expenses')
ON CONFLICT (code) DO NOTHING;

-- 6. Item & Service Master
INSERT INTO public.item_categories (name, description) VALUES
  ('Web & App Engineering', 'Websites, portals, and mobile applications'),
  ('Enterprise Software', 'Custom ERP, CRM, HRMS, and automation platforms'),
  ('Cloud & Infrastructure', 'Cloud migration, DevOps, and maintenance'),
  ('Digital Growth', 'SEO, digital marketing, and UI/UX consulting')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.items (item_code, item_type, name, description, hsn_sac_code, unit, default_rate, default_tax_rate) VALUES
  ('SRV-WEB-01', 'service', 'Custom Corporate Website Development', 'Responsive Next.js corporate website with CMS, technical SEO, and performance optimization.', '998314', 'Project', 45000.00, 18.00),
  ('SRV-WEB-02', 'service', 'Enterprise Web Application & Portal', 'Full-stack role-based web application with PostgreSQL database, APIs, and admin dashboard.', '998314', 'Project', 70000.00, 18.00),
  ('SRV-MOB-01', 'service', 'Cross-Platform Mobile Application (Android & iOS)', 'React Native / Flutter mobile app with push notifications and REST API integration.', '998314', 'Project', 95000.00, 18.00),
  ('SRV-ERP-01', 'service', 'Custom ERP Software Implementation', 'Modular ERP covering inventory, procurement, billing, and operational reporting.', '998314', 'Project', 150000.00, 18.00),
  ('SRV-CRM-01', 'service', 'Custom CRM Software Development', 'Lead management, pipeline stages, follow-ups, quotations, and customer ledger workflow.', '998314', 'Project', 85000.00, 18.00),
  ('SRV-CLD-01', 'service', 'Cloud Migration & DevOps Automation', 'CI/CD pipelines, infrastructure hardening, monitoring, and backup automation.', '998315', 'Project', 35000.00, 18.00),
  ('SRV-SEO-01', 'service', 'Technical SEO & Digital Growth Retainer', 'Monthly on-page SEO, technical audit, schema optimization, and analytics reporting.', '998365', 'Month', 18000.00, 18.00),
  ('SRV-AMC-01', 'service', 'Annual Software Maintenance & Support', 'Priority SLA support, security patching, backups, and minor enhancements.', '998316', 'Year', 30000.00, 18.00)
ON CONFLICT (item_code) DO NOTHING;

-- 7. Email Templates
INSERT INTO public.email_templates (code, name, subject_template, body_html_template, description) VALUES
  ('lead_enquiry_confirmation', 'Website Enquiry Confirmation', 'Thank you for contacting Unbroken Technologies', '<p>Dear {{name}},</p><p>Thank you for reaching out to Unbroken Technologies regarding <strong>{{subject}}</strong>. Our team will review your request and connect within 24 business hours.</p><p>Best regards,<br/>Unbroken Technologies</p>', 'Auto-acknowledgement sent to website enquiry submitters'),
  ('quotation_sent', 'Quotation Delivery', 'Quotation {{quotation_number}} from Unbroken Technologies', '<p>Dear {{customer_name}},</p><p>Please find attached quotation <strong>{{quotation_number}}</strong> for <strong>{{project_name}}</strong> (Total: {{grand_total}}).</p><p>You can also review and accept this quotation online via your secure link: <a href="{{share_url}}">View Quotation</a>.</p>', 'Sends quotation PDF and secure acceptance link to customer'),
  ('invoice_issued', 'Invoice Delivery', 'Invoice {{invoice_number}} from Unbroken Technologies', '<p>Dear {{customer_name}},</p><p>Please find attached invoice <strong>{{invoice_number}}</strong> dated {{invoice_date}} for <strong>{{grand_total}}</strong>. Due date: {{due_date}}.</p>', 'Sends finalized invoice PDF to customer'),
  ('payment_receipt', 'Payment Receipt', 'Payment Receipt {{receipt_number}} â€” Unbroken Technologies', '<p>Dear {{customer_name}},</p><p>We confirm receipt of <strong>{{amount}}</strong> on {{payment_date}} (Receipt: <strong>{{receipt_number}}</strong>). Your receipt PDF is attached.</p>', 'Sends payment receipt PDF after recording payment')
ON CONFLICT (code) DO NOTHING;

-- 8. Verified Services (16 entries from Section 08; verified ones published, expanded offerings ready/published or draft as appropriate)
INSERT INTO public.services (slug, title, short_title, tagline, description, icon_name, category, features, benefits, process_steps, technologies, faqs, is_featured, is_published, sort_order, meta_title, meta_description, primary_keyword) VALUES
  ('web-development', 'Website Development', 'Website Development', 'High-performance corporate websites and web portals engineered for clarity and speed.', 'Build business websites, customer portals and custom web applications with Unbroken Technologies. Discuss design, integrations, performance and ongoing support.', 'Globe', 'Web & Digital', '["Responsive business websites and landing pages","Custom web applications and customer portals","CMS, authentication and role-based dashboards","API, CRM and payment gateway integrations","Technical SEO and performance review"]'::jsonb, '["Give visitors a clear route from service information to enquiry.","Reduce repeated manual work with connected forms and dashboards.","Plan future changes around documented architecture and ownership."]'::jsonb, '["Discovery: define users, goals, content and existing systems.","Plan: agree templates, architecture, scope and acceptance criteria.","Build: develop responsive interfaces, APIs and integrations.","Validate: test workflows, accessibility and launch requirements.","Launch: deploy, document and agree on maintenance responsibilities."]'::jsonb, '["React","Next.js","TypeScript","Node.js","PostgreSQL"]'::jsonb, '[{"question":"Can you redesign an existing business website?","answer":"Yes. Share the current website, the problems you want to solve and any content or integrations that must be retained."},{"question":"Will my website be mobile-friendly and SEO-ready?","answer":"Yes. Responsive layouts, crawlable public pages, metadata, sitemap and Core Web Vitals optimization are built in."}]'::jsonb, TRUE, TRUE, 1, 'Website Development Services | Unbroken Technologies', 'Build business websites, customer portals and custom web applications with Unbroken Technologies.', 'website development services'),
  ('custom-software', 'Custom Software Development', 'Custom Software', 'Bespoke operational platforms built around your exact business rules.', 'Plan custom business software with Unbroken Technologies: requirements, workflows, integrations, testing and handover for your team.', 'Code2', 'Software Engineering', '["Workflow and requirements discovery","Role-based application design","Database and API development","Data migration and integration planning"]'::jsonb, '["Keep workflow rules and responsibilities visible to the team.","Connect related records and reduce repeated data entry.","Introduce changes through reviewed and testable release stages."]'::jsonb, '["Map users, records, workflow rules and current pain points.","Agree a first-release scope and acceptance criteria.","Prototype, build and integrate the approved modules.","Validate with realistic records and user review.","Roll out with documentation and agreed support responsibilities."]'::jsonb, '["Next.js","TypeScript","PostgreSQL","Supabase","Node.js"]'::jsonb, '[{"question":"Can the software fit our existing workflow?","answer":"Yes. Every project starts by mapping your operational workflow and constraints before implementation."}]'::jsonb, TRUE, TRUE, 2, 'Custom Software Development | Unbroken Technologies', 'Plan custom business software with Unbroken Technologies.', 'custom software development services'),
  ('mobile-development', 'Mobile Application Development', 'Mobile Apps', 'Reliable Android and iOS apps connected seamlessly to your backend.', 'Plan Android and iOS apps with Unbroken Technologies, including user journeys, backend APIs, notifications, testing and app store release support.', 'Smartphone', 'Mobile Engineering', '["Android and iOS app planning","Cross-platform or native implementation assessment","Backend APIs and authentication","Push notifications and permission-aware device features"]'::jsonb, '["Prioritize the workflows that make a first release useful.","Connect mobile users with existing business systems."]'::jsonb, '["Define users, platforms and the minimum useful release.","Prototype important screens and user journeys.","Implement the app, APIs and required device integrations.","Test on agreed devices and network conditions.","Prepare store submissions and document the release process."]'::jsonb, '["React Native","Flutter","Swift","Kotlin","PostgreSQL"]'::jsonb, '[{"question":"Can one codebase support Android and iOS?","answer":"Cross-platform frameworks like React Native and Flutter share code across Android and iOS efficiently."}]'::jsonb, TRUE, TRUE, 3, 'Mobile App Development Services | Unbroken Technologies', 'Plan Android and iOS apps with Unbroken Technologies.', 'mobile app development services'),
  ('e-commerce-development', 'E-commerce Development', 'E-Commerce', 'Scalable storefronts, inventory sync, and checkout integrations.', 'Build tailored online storefronts, B2B ordering portals, payment gateway integrations, and order management systems.', 'ShoppingBag', 'Web & Digital', '["Custom storefront and product catalog","Cart, checkout and payment gateway integration","Inventory, GST invoicing and shipping workflows","Order tracking and customer accounts"]'::jsonb, '["Streamline order-to-dispatch operations.","Deliver fast mobile checkout experiences."]'::jsonb, '["Catalog & checkout architecture","UI/UX design","Storefront & payment integration","QA & load testing","Launch & optimization"]'::jsonb, '["Next.js","TypeScript","PostgreSQL","Razorpay","Stripe"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 4, 'E-commerce Development Services | Unbroken Technologies', 'Build custom e-commerce storefronts and B2B commerce portals.', 'e-commerce development'),
  ('enterprise-software-development', 'Enterprise Software Development', 'Enterprise Software', 'Mission-critical multi-department platforms with strict auditability.', 'Architect and deliver enterprise-grade software systems with RBAC, transactional integrity, audit trails, and reporting.', 'Building2', 'Enterprise Systems', '["Multi-department workflow orchestration","Role-based access control and audit logs","High-availability database design","Executive reporting and analytics"]'::jsonb, '["Unify fragmented spreadsheets and legacy systems.","Enforce strict compliance and approval controls."]'::jsonb, '["Enterprise discovery","Security & data modeling","Iterative module delivery","UAT & parallel run","Production rollout & SLA"]'::jsonb, '["Next.js","PostgreSQL","TypeScript","Docker","AWS"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 5, 'Enterprise Software Development | Unbroken Technologies', 'Enterprise software architecture and engineering services.', 'enterprise software development'),
  ('erp-development', 'ERP Development', 'ERP Development', 'Connect inventory, purchasing, sales, finance, and operations in one system.', 'Connect inventory, purchasing, sales and operational reporting through a scoped ERP project with Unbroken Technologies.', 'Layers', 'Enterprise Systems', '["Cross-department workflow mapping","Inventory, purchasing and order-processing modules","Master-data and migration planning","Operational dashboards and approval controls"]'::jsonb, '["Eliminate duplicate manual data entry across departments.","Maintain real-time stock and financial visibility."]'::jsonb, '["Workflow mapping","Master data preparation","Modular build","Reconciliation testing","Departmental rollout"]'::jsonb, '["PostgreSQL","Next.js","TypeScript","React PDF"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 6, 'ERP Software Development | Unbroken Technologies', 'Connect inventory, purchasing, sales and operational reporting through a scoped ERP project.', 'ERP development'),
  ('crm-development', 'CRM Development', 'CRM Development', 'Custom lead pipelines, follow-ups, quotations, and customer intelligence.', 'Design a custom CRM for leads, follow-ups, sales stages and reporting. Discuss workflows, access controls and integrations with Unbroken Technologies.', 'Users', 'Enterprise Systems', '["Lead capture and assignment workflows","Follow-up tasks and customer history","Pipeline dashboards and scoped reporting","Quotation and invoice handoff"]'::jsonb, '["Never miss a client follow-up.","Measure lead conversion across channels."]'::jsonb, '["Sales pipeline mapping","Entity & permission design","CRM & automation build","Team onboarding"]'::jsonb, '["Next.js","Supabase","PostgreSQL","Resend"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 7, 'CRM Software Development | Unbroken Technologies', 'Design a custom CRM for leads, follow-ups, sales stages and reporting.', 'CRM development'),
  ('ui-ux-design', 'UI/UX Design', 'UI/UX Design', 'Human-centered enterprise interfaces, design systems, and interactive prototypes.', 'Create intuitive digital products backed by user research, information architecture, and scalable Figma design systems.', 'Palette', 'Design', '["User journey mapping & wireframing","Component design systems","Interactive prototypes","Accessibility & contrast audits"]'::jsonb, '["Increase user adoption and reduce training time.","Ensure consistent visual identity across platforms."]'::jsonb, '["UX research","Wireframes","Visual design system","Prototype testing"]'::jsonb, '["Figma","Tailwind CSS","Accessibility WCAG 2.1"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 8, 'UI/UX Design Services | Unbroken Technologies', 'Enterprise UI/UX design systems and product prototyping.', 'UI UX design'),
  ('digital-marketing', 'Digital Marketing', 'Digital Marketing', 'Measurable digital campaigns aligned with lead generation and ROI.', 'Structured performance marketing, conversion landing pages, and analytics attribution for growing businesses.', 'Megaphone', 'Digital Growth', '["Campaign strategy & funnel optimization","Conversion tracking & GA4 attribution","Landing page optimization"]'::jsonb, '["Connect marketing spend directly to qualified leads."]'::jsonb, '["Audit","Campaign setup","Conversion tracking","Monthly optimization"]'::jsonb, '["GA4","Google Tag Manager","Google Ads"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 9, 'Digital Marketing Services | Unbroken Technologies', 'Performance-driven digital marketing and lead generation.', 'digital marketing'),
  ('seo-digital-marketing', 'Search Engine Optimization', 'SEO Services', 'Technical SEO, structured data, and organic search authority.', 'Improve search visibility through technical SEO architecture, schema markup, Core Web Vitals, and high-intent content.', 'Search', 'Digital Growth', '["Technical SEO & crawlability audits","Schema.org structured data","Core Web Vitals performance tuning","Local & regional search optimization"]'::jsonb, '["Build sustainable organic enquiry channels."]'::jsonb, '["Technical audit","On-page & schema","Content architecture","Search Console monitoring"]'::jsonb, '["Google Search Console","Schema.org","Next.js SSR"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 10, 'Search Engine Optimization Services | Unbroken Technologies', 'Technical SEO and organic search visibility services.', 'search engine optimization'),
  ('social-media-marketing', 'Social Media Marketing', 'Social Media', 'Consistent brand presence and engagement across business channels.', 'Strategic social media planning, creative assets, and audience engagement for B2B and consumer brands.', 'Share2', 'Digital Growth', '["Channel strategy","Creative calendar & publishing","Engagement reporting"]'::jsonb, '["Strengthen brand recall across social platforms."]'::jsonb, '["Brand voice","Calendar planning","Publishing","Reporting"]'::jsonb, '["LinkedIn","Instagram","Meta Business"]'::jsonb, '[]'::jsonb, FALSE, FALSE, 11, 'Social Media Marketing | Unbroken Technologies', 'Social media marketing services.', 'social media marketing'),
  ('cloud-solutions', 'Cloud Solutions', 'Cloud Solutions', 'Resilient cloud architecture, migrations, backups, and cost control.', 'Plan cloud migration, infrastructure, backups and monitoring with Unbroken Technologies. Align AWS, Azure or Google Cloud architecture with your workloads.', 'Cloud', 'Cloud & DevOps', '["Cloud readiness and architecture assessment","Application and database migration planning","Access controls, backups and recovery planning","Cloud cost visibility"]'::jsonb, '["Improve uptime and disaster recovery readiness."]'::jsonb, '["Workload inventory","Architecture design","Pilot migration","Cutover & monitoring"]'::jsonb, '["AWS","Google Cloud","Microsoft Azure","Vercel","Supabase"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 12, 'Cloud Solutions & Migration | Unbroken Technologies', 'Plan cloud migration, infrastructure, backups and monitoring.', 'cloud solutions'),
  ('api-integration', 'API Integration', 'API Integration', 'Connect payment gateways, ERPs, CRMs, and third-party services reliably.', 'Design and implement resilient REST/GraphQL APIs, webhook handlers, and bi-directional system integrations.', 'Plug', 'Software Engineering', '["Payment gateway & banking webhooks","ERP/CRM data synchronization","Idempotent webhook processing","API security & rate limiting"]'::jsonb, '["Eliminate manual CSV imports between tools."]'::jsonb, '["API contract review","Authentication & mapping","Resilient sync build","End-to-end testing"]'::jsonb, '["REST","GraphQL","Webhooks","TypeScript"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 13, 'API Integration Services | Unbroken Technologies', 'Secure third-party API and enterprise system integration services.', 'API integration'),
  ('ai-ml', 'AI and Automation', 'AI & Automation', 'Practical AI assistants, document intelligence, and workflow automation.', 'Explore practical AI and machine learning projects: document search, assistants, prediction and workflow integration, with evaluation and data safeguards.', 'Sparkles', 'AI & Data', '["AI use-case discovery and feasibility assessment","Document search and assistant integrations","Workflow automation with human-review controls"]'::jsonb, '["Accelerate repetitive knowledge work safely."]'::jsonb, '["Use-case definition","Data governance","Prototype evaluation","Controlled rollout"]'::jsonb, '["Python","TypeScript","LLM APIs","Vector Search"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 14, 'AI & Automation Services | Unbroken Technologies', 'Practical AI assistants and workflow automation.', 'AI and automation'),
  ('devops', 'Software Maintenance', 'Maintenance & DevOps', 'Continuous delivery, proactive monitoring, security patching, and SLA support.', 'Improve software delivery and long-term reliability with CI/CD pipelines, patching, monitoring, and dedicated technical support.', 'Wrench', 'Cloud & DevOps', '["CI/CD pipeline automation","Scheduled security & dependency patching","Uptime monitoring and backup verification"]'::jsonb, '["Keep production systems stable and secure."]'::jsonb, '["Code & infra audit","Monitoring setup","Patching cadence","Monthly health report"]'::jsonb, '["GitHub Actions","Docker","Vercel","Supabase"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 15, 'Software Maintenance & DevOps | Unbroken Technologies', 'Ongoing software maintenance, DevOps, and technical support.', 'software maintenance'),
  ('it-consulting', 'IT Consulting', 'IT Consulting', 'Architecture reviews, technology selection, and digital transformation roadmaps.', 'Make confident technology, vendor, and architecture decisions backed by practical engineering leadership.', 'Compass', 'Advisory', '["System architecture audits","Build vs. buy evaluation","Digital transformation roadmapping"]'::jsonb, '["Avoid costly rewrites and misaligned software investments."]'::jsonb, '["Stakeholder interviews","System review","Roadmap & budget plan"]'::jsonb, '["Enterprise Architecture","Cloud Strategy","Security Governance"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 16, 'IT Consulting Services | Unbroken Technologies', 'Strategic IT consulting and digital transformation advisory.', 'IT consulting')
ON CONFLICT (slug) DO NOTHING;

-- 9. Software Products (11 Products from Section 08; core flagship products published, specialized vertical products ready in draft/published state)
INSERT INTO public.products (slug, name, short_name, tagline, overview, description, icon_name, category, benefits, integrations, faqs, is_featured, is_published, sort_order, meta_title, meta_description) VALUES
  ('enterprise-resource-planning-software', 'Enterprise Resource Planning Software', 'Unbroken ERP', 'Unified financial, inventory, procurement, and project operations in one platform.', 'A modular enterprise resource planning suite tailored for Indian SMEs and mid-market enterprises needing GST-ready billing, stock control, and multi-department visibility.', 'Unbroken ERP replaces disconnected spreadsheets with a single source of truth across sales, procurement, inventory, accounting, and management reporting.', 'Layers', 'Enterprise Suite', '["Real-time visibility across departments","GST-compliant invoicing and ledger reconciliation","Role-based approval workflows"]'::jsonb, '["Tally Export","Banking CSV / UPI","Resend Email","REST APIs"]'::jsonb, '[{"question":"Can Unbroken ERP be customized to our workflow?","answer":"Yes. Modules and approval rules can be tailored during implementation."}]'::jsonb, TRUE, TRUE, 1, 'Enterprise Resource Planning (ERP) Software | Unbroken Technologies', 'Modular GST-ready ERP software for Indian enterprises.'),
  ('customer-relationship-management-software', 'Customer Relationship Management Software', 'Unbroken CRM', 'Turn website enquiries into closed deals with structured pipelines and quotations.', 'Built for B2B service and product teams to manage leads, follow-ups, proposals, and customer history without clutter.', 'Track every enquiry from first touch to signed quotation and repeat business with automated reminders and conversion analytics.', 'Users', 'Sales & CRM', '["Zero missed follow-ups","One-click lead to customer and quotation conversion","Channel-wise ROI attribution"]'::jsonb, '["Website Forms","WhatsApp","Resend / SMTP","Google Analytics"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 2, 'Customer Relationship Management (CRM) Software | Unbroken Technologies', 'B2B CRM software for lead pipelines, follow-ups, and quotations.'),
  ('retail-management-software', 'Retail Management Software', 'RetailPro Suite', 'Multi-store retail billing, stock replenishment, and margin analytics.', 'Designed for retail chains and growing stores to manage point-of-sale billing, barcode inventory, supplier purchases, and customer loyalty.', 'Centralize store pricing, GST billing, supplier returns, and daily cash reconciliation.', 'ShoppingBag', 'Retail & Commerce', '["Fast barcode checkout","Live multi-branch stock visibility","Supplier purchase and margin tracking"]'::jsonb, '["Barcode Scanners","Thermal Printers","UPI QR"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 3, 'Retail Management Software | Unbroken Technologies', 'Multi-store retail management, billing, and inventory software.'),
  ('pos-billing-software', 'POS Billing Software', 'QuickBill POS', 'High-speed GST & non-GST counter billing with thermal receipt printing.', 'Lightweight, reliable counter billing software supporting barcode scanning, split payments, discounts, and shift closing reports.', 'Built for retail counters, pharmacies, cafes, and distribution outlets.', 'Receipt', 'Retail & Commerce', '["Sub-second bill generation","GST HSN summaries","Cashier shift reconciliation"]'::jsonb, '["Thermal Receipt Printers","Barcode Readers","UPI"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 4, 'POS Billing Software | Unbroken Technologies', 'Fast GST and retail POS billing software.'),
  ('inventory-management-software', 'Inventory Management Software', 'StockPulse', 'Batch tracking, low-stock alerts, warehouse transfers, and valuation.', 'Gain complete control over raw materials, finished goods, stock ageing, and reorder points across warehouses.', 'Eliminate stockouts and dead inventory with real-time inward/outward ledgers.', 'Package', 'Operations', '["Accurate stock valuation","Automated reorder alerts","Warehouse-to-warehouse transfer tracking"]'::jsonb, '["Barcode / QR","ERP & Billing Modules"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 5, 'Inventory Management Software | Unbroken Technologies', 'Warehouse and batch inventory management software.'),
  ('hrms-software', 'HRMS Software', 'PeopleCore HRMS', 'Centralized employee records, attendance, leave approvals, and onboarding.', 'Streamline HR operations with digital employee profiles, shift rosters, leave policies, and document vaults.', 'Built for growing teams needing structured HR governance and employee self-service.', 'UserCheck', 'Human Resources', '["Paperless onboarding","Automated leave balances","Role-based access to sensitive HR records"]'::jsonb, '["Biometric Attendance Exports","Email Notifications"]'::jsonb, '[]'::jsonb, TRUE, TRUE, 6, 'HRMS Software | Unbroken Technologies', 'Human Resource Management Software for employee records, attendance, and leave.'),
  ('payroll-software', 'Payroll Software', 'PayFlow India', 'Structured salary runs, deductions, payslips, and bank payout sheets.', 'Configurable Indian payroll processing with earning/deduction structures, attendance sync, and downloadable PDF payslips.', 'Designed for accuracy and auditability with role-restricted payroll approval.', 'Wallet', 'Human Resources', '["Error-free monthly salary computation","Automated PDF payslips","Department-wise payroll cost reports"]'::jsonb, '["PeopleCore HRMS","Bank NEFT Export"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 7, 'Payroll Software | Unbroken Technologies', 'Automated employee payroll and payslip software.'),
  ('school-management-software', 'School Management Software', 'CampusOne ERP', 'Admissions, student records, fee billing, attendance, and exam results.', 'Comprehensive academic and administrative platform connecting school administrators, teachers, students, and parents.', 'Digitize fee receipts, timetable scheduling, report cards, and parent notifications.', 'GraduationCap', 'Education', '["Transparent fee collection & receipts","Digital attendance & report cards","Parent communication portal"]'::jsonb, '["SMS / Email Alerts","Payment Gateways"]'::jsonb, '[]'::jsonb, FALSE, TRUE, 8, 'School Management Software | Unbroken Technologies', 'Complete school ERP for admissions, fees, attendance, and academics.'),
  ('learning-management-system', 'Learning Management System', 'LearnSphere LMS', 'Course authoring, live/recorded modules, assessments, and certificates.', 'Deliver structured online training, corporate upskilling, or coaching cohorts with progress tracking and quizzes.', 'Supports video lessons, downloadable resources, timed assessments, and learner analytics.', 'BookOpen', 'Education', '["Structured cohort learning","Automated quiz grading","Learner completion tracking"]'::jsonb, '["Video Hosting","Payment Gateways"]'::jsonb, '[]'::jsonb, FALSE, FALSE, 9, 'Learning Management System (LMS) | Unbroken Technologies', 'Modern LMS platform for institutions and corporate training.'),
  ('travel-management-software', 'Travel Management Software', 'TripGrid B2B', 'Itinerary builder, supplier bookings, agent markups, and travel invoicing.', 'Purpose-built platform for travel agencies and tour operators managing inquiries, package quotations, vouchers, and client ledgers.', 'Streamline B2B/B2C holiday bookings, vendor payables, and multi-currency quotes.', 'Plane', 'Travel & Hospitality', '["Rapid itinerary & quote creation","Supplier vs. client ledger reconciliation","Automated booking vouchers"]'::jsonb, '["WhatsApp Share","PDF Vouchers"]'::jsonb, '[]'::jsonb, FALSE, FALSE, 10, 'Travel Management Software | Unbroken Technologies', 'Travel agency and tour operator CRM & booking software.'),
  ('hospital-management-software', 'Hospital Management Software', 'CarePulse HMS', 'OPD/IPD registration, appointments, pharmacy, lab billing, and discharge.', 'Integrated clinic and hospital administration software connecting front-desk registration, doctor schedules, billing, and diagnostics.', 'Improve patient turnaround and billing accuracy with role-based clinical and finance workflows.', 'HeartPulse', 'Healthcare', '["Unified patient visit history","Integrated OPD, lab, and pharmacy billing","Doctor & bed schedule visibility"]'::jsonb, '["Lab Equipment Reports","Thermal Billing"]'::jsonb, '[]'::jsonb, FALSE, FALSE, 11, 'Hospital Management Software | Unbroken Technologies', 'Integrated hospital and clinic management software.')
ON CONFLICT (slug) DO NOTHING;

-- Seed product modules and features for flagship published products
INSERT INTO public.product_modules (product_id, title, description, sort_order)
SELECT id, 'Financial Accounting & GST Billing', 'Quotation-to-invoice workflows, credit notes, payment receipts, and customer ledgers.', 1 FROM public.products WHERE slug = 'enterprise-resource-planning-software'
UNION ALL
SELECT id, 'Inventory & Procurement', 'Purchase orders, vendor tracking, stock ledger, and reorder alerts.', 2 FROM public.products WHERE slug = 'enterprise-resource-planning-software'
UNION ALL
SELECT id, 'Lead & Pipeline Management', 'Kanban and list pipelines, follow-up reminders, and activity timelines.', 1 FROM public.products WHERE slug = 'customer-relationship-management-software'
UNION ALL
SELECT id, 'Quotation & Conversion Engine', 'Branded PDF quotes with milestone schedules and online acceptance.', 2 FROM public.products WHERE slug = 'customer-relationship-management-software';

INSERT INTO public.product_features (product_id, title, description, sort_order)
SELECT id, 'Atomic Document Numbering', 'Financial-year sequential numbering locked at database transaction level.', 1 FROM public.products WHERE slug = 'enterprise-resource-planning-software'
UNION ALL
SELECT id, 'Role-Based Access Control', 'Granular view, create, approve, and reversal permissions per staff role.', 2 FROM public.products WHERE slug = 'enterprise-resource-planning-software'
UNION ALL
SELECT id, 'Automated Enquiry Capture', 'Website contact, quote, and demo forms feed directly into CRM.', 1 FROM public.products WHERE slug = 'customer-relationship-management-software';

-- 10. Industries & Technologies
INSERT INTO public.industries (slug, name, tagline, description, challenges, solutions, icon_name, is_featured, is_published, sort_order) VALUES
  ('healthcare', 'Healthcare', 'Connected clinical and administrative operations.', 'Digital healthcare solutions, patient management systems, and workflow automation.', '["Fragmented patient records","Manual OPD and lab billing reconciliation"]'::jsonb, '["Unified patient registration and billing","Role-based clinical access controls"]'::jsonb, 'HeartPulse', TRUE, TRUE, 1),
  ('education', 'Education', 'Modern campus and digital learning infrastructure.', 'Learning management systems, student portals, and educational platforms.', '["Manual fee tracking and receipt issuance","Disconnected parent-teacher updates"]'::jsonb, '["Automated fee ledgers and PDF receipts","Online learning and assessment portals"]'::jsonb, 'GraduationCap', TRUE, TRUE, 2),
  ('finance', 'Finance & Fintech', 'High-integrity ledgers, tracking, and reporting systems.', 'Financial management software, microfinance systems, and reporting solutions.', '["Strict audit and reconciliation requirements","Real-time portfolio visibility"]'::jsonb, '["Decimal-safe transactional ledgers","Automated ageing and compliance exports"]'::jsonb, 'Landmark', TRUE, TRUE, 3),
  ('retail-ecommerce', 'Retail & E-Commerce', 'Omnichannel storefronts and real-time stock control.', 'Online stores, POS billing, inventory management, and customer engagement platforms.', '["Stock discrepancies across channels","Slow manual GST billing"]'::jsonb, '["Synced POS and online inventory","Fast GST invoice generation"]'::jsonb, 'ShoppingBag', TRUE, TRUE, 4),
  ('manufacturing', 'Manufacturing', 'Production planning and multi-department ERP.', 'ERP systems, production tracking, and business process automation.', '["Raw material wastage and procurement delays","Spreadsheet-bound job costing"]'::jsonb, '["End-to-end BOM and stock workflows","Real-time dispatch and costing reports"]'::jsonb, 'Factory', TRUE, TRUE, 5),
  ('logistics', 'Logistics & Supply Chain', 'Real-time fleet, shipment, and export operations.', 'Fleet management, shipment tracking, and operational software solutions.', '["Delayed shipment status visibility","Manual export documentation"]'::jsonb, '["Live tracking portals","Automated shipment and invoice workflows"]'::jsonb, 'Truck', TRUE, TRUE, 6),
  ('travel-tourism', 'Travel & Tourism', 'B2B travel portals and itinerary automation.', 'B2B travel portals, booking engines, and customer management solutions.', '["Time-consuming custom itinerary quoting","Vendor settlement mismatches"]'::jsonb, '["Template-driven quotation builders","Integrated customer & vendor ledgers"]'::jsonb, 'Plane', FALSE, TRUE, 7),
  ('real-estate', 'Real Estate', 'Lead pipelines and property booking management.', 'Property management software, CRM solutions, and lead management systems.', '["Lead leakage across ad channels","Milestone payment tracking"]'::jsonb, '["Automated CRM lead routing","Milestone-based billing schedules"]'::jsonb, 'Building2', FALSE, TRUE, 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.technologies (slug, name, category, description, logo_url, sort_order) VALUES
  ('nextjs', 'Next.js', 'Frontend', 'React App Router framework with SSR, ISR, and Server Actions.', '/images/technologies/nextjs.svg', 1),
  ('react', 'React', 'Frontend', 'Component architecture for responsive enterprise interfaces.', '/images/technologies/react.svg', 2),
  ('typescript', 'TypeScript', 'Frontend', 'Strict static typing across frontend, APIs, and validation.', '/images/technologies/typescript.svg', 3),
  ('tailwindcss', 'Tailwind CSS', 'Frontend', 'Utility-first design system with consistent brand tokens.', '/images/technologies/tailwindcss.svg', 4),
  ('javascript', 'JavaScript ES2024', 'Frontend', 'Interactive browser, edge, and isomorphic application logic.', '/images/technologies/javascript.svg', 5),
  ('html5', 'HTML5', 'Frontend', 'Semantic accessible document structure for high SEO rankings.', '/images/technologies/html5.svg', 6),
  ('css3', 'CSS3', 'Frontend', 'Modern grid, flexbox, and hardware-accelerated styling.', '/images/technologies/css3.svg', 7),
  ('vitejs', 'Vite', 'Frontend', 'Instant module bundling and frontend asset optimization.', '/images/technologies/vitejs.svg', 8),
  ('figma', 'Figma', 'Frontend', 'Collaborative UI systems and clickable enterprise prototypes.', '/images/technologies/figma.svg', 9),
  ('nodejs', 'Node.js', 'Backend', 'High-throughput serverless APIs and PDF/document runtime.', '/images/technologies/nodejs.svg', 10),
  ('python', 'Python', 'AI & Data', 'Automation workflows, data pipelines, and AI orchestration.', '/images/technologies/python.svg', 11),
  ('graphql', 'GraphQL', 'Backend', 'Typed schema queries and unified API aggregation.', '/images/technologies/graphql.svg', 12),
  ('prisma', 'Prisma', 'Backend', 'Type-safe relational schema modeling and query generation.', '/images/technologies/prisma.svg', 13),
  ('postgresql', 'PostgreSQL', 'Database', 'ACID-compliant relational engine with row-level security.', '/images/technologies/postgresql.svg', 14),
  ('supabase', 'Supabase', 'Database', 'Managed Postgres, Auth, Storage, and RLS security.', '/images/technologies/supabase.svg', 15),
  ('redis', 'Redis', 'Database', 'In-memory caching, queues, and sliding-window rate limiting.', '/images/technologies/redis.svg', 16),
  ('flutter', 'Flutter', 'Mobile', 'Cross-platform native mobile apps from a unified codebase.', '/images/technologies/flutter.svg', 17),
  ('dart', 'Dart', 'Mobile', 'Strongly typed language powering high-FPS Flutter interfaces.', '/images/technologies/dart.svg', 18),
  ('react-native', 'React Native', 'Mobile', 'Native Android and iOS experiences sharing TypeScript logic.', '/images/technologies/react.svg', 19),
  ('android', 'Android & Kotlin', 'Mobile', 'Native Android applications with modern Jetpack tooling.', '/images/technologies/android.svg', 20),
  ('ios-swift', 'iOS & Swift', 'Mobile', 'Native Apple applications engineered with Swift & SwiftUI.', '/images/technologies/apple.svg', 21),
  ('firebase', 'Firebase', 'Mobile', 'Push notifications, mobile analytics, and realtime sync.', '/images/technologies/firebase.svg', 22),
  ('vercel', 'Vercel', 'Cloud & DevOps', 'Global edge network and zero-config Next.js hosting.', '/images/technologies/vercel.svg', 23),
  ('aws', 'AWS', 'Cloud & DevOps', 'Scalable cloud compute, object storage, and networking.', '/images/technologies/aws.svg', 24),
  ('gcp', 'Google Cloud', 'Cloud & DevOps', 'Resilient cloud services, APIs, and Analytics integration.', '/images/technologies/gcp.svg', 25),
  ('azure', 'Microsoft Azure', 'Cloud & DevOps', 'Enterprise cloud deployments and identity integrations.', '/images/technologies/azure.svg', 26),
  ('docker', 'Docker', 'Cloud & DevOps', 'Consistent containerized builds and deployments.', '/images/technologies/docker.svg', 27),
  ('github-actions', 'GitHub Actions', 'Cloud & DevOps', 'Automated linting, testing, and CI/CD release workflows.', '/images/technologies/githubactions.svg', 28),
  ('cloudflare', 'Cloudflare', 'Security', 'Edge DNS, Turnstile anti-spam verification, and WAF protection.', '/images/technologies/cloudflare.svg', 29),
  ('linux-nginx', 'Linux & Nginx', 'Cloud & DevOps', 'Hardened reverse proxy routing and container base OS.', '/images/technologies/nginx.svg', 30)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  logo_url = EXCLUDED.logo_url,
  sort_order = EXCLUDED.sort_order;

-- 11. Verified Portfolio Projects (slugs preserved from unbroken-tech.in sitemap)
INSERT INTO public.portfolio (slug, title, subtitle, client_name, industry, service_category, summary, challenge, solution, tech_stack, is_featured, is_published, sort_order, meta_title, meta_description) VALUES
  ('retailpro-pos', 'RetailPro POS & Inventory Platform', 'Multi-store counter billing and stock control', 'RetailPro Client', 'Retail & E-Commerce', 'Enterprise Software', 'Built a responsive retail POS and inventory management platform supporting fast billing, stock alerts, and daily sales reconciliation.', 'Manual spreadsheets caused stock mismatches and slow checkout queues.', 'Delivered a unified web POS with barcode support, automated stock deductions, and GST-ready receipts.', '["React","TypeScript","PostgreSQL","Node.js"]'::jsonb, TRUE, TRUE, 1, 'RetailPro POS Case Study | Unbroken Technologies', 'Multi-store retail POS and inventory platform built by Unbroken Technologies.'),
  ('finflow-dashboard', 'FinFlow Enterprise Finance Dashboard', 'Real-time receivables, cashflow, and reporting suite', 'FinFlow Client', 'Finance & Fintech', 'Custom Software', 'Designed an executive financial operations portal for tracking invoices, collections, outstanding ageing, and monthly cashflow.', 'Leadership lacked consolidated visibility across receivables and operating expenses.', 'Engineered a real-time analytics and ledger reporting interface with exportable statements.', '["Next.js","PostgreSQL","Recharts","TypeScript"]'::jsonb, TRUE, TRUE, 2, 'FinFlow Dashboard | Unbroken Technologies', 'Enterprise finance and cashflow analytics dashboard.'),
  ('bandhu-powering-microfinance-operations-with-comprehensive-solutions', 'Bandhu Microfinance Operations Suite', 'Digitized lending, collection, and member management', 'Bandhu', 'Finance & Fintech', 'Custom Software', 'Developed a comprehensive microfinance operations platform streamlining member onboarding, repayment schedules, and field collection tracking.', 'Paper-based collection logs delayed daily branch reconciliation.', 'Implemented role-based branch portals with automated repayment tracking and audit logs.', '["React","Node.js","PostgreSQL"]'::jsonb, TRUE, TRUE, 3, 'Bandhu Microfinance Solution | Unbroken Technologies', 'Comprehensive microfinance operations platform for Bandhu.'),
  ('streamlined-exports-abhi-enterprise-digital-portal', 'Abhi Enterprise Digital Export Portal', 'Digital export workflow and client portal', 'Abhi Enterprise', 'Logistics & Supply Chain', 'Web Development', 'Created a structured corporate web portal and enquiry workflow for Abhi Enterprise to showcase export capabilities globally.', 'International buyers lacked a clear digital catalog and enquiry channel.', 'Built a fast, SEO-structured web presence with direct export enquiry capture.', '["Next.js","Tailwind CSS","SEO"]'::jsonb, TRUE, TRUE, 4, 'Abhi Enterprise Digital Portal | Unbroken Technologies', 'Digital portal and export presence for Abhi Enterprise.'),
  ('sri-ganesh-enterprise-digital-transformation', 'Sri Ganesh Enterprise Digital Transformation', 'Modernized operations and digital storefront', 'Sri Ganesh Enterprise', 'Manufacturing', 'Digital Transformation', 'Transformed business visibility and order enquiry management for Sri Ganesh Enterprise.', 'Reliance on manual phone orders slowed B2B customer turnaround.', 'Delivered an organized product showcase and structured lead capture workflow.', '["React","TypeScript","Cloud Hosting"]'::jsonb, FALSE, TRUE, 5, 'Sri Ganesh Enterprise | Unbroken Technologies', 'Digital transformation for Sri Ganesh Enterprise.'),
  ('boma-agric-revolutionizing-agriculture-with-digital-insights', 'Boma Agric Digital Insights Platform', 'Agri-operations visibility and digital portal', 'Boma Agric Limited', 'Agriculture & Supply Chain', 'Web & Custom Software', 'Built a modern digital platform enabling Boma Agric Limited to present agricultural solutions and engage partners efficiently.', 'Needed an authoritative digital interface for agribusiness stakeholders.', 'Engineered a responsive platform with structured service pages and partner enquiry workflows.', '["React","Node.js","PostgreSQL"]'::jsonb, FALSE, TRUE, 6, 'Boma Agric Platform | Unbroken Technologies', 'Digital platform for Boma Agric Limited.'),
  ('optimized-global-logistics-with-intelligent-tracking', 'Intelligent Tracking Global Logistics Portal', 'Shipment visibility and operational coordination', 'Intelligent Tracking Limited', 'Logistics & Supply Chain', 'Web & Mobile', 'Delivered a digital logistics and fleet tracking presence for Intelligent Tracking Limited.', 'Customers required clearer tracking service discovery and support intake.', 'Implemented an interactive service portal integrated with enquiry workflows.', '["React","TypeScript","Cloud APIs"]'::jsonb, FALSE, TRUE, 7, 'Intelligent Tracking Logistics | Unbroken Technologies', 'Global logistics digital portal for Intelligent Tracking Limited.'),
  ('rydon-shuttle-services-digitally', 'Rydon Shuttle Services Digital Platform', 'Digitized shuttle booking and fleet showcase', 'Rydon', 'Travel & Mobility', 'Web & Mobile', 'Digitized commuter and corporate shuttle service discovery and booking enquiries for Rydon.', 'Manual booking requests created scheduling friction.', 'Built a mobile-first booking enquiry platform with clear route and fleet presentation.', '["React","TypeScript","Tailwind CSS"]'::jsonb, FALSE, TRUE, 8, 'Rydon Shuttle Services | Unbroken Technologies', 'Digital shuttle booking platform for Rydon.')
ON CONFLICT (slug) DO NOTHING;

-- 12. Verified Clients (from public/clients filenames in reference project)
INSERT INTO public.clients (name, industry, logo_url, is_featured, is_published, sort_order) VALUES
  ('Bandhu Microfinance', 'Finance', '/images/clients/bandhu.png', TRUE, TRUE, 1),
  ('Abhi Enterprise', 'Exports & Trade', '/images/clients/abhi-enterprise.jpeg', TRUE, TRUE, 2),
  ('Sri Ganesh Enterprise', 'Enterprise & Supply', '/images/clients/sri-ganesh-enterprise.jpg', TRUE, TRUE, 3),
  ('Boma Agric Limited', 'Agribusiness', '/images/clients/boma-agric.png', TRUE, TRUE, 4),
  ('Intelligent Tracking Limited', 'Logistics', '/images/clients/intelligent-tracking.png', TRUE, TRUE, 5),
  ('Rydon Shuttle Services', 'Mobility', '/images/clients/rydon.png', TRUE, TRUE, 6),
  ('Zip Solutions Limited', 'Technology', '/images/clients/zip-solutions.png', TRUE, TRUE, 7)
ON CONFLICT DO NOTHING;

-- 13. Verified FAQs (preserving verified FAQs from home-faqs.ts + practical service FAQs)
INSERT INTO public.faqs (category, question, answer, page_scope, sort_order) VALUES
  ('Services', 'Which software development services do you provide?', 'Unbroken Technologies provides custom software development, ERP, CRM, HRMS, website development, mobile app development (Android & iOS), cloud solutions, API integration, and AI automation across West Bengal and worldwide.', 'home', 1),
  ('Products', 'Do you provide CRM Software?', 'Yes. We build and customize CRM software tailored to your lead pipeline, follow-ups, quotation workflow, and customer ledger.', 'home', 2),
  ('Services', 'Do you develop Mobile Apps?', 'Yes. Both Android and iOS applications are available using cross-platform or native architectures depending on your requirements.', 'home', 3),
  ('Quotations & Timeline', 'How do quotations, timelines, and payment milestones work?', 'Every project begins with a scoped quotation valid for 7 days, a typical initial delivery timeline of 45 days for standard builds, and transparent milestone billing (50% advance, 30% second milestone, 20% final delivery).', 'home', 4),
  ('Support', 'Do you offer ongoing maintenance and post-launch support?', 'Yes. We offer scoped annual maintenance contracts (AMC), cloud monitoring, security updates, and iterative feature enhancements after launch.', 'home', 5)
ON CONFLICT DO NOTHING;

-- 14. Legal Pages & City SEO Pages
INSERT INTO public.pages (slug, title, page_type, hero_eyebrow, hero_heading, hero_description, content_html, status, is_published, published_at) VALUES
  ('privacy', 'Privacy Policy', 'legal', 'Legal & Governance', 'Privacy Policy', 'How Unbroken Technologies collects, uses, stores, and protects information.', '<h2>1. Information We Collect</h2><p>Unbroken Technologies collects contact and business enquiry details voluntarily submitted through our contact, quotation, consultation, demo, and career forms.</p><h2>2. How We Use Information</h2><p>We use submitted details strictly to respond to enquiries, prepare scoped proposals, deliver contracted software services, and maintain statutory business records.</p><h2>3. Data Security & Retention</h2><p>All business records are stored in access-controlled PostgreSQL databases with role-based permissions and encrypted transport.</p><h2>4. Contact</h2><p>For privacy requests, email <a href="mailto:info@unbroken-tech.in">info@unbroken-tech.in</a>.</p>', 'published', TRUE, NOW()),
  ('terms', 'Terms and Conditions', 'legal', 'Legal & Governance', 'Terms and Conditions', 'Conditions governing the use of our website and software services.', '<h2>1. Scope of Engagement</h2><p>All software development, consulting, and product licensing engagements are governed by accepted quotations, statements of work, and invoice terms issued by Unbroken Technologies.</p><h2>2. Intellectual Property</h2><p>Upon full settlement of agreed fees, bespoke deliverables transfer as specified in the project agreement. Pre-existing frameworks and proprietary product cores remain governed by their respective license terms.</p><h2>3. Governing Law</h2><p>These terms are governed by the laws of India, with jurisdiction in West Bengal.</p>', 'published', TRUE, NOW()),
  ('cookie-policy', 'Cookie Policy', 'legal', 'Legal & Governance', 'Cookie Policy', 'How cookies and essential session tokens are used on our platform.', '<h2>1. Essential Cookies</h2><p>Essential cookies maintain secure administrative authentication sessions and protect form submissions.</p><h2>2. Analytics Cookies</h2><p>When analytics tools (such as Google Analytics 4 or Microsoft Clarity) are enabled, aggregated usage metrics are collected without transmitting personal customer or financial data.</p>', 'published', TRUE, NOW()),
  ('return-refund', 'Refund Policy', 'legal', 'Legal & Governance', 'Return & Refund Policy', 'Eligibility and process for service milestones and software licensing refunds.', '<h2>1. Milestone-Based Services</h2><p>Custom software and website projects are billed against defined milestones. Completed and approved milestones are non-refundable.</p><h2>2. Cancellation Before Commencement</h2><p>If an engagement is cancelled in writing prior to work commencement, eligible unused advance balances are reviewed and settled within 10â€“15 business days.</p><h2>3. Contact Billing</h2><p>For billing queries, reach us at <a href="mailto:info@unbroken-tech.in">info@unbroken-tech.in</a>.</p>', 'published', TRUE, NOW()),
  ('software-company-kolkata', 'Software Development Company in Kolkata', 'city', 'Kolkata â€¢ Salt Lake Sector V', 'Software Development Company in Kolkata', 'Custom software, ERP, CRM, web applications, and mobile apps from our Corporate Office in Globsyn Crystal Building, Salt Lake City, Kolkata.', '<h2>Enterprise Software Engineering in Kolkata</h2><p>From our corporate office at Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata 700091, Unbroken Technologies partners with startups, SMEs, and enterprises across Kolkata and India.</p>', 'published', TRUE, NOW()),
  ('software-company-west-bengal', 'Software Development Company in West Bengal', 'city', 'West Bengal â€¢ Registered in Medinipur, Office in Kolkata', 'Software Development Company in West Bengal', 'Serving businesses across Kolkata, Howrah, Siliguri, Durgapur, Asansol, Kharagpur, and Medinipur.', '<h2>Digital Transformation Across West Bengal</h2><p>With our registered office in Medinipur(W) and corporate office in Salt Lake, Kolkata, we deliver ERP, CRM, HRMS, custom software, and web platforms across West Bengal.</p>', 'published', TRUE, NOW()),
  ('software-company-howrah', 'Software Development Company in Howrah', 'city', 'West Bengal â€¢ Howrah', 'Software Development Company in Howrah', 'Custom ERP, inventory, and web software for manufacturing and trading businesses in Howrah.', '<h2>Technology Solutions for Howrah Enterprises</h2><p>We help industrial, trading, and logistics companies in Howrah automate billing, inventory, and customer workflows.</p>', 'published', TRUE, NOW()),
  ('software-company-siliguri', 'Software Development Company in Siliguri', 'city', 'West Bengal â€¢ Siliguri', 'Software Development Company in Siliguri', 'Web, mobile, travel, and retail software solutions for North Bengal businesses.', '<h2>Software Engineering for Siliguri & North Bengal</h2><p>Empowering hospitality, tea, retail, and distribution enterprises in Siliguri with reliable digital systems.</p>', 'published', TRUE, NOW()),
  ('software-company-medinipur', 'Software Development Company in Medinipur', 'city', 'West Bengal â€¢ Medinipur', 'Software Development Company in Medinipur', 'Headquartered in Medinipur(W) with full-stack software, ERP, and website services.', '<h2>Serving Medinipur Since 2015</h2><p>With our registered office at Adalpur, Mohanpur, Medinipur(W), 721436, Unbroken Technologies delivers enterprise software locally and globally.</p>', 'published', TRUE, NOW()),
  ('software-company-asansol', 'Software Development Company in Asansol', 'city', 'West Bengal â€¢ Asansol', 'Software Development Company in Asansol', 'Custom software, HRMS, and ERP platforms for industrial and commercial teams in Asansol.', '<h2>Digital Systems for Asansol</h2><p>Helping enterprises in Asansol modernize attendance, payroll, procurement, and customer portals.</p>', 'published', TRUE, NOW()),
  ('software-company-durgapur', 'Software Development Company in Durgapur', 'city', 'West Bengal â€¢ Durgapur', 'Software Development Company in Durgapur', 'Industrial ERP, education portals, and web engineering for Durgapur.', '<h2>Software Partner for Durgapur</h2><p>Supporting Durgapur manufacturing units, educational institutions, and SMEs with scalable software.</p>', 'published', TRUE, NOW()),
  ('software-company-kharagpur', 'Software Development Company in Kharagpur', 'city', 'West Bengal â€¢ Kharagpur', 'Software Development Company in Kharagpur', 'Custom software, web apps, and cloud engineering for Kharagpur.', '<h2>Modern Software Delivery in Kharagpur</h2><p>Partnering with institutions, startups, and businesses in Kharagpur for custom web and mobile systems.</p>', 'published', TRUE, NOW())
ON CONFLICT (slug) DO NOTHING;

-- 15. Legacy 301 Redirects (preserving existing SEO URLs)
INSERT INTO public.redirects (source_path, destination_path, status_code, notes) VALUES
  ('/services/website-development', '/services/web-development', 301, 'Legacy service slug alias'),
  ('/services/mobile-app-development', '/services/mobile-development', 301, 'Legacy service slug alias'),
  ('/services/custom-software-development', '/services/custom-software', 301, 'Legacy service slug alias'),
  ('/services/erp-software-development', '/services/erp-development', 301, 'Legacy service slug alias'),
  ('/software-company-in-kolkata', '/software-company-kolkata', 301, 'Legacy city slug alias'),
  ('/software-company-in-west-bengal', '/software-company-west-bengal', 301, 'Legacy city slug alias')
ON CONFLICT (source_path) DO NOTHING;

-- 16. Blog Categories, Default Author & Initial Articles (preserving verified sitemap slugs)
INSERT INTO public.blog_categories (slug, name, description) VALUES
  ('software-engineering', 'Software Engineering', 'Architecture, React, Next.js, and scalable web systems'),
  ('enterprise-erp-crm', 'Enterprise ERP & CRM', 'ERP, CRM, and operational automation insights'),
  ('ai-cloud', 'AI & Cloud', 'Practical AI, cloud migration, and DevOps practices')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.authors (name, role, bio)
SELECT 'Unbroken Editorial Team', 'Engineering & Architecture', 'Insights from the engineering and solutions architecture team at Unbroken Technologies.'
WHERE NOT EXISTS (SELECT 1 FROM public.authors);

INSERT INTO public.blog_posts (slug, title, excerpt, content_html, cover_image_url, tags, category_id, author_id, reading_time_minutes, is_featured, is_published, published_at, meta_title, meta_description)
SELECT
  'erp-vs-crm',
  'ERP vs CRM: Which Enterprise System Should Your Business Prioritize First?',
  'Understand the operational differences between ERP and CRM software, how they complement each other, and how growing companies plan phased adoption.',
  '<h2>Understanding CRM and ERP in Growing Businesses</h2><p>As companies move past early spreadsheets, leadership frequently faces a pivotal software decision: should we invest first in a <strong>Customer Relationship Management (CRM)</strong> platform or an <strong>Enterprise Resource Planning (ERP)</strong> system? Although both systems store customer details, they govern fundamentally different stages of business execution.</p><p>A <strong>CRM</strong> focuses on everything leading up to and nurturing customer acquisitionâ€”capturing website enquiries, tracking UTM sources, scheduling follow-up calls, preparing detailed quotations, and monitoring pipeline conversion. By contrast, an <strong>ERP</strong> governs operational and financial execution after an order is confirmedâ€”generating sequential invoices, managing HSN/SAC tax rules, controlling warehouse inventory, logging expenses, tracking project milestones, and reconciling payments.</p><h3>What Problems Does a Dedicated CRM Solve?</h3><ul><li><strong>Lead Leakage Across Channels:</strong> Centralizes enquiries from website contact forms, quote requests, demo bookings, WhatsApp, and referrals into one searchable pipeline.</li><li><strong>Slow Quotation Turnaround:</strong> Lets sales teams pick saved items from a service master, apply milestone schedules (such as 50% advance, 30% second milestone, 20% final), and send branded A4 PDFs rapidly.</li><li><strong>Missed Follow-Ups:</strong> Assigns clear ownership, priority levels, activity timelines, and reminder schedules to every prospect.</li></ul><h3>What Problems Does an ERP Solve?</h3><ul><li><strong>Billing &amp; Statutory Accuracy:</strong> Ensures issued invoices receive atomic financial-year numbers and preserve tax snapshots without silent edits.</li><li><strong>Receivables &amp; Outstanding Visibility:</strong> Tracks partial payments, advance allocations, credit notes, and invoice ageing buckets (Not Due through 90+ Days).</li><li><strong>Multi-Department Coordination:</strong> Connects sales orders directly to project tasks, inventory stock alerts, vendor expenses, and role-based executive dashboards.</li></ul><h2>Why Integrating Quotation-to-Invoice Workflows Matters</h2><p>The highest operational ROI happens when CRM and ERP share one normalized PostgreSQL foundation. Instead of copying line items manually from an accepted proposal into accounting software, one-click <strong>quotation-to-invoice conversion</strong> copies customer addresses, pricing, discounts, and milestone percentages idempotently while preventing duplicate over-billing.</p><h2>Phased Adoption Checklist for Indian Enterprises</h2><p>Before selecting software, audit where delays hurt cashflow most today: lost prospects (start with CRM) or billing, tax, and inventory reconciliation bottlenecks (start with ERP). Even better, adopt a modular single-company platform without per-user SaaS subscription fees so your team can activate CRM first and layer full ERP, HR, and project reporting cleanly on the same database.</p>',
  '/og/blog/erp-vs-crm',
  '["ERP Software","CRM Software","Digital Transformation","GST Invoicing","Business Automation"]'::jsonb,
  (SELECT id FROM public.blog_categories WHERE slug = 'enterprise-erp-crm' LIMIT 1),
  (SELECT id FROM public.authors LIMIT 1),
  6, TRUE, TRUE, '2026-07-10T09:00:00Z',
  'ERP vs CRM: Choosing the Right Enterprise System | Unbroken Technologies',
  'Compare ERP vs CRM software and learn how growing Indian and global businesses unify sales pipelines, quotations, invoicing, inventory, and operations.'
ON CONFLICT (slug) DO UPDATE SET
  content_html = EXCLUDED.content_html,
  cover_image_url = EXCLUDED.cover_image_url,
  tags = EXCLUDED.tags,
  reading_time_minutes = EXCLUDED.reading_time_minutes,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description;

INSERT INTO public.blog_posts (slug, title, excerpt, content_html, cover_image_url, tags, category_id, author_id, reading_time_minutes, is_featured, is_published, published_at, meta_title, meta_description)
SELECT
  'building-scalable-react-applications',
  'Architecting High-Performance Next.js & React Applications for Enterprise Teams',
  'Key architectural patternsâ€”Server Components, strict TypeScript boundaries, decimal-safe math, and edge cachingâ€”that keep enterprise web apps fast.',
  '<h2>Server-First Rendering &amp; Bundle Discipline</h2><p>Modern corporate platforms often serve two very different audiences in one codebase: prospective buyers browsing public marketing pages, and internal staff managing heavy dashboards, tables, charts, and PDF exports. Without strict bundle separation, public visitors end up downloading hundreds of kilobytes of admin JavaScriptâ€”hurting <strong>Largest Contentful Paint (LCP)</strong> and <strong>Total Blocking Time (TBT)</strong>.</p><p>By defaulting public routes to <strong>React Server Components</strong> inside Next.js App Router and isolating client-heavy libraries (such as Recharts, TanStack Table, and React PDF) strictly to authenticated admin routes and Node.js API handlers, corporate pages remain under sub-second interaction thresholds while scoring 95+ on PageSpeed Insights.</p><h3>Core Performance Rules We Follow</h3><ul><li><strong>Local Variable Fonts &amp; Static SVG Marks:</strong> Preload fonts via <code>next/font/local</code> and serve crisp technology SVGs locally to eliminate external render-blocking requests and layout shifts (CLS &lt; 0.1).</li><li><strong>Scoped Dynamic Imports:</strong> Load rich charts and rich-text editors only when authenticated staff open those specific views.</li><li><strong>Clean Cache Revalidation:</strong> Pair fast CMS reads with explicit path revalidation whenever content or SEO metadata updates in admin.</li></ul><h2>Transactional Data Integrity &amp; Security Boundaries</h2><p>In business software, visual polish means nothing if numbers drift or authorization can be bypassed. Every production mutation in a TypeScript + PostgreSQL stack should follow defense-in-depth:</p><ul><li><strong>Zod Input Validation:</strong> Parse and constrain all request payloads strictly on the server before database writes.</li><li><strong>Decimal-Safe Monetary Arithmetic:</strong> Represent currency calculations cleanly without raw floating-point inaccuracies, preserving tax-inclusive, tax-exclusive, CGST/SGST, and IGST breakdowns.</li><li><strong>Multi-Layer RBAC:</strong> Enforce permissions in UI navigation, Server Actions, API Route Handlers, and database Row Level Security (RLS).</li></ul><h2>Long-Term Maintainability</h2><p>Shared validation schemas, centralized brand configuration, version-controlled SQL migrations, and automated Vitest financial test suites allow engineering teams to ship new modules rapidly without breaking issued invoices, ledgers, or SEO routes.</p>',
  '/og/blog/building-scalable-react-applications',
  '["Next.js","React","TypeScript","Core Web Vitals","Enterprise Architecture"]'::jsonb,
  (SELECT id FROM public.blog_categories WHERE slug = 'software-engineering' LIMIT 1),
  (SELECT id FROM public.authors LIMIT 1),
  7, TRUE, TRUE, '2026-01-20T09:00:00Z',
  'Building Scalable React & Next.js Applications | Unbroken Technologies',
  'Practical enterprise patterns for Next.js App Router, React Server Components, Core Web Vitals optimization, RBAC enforcement, and transactional integrity.'
ON CONFLICT (slug) DO UPDATE SET
  content_html = EXCLUDED.content_html,
  cover_image_url = EXCLUDED.cover_image_url,
  tags = EXCLUDED.tags,
  reading_time_minutes = EXCLUDED.reading_time_minutes,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description;

INSERT INTO public.blog_posts (slug, title, excerpt, content_html, cover_image_url, tags, category_id, author_id, reading_time_minutes, is_featured, is_published, published_at, meta_title, meta_description)
SELECT
  'cloud-migration-strategies-2024',
  'Practical Cloud Migration Strategies for Growing Businesses',
  'How to evaluate workloads, plan database cutovers, establish backup verification, and control cloud operating costs.',
  '<h2>Start With a Complete Workload &amp; Dependency Inventory</h2><p>Successful cloud migrations begin long before provisioning servers. Growing organizations often accumulate legacy desktop billing tools, scattered file shares, and ad-hoc databases. Lifting fragile setups directly into expensive always-on virtual machines rarely improves reliability or cost.</p><p>Instead, start by documenting four foundations: relational data workflows, unstructured file attachments (PDFs, images, resumes), scheduled background jobs (overdue invoice checks, email retries), and compliance/access boundaries.</p><h3>Key Architectural Choices During Migration</h3><ul><li><strong>Managed PostgreSQL With Versioned Migrations:</strong> Keep schemas, functions, indexes, and Row Level Security policies in clean, repeatable SQL migrations rather than manual dashboard edits.</li><li><strong>Separate Public Media From Private Business Files:</strong> Serve brand imagery and brochures from CDN-backed public buckets, while locking quotations, invoices, customer KYC files, and payment proofs inside private buckets using short-lived signed URLs.</li><li><strong>Serverless Runtimes &amp; Durable Job Queues:</strong> Replace fragile background daemons with database-backed job tables and authenticated serverless cron triggers.</li></ul><h2>Cutover Rehearsals, Rollback &amp; Backup Governance</h2><p>Never treat production cutover as the first test of a migration script. Rehearse schema transitions, storage policy checks, and environment variable validation on a clean independent project first. Maintain automated daily snapshots alongside exportable JSON/CSV backups and documented restore steps so leadership retains full control over business continuity.</p><h2>Controlling Ongoing Cloud Costs</h2><p>By pairing pay-as-you-scale serverless Next.js hosting with properly indexed PostgreSQL queries and minimal idle compute, SMEs gain enterprise availability and global edge performance without unpredictable fixed VPS maintenance overhead.</p>',
  '/og/blog/cloud-migration-strategies-2024',
  '["Cloud Migration","AWS & Vercel","PostgreSQL","Backup & Recovery","DevOps"]'::jsonb,
  (SELECT id FROM public.blog_categories WHERE slug = 'ai-cloud' LIMIT 1),
  (SELECT id FROM public.authors LIMIT 1),
  6, FALSE, TRUE, '2026-01-20T09:00:00Z',
  'Practical Cloud Migration Strategies | Unbroken Technologies',
  'Plan secure, cost-effective cloud migrations with workload audits, relational database cutovers, private object storage, and tested backup recovery runbooks.'
ON CONFLICT (slug) DO UPDATE SET
  content_html = EXCLUDED.content_html,
  cover_image_url = EXCLUDED.cover_image_url,
  tags = EXCLUDED.tags,
  reading_time_minutes = EXCLUDED.reading_time_minutes,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description;

-- 17. Default CMS Navigation Menus
INSERT INTO public.navigation_menus (code, name, description) VALUES
  ('header_primary', 'Primary Header Navigation', 'Main enterprise website header links'),
  ('footer_company', 'Footer Company Links', 'Company links displayed in enterprise footer')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.navigation_items (menu_id, label, href, sort_order)
SELECT m.id, v.label, v.href, v.sort_order
FROM public.navigation_menus m
CROSS JOIN (VALUES
  ('Home', '/', 1),
  ('Company', '/about', 2),
  ('Services', '/services', 3),
  ('Products', '/products', 4),
  ('Industries', '/industries', 5),
  ('Portfolio', '/portfolio', 6),
  ('Insights', '/blog', 7),
  ('Contact', '/contact', 8)
) AS v(label, href, sort_order)
WHERE m.code = 'header_primary'
  AND NOT EXISTS (SELECT 1 FROM public.navigation_items ni WHERE ni.menu_id = m.id);
