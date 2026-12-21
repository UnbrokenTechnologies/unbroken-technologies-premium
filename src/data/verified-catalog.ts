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
  liveUrl?: string;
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
    slug: 'smart-aquarium-flower-decoration',
    title: 'Smart Aquarium & Flower Decoration — E-Commerce, Logo & Admin',
    subtitle: 'Brand logo identity, online store & integrated admin panel',
    clientName: 'Smart Aquariums and Flowers',
    clientLogoUrl: '/images/clients/smart-aquarium-flower.webp',
    coverImageUrl: '/images/projects/smart-aquarium-flower-decoration.jpg',
    liveUrl: 'https://www.smart-aquarium-flower.in/',
    industry: 'Retail & E-Commerce',
    serviceCategory: 'Branding, E-Commerce & Admin Panel',
    summary:
      'Complete brand identity and logo creation alongside a responsive e-commerce storefront and integrated admin panel for custom aquarium designs, aquascaping, event flower decoration, and online order fulfillment.',
    challenge:
      'Smart Aquariums and Flowers needed a memorable visual identity plus an all-in-one digital storefront where Ramnagar and West Bengal customers could browse custom aquarium installations and wedding floral arrangements, place orders online, and let staff manage catalogs and fulfillment from an admin panel.',
    solution:
      'Designed the custom brand logo, engineered a fast React, TypeScript, and Tailwind CSS e-commerce platform with category browsing, product pages, cart/checkout, wishlist, order tracking, and built a Supabase PostgreSQL-backed admin panel for catalog, orders, blogs, and SEO management.',
    architectureOverview:
      'Full-stack React + TypeScript storefront connected to Supabase PostgreSQL for product inventory, authenticated customer accounts/wishlists, order lifecycle tracking, blog publishing, and role-protected admin panel management.',
    deliverables: [
      'Custom brand logo design and digital brand identity',
      'E-commerce storefront for Aquarium designs & Event Flower decoration',
      'Shopping cart, checkout flow, customer dashboard & order tracking',
      'Admin panel for products, orders, blog publishing & SEO metadata',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Vite'],
    metaTitle: 'Smart Aquarium & Flower Decoration — Logo, E-Commerce & Admin Panel Case Study',
    metaDescription:
      'How Unbroken Technologies designed the brand logo and engineered the custom e-commerce site and admin panel for Smart Aquariums and Flowers (smart-aquarium-flower.in).',
    faqs: [
      {
        question: 'What did Unbroken Technologies deliver for Smart Aquarium & Flower Decoration?',
        answer:
          'We delivered the end-to-end digital launch: original brand logo design, custom responsive e-commerce storefront, customer order/wishlist dashboard, and integrated admin panel.',
      },
      {
        question: 'Can store staff update products, categories, and floral packages independently?',
        answer:
          'Yes. The integrated admin panel enables store administrators to add products, adjust stock and pricing, publish blog guides, and track customer orders in real time.',
      },
    ],
    isFeatured: true,
  },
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
    coverImageUrl: '/images/projects/retailpro-pos.webp',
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
    coverImageUrl: '/images/projects/finflow-dashboard.webp',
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
    title: 'Bandhu Micro Service Foundation — Microfinance Loan & Collection Management System',
    subtitle: 'Microfinance Website, Admin Panel, Customer, Employee & Field Collection Officer Portals',
    clientName: 'Bandhu Micro Service Foundation',
    clientLogoUrl: '/images/clients/bandhu.png',
    industry: 'Finance & Fintech',
    serviceCategory: 'Microfinance Website & Multi-Panel ERP',
    summary:
      'End-to-end microfinance lending website and 5-portal operations suite engineered with Laravel, PHP, MySQL, Bootstrap, SMS Gateway, and Payment Gateway integration for Bandhu Micro Service Foundation — powering Personal Loans, Shop Loans, Group Loans, Daily Loans, Deposit Schemes, EMI calculation, and field recovery.',
    challenge:
      'Bandhu Micro Service Foundation needed to replace paper passbooks and manual branch registers with a unified digital microfinance software platform supporting online loan applications, EMI transparency, deposit tracking, customer self-service, and real-time field collection officer reconciliation.',
    solution:
      'Developed a Laravel and MySQL microfinance platform spanning five dedicated interfaces — Public Website, Admin Panel, Customer Panel, Employee Panel, and Field & Collection Officer Panel — featuring an interactive EMI calculator, online loan application and status tracking, automated SMS Gateway alerts, and Payment Gateway EMI collection.',
    architectureOverview:
      'Built on a modular PHP/Laravel MVC backend and relational MySQL ledger database styled with HTML5, CSS3, and Bootstrap, featuring role-based portal authentication for admins, employees, field & collection officers, and customers alongside transactional SMS Gateway notifications and Payment Gateway checkout.',
    deliverables: [
      'SEO-optimized Microfinance Website covering Personal, Shop, Group & Daily Loans plus Savings, Recurring Deposit, Monthly Income & Monthly Profit Schemes',
      'Interactive EMI Calculator, Online Loan Application workflow, and Real-Time Application Tracking system',
      'Admin Panel & Employee Panel for branch management, loan approvals, interest schedules, and financial audit reporting',
      'Customer Panel for viewing active loans, repayment schedules, deposit accounts, and online payment history',
      'Field & Collection Officer Panel for doorstep daily collection logging, member follow-ups, and supervisor verification',
      'SMS Gateway alerts (application status, EMI reminders & collection receipts) and Payment Gateway integration for online repayments',
    ],
    techStack: ['Laravel', 'PHP', 'MySQL', 'Bootstrap', 'HTML5', 'CSS3', 'SMS Gateway', 'Payment Gateway'],
    coverImageUrl: '/images/projects/bandhu-powering-microfinance-operations-with-comprehensive-solutions.webp',
    liveUrl: 'https://www.bandhuonline.in/',
    metaTitle: 'Bandhu Micro Service Foundation | Microfinance Software & Portal Case Study — Unbroken Technologies',
    metaDescription:
      'Custom Laravel microfinance loan website, Admin, Customer, Employee & Field Collection Officer panels with EMI calculator, SMS & Payment Gateway built for Bandhu Micro Service Foundation.',
    faqs: [
      {
        question: 'Which portals were built for Bandhu Micro Service Foundation?',
        answer:
          'We engineered five integrated portals: the public microfinance website, Admin Panel, Customer Panel, Employee Panel, and a dedicated Field & Collection Officer Panel for daily and group loan collections.',
      },
      {
        question: 'What loan and deposit services are supported on bandhuonline.in?',
        answer:
          'The platform manages Personal Loans, Shop Loans, Group Loans, and Daily Loans alongside Recurring Deposit, Monthly Income Scheme, Monthly Profit Scheme, and Savings accounts with an interactive EMI calculator and application tracker.',
      },
      {
        question: 'How do SMS Gateway and Payment Gateway integrations help microfinance operations?',
        answer:
          'The SMS Gateway automates application updates, EMI reminders, and collection confirmations, while the Payment Gateway supports digital installment collections synced with branch and customer ledgers.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'streamlined-exports-abhi-enterprise-digital-portal',
    title: 'Abhi Enterprise — Garments Manufacturing Brand Identity & Logo Design',
    subtitle: 'Custom corporate logo design & brand mark for a garments manufacturing company',
    clientName: 'Abhi Enterprise',
    clientLogoUrl: '/images/clients/abhi-enterprise.jpeg',
    industry: 'Garments & Apparel Manufacturing',
    serviceCategory: 'Branding & Logo Design',
    summary:
      'Custom corporate brand identity and logo design crafted for Abhi Enterprise, a garments manufacturing company — delivering a distinctive geometric emblem suited for woven garment labels, hang tags, packaging, and digital branding.',
    challenge:
      'Abhi Enterprise needed a memorable, high-contrast garments manufacturing brand logo capable of reproducing cleanly across apparel neck labels, hang tags, shipping cartons, invoices, and digital business profiles.',
    solution:
      'Designed a vibrant geometric triangle emblem paired with crisp ABHI ENTERPRISE wordmark typography in scalable print-ready and web-optimized formats tailored for apparel manufacturing and B2B visibility.',
    architectureOverview:
      'Created scalable master logo artwork alongside print-ready and digital RGB/WebP variants optimized for garment woven labels, embroidery, packaging stickers, letterheads, and online directories.',
    deliverables: [
      'Primary geometric emblem and ABHI ENTERPRISE brand wordmark',
      'Apparel-ready lockups for garment hang tags, woven labels, and carton packaging',
      'High-resolution print and web-optimized logo exports (JPEG, WebP, transparent assets)',
      'Consistent brand color palette guidelines for corporate stationery and digital profiles',
    ],
    techStack: ['Logo Design', 'Brand Identity', 'Figma', 'Vector Graphics'],
    coverImageUrl: '/images/projects/streamlined-exports-abhi-enterprise-digital-portal.webp',
    metaTitle: 'Abhi Enterprise Logo Design | Garments Manufacturing Branding — Unbroken Technologies',
    metaDescription:
      'Custom corporate logo design and apparel brand identity crafted by Unbroken Technologies for Abhi Enterprise, a garments manufacturing company.',
    faqs: [
      {
        question: 'What branding work did Unbroken Technologies deliver for Abhi Enterprise?',
        answer:
          'We designed the official Abhi Enterprise corporate logo and geometric emblem tailored for garments manufacturing labels, apparel hang tags, packaging, invoices, and digital business channels.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'sri-ganesh-enterprise-digital-transformation',
    title: 'Sri Ganesh Enterprise — Garments Manufacturing Brand Identity & Logo Design',
    subtitle: 'Custom SGE monogram & emblem design for a garments manufacturing company',
    clientName: 'Sri Ganesh Enterprise',
    clientLogoUrl: '/images/clients/sri-ganesh-enterprise.jpg',
    industry: 'Garments & Apparel Manufacturing',
    serviceCategory: 'Branding & Logo Design',
    summary:
      'Bespoke corporate monogram and brand emblem designed for Sri Ganesh Enterprise, a garments manufacturing company — uniting a stylized Ganesh icon, SGE initials, and bold lettering ready for apparel branding and wholesale packaging.',
    challenge:
      'Sri Ganesh Enterprise sought an authoritative, distinctive garments manufacturing brand mark that stands out on apparel boxes, stitched labels, wholesale catalogs, and corporate stationery.',
    solution:
      'Crafted the signature SGE circular crest featuring a stylized golden Ganesh emblem framed by an emerald arc and custom SRI GANESH ENTERPRISE typography balanced for packaging, fabric tags, and digital use.',
    architectureOverview:
      'Produced precision-balanced monogram geometry, high-contrast golden crest variants, embroidery/screen-print friendly adaptations, and web-ready brand logo exports.',
    deliverables: [
      'Custom SGE stylized Ganesh emblem and circular corporate crest',
      'Print-safe and embroidery-adaptable mark for garment labels and apparel packaging',
      'High-resolution digital and print logo assets (JPG, WebP)',
      'Typography lockup and color specification for B2B garments branding',
    ],
    techStack: ['Logo Design', 'Brand Identity', 'Figma', 'Vector Graphics'],
    coverImageUrl: '/images/projects/sri-ganesh-enterprise-digital-transformation.webp',
    metaTitle: 'Sri Ganesh Enterprise Logo Design | Garments Manufacturing Branding — Unbroken Technologies',
    metaDescription:
      'Custom SGE monogram and corporate logo design built by Unbroken Technologies for Sri Ganesh Enterprise, a garments manufacturing company.',
    faqs: [
      {
        question: 'What branding work was created for Sri Ganesh Enterprise?',
        answer:
          'Unbroken Technologies created the custom SGE stylized crest and SRI GANESH ENTERPRISE logo designed for garments manufacturing packaging, labels, invoices, and online brand visibility.',
      },
    ],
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
    coverImageUrl: '/images/projects/boma-agric-revolutionizing-agriculture-with-digital-insights.webp',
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
    coverImageUrl: '/images/projects/optimized-global-logistics-with-intelligent-tracking.webp',
    metaTitle: 'Intelligent Tracking Global Logistics Portal Case Study',
    metaDescription: 'Logistics service discovery and API-ready operational portal built for Intelligent Tracking Limited.',
    isFeatured: false,
  },
  {
    slug: 'rydon-shuttle-services-digitally',
    title: 'Rydon Shuttle Platform — Website, User & Driver Apps & Admin',
    subtitle: 'React Native User & Driver apps (Google Play), React web & Supabase admin panel',
    clientName: 'Rydon',
    clientLogoUrl: '/images/clients/rydon.png',
    coverImageUrl: '/images/projects/rydon-shuttle-services-digitally.webp',
    liveUrl: 'https://www.rydon.co.in/',
    industry: 'Travel & Mobility',
    serviceCategory: 'Mobile Apps, Web Platform & Admin Panel',
    summary:
      'Complete daily shuttle ecosystem for Rydon (available on Google Play Store as "Rydon") comprising the React public website (rydon.co.in), React Native User & Driver mobile apps, web admin panel, Supabase Auth & PostgreSQL database, Firebase notifications, and real-time shuttle tracking.',
    challenge:
      'Commuters and shuttle operators needed unified seat booking, monthly pass management, driver trip coordination, and live GPS tracking instead of fragmented manual scheduling.',
    solution:
      'Built a four-part ecosystem using React for the web storefront and admin panel, React Native for User & Driver mobile apps (published as "Rydon" on Google Play Store), Supabase PostgreSQL & Auth, Firebase push notifications, and real-time shuttle GPS tracking.',
    architectureOverview:
      'Centralized Supabase PostgreSQL & Supabase Auth backend synchronizing React web bookings and monthly passes, React Native User and Driver mobile apps, real-time GPS tracking telemetry, Razorpay payments, and Firebase Cloud Messaging alerts.',
    deliverables: [
      'Public React booking website, route explorer & monthly pass portal (rydon.co.in)',
      'React Native User Mobile App (published as "Rydon" on Google Play Store)',
      'React Native Driver Mobile App with live trip tracking & boarding verification',
      'React Web Admin Panel for fleet, routes, passes, bookings, Supabase Auth & Firebase alerts',
    ],
    techStack: ['React Native', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Firebase'],
    metaTitle: 'Rydon Shuttle Platform — Website, React Native Apps & Admin Panel Case Study',
    metaDescription:
      'Full-stack shuttle ecosystem built by Unbroken Technologies for Rydon (rydon.co.in): React website & admin panel, React Native User & Driver apps on Google Play Store, Supabase Auth/DB, Firebase notifications, and real-time tracking.',
    faqs: [
      {
        question: 'What platforms and technologies power the Rydon shuttle ecosystem?',
        answer:
          'We built the React web platform and admin panel alongside React Native User and Driver mobile apps, powered by Supabase Database, Supabase Auth, Firebase push notifications, and real-time GPS shuttle tracking.',
      },
      {
        question: 'Is the Rydon shuttle app available on Google Play Store?',
        answer:
          'Yes. The Rydon commuter shuttle mobile application is published on the Google Play Store under the name "Rydon".',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'qubrixa',
    title: 'Qubrixa – Online Quiz & Assessment Platform',
    subtitle: 'Timed examinations, real-time leaderboards & admin portal',
    clientName: 'Qubrixa',
    coverImageUrl: '/images/projects/qubrixa.webp',
    industry: 'Education & EdTech',
    serviceCategory: 'Web Application',
    summary:
      'Modern online quiz and assessment platform for educational institutions and training organizations with timed quizzes, instant scoring, leaderboards, and complete admin controls.',
    challenge:
      'Educational institutions and training centers needed a concurrent multi-user online examination platform with role-based access, instant grading, and fast mobile responsiveness.',
    solution:
      'Built a responsive React, TypeScript, and Tailwind CSS assessment portal backed by Supabase Auth, PostgreSQL, and TanStack Query with full quiz, question bank, timer, and analytics administration.',
    architectureOverview:
      'Engineered separated User and Admin portals using Supabase PostgreSQL Row Level Security (RLS), timed exam execution state, instant score computation, and real-time leaderboard queries.',
    deliverables: [
      'Timed examination player with instant scoring & leaderboards',
      'Category & question bank administration dashboard',
      'Supabase Auth role-based user and admin access control',
      'Responsive desktop, tablet, and mobile assessment UX',
    ],
    techStack: ['React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    metaTitle: 'Qubrixa Online Quiz & Assessment Platform Case Study',
    metaDescription:
      'Scalable EdTech quiz, examination, and leaderboard platform built by Unbroken Technologies using React, TypeScript, Supabase, PostgreSQL, and Tailwind CSS.',
    isFeatured: true,
  },
  {
    slug: 'zip-solutions',
    title: 'ZIP Solutions — Biometric Identity Website & Admin Panel',
    subtitle: 'Full website, biometric hardware/document catalog & CodeIgniter admin panel',
    clientName: 'ZIP Solutions Ltd.',
    clientLogoUrl: '/images/clients/zip-solutions.png',
    coverImageUrl: '/images/projects/zip-solutions-cover.jpg',
    liveUrl: 'https://zipsolutionsltd.com/',
    industry: 'Government & Security Tech',
    serviceCategory: 'Website & Admin Panel',
    summary:
      'Full enterprise website and integrated admin panel for ZIP Solutions Ltd. (zipsolutionsltd.com) showcasing biometric enrolment systems, ABIS/AFIS matching, biometric hardware, and secure ID documents/e-passports across Africa.',
    challenge:
      'ZIP Solutions required an authoritative multi-category enterprise website and easy-to-manage backend to showcase government ID, elections, banking e-KYC, biometric terminals, and secure ID documents alongside lead enquiry routing.',
    solution:
      'Built a full website and CodeIgniter MVC admin panel powered by PHP and MySQL—enabling dynamic management of biometric products, multi-sector solutions, secure documents, ISO certifications, and customer enquiries.',
    architectureOverview:
      'Clean MVC backend on PHP & CodeIgniter connected to a MySQL database, separating public catalog/solutions/documents rendering from authenticated administrative CRUD, enquiry tracking, and SEO metadata controls.',
    deliverables: [
      'Full enterprise website covering Solutions, Biometric Products & Secure Documents',
      'Custom PHP & CodeIgniter Admin Panel for catalog, content & enquiry management',
      'MySQL relational database for multi-category products and technical specs',
      'Responsive UI with ISO 9001 / 27001 / 14298 trust presentation and SEO routing',
    ],
    techStack: ['PHP', 'CodeIgniter', 'MySQL', 'JavaScript', 'HTML5', 'CSS3'],
    metaTitle: 'ZIP Solutions Website & CodeIgniter Admin Panel Case Study',
    metaDescription:
      'Full biometric identity website and CodeIgniter admin panel built by Unbroken Technologies for ZIP Solutions Ltd. (zipsolutionsltd.com) using PHP, CodeIgniter, and MySQL.',
    faqs: [
      {
        question: 'What was delivered for ZIP Solutions Ltd. (zipsolutionsltd.com)?',
        answer:
          'We built the full enterprise corporate website—spanning Biometric Solutions, Hardware Products, and Secure ID Documents—paired with a custom Admin Panel for managing catalog records and client enquiries.',
      },
      {
        question: 'Which backend stack powers the ZIP Solutions website and admin panel?',
        answer:
          'The platform was engineered with PHP, the CodeIgniter MVC framework, and a MySQL relational database alongside HTML5, CSS3, and JavaScript.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'intelligent-computing-group',
    title: 'Intelligent Computing Group AI Analytics',
    subtitle: 'AI-powered financial analytics and predictive insights platform',
    clientName: 'Intelligent Computing Group',
    clientLogoUrl: '/images/clients/intelligent-computing-group.jpg',
    industry: 'Finance & Fintech',
    serviceCategory: 'AI & Web Platform',
    summary:
      'AI-driven financial analytics platform combining predictive modeling, real-time data pipelines, and interactive visualizations to support data-driven investment analysis.',
    challenge:
      'Traditional manual analysis could not keep pace with high-volume financial datasets, news sentiment signals, and rapidly shifting market correlations.',
    solution:
      'Engineered an interactive React and D3.js analytics dashboard connected to AWS cloud infrastructure, Kafka/Flink streaming pipelines, and custom predictive ML models.',
    architectureOverview:
      'Modular analytics architecture separating real-time data ingestion, ML model inference on AWS SageMaker, secure API gateways, and interactive analyst dashboards.',
    deliverables: [
      'Interactive React & D3.js financial visualization workspace',
      'Scalable stream-ingestion pipeline and distributed lakehouse storage',
      'Predictive modeling and anomaly detection API endpoints',
      'Secure API layer integrating external market data feeds',
    ],
    techStack: ['React', 'Python', 'AWS', 'Node.js'],
    metaTitle: 'Intelligent Computing Group AI Analytics Case Study',
    metaDescription:
      'AI-driven financial analytics platform delivered by Unbroken Technologies with React, Python, streaming data pipelines, and AWS cloud infrastructure.',
    isFeatured: false,
  },
  {
    slug: 'algoradex-advanced-real-time-algorithmic-trading-platform',
    title: 'Algoradex Crypto Investment Platform & Member Portal',
    subtitle: 'Crypto investment website, USDT profit calculator, member portal & admin panel',
    clientName: 'Algoradex',
    clientLogoUrl: '/images/clients/algoradex.webp',
    coverImageUrl:
      '/images/projects/algoradex-advanced-real-time-algorithmic-trading-platform.webp',
    liveUrl: 'https://www.algoradex.com/',
    industry: 'Finance & Fintech',
    serviceCategory: 'Crypto Investment Platform',
    summary:
      'End-to-end crypto investment platform and digital portal engineered for Algoradex (algoradex.com)—featuring public USDT investment plan documentation, an interactive crypto profit/loss calculator, learning center, authenticated member investment portal, and admin panel.',
    challenge:
      'Algoradex needed a fast, search-indexed crypto investment website with educational USDT wallet safety & plan due-diligence guides, alongside a secure member investment portal (wallet balances, deposits, withdrawals, KYC, team referrals) and administrative oversight.',
    solution:
      'Built a scalable crypto investment web platform with React, TypeScript, Tailwind CSS, Supabase Auth & PostgreSQL, and Web3 wallet connectivity—integrating public SEO education pages, investor account dashboards, and centralized admin operations.',
    architectureOverview:
      'Designed with strict boundaries between public SEO content (/learn, /crypto-profit-calculator, /white-paper), authenticated investor portal workflows (/dashboard, /investment, /wallet, /deposit, /withdrawal, /kyc, /transactions), and role-protected /admin controls backed by Supabase PostgreSQL.',
    deliverables: [
      'SEO-structured crypto investment website, USDT profit calculator & learning center',
      'Authenticated member investment portal for plans, wallet, deposits & withdrawals',
      'KYC verification, referral team hierarchy, fund transfers & support desk workflows',
      'Admin operations panel for investment plans, user KYC approvals & transaction monitoring',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Vite'],
    metaTitle: 'Algoradex Crypto Investment Platform Development Case Study | Unbroken Technologies',
    metaDescription:
      'How Unbroken Technologies engineered the Algoradex crypto investment platform (algoradex.com) with SEO learning guides, USDT profit calculator, member investment portal, KYC, Web3 wallets, and admin panel.',
    faqs: [
      {
        question: 'What modules were engineered for the Algoradex crypto investment platform?',
        answer:
          'We built the public SEO website (investment plan documentation, USDT calculator, and learning center), the authenticated investor member portal (/dashboard, /investment, /wallet, /deposit, /withdrawal, /kyc), and the centralized /admin panel.',
      },
      {
        question: 'Which technologies power Algoradex security and investor workflows?',
        answer:
          'The platform runs on React, TypeScript, Tailwind CSS, Supabase Auth, and PostgreSQL alongside Web3 wallet connectivity for structured investor onboarding, KYC, and ledger operations.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'paisatracking-financial-mastery-on-the-go',
    title: 'PaisaTracking Personal Finance App & Portal',
    subtitle: 'Cross-platform daily income, expense & bill alert suite',
    clientName: 'PaisaTracking Financials Inc.',
    coverImageUrl: '/images/projects/paisatracking-financial-mastery-on-the-go.webp',
    industry: 'Finance & Fintech',
    serviceCategory: 'Mobile & Web',
    summary:
      'Cross-platform personal finance app for Android, iOS, and web offering daily income/expense tracking, visual budgeting insights, and proactive upcoming bill reminders.',
    challenge:
      'Users struggled with fragmented mobile/web apps, overly complex interfaces, and missed recurring bills due to missing proactive reminders.',
    solution:
      'Built unified React Native (iOS & Android) apps and a React web portal backed by Node.js, Express.js, PostgreSQL, Firebase Cloud Messaging, and AWS.',
    architectureOverview:
      'Unified REST API connecting React Native mobile clients and React web users to encrypted PostgreSQL financial records with scheduled FCM push notification triggers.',
    deliverables: [
      'Cross-platform iOS and Android apps built with React Native',
      'Complementary React web financial dashboard with visual charts',
      'Firebase Cloud Messaging (FCM) upcoming bill & budget alert engine',
      'Encrypted PostgreSQL storage on AWS infrastructure',
    ],
    techStack: ['React Native', 'React', 'Node.js', 'Express.js', 'PostgreSQL', 'Firebase'],
    metaTitle: 'PaisaTracking Personal Finance Mobile & Web Case Study',
    metaDescription:
      'Cross-platform income, expense, and smart bill notification suite built with React Native, React, Node.js, Express.js, PostgreSQL, and Firebase.',
    isFeatured: false,
  },
  {
    slug: 'coinforex-next-gen-cryptocurrency-trading-platform',
    title: 'CoinForex Crypto Investment Platform & Member Portal',
    subtitle: 'Crypto investment website, investor member panel & administrative control suite',
    clientName: 'CoinForex',
    clientLogoUrl: '/images/clients/coinforex.webp',
    coverImageUrl:
      '/images/projects/coinforex-next-gen-cryptocurrency-trading-platform.webp',
    industry: 'Finance & Fintech',
    serviceCategory: 'Crypto Investment Platform',
    summary:
      'Complete crypto investment platform engineered with PHP, Laravel, Bootstrap, HTML5, CSS3, and MySQL for CoinForex — combining a conversion-focused public crypto investment website, an authenticated member investment panel, and a centralized administrative operations panel.',
    challenge:
      'CoinForex needed an SEO-ready crypto investment corporate website paired with a secure, role-separated investor member portal and admin control panel capable of managing investment packages, crypto wallet deposits, payout ledgers, KYC verification, and referral tracking reliably on MySQL.',
    solution:
      'Engineered a full-stack Laravel and PHP web application styled with responsive Bootstrap UI and backed by transactional MySQL tables — delivering public crypto investment plan showcases, a self-service Member Panel for deposits, investments & withdrawals, and a comprehensive Admin Panel for plan configuration, KYC review, and payout approvals.',
    architectureOverview:
      'Built on PHP and Laravel MVC architecture with Bootstrap, HTML5, CSS3, and JavaScript frontend views connected to a normalized MySQL database, enforcing role-based access between public pages, the authenticated Member Investment Panel, and the Admin Panel with transaction-safe wallet ledger entries and audit logging.',
    deliverables: [
      'SEO-optimized crypto investment corporate website with investment plans, FAQ & onboarding flows',
      'Authenticated Member Panel for portfolio balance, package subscriptions, deposit requests & withdrawal history',
      'Member KYC verification, referral team overview, transaction ledger & support ticket center',
      'Centralized Admin Panel for investment plan setup, user management, KYC approvals & payout processing',
    ],
    techStack: ['Laravel', 'PHP', 'MySQL', 'Bootstrap', 'HTML5', 'CSS3', 'JavaScript'],
    metaTitle: 'CoinForex Crypto Investment Platform Case Study | Unbroken Technologies',
    metaDescription:
      'Custom PHP, Laravel, Bootstrap, and MySQL crypto investment website, member panel, and admin panel engineered for CoinForex by Unbroken Technologies.',
    faqs: [
      {
        question: 'What panels were developed for the CoinForex crypto investment platform?',
        answer:
          'Unbroken Technologies built the public SEO corporate website, a self-service Member Panel for managing crypto investments, deposits, withdrawals, KYC, and referrals, and an Admin Panel for plan management and financial approvals.',
      },
      {
        question: 'Which technologies power the CoinForex website and portals?',
        answer:
          'The entire platform was developed using PHP, Laravel, Bootstrap, HTML5, CSS3, JavaScript, and MySQL for structured relational ledger tracking and responsive cross-device performance.',
      },
    ],
    isFeatured: true,
  },
  {
    slug: 'digital-trading-workflows-for-influitive',
    title: 'Digital Trading Workflows for Influitive',
    subtitle: 'Automated risk assessment & high-speed trading workflows',
    clientName: 'Influitive Digital Trading',
    coverImageUrl: '/images/projects/digital-trading-workflows-for-influitive.webp',
    industry: 'Finance & Fintech',
    serviceCategory: 'Custom Software',
    summary:
      'Cloud-native digital trading infrastructure streamlining high-volume trade workflows, automated reconciliation, real-time data ingestion, and risk visibility.',
    challenge:
      'Legacy systems suffered peak-hour slowdowns, inconsistent data feeds, manual trade reconciliation, and rigid third-party provider integrations.',
    solution:
      'Developed an event-driven microservices platform with Node.js, Python, automated anomaly detection, and a responsive React trader & compliance workspace on AWS.',
    architectureOverview:
      'Modular event-driven trading and risk evaluation pipeline enabling rapid integration of external market data providers alongside encrypted compliance audit trails.',
    deliverables: [
      'Event-driven Node.js & Python trading workflow services',
      'Unified real-time market data ingestion & reconciliation dashboard',
      'Automated anomaly detection and compliance rule checks',
      'Modular connector layer for third-party financial data feeds',
    ],
    techStack: ['React', 'Node.js', 'Python', 'AWS'],
    metaTitle: 'Digital Trading Workflows for Influitive Case Study',
    metaDescription:
      'Cloud-native digital trading workflow and risk automation platform engineered with React, Node.js, Python, and AWS.',
    isFeatured: false,
  },
  {
    slug: 'digital-heaven-a-decentralized-marketplace-revolution',
    title: 'Digital Heaven Decentralized Marketplace',
    subtitle: 'Blockchain digital asset & Web3 e-commerce marketplace',
    clientName: 'Digital Heaven Labs',
    coverImageUrl:
      '/images/projects/digital-heaven-a-decentralized-marketplace-revolution.webp',
    industry: 'Finance & Fintech',
    serviceCategory: 'E-Commerce & Web3',
    summary:
      'Decentralized e-commerce marketplace for digital assets featuring Polygon smart contracts, IPFS metadata storage, Web3 wallet authentication, and Next.js storefront UX.',
    challenge:
      'Creators and buyers needed transparent digital asset ownership, decentralized storage, seamless Web3 wallet onboarding, and scalable marketplace discovery.',
    solution:
      'Built a Next.js, TypeScript, Node.js, Express.js, and PostgreSQL marketplace integrated with Polygon smart contracts, IPFS decentralized storage, and AWS.',
    architectureOverview:
      'Hybrid Web2/Web3 marketplace architecture pairing off-chain PostgreSQL search/indexing with on-chain smart contract ownership verification and IPFS asset storage.',
    deliverables: [
      'Next.js & TypeScript digital marketplace with search & filters',
      'Smart contract ownership & Web3 wallet authentication flows',
      'IPFS decentralized metadata storage and creator dashboard',
      'Node.js, Express.js & PostgreSQL admin & analytics backend',
    ],
    techStack: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'AWS'],
    metaTitle: 'Digital Heaven Decentralized Marketplace Case Study',
    metaDescription:
      'Web3 digital asset marketplace engineered with Next.js, TypeScript, Node.js, Express.js, PostgreSQL, and AWS.',
    isFeatured: false,
  },
  {
    slug: 'ecotrack-platform',
    title: 'EcoTrack Carbon & Sustainability Platform',
    subtitle: 'AI-powered emissions tracking & ESG sustainability reporting',
    clientName: 'GreenCorp',
    coverImageUrl: '/images/projects/ecotrack-platform.webp',
    industry: 'Sustainability',
    serviceCategory: 'AI & Analytics',
    summary:
      'Sustainability intelligence platform helping organizations measure carbon footprints, automate emissions calculations, and generate ESG reporting insights.',
    challenge:
      'Businesses lacked straightforward tools to aggregate operational activity data, calculate emissions accurately, and produce sustainability reports.',
    solution:
      'Built an analytics-driven sustainability portal combining automated emissions calculation models in Python with an interactive web reporting dashboard.',
    architectureOverview:
      'Python emissions-factor calculation engine exposing structured ESG metrics and reduction recommendations via an intuitive dashboard interface.',
    deliverables: [
      'Automated organizational carbon emissions calculator',
      'ESG & sustainability report generation views',
      'AI-assisted reduction strategy recommendations',
      'Clean activity data intake and historical trend charts',
    ],
    techStack: ['Python', 'Vue.js', 'TensorFlow'],
    metaTitle: 'EcoTrack Carbon & Sustainability Platform Case Study',
    metaDescription:
      'AI-powered carbon footprint tracking and sustainability reporting platform built by Unbroken Technologies.',
    isFeatured: false,
  },
];

export const VERIFIED_CLIENTS = [
  { name: 'Bandhu Micro Service Foundation', industry: 'Finance & Microfinance', logo_url: '/images/clients/bandhu.png' },
  { name: 'Abhi Enterprise', industry: 'Garments Manufacturing', logo_url: '/images/clients/abhi-enterprise.jpeg' },
  { name: 'Sri Ganesh Enterprise', industry: 'Garments Manufacturing', logo_url: '/images/clients/sri-ganesh-enterprise.jpg' },
  { name: 'Boma Agric Limited', industry: 'Agribusiness', logo_url: '/images/clients/boma-agric.png' },
  { name: 'Intelligent Tracking Limited', industry: 'Logistics', logo_url: '/images/clients/intelligent-tracking.png' },
  { name: 'Rydon Shuttle Services', industry: 'Mobility', logo_url: '/images/clients/rydon.png' },
  { name: 'Zip Solutions Limited', industry: 'Technology', logo_url: '/images/clients/zip-solutions.png' },
  { name: 'Smart Aquariums & Flowers', industry: 'Retail & E-Commerce', logo_url: '/images/clients/smart-aquarium-flower.webp' },
  { name: 'Algoradex', industry: 'Finance & Fintech', logo_url: '/images/clients/algoradex.webp' },
  { name: 'Intelligent Computing Group', industry: 'Finance & AI', logo_url: '/images/clients/intelligent-computing-group.jpg' },
  { name: 'CoinForex', industry: 'Finance & Crypto', logo_url: '/images/clients/coinforex.webp' },
];

export interface VerifiedIndustry {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
  overview: string[];
  challenges: string[];
  solutions: string[];
  keyModules: { title: string; description: string }[];
  benefits: string[];
  complianceNotes: string[];
  recommendedProductSlugs: string[];
  recommendedServiceSlugs: string[];
  metaTitle: string;
  metaDescription: string;
  seoKeywords: string[];
  faqs: { question: string; answer: string }[];
}

export const VERIFIED_INDUSTRIES: VerifiedIndustry[] = [
  {
    slug: 'healthcare',
    name: 'Healthcare',
    tagline: 'Connected clinical and administrative operations.',
    description: 'Digital healthcare solutions, patient management systems, and workflow automation.',
    iconName: 'HeartPulse',
    overview: [
      'Clinics, diagnostic centers, and multi-specialty hospitals handle high daily volumes of patient registrations, OPD appointments, laboratory investigations, pharmacy billing, and departmental reconciliations. Relying on disconnected desktop tools or paper registers leads to billing leakages, long waiting queues, and incomplete audit trails.',
      'Unbroken Technologies engineers custom healthcare management software, patient portals, and diagnostic workflow platforms tailored to hospital and clinic operations in Kolkata, West Bengal, and across India. Every module connects front-desk reception, doctors, pharmacy counters, lab technicians, and finance teams inside one role-restricted system.',
    ],
    challenges: [
      'Fragmented patient records across OPD reception, pathology labs, and billing desks',
      'Manual OPD, IPD, and diagnostic billing reconciliation causing end-of-day cash variances',
      'Slow appointment scheduling and lack of structured follow-up reminders',
      'Missing pharmacy stock batch, expiry tracking, and automated low-stock alerts',
      'Weak role separation between front-office staff, clinicians, and accounting teams',
    ],
    solutions: [
      'Unified patient registration, UHID tracking, and digital OPD/IPD encounter history',
      'Instant print-ready consultation, pathology, and pharmacy invoices with GST/tax support',
      'Role-based access controls (RBAC) protecting sensitive patient records and financial approvals',
      'Real-time pharmacy & consumable inventory tracking with batch and expiry alerts',
      'Daily collection registers, doctor payout summaries, and executive MIS dashboards',
    ],
    keyModules: [
      { title: 'OPD & Appointment Desk', description: 'Token queues, doctor slot calendars, walk-in registration, and consultation fee receipts.' },
      { title: 'EMR & Diagnostic Workflows', description: 'Structured clinical notes, lab test requisitions, sample status tracking, and PDF report delivery.' },
      { title: 'Hospital & Clinic Billing', description: 'Unified OPD/IPD billing, advance deposits, split payments, and automated ledger posting.' },
      { title: 'Pharmacy & Store Inventory', description: 'Batch-wise stock control, expiry warnings, purchase orders, and counter sales sync.' },
      { title: 'Patient Portal & Notifications', description: 'Digital report access, follow-up alerts, and appointment confirmations via email or WhatsApp.' },
      { title: 'Staff Rostering & Payroll', description: 'Doctor consultation fee splits, shift attendance, and integrated HRMS payroll workflows.' },
    ],
    benefits: [
      'Faster patient check-in and zero duplicate data entry across departments',
      'Clear daily shift-wise cash, UPI, and card collection reconciliation',
      'Complete audit history for sensitive billing edits, refunds, and discounts',
    ],
    complianceNotes: [
      'Strict role-based permissions separating clinical, billing, and super-admin actions',
      'Private encrypted storage for patient reports and PDF invoices via time-limited signed URLs',
      'Decimal-safe accounting ledger with irreversible audit trail for cancelled bills',
    ],
    recommendedProductSlugs: ['hospital-management-software', 'hrms-software', 'inventory-management-software'],
    recommendedServiceSlugs: ['custom-software', 'web-development', 'mobile-development'],
    metaTitle: 'Healthcare Software Development & Hospital Management Systems | Unbroken Technologies',
    metaDescription:
      'Custom hospital management software, OPD/IPD billing, pathology lab workflows, pharmacy inventory, and healthcare portals built by Unbroken Technologies.',
    seoKeywords: [
      'Healthcare Software Development India',
      'Hospital Management Software Kolkata',
      'Clinic OPD Billing System',
      'Diagnostic Lab Workflow Software',
      'Patient Portal Development',
    ],
    faqs: [
      {
        question: 'Can you customize the hospital software for multi-doctor clinics or diagnostic labs?',
        answer:
          'Yes. We tailor OPD queues, investigation rate cards, referral doctor reporting, and department-wise billing rules to match your facility structure.',
      },
      {
        question: 'How are patient records and financial bills secured?',
        answer:
          'Access is enforced server-side with Role-Based Access Control (RBAC), PostgreSQL Row Level Security (RLS), and private document storage accessible only via authorized signed URLs.',
      },
      {
        question: 'Can it run without per-user monthly SaaS fees?',
        answer:
          'Yes. Unbroken Technologies builds single-company ownership platforms deployed on your infrastructure with zero per-seat SaaS subscription lock-in.',
      },
    ],
  },
  {
    slug: 'education',
    name: 'Education',
    tagline: 'Modern campus and digital learning infrastructure.',
    description: 'Learning management systems, student portals, and educational platforms.',
    iconName: 'GraduationCap',
    overview: [
      'Schools, colleges, coaching institutes, and corporate training organizations manage admissions, fee installments, timetables, attendance, examinations, and online course delivery simultaneously. When fee registers and student communication stay on spreadsheets, administrative staff spend weeks chasing overdue installments and manually issuing receipts.',
      'Unbroken Technologies builds unified School Management Systems, Learning Management Systems (LMS), and student-parent portals engineered for clarity, speed, and zero duplicate clerical work. Administrators gain real-time visibility into admissions, fee collections, and academic progress from any browser.',
    ],
    challenges: [
      'Manual fee register updates and time-consuming receipt issuance during admission seasons',
      'Disconnected student attendance, timetable, and parent-teacher communication channels',
      'Lack of structured online course delivery, assignment tracking, and assessment analytics',
      'Difficulty tracking transport routes, hostel dues, and class-wise pending fee ageing',
      'Fragile third-party portals with recurring per-student SaaS pricing overheads',
    ],
    solutions: [
      'Automated student fee schedules, installment reminders, and branded A4 PDF fee receipts',
      'Role-based portals for principals, teachers, accountants, students, and parents',
      'Structured LMS modules with video lessons, downloadable notes, quizzes, and certificates',
      'Digital attendance, exam marks entry, and automated report card generation',
      'Real-time collection vs. expense reports and class-wise outstanding registers',
    ],
    keyModules: [
      { title: 'Admissions & Student SIS', description: 'Enquiry tracking, online admission forms, document uploads, and centralized student profiles.' },
      { title: 'Fee Billing & Installment Ledgers', description: 'Class-wise fee structures, late-fee rules, concession approvals, and instant PDF receipts.' },
      { title: 'Learning Management (LMS)', description: 'Course chapters, video streaming integration, quizzes, assignments, and learner progress tracking.' },
      { title: 'Attendance & Examinations', description: 'Daily student & faculty attendance, marks entry, grading scales, and printable marksheets.' },
      { title: 'Parent & Student Mobile/Web Portal', description: 'Notices, fee status, homework updates, and downloadable receipts in one clean interface.' },
      { title: 'Faculty HR & Payroll', description: 'Staff profiles, leave approvals, and monthly salary slip generation integrated with campus finance.' },
    ],
    benefits: [
      'Eliminates manual fee receipt errors and accelerates daily counter reconciliation',
      'Keeps parents, teachers, and students aligned on attendance and academic milestones',
      'Full institutional data ownership without per-student recurring subscription fees',
    ],
    complianceNotes: [
      'Separated academic, administrative, and accountant role permissions',
      'Immutable receipt numbering sequenced cleanly by academic/financial year',
      'Mobile-responsive portals optimized for low-bandwidth access across regional towns',
    ],
    recommendedProductSlugs: ['school-management-software', 'learning-management-system', 'hrms-software'],
    recommendedServiceSlugs: ['web-development', 'mobile-development', 'custom-software'],
    metaTitle: 'Education Software, School ERP & LMS Development | Unbroken Technologies',
    metaDescription:
      'Custom school management software, student fee billing, parent portals, and LMS platforms engineered by Unbroken Technologies in Kolkata & West Bengal.',
    seoKeywords: [
      'School Management Software India',
      'LMS Development Company Kolkata',
      'Student Fee Management System',
      'Education ERP West Bengal',
      'E-Learning Portal Development',
    ],
    faqs: [
      {
        question: 'Does the fee system support partial installments and multiple fee heads?',
        answer:
          'Yes. Tuition, transport, exam, and lab fees can be billed per term or installment with automatic outstanding tracking and instant PDF receipts.',
      },
      {
        question: 'Can coaching institutes or training centers use the LMS standalone?',
        answer:
          'Yes. Our Learning Management System can be deployed independently for online courses, batches, assessments, and digital certificates.',
      },
      {
        question: 'Is a mobile app or mobile-friendly parent portal included?',
        answer:
          'Every portal works cleanly on mobile browsers, and native/cross-platform Android & iOS companion apps can be added as needed.',
      },
    ],
  },
  {
    slug: 'finance',
    name: 'Finance & Fintech',
    tagline: 'High-integrity ledgers, tracking, and reporting systems.',
    description: 'Financial management software, loan systems, and reporting solutions.',
    iconName: 'Landmark',
    overview: [
      'Microfinance institutions, NBFCs, credit societies, and corporate finance teams require rock-solid arithmetic precision, multi-branch accountability, and auditable financial workflows. Standard off-the-shelf CRMs or floating-point spreadsheets cannot protect installment schedules, GST tax splits, credit notes, or multi-invoice payment allocations.',
      'Backed by our proven delivery for Bandhu Microfinance and enterprise finance operations, Unbroken Technologies builds transactional PostgreSQL financial systems with decimal-safe calculations, automated ageing reports, customer ledgers, and branch-level RBAC.',
    ],
    challenges: [
      'Strict audit, KYC, and multi-branch reconciliation requirements across field staff',
      'Floating-point rounding errors or inconsistent accrual vs. cash collection reporting',
      'Lack of real-time outstanding ageing visibility across overdue accounts',
      'Risk of silent edits or unauthorized deletions on issued invoices and posted receipts',
      'Time-consuming manual preparation of customer statements and tax summaries',
    ],
    solutions: [
      'Database-transactional PostgreSQL ledgers with decimal-safe server-side math',
      'Strict separation of quotations, proforma documents, issued invoices, credit notes, and cash receipts',
      'Automated outstanding ageing buckets (Not Due, 1–30, 31–60, 61–90, 90+ days)',
      'Branch and collector role restrictions with maker-checker approvals and audit logs',
      'Verified Razorpay/Stripe payment webhooks alongside audited manual collection entry',
    ],
    keyModules: [
      { title: 'Member Onboarding & KYC Vault', description: 'Branch assignment, verification checklists, and private document storage via signed URLs.' },
      { title: 'Invoicing, Credit Notes & Quotations', description: 'Atomic FY document sequences, tax-exclusive/inclusive modes, and PDF templates.' },
      { title: 'Collections & Multi-Invoice Allocation', description: 'Split receipts, customer advances, payment reversals via reversing entries, and PDF receipts.' },
      { title: 'Loan & Repayment Schedules', description: 'Installment tracking, due alerts, field collection logs, and daily branch closing.' },
      { title: 'Financial Dashboards & Ledger Exports', description: 'Invoiced vs. cash collection charts, customer statements, and Excel/CSV/PDF registers.' },
      { title: 'Granular Finance RBAC', description: 'Separate permissions for viewing, creating drafts, issuing documents, and reversing payments.' },
    ],
    benefits: [
      'Eliminates double-counting between invoiced revenue and collected payments',
      'Instant visibility into overdue receivables and branch collection performance',
      'Full audit trail recording user identity and timestamp for every financial state change',
    ],
    complianceNotes: [
      'Issued financial documents are locked against silent edits; adjustments use Credit Notes or reversals',
      'All calculations run server-side using decimal-safe precision (never raw JS floats)',
      'Configurable Indian GST (CGST/SGST/IGST) or Non-GST operation per company settings',
    ],
    recommendedProductSlugs: ['enterprise-resource-planning-software', 'customer-relationship-management-software'],
    recommendedServiceSlugs: ['custom-software', 'enterprise-software-development', 'api-integration'],
    metaTitle: 'Finance & Microfinance Software Development | Unbroken Technologies',
    metaDescription:
      'Transactional financial management platforms, microfinance collection suites, invoicing ledgers, and custom fintech portals built by Unbroken Technologies.',
    seoKeywords: [
      'Microfinance Software Development India',
      'Fintech Software Company Kolkata',
      'Enterprise Invoicing & Ledger System',
      'Loan Collection Management Software',
      'Custom Accounting Portal Development',
    ],
    faqs: [
      {
        question: 'How do you prevent duplicate document numbers or race conditions?',
        answer:
          'Quotation, invoice, and receipt numbers are generated atomically inside PostgreSQL database functions using row-locked financial-year sequences.',
      },
      {
        question: 'Can field agents record collections without deleting posted transactions?',
        answer:
          'Yes. Field or executive roles can record collections subject to configured permissions, while issued invoices and verified receipts remain protected from deletion.',
      },
      {
        question: 'Do you support Indian GST rules as well as Non-GST invoicing?',
        answer:
          'Yes. GST registration, HSN/SAC codes, CGST/SGST/IGST place-of-supply splits, and Non-GST billing are configurable per company profile.',
      },
    ],
  },
  {
    slug: 'retail-ecommerce',
    name: 'Retail & E-Commerce',
    tagline: 'Omnichannel storefronts and real-time stock control.',
    description: 'Online stores, POS billing, inventory management, and customer engagement platforms.',
    iconName: 'ShoppingBag',
    overview: [
      'Modern retail businesses operate across physical store counters, warehouses, wholesale buyers, and online e-commerce storefronts. When store POS systems and online stores run on disconnected databases, businesses face oversold stock, manual price updates, and messy GST reconciliation at month-end.',
      'Unbroken Technologies builds unified Retail Management, POS Billing, and custom E-Commerce platforms that keep SKUs, pricing tiers, warehouse inventory, and GST billing synchronized in real time—complete with barcode support and Razorpay/Stripe checkout integrations.',
    ],
    challenges: [
      'Stock mismatches between physical retail counters, godowns, and online storefronts',
      'Slow checkout queues caused by legacy billing software lacking keyboard/barcode shortcuts',
      'Complex GST rate slabs, HSN codes, customer discounts, and return/credit note handling',
      'Limited visibility into fast-moving SKUs, dead stock, and store-wise profit margins',
      'High marketplace commissions or inflexible SaaS storefront plugins',
    ],
    solutions: [
      'Real-time multi-warehouse stock deduction across POS counters and online orders',
      'Fast barcode/SKU search, split tender payments (Cash/UPI/Card), and instant GST bills',
      'SEO-structured custom e-commerce storefronts built on Next.js for sub-second page loads',
      'Supplier purchase orders, GRN stock-in workflows, and automated low-stock alerts',
      'Unified customer loyalty profiles, credit balances, and automated WhatsApp/email receipts',
    ],
    keyModules: [
      { title: 'Counter POS Billing Terminal', description: 'Barcode scanning, quick item lookup, hold-bill queues, and thermal/A4 GST receipts.' },
      { title: 'Custom E-Commerce Storefront', description: 'SEO-optimized product catalogs, variant filtering, cart recovery, and verified payment gateways.' },
      { title: 'Multi-Store Inventory Control', description: 'Godown-to-store stock transfers, batch tracking, stock adjustments, and reorder levels.' },
      { title: 'Purchase & Vendor Ledgers', description: 'Supplier POs, purchase bills, vendor payments, and landed cost calculations.' },
      { title: 'Returns & Credit Notes', description: 'Seamless sales return processing with automatic stock restocking and credit note issuance.' },
      { title: 'Store Analytics & GST Summary', description: 'Daily counter closing, category margins, HSN-wise tax reports, and Excel exports.' },
    ],
    benefits: [
      'Zero overselling between physical stores and online e-commerce checkout',
      'Faster checkout turnaround at peak retail hours with keyboard-friendly POS UI',
      'Direct-to-consumer digital storefront engineered for high Google PageSpeed & SEO',
    ],
    complianceNotes: [
      'Supports HSN-wise tax slabs with CGST/SGST (intra-state) and IGST (inter-state) splits',
      'Verified payment provider webhook confirmation for online orders (no unverified status updates)',
      'Cashier and store-manager permission boundaries preventing unauthorized discount overrides',
    ],
    recommendedProductSlugs: ['pos-billing-software', 'retail-management-software', 'inventory-management-software'],
    recommendedServiceSlugs: ['e-commerce-development', 'web-development', 'seo-digital-marketing'],
    metaTitle: 'Retail POS Billing, Inventory & E-Commerce Software | Unbroken Technologies',
    metaDescription:
      'Custom retail management software, GST POS billing systems, warehouse inventory control, and high-speed Next.js e-commerce platforms by Unbroken Technologies.',
    seoKeywords: [
      'Retail POS Billing Software India',
      'E-Commerce Development Company Kolkata',
      'Inventory Management Software West Bengal',
      'Omnichannel Retail ERP',
      'GST Billing & Stock Control Software',
    ],
    faqs: [
      {
        question: 'Can one backend inventory power both our physical store POS and online storefront?',
        answer:
          'Yes. Both channels read and deduct atomically from the same PostgreSQL stock ledger so inventory stays accurate across every location.',
      },
      {
        question: 'Do you integrate Indian payment gateways and shipping APIs?',
        answer:
          'Yes. We integrate Razorpay, Stripe, UPI workflows, and third-party courier/shipping webhooks cleanly.',
      },
      {
        question: 'Will our e-commerce storefront rank well on Google Search?',
        answer:
          'We build storefronts with server-rendered product URLs, Product Schema.org structured data, XML sitemaps, and optimized WebP imagery.',
      },
    ],
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing',
    tagline: 'Production planning and multi-department ERP.',
    description: 'ERP systems, production tracking, and business process automation.',
    iconName: 'Factory',
    overview: [
      'Manufacturing units and B2B industrial suppliers coordinate raw material procurement, Bills of Material (BOM), shop-floor job work, quality checks, finished-goods warehousing, B2B quotations, and GST dispatch invoicing. Relying on isolated spreadsheets obscures true job costing and delays production schedules.',
      'Unbroken Technologies designs modular Manufacturing ERP and B2B operations portals—proven through engagements like Sri Ganesh Enterprise—that connect procurement, production, inventory, sales quotations, and finance under one transparent workflow.',
    ],
    challenges: [
      'Raw material shortages, over-ordering, and wastage due to manual BOM tracking',
      'Spreadsheet-bound job costing making per-batch profitability hard to measure',
      'Slow turnaround on custom B2B dealer/distributor quotations and purchase orders',
      'Disconnected dispatch challans, e-way references, and tax invoices',
      'Lack of real-time visibility across factory floors, stores, and sales offices',
    ],
    solutions: [
      'Multi-level Bill of Materials (BOM), material requisition, and production batch tracking',
      'Procurement-to-pay workflow linking supplier RFQs, POs, GRN quality checks, and stock entry',
      'One-click B2B quotation-to-invoice conversion with partial dispatch support',
      'Real-time raw material vs. finished goods inventory valuation and consumption variance reports',
      'Dealer/distributor portal for structured B2B order requests and payment status tracking',
    ],
    keyModules: [
      { title: 'BOM & Production Planning', description: 'Define component recipes, work orders, stage progress, and finished goods output.' },
      { title: 'Procurement & Vendor Management', description: 'Material indents, purchase orders, GRN verification, and vendor balance tracking.' },
      { title: 'B2B Quotations & Tax Invoicing', description: 'Tiered B2B pricing, custom discounts, delivery challans, and GST tax invoices.' },
      { title: 'Raw Material & Finished Warehouse', description: 'Lot/batch traceability, minimum stock alerts, and warehouse transfer logs.' },
      { title: 'Quality Control & Dispatch', description: 'Pre-dispatch inspection checklists, packing slips, and shipment tracking notes.' },
      { title: 'Workforce Attendance & Payroll', description: 'Shift tracking, overtime rules, and salary calculations via integrated HRMS.' },
    ],
    benefits: [
      'Reduces material wastage and prevents unexpected production stoppages',
      'Gives management clear visibility into order-wise costs, margins, and receivables',
      'Accelerates B2B buyer quotation turnaround and dispatch accuracy',
    ],
    complianceNotes: [
      'Full HSN/SAC product master with custom units (pcs, kg, ton, meter, box)',
      'Immutable quotation revision history and partial-invoicing controls',
      'Department-wise RBAC isolating shop-floor, storekeeper, sales, and finance permissions',
    ],
    recommendedProductSlugs: ['enterprise-resource-planning-software', 'inventory-management-software', 'hrms-software'],
    recommendedServiceSlugs: ['erp-development', 'custom-software', 'enterprise-software-development'],
    metaTitle: 'Manufacturing ERP & B2B Industrial Software | Unbroken Technologies',
    metaDescription:
      'Custom manufacturing ERP software covering BOM, procurement, production tracking, warehouse inventory, B2B quotations, and GST invoicing by Unbroken Technologies.',
    seoKeywords: [
      'Manufacturing ERP Software India',
      'Custom ERP Development Kolkata',
      'Production & BOM Tracking Software',
      'B2B Industrial Ordering Portal',
      'Howrah Manufacturing Software Company',
    ],
    faqs: [
      {
        question: 'Can we start with inventory and invoicing first and add production modules later?',
        answer:
          'Yes. Our modular ERP architecture lets you roll out core inventory, quotations, and billing in Phase 1 and layer BOM or shop-floor tracking cleanly in Phase 2.',
      },
      {
        question: 'Does the ERP handle partial deliveries and milestone billing?',
        answer:
          'Yes. Accepted B2B quotations support partial invoicing and balance tracking so linked invoices never exceed the approved order value.',
      },
      {
        question: 'Can field dealers or procurement buyers submit orders online?',
        answer:
          'Yes. We can include an authenticated B2B dealer portal connected directly to your CRM and order fulfillment pipeline.',
      },
    ],
  },
  {
    slug: 'logistics',
    name: 'Logistics & Supply Chain',
    tagline: 'Real-time fleet, shipment, and export operations.',
    description: 'Fleet management, shipment tracking, and operational software solutions.',
    iconName: 'Truck',
    overview: [
      'Logistics operators, freight forwarders, export houses, and fleet networks depend on timely shipment visibility, error-free dispatch documentation, and responsive client communication. Manual Excel trackers and phone-based status updates create operational blind spots and delay billing cycles.',
      'Drawing on our client platforms for Abhi Enterprise, Intelligent Tracking Limited, and Rydon, Unbroken Technologies delivers fleet portals, shipment status tracking workflows, export enquiry engines, and automated trip/consignment billing systems.',
    ],
    challenges: [
      'Delayed visibility into consignment status, route milestones, and proof of delivery (POD)',
      'Manual preparation of export/dispatch quotes, bills, and client status updates',
      'High enquiry drop-off when international or B2B shippers lack a clear digital catalog',
      'Fleet maintenance expenses, fuel logs, and driver settlements tracked in separate sheets',
      'Difficulty reconciling trip revenues against vendor and operational expenses',
    ],
    solutions: [
      'Interactive shipment & consignment portals with milestone status timelines and POD uploads',
      'SEO-structured B2B export & logistics portals capturing validated trade enquiries into CRM',
      'Automated consignment/freight invoicing, credit notes, and customer ledger statements',
      'Vehicle maintenance, fuel, and trip expense tracking with category-wise margin reports',
      'API integrations with GPS telemetry, webhook notifications, and client ERP systems',
    ],
    keyModules: [
      { title: 'Consignment & Shipment Tracking', description: 'Booking numbers, origin/destination checkpoints, status updates, and POD attachments.' },
      { title: 'Fleet & Trip Management', description: 'Vehicle registry, route assignments, service due reminders, and trip sheets.' },
      { title: 'Freight Quotations & Billing', description: 'Route/weight-based quoting, multi-trip invoicing, and automated outstanding ageing.' },
      { title: 'Export Trade & Client Portal', description: 'Global service showcase, trade inquiry pipelines, and downloadable shipment documents.' },
      { title: 'Fleet & Route Expense Control', description: 'Fuel, toll, repair, and vendor payout tracking tied directly to monthly cashflow.' },
      { title: 'API & Webhook Integrations', description: 'Connect GPS providers, courier APIs, WhatsApp alerts, and customer ERP endpoints.' },
    ],
    benefits: [
      'Cuts manual status-check calls with clear digital shipment visibility',
      'Improves B2B export lead capture and international buyer credibility',
      'Gives operations managers real-time trip revenue vs. expense clarity',
    ],
    complianceNotes: [
      'Private cloud document storage for PODs, export files, and invoices with signed URLs',
      'Role-based access separating dispatch coordinators, drivers/vendors, and finance',
      'Mobile-friendly portals accessible across field operations and low-bandwidth routes',
    ],
    recommendedProductSlugs: ['enterprise-resource-planning-software', 'customer-relationship-management-software', 'inventory-management-software'],
    recommendedServiceSlugs: ['custom-software', 'api-integration', 'web-development'],
    metaTitle: 'Logistics, Fleet & Export Portal Software Development | Unbroken Technologies',
    metaDescription:
      'Custom logistics portals, fleet management, shipment tracking workflows, and B2B export web platforms engineered by Unbroken Technologies.',
    seoKeywords: [
      'Logistics Software Development India',
      'Fleet Management Portal Kolkata',
      'Shipment Tracking System Development',
      'Export Business Web Portal',
      'Supply Chain Automation West Bengal',
    ],
    faqs: [
      {
        question: 'Can you integrate existing GPS hardware or third-party courier APIs?',
        answer:
          'Yes. Our API Integration team builds typed REST and webhook connectors to ingest live location or shipment status events into your portal.',
      },
      {
        question: 'Can clients log in to view shipment progress and download invoices?',
        answer:
          'Yes. We build customer-facing portals where buyers securely view shipment milestones and download authorized PDF invoices via time-limited signed links.',
      },
      {
        question: 'Do you build SEO portals for international export businesses?',
        answer:
          'Yes. We design fast, search-indexed export capability portals that capture global trade enquiries directly into your Lead CRM.',
      },
    ],
  },
  {
    slug: 'travel-tourism',
    name: 'Travel & Tourism',
    tagline: 'B2B travel portals and itinerary automation.',
    description: 'B2B travel portals, booking engines, and customer management solutions.',
    iconName: 'Plane',
    overview: [
      'Travel agencies, tour operators, corporate mobility providers, and B2B destination management companies juggle custom multi-day itineraries, supplier rate sheets, group bookings, shuttle scheduling, and staged customer advances. Building quotes manually in Word documents slows response times and causes pricing errors.',
      'Unbroken Technologies builds Travel Management Software, booking & shuttle enquiry platforms (as delivered for Rydon Shuttle Services), and itinerary quotation builders that help travel teams respond to travellers faster and track supplier vs. client balances cleanly.',
    ],
    challenges: [
      'Time-consuming manual creation of multi-day tour itineraries and revised quotations',
      'Frequent package price revisions leading to version confusion with clients',
      'Supplier, hotel, and transport vendor settlements tracked outside core accounting',
      'No centralized CRM reminder system for seasonal leads and corporate shuttle renewals',
      'Difficulty tracking advance deposits, milestone collections, and cancellations/refunds',
    ],
    solutions: [
      'Template-driven itinerary and package quotation builder with multi-version history',
      'Shareable online quotation approval links + branded A4 PDF itineraries and invoices',
      'Automated advance, second-installment, and final pre-departure payment schedules',
      'Integrated Lead CRM capturing website trip inquiries, WhatsApp leads, and follow-up dates',
      'Customer and vendor booking ledgers tracking receipts, commissions, and refunds',
    ],
    keyModules: [
      { title: 'Itinerary & Package Builder', description: 'Day-wise schedules, hotel/transfer inclusions, exclusions, and PDF proposals.' },
      { title: 'Travel Lead CRM & Follow-Ups', description: 'Destination enquiry capture, priority tagging, agent assignment, and reminder queues.' },
      { title: 'Shuttle & Fleet Scheduling', description: 'Route schedules, commuter/corporate shuttle enquiry flows, and capacity planning.' },
      { title: 'Staged Payments & Receipts', description: 'Booking deposits, installment reminders, multi-payment receipts, and cancellation logs.' },
      { title: 'Vendor & Hotel Settlement Tracker', description: 'Monitor supplier payouts against customer bookings to safeguard trip margins.' },
      { title: 'SEO Travel Website & Booking Intake', description: 'High-speed package showcase pages optimized for search and mobile conversions.' },
    ],
    benefits: [
      'Sends polished itinerary quotations in minutes instead of hours—winning more bookings',
      'Keeps client advances, vendor dues, and net trip profitability crystal clear',
      'Eliminates missed follow-ups during peak holiday and corporate travel seasons',
    ],
    complianceNotes: [
      'Preserves immutable quotation versions whenever itineraries or pax counts are revised',
      'Tracks refunds and cancellations with audited reversing entries rather than overwriting payments',
      'Mobile-first booking enquiry UX built for high conversion rates on smartphones',
    ],
    recommendedProductSlugs: ['travel-management-software', 'customer-relationship-management-software'],
    recommendedServiceSlugs: ['web-development', 'mobile-development', 'crm-development'],
    metaTitle: 'Travel Management Software, B2B Portals & Booking Systems | Unbroken Technologies',
    metaDescription:
      'Custom travel management software, itinerary quotation builders, shuttle booking portals, and travel CRM systems developed by Unbroken Technologies.',
    seoKeywords: [
      'Travel Management Software India',
      'Tour Operator CRM & Itinerary Builder',
      'B2B Travel Portal Development Kolkata',
      'Shuttle Booking Platform Development',
      'Siliguri Travel Agency Software',
    ],
    faqs: [
      {
        question: 'Can agents revise a tour quote while keeping earlier pricing versions?',
        answer:
          'Yes. Revising a sent quotation automatically creates a new numbered version while preserving previous versions for complete reference.',
      },
      {
        question: 'Can travellers view and approve their quotation online?',
        answer:
          'Yes. Our secure expiring share links allow clients to review deliverables, pricing, and payment milestones and submit acceptance online.',
      },
      {
        question: 'Does it support mobile booking enquiries for shuttle or cab services?',
        answer:
          'Yes. We build mobile-first route discovery and instant WhatsApp/web booking enquiry workflows tailored to commuter and tour fleets.',
      },
    ],
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    tagline: 'Lead pipelines and property booking management.',
    description: 'Property management software, CRM solutions, and lead management systems.',
    iconName: 'Building2',
    overview: [
      'Real estate developers, property consultants, and commercial leasing teams invest heavily in digital marketing and channel partners—yet high-intent buyer enquiries frequently slip through spreadsheets without timely site-visit follow-ups or transparent unit availability tracking.',
      'Unbroken Technologies delivers purpose-built Real Estate CRM, property inventory & unit booking systems, and milestone payment portals that guide buyers seamlessly from first ad click and site visit to allotment, construction-linked demand notes, and final handover.',
    ],
    challenges: [
      'Lead leakage across Google Ads, Meta forms, property portals, and broker referrals',
      'Outdated unit/flat availability spreadsheets causing booking conflicts across sales teams',
      'Missed site-visit reminders and lack of visibility into broker/executive pipeline performance',
      'Complex milestone/construction-linked payment demands and overdue follow-ups',
      'Manual generation of cost sheets, allotment quotations, and payment receipts',
    ],
    solutions: [
      'Centralized Real Estate CRM with UTM source attribution, Kanban stages, and automated follow-up reminders',
      'Live unit inventory matrix (Available, Blocked, Booked, Allotted) across towers and projects',
      'Instant cost-sheet quotations with milestone payment schedules and PDF download',
      'Milestone invoicing, advance tracking, receipt PDFs, and buyer ledger statements',
      'High-converting property landing pages with interactive floor/location showcases',
    ],
    keyModules: [
      { title: 'Omnichannel Lead CRM', description: 'Capture website, Google, Meta, WhatsApp, and broker leads with agent routing.' },
      { title: 'Project & Unit Inventory Matrix', description: 'Real-time status tracking for plots, flats, and commercial units across phases.' },
      { title: 'Site Visit & Activity Timeline', description: 'Schedule site visits, log call outcomes, and track executive follow-up discipline.' },
      { title: 'Cost Sheet & Milestone Billing', description: 'Generate booking quotations, demand notices, tax breakdowns, and PDF receipts.' },
      { title: 'Channel Partner / Broker Tracking', description: 'Attribute broker referrals, track bookings, and manage commission approvals cleanly.' },
      { title: 'Buyer Document Vault', description: 'Store KYC, allotment letters, and payment proofs inside private signed storage.' },
    ],
    benefits: [
      'Maximizes ROI on property ad spend by ensuring zero uncontacted leads',
      'Prevents double-booking with a single real-time source of unit availability truth',
      'Standardizes buyer cost sheets, payment schedules, and ledger statements',
    ],
    complianceNotes: [
      'Configurable tax rules for statutory applicability and customizable demand schedules',
      'Role-based sales executive vs. finance approvals for discounts, cancellations, and refunds',
      'Clean analytics tracking (`generate_lead`, `quote_request`) without exposing buyer PII',
    ],
    recommendedProductSlugs: ['customer-relationship-management-software', 'enterprise-resource-planning-software'],
    recommendedServiceSlugs: ['crm-development', 'web-development', 'seo-digital-marketing'],
    metaTitle: 'Real Estate CRM, Property Booking & Lead Management Software | Unbroken Technologies',
    metaDescription:
      'Custom real estate CRM, unit inventory tracking, site-visit pipelines, milestone billing, and property portals built by Unbroken Technologies.',
    seoKeywords: [
      'Real Estate CRM Software India',
      'Property Management Software Kolkata',
      'Builder Milestone Billing Software',
      'Real Estate Lead Management System',
      'Channel Partner CRM Development',
    ],
    faqs: [
      {
        question: 'Can leads from website enquiry forms and ad campaigns flow directly into the CRM?',
        answer:
          'Yes. Website forms automatically capture UTM source/campaign parameters and route enquiries into your CRM pipeline with notifications.',
      },
      {
        question: 'How does milestone-based buyer billing work?',
        answer:
          'Accepted booking quotations convert seamlessly into milestone invoices with automated tracking of received advances, partial payments, and remaining balance due.',
      },
      {
        question: 'Can sales executives create quotes without modifying posted receipts?',
        answer:
          'Yes. Granular RBAC separates lead and quotation creation from payment verification, reversals, and financial settings.',
      },
    ],
  },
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
    localAreas: ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Medinipur (W)', 'Kharagpur', 'Haldia', 'Bardhaman', 'Kalyani', 'Barasat', 'Barrackpore', 'Malda', 'Berhampore', 'Bankura', 'Purulia', 'Chandannagar'],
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
  {
    slug: "software-company-haldia",
    city: "Haldia",
    region: "West Bengal",
    title: "Software Development for Businesses in Haldia",
    primaryKeyword: "Software Development Services in Haldia",
    description: "Dispatch and warehouse software for Haldia transporters and suppliers. Track vehicle assignments, material movement and proof of delivery.",
    localAreas: [
      "Durgachak",
      "Township",
      "Chaitanyapur",
      "Sutahata"
    ],
    localBusinessNeeds: [
      "Vehicle and driver assignments",
      "Gate entry and exit records",
      "Delivery receipt uploads",
      "Trip expense reconciliation"
    ],
    recommendedIndustries: [
      "logistics",
      "manufacturing"
    ],
    introParagraphs: [
      "When a truck leaves a warehouse, the dispatcher needs to know which order it carries and the accounts team needs a signed delivery record. We can connect both tasks to one trip number.",
      "For a Haldia fleet, a useful first release is a dispatch board that flags delayed loads and missing receipts before billing begins."
    ],
    faqs: [
      {
        question: "Can one truck carry several orders?",
        answer: "Each trip can reference multiple orders with separate drop points and delivery status."
      },
      {
        question: "How do we handle partial deliveries?",
        answer: "A driver can record the quantity accepted and a reason for the balance. The remaining units stay open for review."
      },
      {
        question: "Can billing wait for proof of delivery?",
        answer: "We can require a signed receipt before a trip enters the billing queue."
      }
    ]
  },
  {
    slug: "software-company-bardhaman",
    city: "Bardhaman",
    region: "West Bengal",
    title: "Software Development for Businesses in Bardhaman",
    primaryKeyword: "Software Development Services in Bardhaman",
    description: "Inventory and billing software for Bardhaman wholesalers and rice mills. Connect weighment, batch records, dealer orders and outstanding payments.",
    localAreas: [
      "Curzon Gate",
      "Kalna Road",
      "Golapbag",
      "Burdwan Station"
    ],
    localBusinessNeeds: [
      "Gross and tare weight entries",
      "Batch yield reports",
      "Bag and kilogram conversions",
      "Dealer payment ledgers"
    ],
    recommendedIndustries: [
      "manufacturing",
      "retail-ecommerce"
    ],
    introParagraphs: [
      "A mill buying grain by weight and selling finished goods by bag needs a clear record of how each batch changed. We can link incoming loads to production runs and packed inventory.",
      "Bardhaman distributors can use the same records to reserve stock for dealers and check unpaid balances before dispatch."
    ],
    faqs: [
      {
        question: "Can we import weighbridge readings?",
        answer: "We first review a sample export or device interface. A file import can be used when a live connection is unavailable."
      },
      {
        question: "Can one lot produce several grades?",
        answer: "Each output grade can have its own quantity and rate while retaining the original lot reference."
      },
      {
        question: "Can dealers see their own statements?",
        answer: "A dealer login can show only that account’s invoices, payments and outstanding amounts."
      }
    ]
  },
  {
    slug: "software-company-kalyani",
    city: "Kalyani",
    region: "West Bengal",
    title: "Software Development for Businesses in Kalyani",
    primaryKeyword: "Software Development Services in Kalyani",
    description: "Student portals and admission software for Kalyani institutes. Manage applications, batch allocation, attendance and course fees in one place.",
    localAreas: [
      "Kalyani Ghoshpara",
      "Kalyani Silpanchal",
      "Kalyani Simanta",
      "Block B"
    ],
    localBusinessNeeds: [
      "Application review queues",
      "Batch capacity limits",
      "Attendance by session",
      "Instalment reminders"
    ],
    recommendedIndustries: [
      "education",
      "healthcare"
    ],
    introParagraphs: [
      "An admissions team may collect applications online while teachers keep separate class lists. We can turn an accepted application into a student record without repeating data entry.",
      "For a training centre in Kalyani, start with one course and test the full path from enquiry to enrolment, payment receipt and first attendance."
    ],
    faqs: [
      {
        question: "Can applicants upload missing documents later?",
        answer: "Reviewers can request a specific document and reopen that part of the application."
      },
      {
        question: "What happens when a batch fills up?",
        answer: "New applicants can join a waiting list until an administrator releases a seat."
      },
      {
        question: "Can instructors access only their classes?",
        answer: "Teacher permissions can be restricted to assigned batches and sessions."
      }
    ]
  },
  {
    slug: "software-company-barasat",
    city: "Barasat",
    region: "West Bengal",
    title: "Software Development for Businesses in Barasat",
    primaryKeyword: "Software Development Services in Barasat",
    description: "Appointment and front desk software for Barasat clinics and diagnostic centres. Coordinate bookings, reception queues and payment receipts.",
    localAreas: [
      "Chapadali",
      "Colony More",
      "Navapally",
      "Hridaypur"
    ],
    localBusinessNeeds: [
      "Practitioner schedules",
      "Walk-in token numbers",
      "Rescheduling notifications",
      "Daily counter summaries"
    ],
    recommendedIndustries: [
      "healthcare",
      "retail-ecommerce"
    ],
    introParagraphs: [
      "A busy reception desk needs to see phone bookings and walk-ins together. A shared appointment calendar can show the next available slot and the current queue for each practitioner.",
      "For Barasat clinics with several counters, we can separate scheduling permissions from payment access and keep a record of changes."
    ],
    faqs: [
      {
        question: "Can we reserve slots for walk-ins?",
        answer: "A centre can set aside part of each session and release unused slots when needed."
      },
      {
        question: "How are cancellations handled?",
        answer: "The original booking can be marked cancelled with a reason while the time becomes available again."
      },
      {
        question: "Can staff close each counter separately?",
        answer: "A shift report can group receipts by counter, payment method and operator."
      }
    ]
  },
  {
    slug: "software-company-barrackpore",
    city: "Barrackpore",
    region: "West Bengal",
    title: "Software Development for Businesses in Barrackpore",
    primaryKeyword: "Software Development Services in Barrackpore",
    description: "Multi-store retail software for Barrackpore businesses. Track stock transfers, barcode billing, exchanges and branch sales.",
    localAreas: [
      "Chiriamore",
      "Titagarh",
      "Palta",
      "Ichapur"
    ],
    localBusinessNeeds: [
      "Barcode product lookup",
      "Branch transfer approvals",
      "Invoice-linked exchanges",
      "End-of-day sales reports"
    ],
    recommendedIndustries: [
      "retail-ecommerce",
      "logistics"
    ],
    introParagraphs: [
      "A shop may have an item out of stock while another branch has it on the shelf. We can show availability by store and let staff request a transfer from the billing desk.",
      "A Barrackpore retailer can pilot transfers between two outlets, checking how dispatched items, shortages and receipts appear in the stock ledger."
    ],
    faqs: [
      {
        question: "When does transferred stock become available?",
        answer: "The receiving branch confirms the quantity. Until then the stock can be shown as in transit."
      },
      {
        question: "Can an exchange reference the original bill?",
        answer: "Staff can retrieve the sale, select eligible items and record any price difference."
      },
      {
        question: "Can managers compare stores?",
        answer: "A consolidated dashboard can compare sales, returns and closing stock by branch."
      }
    ]
  },
  {
    slug: "software-company-malda",
    city: "Malda",
    region: "West Bengal",
    title: "Software Development for Businesses in Malda",
    primaryKeyword: "Software Development Services in Malda",
    description: "Produce trading software for Malda merchants. Record mango lots, grading, packing, buyer allocations and supplier settlements.",
    localAreas: [
      "English Bazar",
      "Old Malda",
      "Rathbari",
      "Mokdumpur"
    ],
    localBusinessNeeds: [
      "Supplier lot registration",
      "Grade and packing records",
      "Buyer allocations",
      "Wastage and settlement reports"
    ],
    recommendedIndustries: [
      "logistics",
      "retail-ecommerce"
    ],
    introParagraphs: [
      "A consignment can arrive in crates, be sorted into several grades and leave in boxes for different buyers. A lot number keeps those movements connected.",
      "For a Malda fruit trader, we can design a daily settlement sheet showing accepted weight, packing costs, damaged produce and the amount due to each supplier."
    ],
    faqs: [
      {
        question: "Can prices change by grade each day?",
        answer: "Each sale can store its agreed rate and date so later price changes leave earlier invoices intact."
      },
      {
        question: "How can we track damaged fruit?",
        answer: "Staff can enter rejected weight and a reason against the incoming lot."
      },
      {
        question: "Can a buyer reserve only part of a lot?",
        answer: "The order can reserve a specific quantity and show the remaining stock for other buyers."
      }
    ]
  },
  {
    slug: "software-company-berhampore",
    city: "Berhampore",
    region: "West Bengal",
    title: "Software Development for Businesses in Berhampore",
    primaryKeyword: "Software Development Services in Berhampore",
    description: "Online catalogues and order management for Berhampore textile and handicraft sellers. Manage design variants, wholesale orders and dispatch.",
    localAreas: [
      "Khagra",
      "Gorabazar",
      "Cossimbazar",
      "Baharampur Court"
    ],
    localBusinessNeeds: [
      "Design and colour catalogues",
      "Wholesale price lists",
      "Made-to-order tracking",
      "Packing lists by order"
    ],
    recommendedIndustries: [
      "retail-ecommerce",
      "manufacturing"
    ],
    introParagraphs: [
      "A fabric design may come in several colours and lengths. We can build a catalogue that shows buyers which combinations are available and which need a production lead time.",
      "For sellers in Berhampore, also known as Baharampur, a wholesale enquiry can become a quotation with quantities, agreed prices and a delivery date."
    ],
    faqs: [
      {
        question: "Can retail and wholesale customers see different rates?",
        answer: "Approved trade accounts can use a separate price list and minimum order quantity."
      },
      {
        question: "Can orders mix ready stock and custom work?",
        answer: "Each line can carry its own fulfilment status and expected dispatch date."
      },
      {
        question: "How do we share a quotation?",
        answer: "A sales user can generate a PDF with selected variants, quantities and terms for buyer review."
      }
    ]
  },
  {
    slug: "software-company-bankura",
    city: "Bankura",
    region: "West Bengal",
    title: "Software Development for Businesses in Bankura",
    primaryKeyword: "Software Development Services in Bankura",
    description: "Workshop and production software for Bankura makers. Plan job cards, material issues, quality checks and customer deliveries.",
    localAreas: [
      "Machantala",
      "Gobindanagar",
      "School Danga",
      "Bishnupur"
    ],
    localBusinessNeeds: [
      "Work allocation by maker",
      "Material issue registers",
      "Rework and rejection logs",
      "Packing deadline alerts"
    ],
    recommendedIndustries: [
      "manufacturing",
      "retail-ecommerce"
    ],
    introParagraphs: [
      "When several makers work on one order, a supervisor needs to know which pieces are ready and where the rest are waiting. Job cards can break an order into small production tasks.",
      "For a Bankura craft workshop, we can link each batch to its materials, inspection notes and packing deadline so the team can plan the next shipment."
    ],
    faqs: [
      {
        question: "Can we record piecework rates?",
        answer: "A job card can store the rate and accepted quantity for supervisor review."
      },
      {
        question: "How are rejected pieces handled?",
        answer: "An inspection can return pieces for rework or mark them as rejected with a reason."
      },
      {
        question: "Can we see orders at risk of delay?",
        answer: "A dashboard can highlight unfinished tasks approaching their packing dates."
      }
    ]
  },
  {
    slug: "software-company-purulia",
    city: "Purulia",
    region: "West Bengal",
    title: "Software Development for Businesses in Purulia",
    primaryKeyword: "Software Development Services in Purulia",
    description: "Booking websites and reservation tools for Purulia stays and tour operators. Manage rooms, trip itineraries, deposits and guest enquiries.",
    localAreas: [
      "Raghunathpur",
      "Jhalda",
      "Baghmundi",
      "Ajodhya Hills"
    ],
    localBusinessNeeds: [
      "Room availability calendars",
      "Vehicle and guide allocation",
      "Deposit and balance tracking",
      "Guest itinerary generation"
    ],
    recommendedIndustries: [
      "travel-tourism",
      "logistics"
    ],
    introParagraphs: [
      "A weekend package may include rooms, a vehicle and a local guide. We can display availability for each resource before the operator confirms a booking.",
      "For a Purulia homestay, the first step can be a mobile booking enquiry linked to a calendar. Staff can review the dates, send a quote and record an advance."
    ],
    faqs: [
      {
        question: "Can rooms be held before payment?",
        answer: "A temporary reservation can expire automatically after an agreed time limit."
      },
      {
        question: "What if guests change dates?",
        answer: "Staff can check the new dates against available rooms before moving the reservation."
      },
      {
        question: "Can we sell day trips without rooms?",
        answer: "An itinerary can include transport and activities independently of accommodation."
      }
    ]
  },
  {
    slug: "software-company-chandannagar",
    city: "Chandannagar",
    region: "West Bengal",
    title: "Software Development for Businesses in Chandannagar",
    primaryKeyword: "Software Development Services in Chandannagar",
    description: "Pre-order websites and delivery tools for Chandannagar food businesses. Plan production, pickup slots, custom boxes and local delivery.",
    localAreas: [
      "Strand Road",
      "Mankundu",
      "Bhadreswar",
      "Chinsurah"
    ],
    localBusinessNeeds: [
      "Custom assortment selection",
      "Pickup slot limits",
      "Daily preparation totals",
      "Delivery zone pricing"
    ],
    recommendedIndustries: [
      "retail-ecommerce",
      "logistics"
    ],
    introParagraphs: [
      "A sweet shop taking festival orders needs to know what to prepare before customers arrive. A pre-order page can collect box selections, quantities and pickup times.",
      "For Chandannagar shops, we can turn confirmed orders into an item-wise kitchen list and a separate packing queue for each collection counter."
    ],
    faqs: [
      {
        question: "Can we limit orders for a festival date?",
        answer: "Set a production limit for each item or time slot and close it once capacity is reached."
      },
      {
        question: "How do mixed boxes affect preparation totals?",
        answer: "The system can break each box into its component items before adding up the kitchen list."
      },
      {
        question: "Can customers choose collection or delivery?",
        answer: "Checkout can offer collection slots or calculate delivery charges for supported postal codes."
      }
    ]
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
  html: '/images/technologies/html5.svg',
  css3: '/images/technologies/css3.svg',
  css: '/images/technologies/css3.svg',
  bootstrap: '/images/technologies/bootstrap.svg',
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
  php: '/images/technologies/php.svg',
  laravel: '/images/technologies/laravel.svg',
  codeigniter: '/images/technologies/codeigniter.svg',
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
