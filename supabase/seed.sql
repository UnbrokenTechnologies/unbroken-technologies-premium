-- ============================================================================
-- Seed Data for Unbroken Technologies (Single-Company Business System)
-- ============================================================================

-- 1. Default Company & Site Settings
INSERT INTO public.company_settings (
  company_name, legal_name, tagline, logo_url, logo_png_url,
  email, support_email, phone, whatsapp, website,
  registered_address, corporate_address, country, state, state_code, city, pin_code,
  gst_registered, default_currency, timezone,
  facebook_url, twitter_url, linkedin_url, instagram_url, youtube_url, github_url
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
  'Asia/Kolkata',
  'https://www.facebook.com/unbrokentechnologies',
  'https://x.com/UBTechnologies',
  'https://www.linkedin.com/company/unbrokentechnologies',
  'https://www.instagram.com/unbroken_tech',
  'https://www.youtube.com/@unbrokentechnologies',
  'https://github.com/UnbrokenTechnologies'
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
  ('payment_receipt', 'Payment Receipt', 'Payment Receipt {{receipt_number}} — Unbroken Technologies', '<p>Dear {{customer_name}},</p><p>We confirm receipt of <strong>{{amount}}</strong> on {{payment_date}} (Receipt: <strong>{{receipt_number}}</strong>). Your receipt PDF is attached.</p>', 'Sends payment receipt PDF after recording payment')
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
  ('nestjs', 'NestJS', 'Backend', 'Modular enterprise TypeScript framework for scalable server architectures.', '/images/technologies/nestjs.svg', 11),
  ('expressjs', 'Express.js', 'Backend', 'Minimalist, flexible Node.js framework for REST APIs and middleware.', '/images/technologies/express.svg', 12),
  ('python', 'Python', 'AI & Data', 'Automation workflows, data pipelines, and AI orchestration.', '/images/technologies/python.svg', 13),
  ('graphql', 'GraphQL', 'Backend', 'Typed schema queries and unified API aggregation.', '/images/technologies/graphql.svg', 14),
  ('prisma', 'Prisma', 'Backend', 'Type-safe relational schema modeling and query generation.', '/images/technologies/prisma.svg', 15),
  ('postgresql', 'PostgreSQL', 'Database', 'ACID-compliant relational engine with row-level security.', '/images/technologies/postgresql.svg', 16),
  ('mongodb', 'MongoDB', 'Database', 'Flexible NoSQL document database for high-throughput operational workloads.', '/images/technologies/mongodb.svg', 17),
  ('mysql', 'MySQL', 'Database', 'Proven open-source relational database for business applications.', '/images/technologies/mysql.svg', 18),
  ('supabase', 'Supabase', 'Database', 'Managed Postgres, Auth, Storage, and RLS security.', '/images/technologies/supabase.svg', 19),
  ('redis', 'Redis', 'Database', 'In-memory caching, queues, and sliding-window rate limiting.', '/images/technologies/redis.svg', 20),
  ('flutter', 'Flutter', 'Mobile', 'Cross-platform native mobile apps from a unified codebase.', '/images/technologies/flutter.svg', 21),
  ('dart', 'Dart', 'Mobile', 'Strongly typed language powering high-FPS Flutter interfaces.', '/images/technologies/dart.svg', 22),
  ('react-native', 'React Native', 'Mobile', 'Native Android and iOS experiences sharing TypeScript logic.', '/images/technologies/react.svg', 23),
  ('android', 'Android & Kotlin', 'Mobile', 'Native Android applications with modern Jetpack tooling.', '/images/technologies/android.svg', 24),
  ('ios-swift', 'iOS & Swift', 'Mobile', 'Native Apple applications engineered with Swift & SwiftUI.', '/images/technologies/apple.svg', 25),
  ('firebase', 'Firebase', 'Mobile', 'Push notifications, mobile analytics, and realtime sync.', '/images/technologies/firebase.svg', 26),
  ('vercel', 'Vercel', 'Cloud & DevOps', 'Global edge network and zero-config Next.js hosting.', '/images/technologies/vercel.svg', 27),
  ('aws', 'AWS', 'Cloud & DevOps', 'Scalable cloud compute, object storage, and networking.', '/images/technologies/aws.svg', 28),
  ('gcp', 'Google Cloud', 'Cloud & DevOps', 'Resilient cloud services, APIs, and Analytics integration.', '/images/technologies/gcp.svg', 29),
  ('azure', 'Microsoft Azure', 'Cloud & DevOps', 'Enterprise cloud deployments and identity integrations.', '/images/technologies/azure.svg', 30),
  ('docker', 'Docker', 'Cloud & DevOps', 'Consistent containerized builds and deployments.', '/images/technologies/docker.svg', 31),
  ('github-actions', 'GitHub Actions', 'Cloud & DevOps', 'Automated linting, testing, and CI/CD release workflows.', '/images/technologies/githubactions.svg', 32),
  ('cloudflare', 'Cloudflare', 'Security', 'Edge DNS, Turnstile anti-spam verification, and WAF protection.', '/images/technologies/cloudflare.svg', 33),
  ('linux-nginx', 'Linux & Nginx', 'Cloud & DevOps', 'Hardened reverse proxy routing and container base OS.', '/images/technologies/nginx.svg', 34)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  logo_url = EXCLUDED.logo_url,
  sort_order = EXCLUDED.sort_order;

-- 11. Verified Portfolio Projects (all projects synced from unbroken-tech.in/projects + live client builds)
INSERT INTO public.portfolio (slug, title, subtitle, client_name, industry, service_category, summary, challenge, solution, tech_stack, cover_image_url, is_featured, is_published, sort_order, meta_title, meta_description) VALUES
  ('smart-aquarium-flower-decoration', 'Smart Aquarium & Flower Decoration — E-Commerce, Logo & Admin', 'Brand logo identity, online store & integrated admin panel', 'Smart Aquariums and Flowers', 'Retail & E-Commerce', 'Branding, E-Commerce & Admin Panel', 'Complete brand identity and logo creation alongside a responsive e-commerce storefront and integrated admin panel for custom aquarium designs, aquascaping, event flower decoration, and online order fulfillment.', 'Smart Aquariums and Flowers needed a memorable visual identity plus an all-in-one storefront and admin panel for aquarium setups and floral arrangements.', 'Designed the brand logo and engineered a React, TypeScript, Tailwind CSS, and Supabase PostgreSQL e-commerce platform with wishlist, checkout, order tracking, and admin panel.', '["React","TypeScript","Tailwind CSS","Supabase","PostgreSQL","Vite"]'::jsonb, '/images/projects/smart-aquarium-flower-decoration.jpg', TRUE, TRUE, 0, 'Smart Aquarium & Flower Decoration — Logo, E-Commerce & Admin Panel Case Study', 'Custom brand logo, e-commerce website, and admin panel engineered for Smart Aquariums and Flowers.'),
  ('retailpro-pos', 'RetailPro POS & Inventory Platform', 'Multi-store counter billing and stock control', 'RetailPro Client', 'Retail & E-Commerce', 'Enterprise Software', 'Built a responsive retail POS and inventory management platform supporting fast billing, stock alerts, and daily sales reconciliation.', 'Manual spreadsheets caused stock mismatches and slow checkout queues.', 'Delivered a unified web POS with barcode support, automated stock deductions, and GST-ready receipts.', '["React","TypeScript","PostgreSQL","Node.js"]'::jsonb, '/images/projects/retailpro-pos.webp', TRUE, TRUE, 1, 'RetailPro POS Case Study | Unbroken Technologies', 'Multi-store retail POS and inventory platform built by Unbroken Technologies.'),
  ('finflow-dashboard', 'FinFlow Enterprise Finance Dashboard', 'Real-time receivables, cashflow, and reporting suite', 'FinFlow Client', 'Finance & Fintech', 'Custom Software', 'Designed an executive financial operations portal for tracking invoices, collections, outstanding ageing, and monthly cashflow.', 'Leadership lacked consolidated visibility across receivables and operating expenses.', 'Engineered a real-time analytics and ledger reporting interface with exportable statements.', '["Next.js","PostgreSQL","Recharts","TypeScript"]'::jsonb, '/images/projects/finflow-dashboard.webp', TRUE, TRUE, 2, 'FinFlow Dashboard | Unbroken Technologies', 'Enterprise finance and cashflow analytics dashboard.'),
  ('bandhu-powering-microfinance-operations-with-comprehensive-solutions', 'Bandhu Micro Service Foundation — Microfinance Loan & Collection Management System', 'Microfinance Website, Admin Panel, Customer, Employee & Field Collection Officer Portals', 'Bandhu Micro Service Foundation', 'Finance & Fintech', 'Microfinance Website & Multi-Panel ERP', 'End-to-end microfinance lending website and 5-portal operations suite engineered with Laravel, PHP, MySQL, Bootstrap, SMS Gateway, and Payment Gateway integration for Bandhu Micro Service Foundation — powering Personal Loans, Shop Loans, Group Loans, Daily Loans, Deposit Schemes, EMI calculation, and field recovery.', 'Bandhu Micro Service Foundation needed to replace paper passbooks and manual branch registers with a unified digital microfinance software platform supporting online loan applications, EMI transparency, deposit tracking, customer self-service, and real-time field collection officer reconciliation.', 'Developed a Laravel and MySQL microfinance platform spanning five dedicated interfaces — Public Website, Admin Panel, Customer Panel, Employee Panel, and Field & Collection Officer Panel — featuring an interactive EMI calculator, online loan application and status tracking, automated SMS Gateway alerts, and Payment Gateway EMI collection.', '["Laravel","PHP","MySQL","Bootstrap","HTML5","CSS3","SMS Gateway","Payment Gateway"]'::jsonb, '/images/projects/bandhu-powering-microfinance-operations-with-comprehensive-solutions.webp', TRUE, TRUE, 3, 'Bandhu Micro Service Foundation | Microfinance Software & Portal Case Study — Unbroken Technologies', 'Custom Laravel microfinance loan website, Admin, Customer, Employee & Field Collection Officer panels with EMI calculator, SMS & Payment Gateway built for Bandhu Micro Service Foundation.'),
  ('streamlined-exports-abhi-enterprise-digital-portal', 'Abhi Enterprise — Garments Manufacturing Brand Identity & Logo Design', 'Custom corporate logo design & brand mark for a garments manufacturing company', 'Abhi Enterprise', 'Garments & Apparel Manufacturing', 'Branding & Logo Design', 'Custom corporate brand identity and logo design crafted for Abhi Enterprise, a garments manufacturing company — delivering a distinctive geometric emblem suited for woven garment labels, hang tags, packaging, and digital branding.', 'Abhi Enterprise needed a memorable, high-contrast garments manufacturing brand logo capable of reproducing cleanly across apparel neck labels, hang tags, shipping cartons, invoices, and digital business profiles.', 'Designed a vibrant geometric triangle emblem paired with crisp ABHI ENTERPRISE wordmark typography in scalable print-ready and web-optimized formats tailored for apparel manufacturing and B2B visibility.', '["Logo Design","Brand Identity","Figma","Vector Graphics"]'::jsonb, '/images/projects/streamlined-exports-abhi-enterprise-digital-portal.webp', TRUE, TRUE, 4, 'Abhi Enterprise Logo Design | Garments Manufacturing Branding — Unbroken Technologies', 'Custom corporate logo design and apparel brand identity crafted by Unbroken Technologies for Abhi Enterprise, a garments manufacturing company.'),
  ('sri-ganesh-enterprise-digital-transformation', 'Sri Ganesh Enterprise — Garments Manufacturing Brand Identity & Logo Design', 'Custom SGE monogram & emblem design for a garments manufacturing company', 'Sri Ganesh Enterprise', 'Garments & Apparel Manufacturing', 'Branding & Logo Design', 'Bespoke corporate monogram and brand emblem designed for Sri Ganesh Enterprise, a garments manufacturing company — uniting a stylized Ganesh icon, SGE initials, and bold lettering ready for apparel branding and wholesale packaging.', 'Sri Ganesh Enterprise sought an authoritative, distinctive garments manufacturing brand mark that stands out on apparel boxes, stitched labels, wholesale catalogs, and corporate stationery.', 'Crafted the signature SGE circular crest featuring a stylized golden Ganesh emblem framed by an emerald arc and custom SRI GANESH ENTERPRISE typography balanced for packaging, fabric tags, and digital use.', '["Logo Design","Brand Identity","Figma","Vector Graphics"]'::jsonb, '/images/projects/sri-ganesh-enterprise-digital-transformation.webp', FALSE, TRUE, 5, 'Sri Ganesh Enterprise Logo Design | Garments Manufacturing Branding — Unbroken Technologies', 'Custom SGE monogram and corporate logo design built by Unbroken Technologies for Sri Ganesh Enterprise, a garments manufacturing company.'),
  ('boma-agric-revolutionizing-agriculture-with-digital-insights', 'Boma Agric Digital Insights Platform', 'Agri-operations visibility and digital portal', 'Boma Agric Limited', 'Agribusiness', 'Web & Custom Software', 'Built a modern digital platform enabling Boma Agric Limited to present agricultural solutions and engage partners efficiently.', 'Needed an authoritative digital interface for agribusiness stakeholders.', 'Engineered a responsive platform with structured service pages and partner enquiry workflows.', '["React","Node.js","PostgreSQL"]'::jsonb, '/images/projects/boma-agric-revolutionizing-agriculture-with-digital-insights.webp', FALSE, TRUE, 6, 'Boma Agric Platform | Unbroken Technologies', 'Digital platform for Boma Agric Limited.'),
  ('optimized-global-logistics-with-intelligent-tracking', 'Intelligent Tracking Global Logistics Portal', 'Shipment visibility and operational coordination', 'Intelligent Tracking Limited', 'Logistics & Supply Chain', 'Web & Mobile', 'Delivered a digital logistics and fleet tracking presence for Intelligent Tracking Limited.', 'Customers required clearer tracking service discovery and support intake.', 'Implemented an interactive service portal integrated with enquiry workflows.', '["React","TypeScript","Cloud APIs"]'::jsonb, '/images/projects/optimized-global-logistics-with-intelligent-tracking.webp', FALSE, TRUE, 7, 'Intelligent Tracking Logistics | Unbroken Technologies', 'Global logistics digital portal for Intelligent Tracking Limited.'),
  ('rydon-shuttle-services-digitally', 'Rydon Shuttle Platform — Website, User & Driver Apps & Admin', 'React Native User & Driver apps (Google Play), React web & Supabase admin panel', 'Rydon', 'Travel & Mobility', 'Mobile Apps, Web Platform & Admin Panel', 'Complete daily shuttle ecosystem for Rydon (available on Google Play Store as "Rydon") comprising the React public website (rydon.co.in), React Native User & Driver mobile apps, web admin panel, Supabase Auth & PostgreSQL database, Firebase notifications, and real-time shuttle tracking.', 'Commuters and shuttle operators needed unified seat booking, monthly pass management, driver trip coordination, and live GPS tracking.', 'Built a React web platform & admin panel alongside React Native User & Driver apps (published as "Rydon" on Google Play Store), powered by Supabase Auth/DB, Firebase notifications, and real-time tracking.', '["React Native","React","TypeScript","Supabase","PostgreSQL","Firebase"]'::jsonb, '/images/projects/rydon-shuttle-services-digitally.webp', TRUE, TRUE, 8, 'Rydon Shuttle Platform — Website, React Native Apps & Admin Panel Case Study', 'Full-stack shuttle ecosystem built for Rydon (rydon.co.in): React web & admin panel, React Native User & Driver apps on Google Play Store, Supabase, Firebase, and real-time tracking.'),
  ('qubrixa', 'Qubrixa – Online Quiz & Assessment Platform', 'Timed examinations, real-time leaderboards & admin portal', 'Qubrixa', 'Education & EdTech', 'Web Application', 'Modern online quiz and assessment platform for educational institutions and training organizations with timed quizzes, instant scoring, leaderboards, and complete admin controls.', 'Educational institutions needed a concurrent multi-user online examination platform with role-based access and instant grading.', 'Built a responsive React, TypeScript, and Tailwind CSS assessment portal backed by Supabase Auth, PostgreSQL, and TanStack Query.', '["React","TypeScript","Supabase","PostgreSQL","Tailwind CSS"]'::jsonb, '/images/projects/qubrixa.webp', TRUE, TRUE, 9, 'Qubrixa Online Quiz & Assessment Platform Case Study', 'Scalable EdTech quiz, examination, and leaderboard platform built with React, TypeScript, Supabase, and PostgreSQL.'),
  ('zip-solutions', 'ZIP Solutions — Biometric Identity Website & Admin Panel', 'Full website, biometric hardware/document catalog & CodeIgniter admin panel', 'ZIP Solutions Ltd.', 'Government & Security Tech', 'Website & Admin Panel', 'Full enterprise website and integrated admin panel for ZIP Solutions Ltd. (zipsolutionsltd.com) showcasing biometric enrolment systems, ABIS/AFIS matching, biometric hardware, and secure ID documents/e-passports across Africa.', 'ZIP Solutions required an authoritative multi-category enterprise website and easy-to-manage backend for solutions, biometric terminals, secure documents, and enquiries.', 'Built a full website and CodeIgniter MVC admin panel powered by PHP and MySQL enabling dynamic management of products, solutions, documents, and client enquiries.', '["PHP","CodeIgniter","MySQL","JavaScript","HTML5","CSS3"]'::jsonb, '/images/projects/zip-solutions-cover.jpg', TRUE, TRUE, 10, 'ZIP Solutions Website & CodeIgniter Admin Panel Case Study', 'Full biometric identity website and CodeIgniter admin panel built for ZIP Solutions Ltd. (zipsolutionsltd.com) using PHP, CodeIgniter, and MySQL.'),
  ('intelligent-computing-group', 'Intelligent Computing Group AI Analytics', 'AI-powered financial analytics and predictive insights platform', 'Intelligent Computing Group', 'Finance & Fintech', 'AI & Web Platform', 'AI-driven financial analytics platform combining predictive modeling, real-time data pipelines, and interactive visualizations to support data-driven investment analysis.', 'Traditional manual analysis could not keep pace with high-volume financial datasets and shifting market correlations.', 'Engineered an interactive React and D3.js analytics dashboard connected to AWS cloud infrastructure and predictive ML models.', '["React","Python","AWS","Node.js"]'::jsonb, NULL, FALSE, TRUE, 11, 'Intelligent Computing Group AI Analytics Case Study', 'AI-driven financial analytics platform delivered with React, Python, streaming pipelines, and AWS cloud.'),
  ('algoradex-advanced-real-time-algorithmic-trading-platform', 'Algoradex Crypto Investment Platform & Member Portal', 'Crypto investment website, USDT profit calculator, member portal & admin panel', 'Algoradex', 'Finance & Fintech', 'Crypto Investment Platform', 'End-to-end crypto investment platform and digital portal engineered for Algoradex (algoradex.com)—featuring public USDT investment plan documentation, an interactive crypto profit/loss calculator, learning center, authenticated member investment portal, and admin panel.', 'Algoradex needed a fast, search-indexed crypto investment website with educational USDT guides alongside a secure member investment portal and administrative oversight.', 'Built a scalable crypto investment platform with React, TypeScript, Tailwind CSS, Supabase Auth & PostgreSQL, Web3 wallet support, investor dashboards, and admin operations.', '["React","TypeScript","Tailwind CSS","Supabase","PostgreSQL","Vite"]'::jsonb, '/images/projects/algoradex-advanced-real-time-algorithmic-trading-platform.webp', TRUE, TRUE, 12, 'Algoradex Crypto Investment Platform Development Case Study | Unbroken Technologies', 'How Unbroken Technologies engineered the Algoradex crypto investment platform (algoradex.com) with SEO learning guides, USDT calculator, member portal, KYC, and admin panel.'),
  ('paisatracking-financial-mastery-on-the-go', 'PaisaTracking Personal Finance App & Portal', 'Cross-platform daily income, expense & bill alert suite', 'PaisaTracking Financials Inc.', 'Finance & Fintech', 'Mobile & Web', 'Cross-platform personal finance app for Android, iOS, and web offering daily income/expense tracking, visual budgeting insights, and proactive upcoming bill reminders.', 'Users struggled with fragmented mobile/web apps, complex interfaces, and missed recurring bills.', 'Built unified React Native iOS/Android apps and a React web portal backed by Node.js, Express.js, PostgreSQL, and Firebase Cloud Messaging.', '["React Native","React","Node.js","Express.js","PostgreSQL","Firebase"]'::jsonb, '/images/projects/paisatracking-financial-mastery-on-the-go.webp', FALSE, TRUE, 13, 'PaisaTracking Personal Finance Mobile & Web Case Study', 'Cross-platform income, expense, and smart bill alert suite built with React Native, Node.js, PostgreSQL, and Firebase.'),
  ('coinforex-next-gen-cryptocurrency-trading-platform', 'CoinForex Crypto Investment Platform & Member Portal', 'Crypto investment website, investor member panel & administrative control suite', 'CoinForex', 'Finance & Fintech', 'Crypto Investment Platform', 'Complete crypto investment platform engineered with PHP, Laravel, Bootstrap, HTML5, CSS3, and MySQL for CoinForex — combining a conversion-focused public crypto investment website, an authenticated member investment panel, and a centralized administrative operations panel.', 'CoinForex needed an SEO-ready crypto investment corporate website paired with a secure, role-separated investor member portal and admin control panel capable of managing investment packages, crypto wallet deposits, payout ledgers, KYC verification, and referral tracking reliably on MySQL.', 'Engineered a full-stack Laravel and PHP web application styled with responsive Bootstrap UI and backed by transactional MySQL tables — delivering public crypto investment plan showcases, a self-service Member Panel for deposits, investments & withdrawals, and a comprehensive Admin Panel for plan configuration, KYC review, and payout approvals.', '["Laravel","PHP","MySQL","Bootstrap","HTML5","CSS3","JavaScript"]'::jsonb, '/images/projects/coinforex-next-gen-cryptocurrency-trading-platform.webp', TRUE, TRUE, 14, 'CoinForex Crypto Investment Platform Case Study | Unbroken Technologies', 'Custom PHP, Laravel, Bootstrap, and MySQL crypto investment website, member panel, and admin panel engineered for CoinForex by Unbroken Technologies.'),
  ('digital-trading-workflows-for-influitive', 'Digital Trading Workflows for Influitive', 'Automated risk assessment & high-speed trading workflows', 'Influitive Digital Trading', 'Finance & Fintech', 'Custom Software', 'Cloud-native digital trading infrastructure streamlining high-volume trade workflows, automated reconciliation, real-time data ingestion, and risk visibility.', 'Legacy systems suffered peak-hour slowdowns, inconsistent data feeds, manual trade reconciliation, and rigid integrations.', 'Developed an event-driven microservices platform with Node.js, Python, automated anomaly detection, and a React trader workspace on AWS.', '["React","Node.js","Python","AWS"]'::jsonb, '/images/projects/digital-trading-workflows-for-influitive.webp', FALSE, TRUE, 15, 'Digital Trading Workflows for Influitive Case Study', 'Cloud-native digital trading workflow platform engineered with React, Node.js, Python, and AWS.'),
  ('digital-heaven-a-decentralized-marketplace-revolution', 'Digital Heaven Decentralized Marketplace', 'Blockchain digital asset & Web3 e-commerce marketplace', 'Digital Heaven Labs', 'Finance & Fintech', 'E-Commerce & Web3', 'Decentralized e-commerce marketplace for digital assets featuring Polygon smart contracts, IPFS metadata storage, Web3 wallet authentication, and Next.js storefront UX.', 'Creators and buyers needed transparent digital asset ownership, decentralized storage, Web3 wallet onboarding, and scalable search.', 'Built a Next.js, TypeScript, Node.js, Express.js, and PostgreSQL marketplace integrated with smart contracts, IPFS, and AWS.', '["Next.js","React","TypeScript","Node.js","Express.js","PostgreSQL","AWS"]'::jsonb, '/images/projects/digital-heaven-a-decentralized-marketplace-revolution.webp', FALSE, TRUE, 16, 'Digital Heaven Decentralized Marketplace Case Study', 'Web3 digital asset marketplace engineered with Next.js, TypeScript, Node.js, Express.js, PostgreSQL, and AWS.'),
  ('ecotrack-platform', 'EcoTrack Carbon & Sustainability Platform', 'AI-powered emissions tracking & ESG sustainability reporting', 'GreenCorp', 'Sustainability', 'AI & Analytics', 'Sustainability intelligence platform helping organizations measure carbon footprints, automate emissions calculations, and generate ESG reporting insights.', 'Businesses lacked straightforward tools to aggregate activity data, calculate emissions accurately, and produce sustainability reports.', 'Built an analytics-driven sustainability portal combining automated emissions calculation models in Python with an interactive reporting dashboard.', '["Python","Vue.js","TensorFlow"]'::jsonb, '/images/projects/ecotrack-platform.webp', FALSE, TRUE, 17, 'EcoTrack Carbon & Sustainability Platform Case Study', 'AI-powered carbon footprint tracking and sustainability reporting platform built by Unbroken Technologies.')
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  client_name = EXCLUDED.client_name,
  industry = EXCLUDED.industry,
  service_category = EXCLUDED.service_category,
  summary = EXCLUDED.summary,
  challenge = EXCLUDED.challenge,
  solution = EXCLUDED.solution,
  tech_stack = EXCLUDED.tech_stack,
  cover_image_url = EXCLUDED.cover_image_url,
  is_featured = EXCLUDED.is_featured,
  sort_order = EXCLUDED.sort_order,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description;

-- 12. Verified Clients (from public/clients filenames in reference project)
INSERT INTO public.clients (name, industry, logo_url, is_featured, is_published, sort_order) VALUES
  ('Bandhu Micro Service Foundation', 'Finance & Microfinance', '/images/clients/bandhu.png', TRUE, TRUE, 1),
  ('Abhi Enterprise', 'Garments Manufacturing', '/images/clients/abhi-enterprise.jpeg', TRUE, TRUE, 2),
  ('Sri Ganesh Enterprise', 'Garments Manufacturing', '/images/clients/sri-ganesh-enterprise.jpg', TRUE, TRUE, 3),
  ('Boma Agric Limited', 'Agribusiness', '/images/clients/boma-agric.png', TRUE, TRUE, 4),
  ('Intelligent Tracking Limited', 'Logistics', '/images/clients/intelligent-tracking.png', TRUE, TRUE, 5),
  ('Rydon Shuttle Services', 'Mobility', '/images/clients/rydon.png', TRUE, TRUE, 6),
  ('Zip Solutions Limited', 'Technology', '/images/clients/zip-solutions.png', TRUE, TRUE, 7),
  ('Smart Aquariums & Flowers', 'Retail & E-Commerce', '/images/clients/smart-aquarium-flower.webp', TRUE, TRUE, 8),
  ('Algoradex', 'Finance & Fintech', '/images/clients/algoradex.webp', TRUE, TRUE, 9),
  ('Intelligent Computing Group', 'Finance & AI', '/images/clients/intelligent-computing-group.jpg', TRUE, TRUE, 10),
  ('CoinForex', 'Finance & Crypto', '/images/clients/coinforex.webp', TRUE, TRUE, 11)
ON CONFLICT DO NOTHING;

-- 13. Verified FAQs (preserving verified FAQs from home-faqs.ts + practical service FAQs)
INSERT INTO public.faqs (category, question, answer, page_scope, sort_order) VALUES
  ('Services', 'Which software development services do you provide?', 'Unbroken Technologies provides custom software development, ERP, CRM, HRMS, website development, mobile app development (Android & iOS), cloud solutions, API integration, and AI automation across West Bengal and worldwide.', 'home', 1),
  ('Products', 'Do you provide CRM Software?', 'Yes. We build and customize CRM software tailored to your lead pipeline, follow-ups, quotation workflow, and customer ledger.', 'home', 2),
  ('Services', 'Do you develop Mobile Apps?', 'Yes. Both Android and iOS applications are available using cross-platform or native architectures depending on your requirements.', 'home', 3),
  ('Quotations & Timeline', 'How do quotations, timelines, and payment milestones work?', 'Every project begins with a scoped quotation valid for 7 days, a typical initial delivery timeline of 45 days for standard builds, and transparent milestone billing (50% advance, 30% second milestone, 20% final delivery).', 'home', 4),
  ('Support', 'Do you offer ongoing maintenance and post-launch support?', 'Yes. We offer scoped annual maintenance contracts (AMC), cloud monitoring, security updates, and iterative feature enhancements after launch.', 'home', 5),
  ('Products', 'Can your ERP, HRMS, or billing software be customized for our workflow?', 'Yes. Every Unbroken Technologies software platform—including ERP, CRM, HRMS, Payroll, Inventory, and POS Billing—can be tailored to match your approval flows, GST or non-GST tax rules, role permissions, and reporting formats.', 'home', 6),
  ('Engineering & Security', 'How do you handle data security, role permissions, and backups?', 'We implement role-based access control (RBAC), PostgreSQL Row Level Security (RLS), private storage with time-limited signed URLs for financial documents, audit logs, and structured backup procedures.', 'home', 7),
  ('Delivery & Ownership', 'Do we receive documentation, training, and full system handover?', 'Yes. Every completed engagement includes system documentation, team onboarding sessions, administrative handover, and ongoing technical support options.', 'home', 8),
  ('Website & SEO', 'Do your websites include technical SEO, mobile responsiveness, and analytics?', 'Yes. Corporate websites and portals are built with responsive mobile-first layouts, clean URLs, Open Graph and Schema.org metadata, dynamic XML sitemaps, and optional GA4 or GTM integration.', 'home', 9),
  ('Company', 'Where is Unbroken Technologies located and do you serve remote clients?', 'Our Corporate Office is at Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata 700091 and our Registered Office is at Adalpur, Mohanpur, Medinipur(W) 721436, West Bengal. We collaborate seamlessly with clients across India and worldwide.', 'home', 10)
ON CONFLICT DO NOTHING;

-- 14. Legal Pages & City SEO Pages
INSERT INTO public.pages (slug, title, page_type, hero_eyebrow, hero_heading, hero_description, content_html, status, is_published, published_at) VALUES
  ('privacy', 'Privacy Policy', 'legal', 'Legal & Governance', 'Privacy Policy', 'How Unbroken Technologies collects, uses, stores, and protects information.', '<h2>1. Information We Collect</h2><p>Unbroken Technologies collects contact and business enquiry details voluntarily submitted through our contact, quotation, consultation, demo, and career forms.</p><h2>2. How We Use Information</h2><p>We use submitted details strictly to respond to enquiries, prepare scoped proposals, deliver contracted software services, and maintain statutory business records.</p><h2>3. Data Security & Retention</h2><p>All business records are stored in access-controlled PostgreSQL databases with role-based permissions and encrypted transport.</p><h2>4. Contact</h2><p>For privacy requests, email <a href="mailto:info@unbroken-tech.in">info@unbroken-tech.in</a>.</p>', 'published', TRUE, NOW()),
  ('terms', 'Terms and Conditions', 'legal', 'Legal & Governance', 'Terms and Conditions', 'Conditions governing the use of our website and software services.', '<h2>1. Scope of Engagement</h2><p>All software development, consulting, and product licensing engagements are governed by accepted quotations, statements of work, and invoice terms issued by Unbroken Technologies.</p><h2>2. Intellectual Property</h2><p>Upon full settlement of agreed fees, bespoke deliverables transfer as specified in the project agreement. Pre-existing frameworks and proprietary product cores remain governed by their respective license terms.</p><h2>3. Governing Law</h2><p>These terms are governed by the laws of India, with jurisdiction in West Bengal.</p>', 'published', TRUE, NOW()),
  ('cookie-policy', 'Cookie Policy', 'legal', 'Legal & Governance', 'Cookie Policy', 'How cookies and essential session tokens are used on our platform.', '<h2>1. Essential Cookies</h2><p>Essential cookies maintain secure administrative authentication sessions and protect form submissions.</p><h2>2. Analytics Cookies</h2><p>When analytics tools (such as Google Analytics 4 or Microsoft Clarity) are enabled, aggregated usage metrics are collected without transmitting personal customer or financial data.</p>', 'published', TRUE, NOW()),
  ('return-refund', 'Refund Policy', 'legal', 'Legal & Governance', 'Return & Refund Policy', 'Eligibility and process for service milestones and software licensing refunds.', '<h2>1. Milestone-Based Services</h2><p>Custom software and website projects are billed against defined milestones. Completed and approved milestones are non-refundable.</p><h2>2. Cancellation Before Commencement</h2><p>If an engagement is cancelled in writing prior to work commencement, eligible unused advance balances are reviewed and settled within 10–15 business days.</p><h2>3. Contact Billing</h2><p>For billing queries, reach us at <a href="mailto:info@unbroken-tech.in">info@unbroken-tech.in</a>.</p>', 'published', TRUE, NOW()),
  ('software-company-kolkata', 'Software Development Company in Kolkata', 'city', 'Kolkata • Salt Lake Sector V', 'Software Development Company in Kolkata', 'Custom software, ERP, CRM, web applications, and mobile apps from our Corporate Office in Globsyn Crystal Building, Salt Lake City, Kolkata.', '<h2>Enterprise Software Engineering in Kolkata</h2><p>From our corporate office at Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata 700091, Unbroken Technologies partners with startups, SMEs, and enterprises across Kolkata and India.</p>', 'published', TRUE, NOW()),
  ('software-company-west-bengal', 'Software Development Company in West Bengal', 'city', 'West Bengal • Registered in Medinipur, Office in Kolkata', 'Software Development Company in West Bengal', 'Serving businesses across Kolkata, Howrah, Siliguri, Durgapur, Asansol, Kharagpur, and Medinipur.', '<h2>Digital Transformation Across West Bengal</h2><p>With our registered office in Medinipur(W) and corporate office in Salt Lake, Kolkata, we deliver ERP, CRM, HRMS, custom software, and web platforms across West Bengal.</p>', 'published', TRUE, NOW()),
  ('software-company-howrah', 'Software Development Company in Howrah', 'city', 'West Bengal • Howrah', 'Software Development Company in Howrah', 'Custom ERP, inventory, and web software for manufacturing and trading businesses in Howrah.', '<h2>Technology Solutions for Howrah Enterprises</h2><p>We help industrial, trading, and logistics companies in Howrah automate billing, inventory, and customer workflows.</p>', 'published', TRUE, NOW()),
  ('software-company-siliguri', 'Software Development Company in Siliguri', 'city', 'West Bengal • Siliguri', 'Software Development Company in Siliguri', 'Web, mobile, travel, and retail software solutions for North Bengal businesses.', '<h2>Software Engineering for Siliguri & North Bengal</h2><p>Empowering hospitality, tea, retail, and distribution enterprises in Siliguri with reliable digital systems.</p>', 'published', TRUE, NOW()),
  ('software-company-medinipur', 'Software Development Company in Medinipur', 'city', 'West Bengal • Medinipur', 'Software Development Company in Medinipur', 'Headquartered in Medinipur(W) with full-stack software, ERP, and website services.', '<h2>Serving Medinipur Since 2015</h2><p>With our registered office at Adalpur, Mohanpur, Medinipur(W), 721436, Unbroken Technologies delivers enterprise software locally and globally.</p>', 'published', TRUE, NOW()),
  ('software-company-asansol', 'Software Development Company in Asansol', 'city', 'West Bengal • Asansol', 'Software Development Company in Asansol', 'Custom software, HRMS, and ERP platforms for industrial and commercial teams in Asansol.', '<h2>Digital Systems for Asansol</h2><p>Helping enterprises in Asansol modernize attendance, payroll, procurement, and customer portals.</p>', 'published', TRUE, NOW()),
  ('software-company-durgapur', 'Software Development Company in Durgapur', 'city', 'West Bengal • Durgapur', 'Software Development Company in Durgapur', 'Industrial ERP, education portals, and web engineering for Durgapur.', '<h2>Software Partner for Durgapur</h2><p>Supporting Durgapur manufacturing units, educational institutions, and SMEs with scalable software.</p>', 'published', TRUE, NOW()),
  ('software-company-kharagpur', 'Software Development Company in Kharagpur', 'city', 'West Bengal • Kharagpur', 'Software Development Company in Kharagpur', 'Custom software, web apps, and cloud engineering for Kharagpur.', '<h2>Modern Software Delivery in Kharagpur</h2><p>Partnering with institutions, startups, and businesses in Kharagpur for custom web and mobile systems.</p>', 'published', TRUE, NOW())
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
  '<h2>Understanding CRM and ERP in Growing Businesses</h2><p>As companies move past early spreadsheets, leadership frequently faces a pivotal software decision: should we invest first in a <strong>Customer Relationship Management (CRM)</strong> platform or an <strong>Enterprise Resource Planning (ERP)</strong> system? Although both systems store customer details, they govern fundamentally different stages of business execution.</p><p>A <strong>CRM</strong> focuses on everything leading up to and nurturing customer acquisition—capturing website enquiries, tracking UTM sources, scheduling follow-up calls, preparing detailed quotations, and monitoring pipeline conversion. By contrast, an <strong>ERP</strong> governs operational and financial execution after an order is confirmed—generating sequential invoices, managing HSN/SAC tax rules, controlling warehouse inventory, logging expenses, tracking project milestones, and reconciling payments.</p><h3>What Problems Does a Dedicated CRM Solve?</h3><ul><li><strong>Lead Leakage Across Channels:</strong> Centralizes enquiries from website contact forms, quote requests, demo bookings, WhatsApp, and referrals into one searchable pipeline.</li><li><strong>Slow Quotation Turnaround:</strong> Lets sales teams pick saved items from a service master, apply milestone schedules (such as 50% advance, 30% second milestone, 20% final), and send branded A4 PDFs rapidly.</li><li><strong>Missed Follow-Ups:</strong> Assigns clear ownership, priority levels, activity timelines, and reminder schedules to every prospect.</li></ul><h3>What Problems Does an ERP Solve?</h3><ul><li><strong>Billing &amp; Statutory Accuracy:</strong> Ensures issued invoices receive atomic financial-year numbers and preserve tax snapshots without silent edits.</li><li><strong>Receivables &amp; Outstanding Visibility:</strong> Tracks partial payments, advance allocations, credit notes, and invoice ageing buckets (Not Due through 90+ Days).</li><li><strong>Multi-Department Coordination:</strong> Connects sales orders directly to project tasks, inventory stock alerts, vendor expenses, and role-based executive dashboards.</li></ul><h2>Why Integrating Quotation-to-Invoice Workflows Matters</h2><p>The highest operational ROI happens when CRM and ERP share one normalized PostgreSQL foundation. Instead of copying line items manually from an accepted proposal into accounting software, one-click <strong>quotation-to-invoice conversion</strong> copies customer addresses, pricing, discounts, and milestone percentages idempotently while preventing duplicate over-billing.</p><h2>Phased Adoption Checklist for Indian Enterprises</h2><p>Before selecting software, audit where delays hurt cashflow most today: lost prospects (start with CRM) or billing, tax, and inventory reconciliation bottlenecks (start with ERP). Even better, adopt a modular single-company platform without per-user SaaS subscription fees so your team can activate CRM first and layer full ERP, HR, and project reporting cleanly on the same database.</p>',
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
  'Key architectural patterns—Server Components, strict TypeScript boundaries, decimal-safe math, and edge caching—that keep enterprise web apps fast.',
  '<h2>Server-First Rendering &amp; Bundle Discipline</h2><p>Modern corporate platforms often serve two very different audiences in one codebase: prospective buyers browsing public marketing pages, and internal staff managing heavy dashboards, tables, charts, and PDF exports. Without strict bundle separation, public visitors end up downloading hundreds of kilobytes of admin JavaScript—hurting <strong>Largest Contentful Paint (LCP)</strong> and <strong>Total Blocking Time (TBT)</strong>.</p><p>By defaulting public routes to <strong>React Server Components</strong> inside Next.js App Router and isolating client-heavy libraries (such as Recharts, TanStack Table, and React PDF) strictly to authenticated admin routes and Node.js API handlers, corporate pages remain under sub-second interaction thresholds while scoring 95+ on PageSpeed Insights.</p><h3>Core Performance Rules We Follow</h3><ul><li><strong>Local Variable Fonts &amp; Static SVG Marks:</strong> Preload fonts via <code>next/font/local</code> and serve crisp technology SVGs locally to eliminate external render-blocking requests and layout shifts (CLS &lt; 0.1).</li><li><strong>Scoped Dynamic Imports:</strong> Load rich charts and rich-text editors only when authenticated staff open those specific views.</li><li><strong>Clean Cache Revalidation:</strong> Pair fast CMS reads with explicit path revalidation whenever content or SEO metadata updates in admin.</li></ul><h2>Transactional Data Integrity &amp; Security Boundaries</h2><p>In business software, visual polish means nothing if numbers drift or authorization can be bypassed. Every production mutation in a TypeScript + PostgreSQL stack should follow defense-in-depth:</p><ul><li><strong>Zod Input Validation:</strong> Parse and constrain all request payloads strictly on the server before database writes.</li><li><strong>Decimal-Safe Monetary Arithmetic:</strong> Represent currency calculations cleanly without raw floating-point inaccuracies, preserving tax-inclusive, tax-exclusive, CGST/SGST, and IGST breakdowns.</li><li><strong>Multi-Layer RBAC:</strong> Enforce permissions in UI navigation, Server Actions, API Route Handlers, and database Row Level Security (RLS).</li></ul><h2>Long-Term Maintainability</h2><p>Shared validation schemas, centralized brand configuration, version-controlled SQL migrations, and automated Vitest financial test suites allow engineering teams to ship new modules rapidly without breaking issued invoices, ledgers, or SEO routes.</p>',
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
