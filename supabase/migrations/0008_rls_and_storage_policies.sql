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
