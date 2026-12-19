import { BRAND } from '@/config/brand';

export interface VerifiedService {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  category: string;
  iconName: string;
  features: string[];
  benefits: string[];
  processSteps: string[];
  technologies: string[];
  faqs: { question: string; answer: string }[];
  relatedSlugs: string[];
  isFeatured: boolean;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
  primaryKeyword?: string;
}

export interface VerifiedProduct {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  overview: string;
  description: string;
  category: string;
  iconName: string;
  coverImageUrl?: string | null;
  modules: { title: string; description: string; capabilities: string[] }[];
  features: { title: string; description: string }[];
  benefits: string[];
  deploymentOptions: string[];
  integrations: string[];
  faqs: { question: string; answer: string }[];
  relatedSlugs: string[];
  isFeatured: boolean;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
  primaryKeyword?: string;
}

export interface VerifiedPortfolioItem {
  slug: string;
  title: string;
  subtitle: string;
  clientName: string;
  clientLogoUrl?: string | null;
  coverImageUrl?: string | null;
  industry: string;
  serviceCategory: string;
  summary: string;
  challenge: string;
  solution: string;
  techStack: string[];
  isFeatured: boolean;
  deliverables?: string[];
  architectureOverview?: string;
  metaTitle?: string;
  metaDescription?: string;
  faqs?: { question: string; answer: string }[];
}

export const VERIFIED_SERVICES: VerifiedService[] = [
  {
    slug: 'web-development',
    title: 'Website Development',
    shortTitle: 'Website Development',
    tagline: 'High-performance corporate websites and web portals engineered for clarity and speed.',
    description: 'Build business websites, customer portals and custom web applications with Unbroken Technologies. Discuss design, integrations, performance and ongoing support.',
    category: 'Web & Digital',
    iconName: 'Globe',
    features: [
      'Responsive business websites and landing pages',
      'Custom web applications and customer portals',
      'CMS, authentication and role-based dashboards',
      'API, CRM and payment gateway integrations',
      'Technical SEO and performance review',
    ],
    benefits: [
      'Give visitors a clear route from service information to enquiry.',
      'Reduce repeated manual work with connected forms and dashboards.',
      'Plan future changes around documented architecture and ownership.',
    ],
    processSteps: [
      'Discovery: define users, goals, content and existing systems.',
      'Plan: agree templates, architecture, scope and acceptance criteria.',
      'Build: develop responsive interfaces, APIs and integrations.',
      'Validate: test workflows, accessibility and launch requirements.',
      'Launch: deploy, document and agree on maintenance responsibilities.',
    ],
    technologies: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    faqs: [
      {
        question: 'Can you redesign an existing business website?',
        answer: 'Yes. Share the current website, the problems you want to solve and any content or integrations that must be retained. Redirects, analytics and search visibility are included in the migration plan.',
      },
      {
        question: 'Will my website be mobile-friendly and SEO-ready?',
        answer: 'Yes. Scope includes responsive layouts, crawlable public pages, metadata, XML sitemap and Core Web Vitals optimization.',
      },
    ],
    relatedSlugs: ['custom-software', 'mobile-development', 'cloud-solutions'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'custom-software',
    title: 'Custom Software Development',
    shortTitle: 'Custom Software',
    tagline: 'Bespoke operational platforms built around your exact business rules.',
    description: 'Plan custom business software with Unbroken Technologies: requirements, workflows, integrations, testing and handover for your team.',
    category: 'Software Engineering',
    iconName: 'Code2',
    features: [
      'Workflow and requirements discovery',
      'Role-based application design',
      'Database and API development',
      'Data migration and integration planning',
    ],
    benefits: [
      'Keep workflow rules and responsibilities visible to the team.',
      'Connect related records and reduce repeated data entry.',
      'Introduce changes through reviewed and testable release stages.',
    ],
    processSteps: [
      'Map users, records, workflow rules and current pain points.',
      'Agree a first-release scope and acceptance criteria.',
      'Prototype, build and integrate the approved modules.',
      'Validate with realistic records and user review.',
      'Roll out with documentation and agreed support responsibilities.',
    ],
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Supabase', 'Node.js'],
    faqs: [
      {
        question: 'Can the software fit our existing workflow?',
        answer: 'Yes. Every project starts by documenting your workflow and constraints before implementation.',
      },
    ],
    relatedSlugs: ['erp-development', 'crm-development', 'web-development'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'mobile-development',
    title: 'Mobile Application Development',
    shortTitle: 'Mobile Apps',
    tagline: 'Reliable Android and iOS apps connected seamlessly to your backend.',
    description: 'Plan Android and iOS apps with Unbroken Technologies, including user journeys, backend APIs, notifications, testing and app store release support.',
    category: 'Mobile Engineering',
    iconName: 'Smartphone',
    features: [
      'Android and iOS app planning',
      'Cross-platform or native implementation assessment',
      'Backend APIs and authentication',
      'Push notifications and permission-aware device features',
    ],
    benefits: [
      'Prioritize workflows that make a first release genuinely useful.',
      'Connect mobile users directly with existing business systems.',
    ],
    processSteps: [
      'Define users, platforms and the minimum useful release.',
      'Prototype important screens and user journeys.',
      'Implement the app, APIs and device integrations.',
      'Test on agreed devices and network conditions.',
      'Prepare store submissions and release documentation.',
    ],
    technologies: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'PostgreSQL'],
    faqs: [
      {
        question: 'Can one codebase support Android and iOS?',
        answer: 'Yes, cross-platform frameworks like Flutter and React Native share code efficiently across Android and iOS.',
      },
    ],
    relatedSlugs: ['web-development', 'api-integration', 'cloud-solutions'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'e-commerce-development',
    title: 'E-commerce Development',
    shortTitle: 'E-Commerce',
    tagline: 'Scalable storefronts, inventory sync, and checkout integrations.',
    description: 'Build tailored online storefronts, B2B ordering portals, payment gateway integrations, and order management systems.',
    category: 'Web & Digital',
    iconName: 'ShoppingBag',
    features: [
      'Custom storefront and product catalog',
      'Cart, checkout and payment gateway integration',
      'Inventory, GST invoicing and shipping workflows',
      'Order tracking and customer accounts',
    ],
    benefits: [
      'Streamline order-to-dispatch operations.',
      'Deliver fast mobile checkout experiences.',
    ],
    processSteps: [
      'Catalog & checkout architecture',
      'UI/UX design',
      'Storefront & payment integration',
      'QA & load testing',
      'Launch & optimization',
    ],
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Razorpay', 'Stripe'],
    faqs: [],
    relatedSlugs: ['web-development', 'erp-development', 'seo-digital-marketing'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'enterprise-software-development',
    title: 'Enterprise Software Development',
    shortTitle: 'Enterprise Software',
    tagline: 'Mission-critical multi-department platforms with strict auditability.',
    description: 'Architect and deliver enterprise-grade software systems with RBAC, transactional integrity, audit trails, and reporting.',
    category: 'Enterprise Systems',
    iconName: 'Building2',
    features: [
      'Multi-department workflow orchestration',
      'Role-based access control and audit logs',
      'High-availability database design',
      'Executive reporting and analytics',
    ],
    benefits: [
      'Unify fragmented spreadsheets and legacy systems.',
      'Enforce strict compliance and approval controls.',
    ],
    processSteps: [
      'Enterprise discovery',
      'Security & data modeling',
      'Iterative module delivery',
      'UAT & parallel run',
      'Production rollout & SLA',
    ],
    technologies: ['Next.js', 'PostgreSQL', 'TypeScript', 'Docker', 'AWS'],
    faqs: [],
    relatedSlugs: ['erp-development', 'custom-software', 'cloud-solutions'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'erp-development',
    title: 'ERP Development',
    shortTitle: 'ERP Development',
    tagline: 'Connect inventory, purchasing, sales, finance, and operations in one system.',
    description: 'Connect inventory, purchasing, sales and operational reporting through a scoped ERP project with Unbroken Technologies.',
    category: 'Enterprise Systems',
    iconName: 'Layers',
    features: [
      'Cross-department workflow mapping',
      'Inventory, purchasing and order-processing modules',
      'Master-data and migration planning',
      'Operational dashboards and approval controls',
    ],
    benefits: [
      'Eliminate duplicate manual data entry across departments.',
      'Maintain real-time stock and financial visibility.',
    ],
    processSteps: [
      'Workflow mapping',
      'Master data preparation',
      'Modular build',
      'Reconciliation testing',
      'Departmental rollout',
    ],
    technologies: ['PostgreSQL', 'Next.js', 'TypeScript', 'React PDF'],
    faqs: [],
    relatedSlugs: ['crm-development', 'enterprise-software-development', 'custom-software'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'crm-development',
    title: 'CRM Development',
    shortTitle: 'CRM Development',
    tagline: 'Custom lead pipelines, follow-ups, quotations, and customer intelligence.',
    description: 'Design a custom CRM for leads, follow-ups, sales stages and reporting. Discuss workflows, access controls and integrations with Unbroken Technologies.',
    category: 'Enterprise Systems',
    iconName: 'Users',
    features: [
      'Lead capture and assignment workflows',
      'Follow-up tasks and customer history',
      'Pipeline dashboards and scoped reporting',
      'Quotation and invoice handoff',
    ],
    benefits: [
      'Never miss a client follow-up.',
      'Measure lead conversion across channels.',
    ],
    processSteps: [
      'Sales pipeline mapping',
      'Entity & permission design',
      'CRM & automation build',
      'Team onboarding',
    ],
    technologies: ['Next.js', 'Supabase', 'PostgreSQL', 'Resend'],
    faqs: [],
    relatedSlugs: ['erp-development', 'custom-software', 'api-integration'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX Design',
    shortTitle: 'UI/UX Design',
    tagline: 'Human-centered enterprise interfaces, design systems, and interactive prototypes.',
    description: 'Create intuitive digital products backed by user research, information architecture, and scalable design systems.',
    category: 'Design',
    iconName: 'Palette',
    features: ['User journey mapping', 'Component design systems', 'Interactive prototypes', 'Accessibility WCAG 2.1'],
    benefits: ['Increase user adoption and reduce onboarding time.'],
    processSteps: ['UX research', 'Wireframes', 'Visual design system', 'Prototype review'],
    technologies: ['Figma', 'Tailwind CSS', 'WCAG 2.1'],
    faqs: [],
    relatedSlugs: ['web-development', 'mobile-development'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    shortTitle: 'Digital Marketing',
    tagline: 'Measurable digital campaigns aligned with lead generation and ROI.',
    description: 'Structured performance marketing, conversion landing pages, and analytics attribution for growing businesses.',
    category: 'Digital Growth',
    iconName: 'Megaphone',
    features: ['Campaign strategy & funnel optimization', 'Conversion tracking & GA4 attribution', 'Landing page optimization'],
    benefits: ['Connect marketing spend directly to qualified leads.'],
    processSteps: ['Audit', 'Campaign setup', 'Conversion tracking', 'Monthly optimization'],
    technologies: ['GA4', 'Google Tag Manager', 'Google Ads'],
    faqs: [],
    relatedSlugs: ['seo-digital-marketing', 'web-development'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'seo-digital-marketing',
    title: 'Search Engine Optimization',
    shortTitle: 'SEO Services',
    tagline: 'Technical SEO, structured data, and organic search authority.',
    description: 'Improve search visibility through technical SEO architecture, schema markup, Core Web Vitals, and high-intent content.',
    category: 'Digital Growth',
    iconName: 'Search',
    features: ['Technical SEO & crawlability audits', 'Schema.org structured data', 'Core Web Vitals tuning', 'Local & regional SEO'],
    benefits: ['Build sustainable organic enquiry channels.'],
    processSteps: ['Technical audit', 'On-page & schema', 'Content architecture', 'Search Console monitoring'],
    technologies: ['Google Search Console', 'Schema.org', 'Next.js SSR'],
    faqs: [],
    relatedSlugs: ['digital-marketing', 'web-development'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'cloud-solutions',
    title: 'Cloud Solutions',
    shortTitle: 'Cloud Solutions',
    tagline: 'Resilient cloud architecture, migrations, backups, and cost control.',
    description: 'Plan cloud migration, infrastructure, backups and monitoring with Unbroken Technologies. Align AWS, Azure or Google Cloud architecture with your workloads.',
    category: 'Cloud & DevOps',
    iconName: 'Cloud',
    features: ['Cloud readiness assessment', 'Application & database migration', 'Access controls, backups & recovery', 'Cost governance'],
    benefits: ['Improve uptime and disaster recovery readiness.'],
    processSteps: ['Workload inventory', 'Architecture design', 'Pilot migration', 'Cutover & monitoring'],
    technologies: ['AWS', 'Google Cloud', 'Microsoft Azure', 'Vercel', 'Supabase'],
    faqs: [],
    relatedSlugs: ['devops', 'enterprise-software-development'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'api-integration',
    title: 'API Integration',
    shortTitle: 'API Integration',
    tagline: 'Connect payment gateways, ERPs, CRMs, and third-party services reliably.',
    description: 'Design and implement resilient REST/GraphQL APIs, webhook handlers, and bi-directional system integrations.',
    category: 'Software Engineering',
    iconName: 'Plug',
    features: ['Payment gateway & banking webhooks', 'ERP/CRM data synchronization', 'Idempotent webhook processing', 'API security'],
    benefits: ['Eliminate manual data transfers between systems.'],
    processSteps: ['API contract review', 'Authentication & mapping', 'Resilient sync build', 'End-to-end testing'],
    technologies: ['REST', 'GraphQL', 'Webhooks', 'TypeScript'],
    faqs: [],
    relatedSlugs: ['custom-software', 'erp-development'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'ai-ml',
    title: 'AI and Automation',
    shortTitle: 'AI & Automation',
    tagline: 'Practical AI assistants, document intelligence, and workflow automation.',
    description: 'Explore practical AI and machine learning projects: document search, assistants, prediction and workflow integration, with evaluation and data safeguards.',
    category: 'AI & Data',
    iconName: 'Sparkles',
    features: ['AI use-case feasibility assessment', 'Document search & assistant integrations', 'Workflow automation with human-review controls'],
    benefits: ['Accelerate repetitive knowledge work with controlled outputs.'],
    processSteps: ['Use-case definition', 'Data governance', 'Prototype evaluation', 'Controlled rollout'],
    technologies: ['Python', 'TypeScript', 'LLM APIs', 'Vector Search'],
    faqs: [],
    relatedSlugs: ['custom-software', 'cloud-solutions'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'devops',
    title: 'Software Maintenance',
    shortTitle: 'Maintenance & DevOps',
    tagline: 'Continuous delivery, proactive monitoring, security patching, and SLA support.',
    description: 'Improve software delivery and long-term reliability with CI/CD pipelines, patching, monitoring, and dedicated technical support.',
    category: 'Cloud & DevOps',
    iconName: 'Wrench',
    features: ['CI/CD pipeline automation', 'Security & dependency patching', 'Uptime monitoring & backup verification'],
    benefits: ['Keep production systems stable and secure.'],
    processSteps: ['Code & infra audit', 'Monitoring setup', 'Patching cadence', 'Monthly health report'],
    technologies: ['GitHub Actions', 'Docker', 'Vercel', 'Supabase'],
    faqs: [],
    relatedSlugs: ['cloud-solutions', 'custom-software'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'it-consulting',
    title: 'IT Consulting',
    shortTitle: 'IT Consulting',
    tagline: 'Architecture reviews, technology selection, and digital transformation roadmaps.',
    description: 'Make confident technology, vendor, and architecture decisions backed by practical engineering leadership.',
    category: 'Advisory',
    iconName: 'Compass',
    features: ['System architecture audits', 'Build vs. buy evaluation', 'Digital transformation roadmapping'],
    benefits: ['Avoid costly rewrites and misaligned software investments.'],
    processSteps: ['Stakeholder interviews', 'System review', 'Roadmap & budget plan'],
    technologies: ['Enterprise Architecture', 'Cloud Strategy', 'Security Governance'],
    faqs: [],
    relatedSlugs: ['enterprise-software-development', 'cloud-solutions'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'social-media-marketing',
    title: 'Social Media Marketing',
    shortTitle: 'Social Media',
    tagline: 'Consistent brand presence and engagement across business channels.',
    description: 'Strategic social media planning, creative assets, and audience engagement for B2B and consumer brands.',
    category: 'Digital Growth',
    iconName: 'Share2',
    features: ['Channel strategy', 'Creative calendar & publishing', 'Engagement reporting'],
    benefits: ['Strengthen brand recall across social platforms.'],
    processSteps: ['Brand voice', 'Calendar planning', 'Publishing', 'Reporting'],
    technologies: ['LinkedIn', 'Instagram', 'Meta Business'],
    faqs: [],
    relatedSlugs: ['digital-marketing', 'seo-digital-marketing'],
    isFeatured: false,
    isPublished: false, // Unverified offering kept in draft by default
  },
];

export const VERIFIED_PRODUCTS: VerifiedProduct[] = [
  {
    slug: 'enterprise-resource-planning-software',
    name: 'Enterprise Resource Planning Software',
    shortName: 'Unbroken ERP',
    tagline: 'Unified financial, inventory, procurement, and project operations in one platform.',
    overview: 'A modular enterprise resource planning suite tailored for Indian SMEs and mid-market enterprises needing GST-ready billing, stock control, and multi-department visibility.',
    description: 'Unbroken ERP replaces disconnected spreadsheets with a single source of truth across sales, procurement, inventory, accounting, and management reporting.',
    category: 'Enterprise Suite',
    iconName: 'Layers',
    modules: [
      { title: 'Quotations, Invoices & GST Ledger', description: 'Sequential numbering, milestone billing, credit notes, and customer statements.', capabilities: ['Atomic numbering', 'CGST/SGST/IGST automation', 'A4 PDF generation'] },
      { title: 'Inventory & Procurement', description: 'Real-time stock movements, supplier POs, and low-stock reorder alerts.', capabilities: ['Multi-warehouse support', 'Item master & HSN/SAC', 'Valuation reports'] },
      { title: 'Role-Based Governance', description: 'Granular permissions across finance, sales, operations, and leadership.', capabilities: ['11 configurable roles', 'Audit logs', 'Approval workflows'] },
    ],
    features: [
      { title: 'Decimal-Safe Accounting', description: 'Exact server-verified financial arithmetic and transactional posting.' },
      { title: 'Indian Tax & Place of Supply', description: 'Configurable GSTIN status, CGST/SGST/IGST/UTGST, and HSN summaries.' },
      { title: 'Executive Reports & Exports', description: 'Outstanding ageing, cash collection vs. expenses, and Excel/PDF exports.' },
    ],
    benefits: ['Eliminate duplicate data entry', 'Real-time receivables & cashflow visibility', 'Full audit trail on financial changes'],
    deploymentOptions: ['Dedicated Cloud (Vercel + Supabase)', 'Private Enterprise VPC', 'Hybrid Deployment'],
    integrations: ['Resend / SMTP Email', 'UPI QR Payments', 'Excel & CSV Exports', 'REST APIs'],
    faqs: [{ question: 'Can modules be enabled gradually?', answer: 'Yes. Start with Sales & Billing or Inventory and activate additional modules as teams onboard.' }],
    relatedSlugs: ['customer-relationship-management-software', 'inventory-management-software'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'customer-relationship-management-software',
    name: 'Customer Relationship Management Software',
    shortName: 'Unbroken CRM',
    tagline: 'Turn website enquiries into closed deals with structured pipelines and quotations.',
    overview: 'Built for B2B service and product teams to manage leads, follow-ups, proposals, and customer history without clutter.',
    description: 'Track every enquiry from first touch to signed quotation and repeat business with automated reminders and conversion analytics.',
    category: 'Sales & CRM',
    iconName: 'Users',
    modules: [
      { title: 'Lead Pipeline & Kanban', description: 'Capture website, quote, demo, and referral leads automatically.', capabilities: ['UTM attribution', 'Follow-up scheduling', 'Activity timeline'] },
      { title: 'Quotation & Conversion', description: 'Generate branded PDF quotes with milestone schedules and online approval links.', capabilities: ['Version history', 'One-click invoice conversion', 'Customer ledger'] },
    ],
    features: [
      { title: 'Zero Lead Leakage', description: 'Website forms feed straight into assigned CRM queues with instant alerts.' },
      { title: 'Lead-to-Customer Handoff', description: 'Convert qualified leads to Customer Master records preserving history.' },
    ],
    benefits: ['Faster proposal turnaround', 'Clear follow-up accountability', 'Channel-wise conversion visibility'],
    deploymentOptions: ['Dedicated Cloud', 'On-Premise Enterprise Server'],
    integrations: ['Website Forms', 'WhatsApp Share', 'Resend / SMTP', 'GA4'],
    faqs: [],
    relatedSlugs: ['enterprise-resource-planning-software', 'hrms-software'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'retail-management-software',
    name: 'Retail Management Software',
    shortName: 'RetailPro Suite',
    tagline: 'Multi-store retail billing, stock replenishment, and margin analytics.',
    overview: 'Designed for retail chains and growing stores to manage point-of-sale billing, barcode inventory, supplier purchases, and customer loyalty.',
    description: 'Centralize store pricing, GST billing, supplier returns, and daily cash reconciliation.',
    category: 'Retail & Commerce',
    iconName: 'ShoppingBag',
    modules: [
      { title: 'Counter Billing & Shifts', description: 'Fast barcode billing with split payments and cashier closing.', capabilities: ['Thermal & A4 receipts', 'Discount controls', 'Shift reconciliation'] },
      { title: 'Central Inventory', description: 'Track stock across branches and automate supplier reorders.', capabilities: ['Branch transfers', 'Supplier returns', 'Margin tracking'] },
    ],
    features: [{ title: 'Multi-Branch Visibility', description: 'Monitor store-level sales and stock from headquarters.' }],
    benefits: ['Reduce stockouts and shrinkage', 'Accelerate checkout queues'],
    deploymentOptions: ['Cloud Synced POS', 'Local + Cloud Hybrid'],
    integrations: ['Barcode Scanners', 'Thermal Printers', 'UPI QR'],
    faqs: [],
    relatedSlugs: ['pos-billing-software', 'inventory-management-software'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'pos-billing-software',
    name: 'POS Billing Software',
    shortName: 'QuickBill POS',
    tagline: 'High-speed GST & non-GST counter billing with thermal receipt printing.',
    overview: 'Lightweight, reliable counter billing software supporting barcode scanning, split payments, discounts, and shift closing reports.',
    description: 'Built for retail counters, pharmacies, cafes, and distribution outlets.',
    category: 'Retail & Commerce',
    iconName: 'Receipt',
    modules: [{ title: 'Fast Counter Checkout', description: 'Keyboard-driven invoicing with HSN codes and split tenders.', capabilities: ['Barcode scan', 'UPI/Cash/Card split', 'Hold & resume bill'] }],
    features: [{ title: 'Instant GST Summaries', description: 'Daily GSTR-ready tax breakup reports.' }],
    benefits: ['Sub-second invoice generation', 'Simple cashier onboarding'],
    deploymentOptions: ['Cloud Web App', 'Desktop / Hybrid'],
    integrations: ['Thermal Printers', 'Barcode Readers', 'UPI'],
    faqs: [],
    relatedSlugs: ['retail-management-software', 'inventory-management-software'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'inventory-management-software',
    name: 'Inventory Management Software',
    shortName: 'StockPulse',
    tagline: 'Batch tracking, low-stock alerts, warehouse transfers, and valuation.',
    overview: 'Gain complete control over raw materials, finished goods, stock ageing, and reorder points across warehouses.',
    description: 'Eliminate stockouts and dead inventory with real-time inward/outward ledgers.',
    category: 'Operations',
    iconName: 'Package',
    modules: [{ title: 'Warehouse & Batch Ledger', description: 'Track inward GRNs, outward dispatches, and bin locations.', capabilities: ['Batch & expiry tracking', 'Stock ageing', 'Reorder thresholds'] }],
    features: [{ title: 'Real-Time Valuation', description: 'Accurate FIFO/weighted average stock reports.' }],
    benefits: ['Prevent dead stock', 'Streamline procurement cycles'],
    deploymentOptions: ['Cloud', 'Private Server'],
    integrations: ['Barcode / QR', 'Unbroken ERP'],
    faqs: [],
    relatedSlugs: ['enterprise-resource-planning-software', 'retail-management-software'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'hrms-software',
    name: 'HRMS Software',
    shortName: 'PeopleCore HRMS',
    tagline: 'Centralized employee records, attendance, leave approvals, and onboarding.',
    overview: 'Streamline HR operations with digital employee profiles, shift rosters, leave policies, and document vaults.',
    description: 'Built for growing teams needing structured HR governance and employee self-service.',
    category: 'Human Resources',
    iconName: 'UserCheck',
    modules: [
      { title: 'Employee Master & Onboarding', description: 'Digital records, department hierarchy, and KYC vault.', capabilities: ['Org directory', 'Role assignments', 'Document expiry alerts'] },
      { title: 'Attendance & Leave', description: 'Leave balances, holiday calendars, and manager approval flows.', capabilities: ['Leave accrual rules', 'Shift schedules'] },
    ],
    features: [{ title: 'Strict HR Privacy', description: 'Role-gated access to salary, bank, and personnel records.' }],
    benefits: ['Paperless onboarding', 'Transparent leave approvals'],
    deploymentOptions: ['Cloud', 'Private VPC'],
    integrations: ['Biometric Attendance Exports', 'PayFlow Payroll'],
    faqs: [],
    relatedSlugs: ['payroll-software', 'enterprise-resource-planning-software'],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: 'payroll-software',
    name: 'Payroll Software',
    shortName: 'PayFlow India',
    tagline: 'Structured salary runs, deductions, payslips, and bank payout sheets.',
    overview: 'Configurable Indian payroll processing with earning/deduction structures, attendance sync, and downloadable PDF payslips.',
    description: 'Designed for accuracy and auditability with role-restricted payroll approval.',
    category: 'Human Resources',
    iconName: 'Wallet',
    modules: [{ title: 'Salary & Payslip Engine', description: 'Configure CTC components, attendance adjustments, and PDF payslips.', capabilities: ['Custom earnings & deductions', 'Bank NEFT CSV', 'Department cost summary'] }],
    features: [{ title: 'Approval Lock', description: 'Locked payroll runs prevent silent post-payout edits.' }],
    benefits: ['Accurate monthly runs', 'Instant employee payslips'],
    deploymentOptions: ['Cloud', 'Private Server'],
    integrations: ['PeopleCore HRMS', 'Bank Payout Formats'],
    faqs: [],
    relatedSlugs: ['hrms-software'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'school-management-software',
    name: 'School Management Software',
    shortName: 'CampusOne ERP',
    tagline: 'Admissions, student records, fee billing, attendance, and exam results.',
    overview: 'Comprehensive academic and administrative platform connecting school administrators, teachers, students, and parents.',
    description: 'Digitize fee receipts, timetable scheduling, report cards, and parent notifications.',
    category: 'Education',
    iconName: 'GraduationCap',
    modules: [{ title: 'Admissions & Fee Billing', description: 'Student lifecycle, installment fee schedules, and instant PDF receipts.', capabilities: ['Fee defaulters report', 'Receipt archive', 'Student directory'] }],
    features: [{ title: 'Academic & Parent Portal', description: 'Attendance, notices, and exam report cards.' }],
    benefits: ['Transparent fee collection', 'Reduced administrative paperwork'],
    deploymentOptions: ['Cloud'],
    integrations: ['Email / SMS Alerts', 'Payment Gateways'],
    faqs: [],
    relatedSlugs: ['learning-management-system'],
    isFeatured: false,
    isPublished: true,
  },
  {
    slug: 'learning-management-system',
    name: 'Learning Management System',
    shortName: 'LearnSphere LMS',
    tagline: 'Course authoring, live/recorded modules, assessments, and certificates.',
    overview: 'Deliver structured online training, corporate upskilling, or coaching cohorts with progress tracking and quizzes.',
    description: 'Supports video lessons, downloadable resources, timed assessments, and learner analytics.',
    category: 'Education',
    iconName: 'BookOpen',
    modules: [{ title: 'Courses & Assessments', description: 'Modular curriculum builder with quizzes and completion tracking.', capabilities: ['Cohort management', 'Certificates', 'Learner analytics'] }],
    features: [{ title: 'Structured Progress', description: 'Track completion across teams or student batches.' }],
    benefits: ['Consistent training delivery'],
    deploymentOptions: ['Cloud'],
    integrations: ['Video Hosting', 'Payment Gateways'],
    faqs: [],
    relatedSlugs: ['school-management-software'],
    isFeatured: false,
    isPublished: false,
  },
  {
    slug: 'travel-management-software',
    name: 'Travel Management Software',
    shortName: 'TripGrid B2B',
    tagline: 'Itinerary builder, supplier bookings, agent markups, and travel invoicing.',
    overview: 'Purpose-built platform for travel agencies and tour operators managing inquiries, package quotations, vouchers, and client ledgers.',
    description: 'Streamline B2B/B2C holiday bookings, vendor payables, and multi-currency quotes.',
    category: 'Travel & Hospitality',
    iconName: 'Plane',
    modules: [{ title: 'Itinerary & Voucher Engine', description: 'Rapid package quoting and branded PDF booking vouchers.', capabilities: ['Agent markups', 'Supplier ledger', 'Voucher PDFs'] }],
    features: [{ title: 'Client & Vendor Settlement', description: 'Clear visibility of receivables vs. supplier payables.' }],
    benefits: ['Faster quote turnaround'],
    deploymentOptions: ['Cloud'],
    integrations: ['WhatsApp Share', 'PDF Vouchers'],
    faqs: [],
    relatedSlugs: ['customer-relationship-management-software'],
    isFeatured: false,
    isPublished: false,
  },
  {
    slug: 'hospital-management-software',
    name: 'Hospital Management Software',
    shortName: 'CarePulse HMS',
    tagline: 'OPD/IPD registration, appointments, pharmacy, lab billing, and discharge.',
    overview: 'Integrated clinic and hospital administration software connecting front-desk registration, doctor schedules, billing, and diagnostics.',
    description: 'Improve patient turnaround and billing accuracy with role-based clinical and finance workflows.',
    category: 'Healthcare',
    iconName: 'HeartPulse',
    modules: [{ title: 'OPD/IPD & Clinical Billing', description: 'Patient UHID registration, doctor queues, and integrated billing.', capabilities: ['Appointment scheduling', 'Lab & pharmacy billing', 'Discharge summaries'] }],
    features: [{ title: 'Role-Segregated Access', description: 'Separate clinical, front-desk, and billing permissions.' }],
    benefits: ['Faster patient billing and discharge'],
    deploymentOptions: ['Cloud', 'On-Premise Hospital Server'],
    integrations: ['Thermal Billing', 'Lab Reports'],
    faqs: [],
    relatedSlugs: ['enterprise-resource-planning-software'],
    isFeatured: false,
    isPublished: false,
  },
];

export const VERIFIED_PORTFOLIO: VerifiedPortfolioItem[] = [
  {
    slug: 'retailpro-pos',
    title: 'RetailPro POS & Inventory Platform',
    subtitle: 'Multi-store counter billing and stock control',
    clientName: 'RetailPro Client',
    industry: 'Retail & E-Commerce',
    serviceCategory: 'Enterprise Software',
    summary: 'Responsive retail POS and inventory management platform supporting fast billing, stock alerts, and daily sales reconciliation.',
    challenge: 'Manual spreadsheets caused stock mismatches and slow checkout queues across store counters.',
    solution: 'Delivered a unified web POS with barcode support, automated stock deductions, and GST-ready receipts.',
    architectureOverview: 'Built with a centralized PostgreSQL ledger and multi-branch inventory tracking so every counter invoice atomically updates stock levels, tax totals, and end-of-day cash reconciliation.',
    deliverables: [
      'Barcode & SKU-driven retail billing terminal',
      'Automated stock-in, stock-out, and low-stock alert workflows',
      'Daily counter closing and GST-ready invoice/receipt export',
      'Multi-role cashier and store manager access controls',
    ],
    techStack: ['React', 'TypeScript', 'PostgreSQL', 'Node.js'],
    metaTitle: 'RetailPro POS & Inventory Platform Case Study',
    metaDescription: 'How Unbroken Technologies engineered a multi-store retail POS billing and real-time inventory control platform with React, TypeScript, Node.js, and PostgreSQL.',
    faqs: [
      {
        question: 'Can this POS architecture support multiple retail branches?',
        answer: 'Yes. Branch-level warehouses, stock transfers, and store-wise daily billing registers are separated by branch permissions while rolling up to central reporting.',
      },
      {
        question: 'Does the billing workflow support GST-compliant invoices?',
        answer: 'Yes. Line items store HSN codes, tax rates, CGST/SGST/IGST splits, and print-ready thermal or A4 receipts.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'finflow-dashboard',
    title: 'FinFlow Enterprise Finance Dashboard',
    subtitle: 'Real-time receivables, cashflow, and reporting suite',
    clientName: 'FinFlow Client',
    industry: 'Finance & Fintech',
    serviceCategory: 'Custom Software',
    summary: 'Executive financial operations portal for tracking invoices, collections, outstanding ageing, and monthly cashflow.',
    challenge: 'Leadership lacked consolidated visibility across receivables and operating expenses.',
    solution: 'Engineered a real-time analytics and ledger reporting interface with exportable statements.',
    architectureOverview: 'Designed around separation of invoiced accrual totals and verified cash collections, backed by decimal-safe SQL reporting views, ageing buckets, and downloadable CSV/PDF statements.',
    deliverables: [
      'Executive receivables vs. expense cashflow visualizations',
      'Invoice ageing classification (Not Due to 90+ Days)',
      'Customer statement generation and ledger drill-downs',
      'Role-restricted accountant and executive views',
    ],
    techStack: ['Next.js', 'PostgreSQL', 'Recharts', 'TypeScript'],
    metaTitle: 'FinFlow Enterprise Finance Dashboard Case Study',
    metaDescription: 'Case study on building an enterprise receivables, cashflow, and invoice ageing analytics portal using Next.js, TypeScript, Recharts, and PostgreSQL.',
    faqs: [
      {
        question: 'How are cash collections separated from invoiced revenue?',
        answer: 'Accrual invoice registers and cash payment receipts are maintained in distinct transactional ledgers so management sees both billed value and realized cash accurately.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'bandhu-powering-microfinance-operations-with-comprehensive-solutions',
    title: 'Bandhu Microfinance Operations Suite',
    subtitle: 'Digitized lending, collection, and member management',
    clientName: 'Bandhu',
    clientLogoUrl: '/images/clients/bandhu.png',
    industry: 'Finance & Fintech',
    serviceCategory: 'Custom Software',
    summary: 'Comprehensive microfinance operations platform streamlining member onboarding, repayment schedules, and field collection tracking.',
    challenge: 'Paper-based collection logs delayed daily branch reconciliation.',
    solution: 'Implemented role-based branch portals with automated repayment tracking and audit logs.',
    architectureOverview: 'Engineered a branch-aware financial workflow system connecting field member onboarding, installment schedules, receipt validation, and immutable audit history.',
    deliverables: [
      'KYC-structured member onboarding and branch assignment',
      'Installment schedule generation and due-date tracking',
      'Field collection logging with supervisor verification',
      'Branch-level audit logs and exportable collection registers',
    ],
    techStack: ['React', 'Node.js', 'PostgreSQL'],
    metaTitle: 'Bandhu Microfinance Operations Suite Case Study',
    metaDescription: 'Digital microfinance lending, member onboarding, and branch collection platform delivered by Unbroken Technologies for Bandhu.',
    faqs: [
      {
        question: 'How does the system improve branch accountability?',
        answer: 'Every repayment entry records actor attribution, timestamp, and approval state inside an append-only audit trail.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'streamlined-exports-abhi-enterprise-digital-portal',
    title: 'Abhi Enterprise Digital Export Portal',
    subtitle: 'Digital export workflow and client portal',
    clientName: 'Abhi Enterprise',
    clientLogoUrl: '/images/clients/abhi-enterprise.jpeg',
    industry: 'Logistics & Supply Chain',
    serviceCategory: 'Web Development',
    summary: 'Structured corporate web portal and enquiry workflow for Abhi Enterprise to showcase export capabilities globally.',
    challenge: 'International buyers lacked a clear digital catalog and enquiry channel.',
    solution: 'Built a fast, SEO-structured web presence with direct export enquiry capture.',
    architectureOverview: 'Built on Next.js server rendering with semantic HTML metadata, structured product/export capability pages, and validated international buyer enquiry routing.',
    deliverables: [
      'Search-optimized corporate export showcase and catalog pages',
      'Validated global trade enquiry capture and lead notifications',
      'Mobile-responsive buyer experience across regions',
      'Technical SEO metadata, sitemap, and Open Graph integration',
    ],
    techStack: ['Next.js', 'Tailwind CSS', 'SEO'],
    metaTitle: 'Abhi Enterprise Digital Export Portal Case Study',
    metaDescription: 'How Unbroken Technologies built a fast, SEO-structured corporate export portal and international enquiry system for Abhi Enterprise.',
    isFeatured: true,
  },
  {
    slug: 'sri-ganesh-enterprise-digital-transformation',
    title: 'Sri Ganesh Enterprise Digital Transformation',
    subtitle: 'Modernized operations and digital storefront',
    clientName: 'Sri Ganesh Enterprise',
    clientLogoUrl: '/images/clients/sri-ganesh-enterprise.jpg',
    industry: 'Manufacturing',
    serviceCategory: 'Digital Transformation',
    summary: 'Modernized business visibility and B2B order enquiry management for Sri Ganesh Enterprise.',
    challenge: 'Reliance on manual phone orders slowed B2B customer turnaround.',
    solution: 'Delivered an organized product showcase and structured lead capture workflow.',
    architectureOverview: 'Replaced scattered offline inquiries with a structured B2B product directory, specification sheets, and routed quotation request forms.',
    deliverables: [
      'Categorized industrial product catalog UI',
      'Structured B2B quotation request and callback workflows',
      'Responsive tablet and desktop interface for procurement teams',
      'Cloud deployment with SSL and performance optimization',
    ],
    techStack: ['React', 'TypeScript', 'Cloud Hosting'],
    metaTitle: 'Sri Ganesh Enterprise Digital Transformation Case Study',
    metaDescription: 'Modernizing B2B visibility and structured enquiry workflows for Sri Ganesh Enterprise using React and TypeScript.',
    isFeatured: false,
  },
  {
    slug: 'boma-agric-revolutionizing-agriculture-with-digital-insights',
    title: 'Boma Agric Digital Insights Platform',
    subtitle: 'Agri-operations visibility and digital portal',
    clientName: 'Boma Agric Limited',
    clientLogoUrl: '/images/clients/boma-agric.png',
    industry: 'Agribusiness',
    serviceCategory: 'Web & Custom Software',
    summary: 'Modern digital platform enabling Boma Agric Limited to present agricultural solutions and engage partners efficiently.',
    challenge: 'Needed an authoritative digital interface for agribusiness stakeholders.',
    solution: 'Engineered a responsive platform with structured service pages and partner enquiry workflows.',
    architectureOverview: 'Structured content architecture paired with a PostgreSQL-backed operational data layer and responsive stakeholder communication flows.',
    deliverables: [
      'Stakeholder-focused agribusiness information portal',
      'Partner enquiry capture and categorization pipeline',
      'Mobile-friendly field access across low-bandwidth connections',
      'Maintainable React and Node.js backend integration',
    ],
    techStack: ['React', 'Node.js', 'PostgreSQL'],
    metaTitle: 'Boma Agric Digital Insights Platform Case Study',
    metaDescription: 'Agribusiness stakeholder portal and digital operations platform developed for Boma Agric Limited.',
    isFeatured: false,
  },
  {
    slug: 'optimized-global-logistics-with-intelligent-tracking',
    title: 'Intelligent Tracking Global Logistics Portal',
    subtitle: 'Shipment visibility and operational coordination',
    clientName: 'Intelligent Tracking Limited',
    clientLogoUrl: '/images/clients/intelligent-tracking.png',
    industry: 'Logistics & Supply Chain',
    serviceCategory: 'Web & Mobile',
    summary: 'Digital logistics and fleet tracking presence for Intelligent Tracking Limited.',
    challenge: 'Customers required clearer tracking service discovery and support intake.',
    solution: 'Implemented an interactive service portal integrated with enquiry workflows.',
    architectureOverview: 'Combined clear freight and fleet service architecture with API-ready integration touchpoints and structured customer onboarding requests.',
    deliverables: [
      'Service discovery pages for fleet and shipment tracking',
      'Structured support and onboarding intake forms',
      'API-ready TypeScript integration architecture',
      'Performance-tuned responsive frontend',
    ],
    techStack: ['React', 'TypeScript', 'Cloud APIs'],
    metaTitle: 'Intelligent Tracking Global Logistics Portal Case Study',
    metaDescription: 'Logistics service discovery and API-ready operational portal built for Intelligent Tracking Limited.',
    isFeatured: false,
  },
  {
    slug: 'rydon-shuttle-services-digitally',
    title: 'Rydon Shuttle Services Digital Platform',
    subtitle: 'Digitized shuttle booking and fleet showcase',
    clientName: 'Rydon',
    clientLogoUrl: '/images/clients/rydon.png',
    industry: 'Travel & Mobility',
    serviceCategory: 'Web & Mobile',
    summary: 'Digitized commuter and corporate shuttle service discovery and booking enquiries for Rydon.',
    challenge: 'Manual booking requests created scheduling friction.',
    solution: 'Built a mobile-first booking enquiry platform with clear route and fleet presentation.',
    architectureOverview: 'Mobile-first Next-gen frontend focusing on rapid route discovery, corporate shuttle inquiry capture, and zero-clutter commuter scheduling requests.',
    deliverables: [
      'Mobile-first route and fleet showcase interface',
      'Commuter and corporate shuttle enquiry forms',
      'Fast responsive layout built with Tailwind CSS',
      'SEO-friendly service overview pages',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS'],
    metaTitle: 'Rydon Shuttle Services Digital Platform Case Study',
    metaDescription: 'Mobile-first commuter and corporate shuttle booking enquiry platform engineered for Rydon.',
    isFeatured: false,
  },
];

export const VERIFIED_CLIENTS = [
  { name: 'Bandhu Microfinance', industry: 'Finance', logo_url: '/images/clients/bandhu.png' },
  { name: 'Abhi Enterprise', industry: 'Exports & Trade', logo_url: '/images/clients/abhi-enterprise.jpeg' },
  { name: 'Sri Ganesh Enterprise', industry: 'Enterprise & Supply', logo_url: '/images/clients/sri-ganesh-enterprise.jpg' },
  { name: 'Boma Agric Limited', industry: 'Agribusiness', logo_url: '/images/clients/boma-agric.png' },
  { name: 'Intelligent Tracking Limited', industry: 'Logistics', logo_url: '/images/clients/intelligent-tracking.png' },
  { name: 'Rydon Shuttle Services', industry: 'Mobility', logo_url: '/images/clients/rydon.png' },
  { name: 'Zip Solutions Limited', industry: 'Technology', logo_url: '/images/clients/zip-solutions.png' },
];

export const VERIFIED_INDUSTRIES = [
  { slug: 'healthcare', name: 'Healthcare', tagline: 'Connected clinical and administrative operations.', description: 'Digital healthcare solutions, patient management systems, and workflow automation.', iconName: 'HeartPulse' },
  { slug: 'education', name: 'Education', tagline: 'Modern campus and digital learning infrastructure.', description: 'Learning management systems, student portals, and educational platforms.', iconName: 'GraduationCap' },
  { slug: 'finance', name: 'Finance & Fintech', tagline: 'High-integrity ledgers and reporting systems.', description: 'Financial management software, loan systems, and reporting solutions.', iconName: 'Landmark' },
  { slug: 'retail-ecommerce', name: 'Retail & E-Commerce', tagline: 'Omnichannel storefronts and real-time stock control.', description: 'Online stores, inventory management, and customer engagement platforms.', iconName: 'ShoppingBag' },
  { slug: 'manufacturing', name: 'Manufacturing', tagline: 'Production planning and multi-department ERP.', description: 'ERP systems, production tracking, and business process automation.', iconName: 'Factory' },
  { slug: 'logistics', name: 'Logistics', tagline: 'Real-time fleet, shipment, and export operations.', description: 'Fleet management, shipment tracking, and operational software solutions.', iconName: 'Truck' },
  { slug: 'travel-tourism', name: 'Travel & Tourism', tagline: 'B2B travel portals and itinerary automation.', description: 'B2B travel portals, booking engines, and customer management solutions.', iconName: 'Plane' },
  { slug: 'real-estate', name: 'Real Estate', tagline: 'Lead pipelines and property booking management.', description: 'Property management software, CRM solutions, and lead management systems.', iconName: 'Building2' },
];

export const VERIFIED_TECH_STACK: Record<string, { name: string; description: string; logos: string[] }[]> = {
  Frontend: [
    { name: 'Next.js', description: 'App Router, SSR & Edge Optimization', logos: ['/images/technologies/nextjs.svg'] },
    { name: 'React', description: 'Modular Enterprise UI Architecture', logos: ['/images/technologies/react.svg'] },
    { name: 'TypeScript', description: 'Strict End-to-End Type Safety', logos: ['/images/technologies/typescript.svg'] },
    { name: 'Tailwind CSS', description: 'Consistent Brand Design Tokens', logos: ['/images/technologies/tailwindcss.svg'] },
    { name: 'JavaScript ES2024', description: 'Interactive Browser & Edge Runtime', logos: ['/images/technologies/javascript.svg'] },
    { name: 'HTML5 & CSS3', description: 'Semantic Markup & Responsive Grid', logos: ['/images/technologies/html5.svg', '/images/technologies/css3.svg'] },
    { name: 'Vite', description: 'Fast Build Tooling & Bundling', logos: ['/images/technologies/vitejs.svg'] },
    { name: 'Figma', description: 'Design Systems & UX Prototyping', logos: ['/images/technologies/figma.svg'] },
  ],
  'Backend & Database': [
    { name: 'Node.js', description: 'Serverless APIs & PDF Runtimes', logos: ['/images/technologies/nodejs.svg'] },
    { name: 'NestJS', description: 'Modular Enterprise TypeScript APIs', logos: ['/images/technologies/nestjs.svg'] },
    { name: 'Express.js', description: 'Fast REST Services & Middleware', logos: ['/images/technologies/express.svg'] },
    { name: 'Python', description: 'Data Processing & AI Automation', logos: ['/images/technologies/python.svg'] },
    { name: 'PostgreSQL', description: 'ACID Transactions & RLS Integrity', logos: ['/images/technologies/postgresql.svg'] },
    { name: 'MongoDB', description: 'NoSQL Document Stores & Flexible Schemas', logos: ['/images/technologies/mongodb.svg'] },
    { name: 'MySQL', description: 'Reliable Relational Business Databases', logos: ['/images/technologies/mysql.svg'] },
    { name: 'Supabase', description: 'Auth, Row Security & Object Storage', logos: ['/images/technologies/supabase.svg'] },
    { name: 'Prisma', description: 'Type-Safe Schema Modeling', logos: ['/images/technologies/prisma.svg'] },
    { name: 'Redis', description: 'Low-Latency Caching & Rate Limiting', logos: ['/images/technologies/redis.svg'] },
    { name: 'GraphQL', description: 'Typed Schema & API Federation', logos: ['/images/technologies/graphql.svg'] },
    { name: 'REST & Webhooks', description: 'Idempotent System Integrations', logos: [] },
  ],
  Mobile: [
    { name: 'React Native', description: 'Unified Android & iOS Delivery', logos: ['/images/technologies/react.svg'] },
    { name: 'Flutter & Dart', description: 'High-FPS Cross-Platform Mobile Apps', logos: ['/images/technologies/flutter.svg', '/images/technologies/dart.svg'] },
    { name: 'Android & Kotlin', description: 'Native Android App Engineering', logos: ['/images/technologies/android.svg', '/images/technologies/kotlin.svg'] },
    { name: 'iOS & Swift', description: 'Native Apple Ecosystem Experience', logos: ['/images/technologies/apple.svg', '/images/technologies/swift.svg'] },
    { name: 'Firebase', description: 'Push Notifications & Mobile Sync', logos: ['/images/technologies/firebase.svg'] },
  ],
  'Cloud & Security': [
    { name: 'Vercel', description: 'Zero-Config Global Edge Deployment', logos: ['/images/technologies/vercel.svg'] },
    { name: 'AWS & GCP', description: 'Resilient Multi-Region Cloud', logos: ['/images/technologies/aws.svg', '/images/technologies/gcp.svg'] },
    { name: 'Microsoft Azure', description: 'Enterprise Cloud Workloads & AD', logos: ['/images/technologies/azure.svg'] },
    { name: 'Docker', description: 'Portable Containerized Builds', logos: ['/images/technologies/docker.svg'] },
    { name: 'GitHub Actions', description: 'Automated CI/CD & Test Pipelines', logos: ['/images/technologies/githubactions.svg'] },
    { name: 'Cloudflare', description: 'Edge DNS, Turnstile & DDoS Shield', logos: ['/images/technologies/cloudflare.svg'] },
    { name: 'Linux & Nginx', description: 'Hardened Reverse Proxy & Runtime', logos: ['/images/technologies/linux.svg', '/images/technologies/nginx.svg'] },
    { name: 'OWASP & RBAC', description: 'Zero-Trust Access & Audit Logging', logos: [] },
  ],
  'AI, Data & Analytics': [
    { name: 'Google Analytics & GTM', description: 'GA4 Funnel & Conversion Tracking', logos: ['/images/technologies/google.svg'] },
    { name: 'LLMs & RAG Search', description: 'Permission-Aware AI Assistants', logos: [] },
    { name: 'Razorpay & Stripe', description: 'Verified Payment Webhooks', logos: [] },
    { name: 'Automated Testing', description: 'Vitest Financial & E2E Suites', logos: [] },
  ],
};

export const VERIFIED_FAQS = [
  {
    question: 'Which software development services do you provide?',
    answer: 'Unbroken Technologies provides CRM, HRMS, ERP, Website Development, Mobile App Development, Cloud Solutions, API Integration, and AI & Automation services across West Bengal and worldwide.',
  },
  {
    question: 'Do you provide CRM Software?',
    answer: 'Yes. We build custom CRM software for businesses covering lead capture, follow-up reminders, quotations, and customer ledgers.',
  },
  {
    question: 'Do you develop Mobile Apps?',
    answer: 'Yes. Both Android and iOS applications are available using cross-platform or native engineering approaches.',
  },
  {
    question: 'What are your standard quotation validity and payment milestones?',
    answer: 'Standard quotations are valid for 7 days, initial builds typically target 45 days depending on scope, and milestone billing follows 50% advance, 30% second milestone, and 20% final delivery (all adjustable per project).',
  },
  {
    question: 'Where is Unbroken Technologies located?',
    answer: `Our Corporate Office is at ${BRAND.corporateOffice} and our Registered Office is at ${BRAND.registeredAddress}. We serve clients across West Bengal, India, and worldwide.`,
  },
  {
    question: 'Can your ERP, HRMS, or billing software be customized for our workflow?',
    answer:
      'Yes. Every Unbroken Technologies software platform—including ERP, CRM, HRMS, Payroll, Inventory, and POS Billing—can be tailored to match your approval flows, GST/non-GST tax rules, role permissions, and reporting formats.',
  },
  {
    question: 'How do you handle data security, role permissions, and backups?',
    answer:
      'We implement role-based access control (RBAC), PostgreSQL Row Level Security (RLS), private storage with time-limited signed URLs for financial documents, audit logs, and structured backup procedures.',
  },
  {
    question: 'Do we receive documentation, training, and full system handover?',
    answer:
      'Yes. Every completed engagement includes system documentation, team onboarding sessions, administrative handover, and ongoing technical support options.',
  },
  {
    question: 'Do your websites include technical SEO, mobile responsiveness, and analytics?',
    answer:
      'Yes. Corporate websites and portals are built with responsive mobile-first layouts, clean URLs, Open Graph and Schema.org metadata, dynamic XML sitemaps, and optional GA4 or GTM integration.',
  },
  {
    question: 'Do you offer ongoing maintenance and post-launch support?',
    answer:
      'Yes. We provide structured post-launch maintenance covering uptime monitoring, security updates, cloud support, and iterative feature enhancements.',
  },
];

export interface VerifiedBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readingTime: number;
  coverImageUrl?: string | null;
  authorName?: string;
  authorRole?: string;
  metaTitle?: string;
  metaDescription?: string;
  tags?: string[];
  keyTakeaways?: string[];
  relatedServiceSlugs?: string[];
  relatedProductSlugs?: string[];
  faqs?: { question: string; answer: string }[];
  contentHtml: string;
}

export const VERIFIED_BLOG_POSTS: VerifiedBlogPost[] = [
  {
    slug: 'erp-vs-crm',
    title: 'ERP vs CRM: Which Enterprise System Should Your Business Prioritize First?',
    excerpt: 'Understand the operational differences between ERP and CRM software, how they complement each other, and how growing companies plan phased adoption.',
    category: 'Enterprise ERP & CRM',
    publishedAt: '2026-07-10',
    readingTime: 6,
    authorName: 'Unbroken Editorial Team',
    authorRole: 'Enterprise Architecture',
    metaTitle: 'ERP vs CRM: Choosing the Right Enterprise System | Unbroken Technologies',
    metaDescription: 'Compare ERP vs CRM software and learn how growing Indian and global businesses unify sales pipelines, quotations, invoicing, inventory, and operations.',
    tags: ['ERP Software', 'CRM Software', 'Digital Transformation', 'GST Invoicing', 'Business Automation'],
    keyTakeaways: [
      'CRM optimizes front-office lead capture, follow-ups, quotation pipelines, and customer communication.',
      'ERP connects back-office execution: GST invoicing, inventory stock, purchasing, projects, expenses, and financial ledgers.',
      'Linking accepted CRM quotations directly into atomic ERP invoices removes manual re-entry and billing errors.',
    ],
    relatedServiceSlugs: ['erp-development', 'crm-development', 'custom-software'],
    relatedProductSlugs: ['enterprise-resource-planning-software', 'customer-relationship-management-software'],
    faqs: [
      {
        question: 'Can a single unified platform handle both CRM and ERP workflows?',
        answer: 'Yes. Unbroken Technologies designs single-company operational suites where website leads convert into customers, quotations turn directly into GST/non-GST invoices, and payments update customer ledgers automatically.',
      },
      {
        question: 'Should a growing SME deploy CRM or ERP first?',
        answer: 'Prioritize CRM if enquiry follow-up leakage and slow quotation turnaround limit revenue; prioritize ERP if billing, stock discrepancies, and overdue receivables tracking consume daily operations.',
      },
    ],
    contentHtml: `
      <h2>Understanding CRM and ERP in Growing Businesses</h2>
      <p>As companies move past early spreadsheets, leadership frequently faces a pivotal software decision: should we invest first in a <strong>Customer Relationship Management (CRM)</strong> platform or an <strong>Enterprise Resource Planning (ERP)</strong> system? Although both systems store customer details, they govern fundamentally different stages of business execution.</p>
      <p>A <strong>CRM</strong> focuses on everything leading up to and nurturing customer acquisition—capturing website enquiries, tracking UTM sources, scheduling follow-up calls, preparing detailed quotations, and monitoring pipeline conversion. By contrast, an <strong>ERP</strong> governs operational and financial execution after an order is confirmed—generating sequential invoices, managing HSN/SAC tax rules, controlling warehouse inventory, logging expenses, tracking project milestones, and reconciling payments.</p>

      <h3>What Problems Does a Dedicated CRM Solve?</h3>
      <ul>
        <li><strong>Lead Leakage Across Channels:</strong> Centralizes enquiries from website contact forms, quote requests, demo bookings, WhatsApp, and referrals into one searchable pipeline.</li>
        <li><strong>Slow Quotation Turnaround:</strong> Lets sales teams pick saved items from a service master, apply milestone schedules (such as 50% advance, 30% second milestone, 20% final), and send branded A4 PDFs rapidly.</li>
        <li><strong>Missed Follow-Ups:</strong> Assigns clear ownership, priority levels, activity timelines, and reminder schedules to every prospect.</li>
      </ul>

      <h3>What Problems Does an ERP Solve?</h3>
      <ul>
        <li><strong>Billing &amp; Statutory Accuracy:</strong> Ensures issued invoices receive atomic financial-year numbers and preserve tax snapshots without silent edits.</li>
        <li><strong>Receivables &amp; Outstanding Visibility:</strong> Tracks partial payments, advance allocations, credit notes, and invoice ageing buckets (Not Due through 90+ Days).</li>
        <li><strong>Multi-Department Coordination:</strong> Connects sales orders directly to project tasks, inventory stock alerts, vendor expenses, and role-based executive dashboards.</li>
      </ul>

      <h2>Why Integrating Quotation-to-Invoice Workflows Matters</h2>
      <p>The highest operational ROI happens when CRM and ERP share one normalized PostgreSQL foundation. Instead of copying line items manually from an accepted proposal into accounting software, one-click <strong>quotation-to-invoice conversion</strong> copies customer addresses, pricing, discounts, and milestone percentages idempotently while preventing duplicate over-billing.</p>

      <h2>Phased Adoption Checklist for Indian Enterprises</h2>
      <p>Before selecting software, audit where delays hurt cashflow most today: lost prospects (start with CRM) or billing, tax, and inventory reconciliation bottlenecks (start with ERP). Even better, adopt a modular single-company platform without per-user SaaS subscription fees so your team can activate CRM first and layer full ERP, HR, and project reporting cleanly on the same database.</p>
    `,
  },
  {
    slug: 'building-scalable-react-applications',
    title: 'Architecting High-Performance Next.js & React Applications for Enterprise Teams',
    excerpt: 'Key architectural patterns—Server Components, strict TypeScript boundaries, decimal-safe math, and edge caching—that keep enterprise web apps fast.',
    category: 'Software Engineering',
    publishedAt: '2026-01-20',
    readingTime: 7,
    authorName: 'Unbroken Editorial Team',
    authorRole: 'Full-Stack Engineering',
    metaTitle: 'Building Scalable React & Next.js Applications | Unbroken Technologies',
    metaDescription: 'Practical enterprise patterns for Next.js App Router, React Server Components, Core Web Vitals optimization, RBAC enforcement, and transactional integrity.',
    tags: ['Next.js', 'React', 'TypeScript', 'Core Web Vitals', 'Enterprise Architecture'],
    keyTakeaways: [
      'Use React Server Components on public pages to keep admin charting and PDF libraries completely out of marketing bundles.',
      'Recompute every invoice line item, tax split, and rounding total server-side using integer/decimal-safe arithmetic.',
      'Enforce role-based permissions simultaneously in Next.js middleware, Server Actions, API routes, and PostgreSQL RLS policies.',
    ],
    relatedServiceSlugs: ['web-development', 'custom-software', 'enterprise-software'],
    relatedProductSlugs: ['enterprise-resource-planning-software', 'customer-relationship-management-software'],
    faqs: [
      {
        question: 'How does Next.js App Router improve SEO and PageSpeed Insights?',
        answer: 'Public pages render complete semantic HTML on the server with zero client-side data fetching waterfalls, minimal JavaScript hydration, optimized WebP/AVIF assets, and built-in metadata APIs.',
      },
      {
        question: 'Why should financial math never rely solely on client-side JavaScript?',
        answer: 'IEEE-754 floating-point math can introduce rounding drift in GST splits and discounts, and client payloads can be tampered with—so authoritative totals must always be recalculated on the server and database.',
      },
    ],
    contentHtml: `
      <h2>Server-First Rendering &amp; Bundle Discipline</h2>
      <p>Modern corporate platforms often serve two very different audiences in one codebase: prospective buyers browsing public marketing pages, and internal staff managing heavy dashboards, tables, charts, and PDF exports. Without strict bundle separation, public visitors end up downloading hundreds of kilobytes of admin JavaScript—hurting <strong>Largest Contentful Paint (LCP)</strong> and <strong>Total Blocking Time (TBT)</strong>.</p>
      <p>By defaulting public routes to <strong>React Server Components</strong> inside Next.js App Router and isolating client-heavy libraries (such as Recharts, TanStack Table, and React PDF) strictly to authenticated admin routes and Node.js API handlers, corporate pages remain under sub-second interaction thresholds while scoring 95+ on PageSpeed Insights.</p>

      <h3>Core Performance Rules We Follow</h3>
      <ul>
        <li><strong>Local Variable Fonts &amp; Static SVG Marks:</strong> Preload fonts via <code>next/font/local</code> and serve crisp technology SVGs locally to eliminate external render-blocking requests and layout shifts (CLS &lt; 0.1).</li>
        <li><strong>Scoped Dynamic Imports:</strong> Load rich charts and rich-text editors only when authenticated staff open those specific views.</li>
        <li><strong>Clean Cache Revalidation:</strong> Pair fast CMS reads with explicit path revalidation whenever content or SEO metadata updates in admin.</li>
      </ul>

      <h2>Transactional Data Integrity &amp; Security Boundaries</h2>
      <p>In business software, visual polish means nothing if numbers drift or authorization can be bypassed. Every production mutation in a TypeScript + PostgreSQL stack should follow defense-in-depth:</p>
      <ul>
        <li><strong>Zod Input Validation:</strong> Parse and constrain all request payloads strictly on the server before database writes.</li>
        <li><strong>Decimal-Safe Monetary Arithmetic:</strong> Represent currency calculations cleanly without raw floating-point inaccuracies, preserving tax-inclusive, tax-exclusive, CGST/SGST, and IGST breakdowns.</li>
        <li><strong>Multi-Layer RBAC:</strong> Enforce permissions in UI navigation, Server Actions, API Route Handlers, and database Row Level Security (RLS).</li>
      </ul>

      <h2>Long-Term Maintainability</h2>
      <p>Shared validation schemas, centralized brand configuration, version-controlled SQL migrations, and automated Vitest financial test suites allow engineering teams to ship new modules rapidly without breaking issued invoices, ledgers, or SEO routes.</p>
    `,
  },
  {
    slug: 'cloud-migration-strategies-2024',
    title: 'Practical Cloud Migration Strategies for Growing Businesses',
    excerpt: 'How to evaluate workloads, plan database cutovers, establish backup verification, and control cloud operating costs.',
    category: 'AI & Cloud',
    publishedAt: '2026-01-20',
    readingTime: 6,
    authorName: 'Unbroken Editorial Team',
    authorRole: 'Cloud & DevOps',
    metaTitle: 'Practical Cloud Migration Strategies | Unbroken Technologies',
    metaDescription: 'Plan secure, cost-effective cloud migrations with workload audits, relational database cutovers, private object storage, and tested backup recovery runbooks.',
    tags: ['Cloud Migration', 'AWS & Vercel', 'PostgreSQL', 'Backup & Recovery', 'DevOps'],
    keyTakeaways: [
      'Map application dependencies, database constraints, storage buckets, and recovery objectives before choosing infrastructure.',
      'Rehearse schema migrations and data cutovers in an isolated staging project prior to production switchover.',
      'Protect confidential PDFs, payment proofs, and resumes inside private storage buckets accessed only via signed time-limited URLs.',
    ],
    relatedServiceSlugs: ['cloud-solutions', 'devops-cicd', 'software-maintenance'],
    relatedProductSlugs: ['enterprise-resource-planning-software', 'inventory-management-software'],
    faqs: [
      {
        question: 'Can we migrate off legacy always-on servers to serverless cloud hosting?',
        answer: 'Yes. Separating stateless Next.js frontend/API workloads onto serverless edge platforms while keeping transactional state in managed PostgreSQL reduces idle infrastructure overhead.',
      },
      {
        question: 'How do you keep private financial documents safe in cloud storage?',
        answer: 'Finalized invoices, quotations, receipts, and expense attachments live in private buckets with strict storage policies and short-lived signed download links instead of permanent public URLs.',
      },
    ],
    contentHtml: `
      <h2>Start With a Complete Workload &amp; Dependency Inventory</h2>
      <p>Successful cloud migrations begin long before provisioning servers. Growing organizations often accumulate legacy desktop billing tools, scattered file shares, and ad-hoc databases. Lifting fragile setups directly into expensive always-on virtual machines rarely improves reliability or cost.</p>
      <p>Instead, start by documenting four foundations: relational data workflows, unstructured file attachments (PDFs, images, resumes), scheduled background jobs (overdue invoice checks, email retries), and compliance/access boundaries.</p>

      <h3>Key Architectural Choices During Migration</h3>
      <ul>
        <li><strong>Managed PostgreSQL With Versioned Migrations:</strong> Keep schemas, functions, indexes, and Row Level Security policies in clean, repeatable SQL migrations rather than manual dashboard edits.</li>
        <li><strong>Separate Public Media From Private Business Files:</strong> Serve brand imagery and brochures from CDN-backed public buckets, while locking quotations, invoices, customer KYC files, and payment proofs inside private buckets using short-lived signed URLs.</li>
        <li><strong>Serverless Runtimes &amp; Durable Job Queues:</strong> Replace fragile background daemons with database-backed job tables and authenticated serverless cron triggers.</li>
      </ul>

      <h2>Cutover Rehearsals, Rollback &amp; Backup Governance</h2>
      <p>Never treat production cutover as the first test of a migration script. Rehearse schema transitions, storage policy checks, and environment variable validation on a clean independent project first. Maintain automated daily snapshots alongside exportable JSON/CSV backups and documented restore steps so leadership retains full control over business continuity.</p>

      <h2>Controlling Ongoing Cloud Costs</h2>
      <p>By pairing pay-as-you-scale serverless Next.js hosting with properly indexed PostgreSQL queries and minimal idle compute, SMEs gain enterprise availability and global edge performance without unpredictable fixed VPS maintenance overhead.</p>
    `,
  },
];

export interface VerifiedCityPage {
  slug: string;
  city: string;
  region: string;
  title: string;
  description: string;
  primaryKeyword: string;
  localAreas: string[];
  localBusinessNeeds: string[];
  recommendedIndustries: string[];
  introParagraphs: string[];
  faqs: { question: string; answer: string }[];
}

export const VERIFIED_CITY_SLUGS: VerifiedCityPage[] = [
  {
    slug: 'software-company-kolkata',
    city: 'Kolkata',
    region: 'West Bengal',
    title: 'Software Development Company in Kolkata',
    description:
      'Custom software, ERP, CRM, web applications, and mobile apps from our Corporate Office in Globsyn Crystal Building, Salt Lake City, Kolkata.',
    primaryKeyword: 'Software Development Company in Kolkata',
    localAreas: ['Salt Lake Sector V', 'New Town (Rajarhat)', 'Park Street', 'Ballygunge', 'Dalhousie / BBD Bagh', 'Gariahat'],
    localBusinessNeeds: [
      'Multi-department ERP and GST-ready invoicing workflows',
      'Custom CRM pipelines with quotation-to-invoice automation',
      'High-speed corporate Next.js websites and customer portals',
      'Role-governed HRMS, payroll, and employee attendance tools',
    ],
    recommendedIndustries: ['finance', 'retail-ecommerce', 'healthcare', 'logistics'],
    introParagraphs: [
      'Operating from our Corporate Office at Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata (700091), Unbroken Technologies partners with enterprises, SMEs, and funded startups across Kolkata to replace manual spreadsheets with dependable custom software.',
      'Whether your organization requires an integrated ERP & CRM system, GST-compliant billing and customer ledger automation, or a high-converting corporate web platform, our engineering team delivers clean TypeScript, React, Next.js, and PostgreSQL solutions built for long-term ownership.',
    ],
    faqs: [
      {
        question: 'Where is Unbroken Technologies located in Kolkata?',
        answer: `Our Corporate Office is located at ${BRAND.corporateOffice}. Meetings can be scheduled in person or online via our consultation booking page.`,
      },
      {
        question: 'What software services do you provide for Kolkata businesses?',
        answer:
          'We engineer custom business software, ERP, CRM, HRMS, retail POS billing, corporate websites, e-commerce storefronts, Android/iOS mobile apps, and cloud integrations.',
      },
      {
        question: 'Do you charge recurring per-user SaaS fees for custom systems?',
        answer:
          'No. We specialize in single-company business software implementations where your organization owns its operational workspace and database without per-seat SaaS lock-in.',
      },
    ],
  },
  {
    slug: 'software-company-west-bengal',
    city: 'West Bengal',
    region: 'Eastern India',
    title: 'Software Development Company in West Bengal',
    description:
      'Serving businesses across Kolkata, Howrah, Siliguri, Durgapur, Asansol, Kharagpur, and Medinipur with custom software, ERP, CRM, and web systems.',
    primaryKeyword: 'Software Development Company in West Bengal',
    localAreas: ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Medinipur (W)', 'Kharagpur', 'Haldia'],
    localBusinessNeeds: [
      'Multi-branch accounting, billing, and outstanding receivables tracking',
      'Statewide distributor, warehouse, and retail inventory control',
      'Bilingual-ready customer portals and mobile field reporting apps',
      'Centralized HR, payroll, and branch project oversight',
    ],
    recommendedIndustries: ['manufacturing', 'finance', 'retail-ecommerce', 'education'],
    introParagraphs: [
      'With our Registered Office in Medinipur(W) and Corporate Office in Salt Lake City, Kolkata, Unbroken Technologies supports growing businesses across every commercial and industrial belt of West Bengal.',
      'Since 2015, we have helped regional manufacturers, agribusinesses, microfinance institutions, logistics firms, schools, and retailers modernize daily operations with decimal-safe financial systems, automated quotations, and reliable cloud web portals.',
    ],
    faqs: [
      {
        question: 'Which districts in West Bengal does Unbroken Technologies serve?',
        answer:
          'We actively support clients across Kolkata, Howrah, Paschim Medinipur, Purba Medinipur, Kharagpur, Siliguri, Durgapur, Asansol, and across India.',
      },
      {
        question: 'Can you build software tailored to Indian GST and non-GST billing rules?',
        answer:
          'Yes. Our invoicing engines support configurable GST registration settings, HSN/SAC codes, CGST/SGST/IGST calculations, Proforma invoices, and non-GST bills of supply.',
      },
      {
        question: 'How do we get a project quotation?',
        answer:
          'Submit your requirements through our Request a Quote page. Standard quotations include scope, milestone billing (50%/30%/20% configurable), and delivery timelines.',
      },
    ],
  },
  {
    slug: 'software-company-howrah',
    city: 'Howrah',
    region: 'West Bengal',
    title: 'Software Development Company in Howrah',
    description:
      'Custom ERP, inventory, and web software for manufacturing, foundry, trading, and logistics businesses in Howrah.',
    primaryKeyword: 'Software Development Company in Howrah',
    localAreas: ['Shibpur', 'Liluah', 'Sankrail Industrial Park', 'Kona Expressway', 'Domjur', 'Bally'],
    localBusinessNeeds: [
      'Factory raw-material stock, BOM tracking, and dispatch billing',
      'Wholesale trade customer ledgers and overdue payment alerts',
      'GST invoice generation, credit notes, and A4 PDF receipts',
      'B2B product catalog websites with direct WhatsApp & email enquiries',
    ],
    recommendedIndustries: ['manufacturing', 'logistics', 'retail-ecommerce', 'finance'],
    introParagraphs: [
      'Just across the river from our Salt Lake City engineering office, Howrah’s manufacturing units, engineering foundries, wholesalers, and logistics operators rely on fast, accurate operational software to eliminate stock leaks and billing delays.',
      'Unbroken Technologies delivers tailored ERP, inventory, customer ledger, and B2B portal solutions engineered around Howrah’s industrial supply chains—backed by clear training and on-call support.',
    ],
    faqs: [
      {
        question: 'Can our Howrah team meet your engineers in person?',
        answer:
          'Yes. Our Salt Lake City Corporate Office in Kolkata is easily accessible from Howrah for requirement workshops, UAT reviews, and onboarding sessions.',
      },
      {
        question: 'Do your ERP & billing tools handle partial payments and customer advances?',
        answer:
          'Yes. Multiple partial payments, advance allocations, automated outstanding balances, and customer ledger PDF statements are built in.',
      },
      {
        question: 'Can you replace our existing Excel stock & dispatch sheets?',
        answer:
          'Yes. We structure your item masters, supplier vendors, and warehouse stock movements into a centralized relational database with role-based permissions.',
      },
    ],
  },
  {
    slug: 'software-company-siliguri',
    city: 'Siliguri',
    region: 'North Bengal',
    title: 'Software Development Company in Siliguri',
    description:
      'Web, mobile, travel management, POS billing, and retail software solutions for North Bengal businesses in Siliguri.',
    primaryKeyword: 'Software Development Company in Siliguri',
    localAreas: ['Sevoke Road', 'Matigara', 'Hill Cart Road', 'Pradhan Nagar', 'Bagdogra Corridor', 'Khalpara'],
    localBusinessNeeds: [
      'B2B travel & tour itinerary quoting, booking, and vendor settlement',
      'Multi-counter retail POS billing and wholesale distribution control',
      'Fast SEO-optimized tourism, healthcare, and institutional websites',
      'Cross-border/regional trade enquiry CRM and lead tracking',
    ],
    recommendedIndustries: ['travel-tourism', 'retail-ecommerce', 'logistics', 'healthcare'],
    introParagraphs: [
      'As the commercial gateway to North Bengal, Dooars, Darjeeling, and the Northeast, Siliguri businesses in travel, retail trade, tea distribution, healthcare, and logistics need software that connects distributed branches cleanly.',
      'Unbroken Technologies provides Siliguri enterprises with travel management portals, retail POS & inventory software, custom CRM lead pipelines, and mobile apps designed for speed even on variable regional connections.',
    ],
    faqs: [
      {
        question: 'Do you provide Travel Management & Tour Booking Software in Siliguri?',
        answer:
          'Yes. Our travel software covers itinerary quoting, customer booking records, payment schedules, vendor settlements, and invoice/receipt generation.',
      },
      {
        question: 'How do you handle remote onboarding and support for Siliguri clients?',
        answer:
          'We run structured video discovery calls, shared staging previews, live remote training sessions, and dedicated SLA support via phone, email, and ticket tracking.',
      },
      {
        question: 'Can you build fast mobile-friendly websites to rank locally in North Bengal?',
        answer:
          'Yes. We build Next.js SSR websites with local Schema.org structured data, technical SEO metadata, and fast Core Web Vitals.',
      },
    ],
  },
  {
    slug: 'software-company-medinipur',
    city: 'Medinipur',
    region: 'Paschim Medinipur, West Bengal',
    title: 'Software Development Company in Medinipur',
    description:
      'Headquartered in Adalpur, Mohanpur, Medinipur(W) with full-stack custom software, school management, ERP, CRM, and website development services.',
    primaryKeyword: 'Software Development Company in Medinipur',
    localAreas: ['Mohanpur', 'Medinipur Town', 'Keranitola', 'Station Road', 'Belda', 'Paschim Medinipur'],
    localBusinessNeeds: [
      'School management software, student fees, and LMS portals',
      'Agribusiness, healthcare clinic, and retail billing automation',
      'Custom CRM and quotation workflows for regional service firms',
      'Official corporate websites with search visibility across Bengal',
    ],
    recommendedIndustries: ['education', 'healthcare', 'retail-ecommerce', 'finance'],
    introParagraphs: [
      `Unbroken Technologies maintains its Registered Office right in Paschim Medinipur (${BRAND.registeredAddress}), giving educational institutions, clinics, agribusinesses, and commercial enterprises in Medinipur direct access to an enterprise-grade software engineering partner.`,
      'From School Management & Learning Management Systems to POS retail billing, Hospital Management Software, and custom business websites, we deliver international software quality with responsive local support.',
    ],
    faqs: [
      {
        question: 'Where is Unbroken Technologies registered in Medinipur?',
        answer: `Our Registered Office is at ${BRAND.registeredAddress}.`,
      },
      {
        question: 'Do you provide School Management and LMS Software in Medinipur?',
        answer:
          'Yes. We offer School Management and LMS suites covering admissions, fee receipts, attendance, coursework, and parent/admin portals.',
      },
      {
        question: 'Can local retail stores and clinics adopt your billing software?',
        answer:
          'Yes. Both our Retail POS / Inventory Software and Hospital/Clinic Management Software can be tailored to single-location or multi-branch workflows.',
      },
    ],
  },
  {
    slug: 'software-company-asansol',
    city: 'Asansol',
    region: 'Paschim Bardhaman, West Bengal',
    title: 'Software Development Company in Asansol',
    description:
      'Custom software, HRMS, payroll, fleet tracking, and ERP platforms for industrial, mining-allied, and commercial teams in Asansol.',
    primaryKeyword: 'Software Development Company in Asansol',
    localAreas: ['Burnpur', 'Ushagram', 'Chittaranjan Corridor', 'Raniganj', 'Jamuria', 'Kulti'],
    localBusinessNeeds: [
      'HRMS, shift attendance, and payroll processing for industrial workforces',
      'Contractor billing, purchase tracking, and expense approvals',
      'Logistics fleet coordination and client dispatch portals',
      'Enterprise websites and B2B lead capture workflows',
    ],
    recommendedIndustries: ['manufacturing', 'logistics', 'finance', 'real-estate'],
    introParagraphs: [
      'As one of West Bengal’s major industrial and commercial centers, Asansol requires dependable software systems for workforce payroll, contractor billing, warehouse logistics, and real estate lead management.',
      'Unbroken Technologies delivers role-governed HRMS & Payroll systems, custom ERP suites, and API-integrated operational portals built on PostgreSQL and Next.js for dependable long-term execution.',
    ],
    faqs: [
      {
        question: 'Can your HRMS & Payroll software handle industrial employee roles?',
        answer:
          'Yes. Our HRMS module tracks departments, employee designations, attendance, salary structures, expense approvals, and role-based permissions.',
      },
      {
        question: 'Do you support migration from legacy desktop accounting/billing tools?',
        answer:
          'Yes. We plan clean master data imports (customers, items, opening balances) and validate totals before live cutover.',
      },
      {
        question: 'What is the typical timeline to launch a custom business portal?',
        answer:
          'Focused business portals and standard configurations typically target 30–45 days depending on scope and custom integrations.',
      },
    ],
  },
  {
    slug: 'software-company-durgapur',
    city: 'Durgapur',
    region: 'Paschim Bardhaman, West Bengal',
    title: 'Software Development Company in Durgapur',
    description:
      'Industrial ERP, education portals, real estate CRM, and custom web engineering services in Durgapur.',
    primaryKeyword: 'Software Development Company in Durgapur',
    localAreas: ['City Centre', 'Bidhannagar', 'Benachity', 'Muchipara', 'Steel Township', 'Andal Corridor'],
    localBusinessNeeds: [
      'Manufacturing ERP for procurement, inventory, and sales invoicing',
      'College, coaching, and technical institute LMS & fee portals',
      'Real estate project inquiry CRM and milestone billing schedules',
      'Custom dashboards for expense tracking and receivables',
    ],
    recommendedIndustries: ['manufacturing', 'education', 'real-estate', 'healthcare'],
    introParagraphs: [
      'Known as the industrial and educational hub of South Bengal, Durgapur hosts steel-allied manufacturers, engineering colleges, hospitals, and growing real estate developments that benefit from structured digital automation.',
      'Unbroken Technologies builds scalable ERP, CRM, LMS, and hospital management platforms for Durgapur organizations seeking reliable software without recurring multi-tenant SaaS constraints.',
    ],
    faqs: [
      {
        question: 'Do you build software for educational institutes in Durgapur?',
        answer:
          'Yes. We offer both School/Campus Management Software and Learning Management Systems (LMS) customizable to college and training center workflows.',
      },
      {
        question: 'Can your CRM manage real estate or industrial B2B follow-ups?',
        answer:
          'Yes. Leads captured from website forms or ad campaigns flow into CRM pipelines with follow-up reminders, quotation generation, and milestone payment schedules.',
      },
      {
        question: 'Is all financial reporting backed by audit logs?',
        answer:
          'Yes. Quotations, issued invoices, payment receipts, reversals, and credit notes maintain full user attribution and audit history.',
      },
    ],
  },
  {
    slug: 'software-company-kharagpur',
    city: 'Kharagpur',
    region: 'Paschim Medinipur, West Bengal',
    title: 'Software Development Company in Kharagpur',
    description:
      'Custom software, web apps, POS billing, education portals, and cloud engineering services in Kharagpur.',
    primaryKeyword: 'Software Development Company in Kharagpur',
    localAreas: ['IIT Kharagpur / Hijli Corridor', 'Malancha', 'Inda', 'Gole Bazar', 'Kharagpur Industrial Growth Centre'],
    localBusinessNeeds: [
      'High-performance Next.js web applications and EdTech/LMS platforms',
      'Retail POS billing, pharmacy/store inventory, and GST invoicing',
      'Industrial supply-chain portals and vendor management dashboards',
      'Cloud deployment, API integrations, and AI workflow automation',
    ],
    recommendedIndustries: ['education', 'manufacturing', 'retail-ecommerce', 'logistics'],
    introParagraphs: [
      'Located close to our Medinipur Registered Office and connected directly to Kolkata, Kharagpur combines major rail-industrial commerce, retail hubs, and technical entrepreneurship around the IIT Kharagpur corridor.',
      'Unbroken Technologies partners with Kharagpur startups, institutes, and commercial enterprises to deliver custom software, modern React/Next.js web apps, POS billing suites, and cloud-hosted APIs.',
    ],
    faqs: [
      {
        question: 'Do you support EdTech startups and institutes around Kharagpur?',
        answer:
          'Yes. We build custom web apps, Learning Management Systems, student portals, and mobile companions using React, Next.js, Flutter, and PostgreSQL.',
      },
      {
        question: 'Can you provide on-site or hybrid workshops near Kharagpur?',
        answer:
          'Yes. Proximity to our Medinipur(W) and Kolkata offices allows convenient coordination for project kickoff and training.',
      },
      {
        question: 'What support is included after software deployment?',
        answer:
          'We provide documentation handover, staff onboarding, and optional maintenance plans covering updates, backups, and feature enhancements.',
      },
    ],
  },
];

const TECH_LOGO_MAP: Record<string, string> = {
  nextjs: '/images/technologies/nextjs.svg',
  'next.js': '/images/technologies/nextjs.svg',
  'next.js ssr': '/images/technologies/nextjs.svg',
  react: '/images/technologies/react.svg',
  'react native': '/images/technologies/react.svg',
  typescript: '/images/technologies/typescript.svg',
  javascript: '/images/technologies/javascript.svg',
  html5: '/images/technologies/html5.svg',
  css3: '/images/technologies/css3.svg',
  vite: '/images/technologies/vitejs.svg',
  figma: '/images/technologies/figma.svg',
  'tailwind css': '/images/technologies/tailwindcss.svg',
  tailwindcss: '/images/technologies/tailwindcss.svg',
  'node.js': '/images/technologies/nodejs.svg',
  nodejs: '/images/technologies/nodejs.svg',
  nestjs: '/images/technologies/nestjs.svg',
  express: '/images/technologies/express.svg',
  'express.js': '/images/technologies/express.svg',
  expressjs: '/images/technologies/express.svg',
  python: '/images/technologies/python.svg',
  graphql: '/images/technologies/graphql.svg',
  prisma: '/images/technologies/prisma.svg',
  redis: '/images/technologies/redis.svg',
  postgresql: '/images/technologies/postgresql.svg',
  mongodb: '/images/technologies/mongodb.svg',
  mysql: '/images/technologies/mysql.svg',
  supabase: '/images/technologies/supabase.svg',
  flutter: '/images/technologies/flutter.svg',
  dart: '/images/technologies/dart.svg',
  android: '/images/technologies/android.svg',
  swift: '/images/technologies/swift.svg',
  kotlin: '/images/technologies/kotlin.svg',
  ios: '/images/technologies/apple.svg',
  firebase: '/images/technologies/firebase.svg',
  vercel: '/images/technologies/vercel.svg',
  aws: '/images/technologies/aws.svg',
  'google cloud': '/images/technologies/gcp.svg',
  gcp: '/images/technologies/gcp.svg',
  'microsoft azure': '/images/technologies/azure.svg',
  azure: '/images/technologies/azure.svg',
  docker: '/images/technologies/docker.svg',
  'github actions': '/images/technologies/githubactions.svg',
  cloudflare: '/images/technologies/cloudflare.svg',
  linux: '/images/technologies/linux.svg',
  nginx: '/images/technologies/nginx.svg',
  ga4: '/images/technologies/google.svg',
  'google tag manager': '/images/technologies/google.svg',
  'google ads': '/images/technologies/google.svg',
  'google search console': '/images/technologies/google.svg',
};

export function getTechLogoPath(name: string): string | null {
  return TECH_LOGO_MAP[name.trim().toLowerCase()] || null;
}
