export type RoleSlug =
  | 'super_admin'
  | 'admin'
  | 'accountant'
  | 'sales_manager'
  | 'sales_executive'
  | 'project_manager'
  | 'hr_manager'
  | 'content_manager'
  | 'seo_manager'
  | 'employee'
  | 'read_only_viewer';

export type DocumentTemplateCode = 'premium_corporate' | 'modern_minimal' | 'classic_professional';

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'revised'
  | 'converted'
  | 'cancelled';

export type InvoiceDocumentType =
  | 'tax_invoice'
  | 'non_gst_invoice'
  | 'proforma_invoice'
  | 'bill_of_supply';

export type InvoiceStatus =
  | 'draft'
  | 'issued'
  | 'sent'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled'
  | 'credited';

export interface CompanySettings {
  id: string;
  company_name: string;
  legal_name: string;
  tagline: string;
  logo_url: string;
  logo_png_url: string;
  signature_url: string | null;
  stamp_url: string | null;
  email: string;
  support_email: string | null;
  phone: string;
  whatsapp: string | null;
  website: string;
  registered_address: string;
  corporate_address: string;
  country: string;
  state: string;
  state_code: string;
  city: string;
  pin_code: string;
  business_hours: { weekdays: string; saturday: string; sunday: string };
  gst_registered: boolean;
  gstin: string | null;
  pan: string | null;
  cin: string | null;
  default_currency: string;
  timezone: string;
  facebook_url: string | null;
  twitter_url: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  github_url: string | null;
}

export interface SiteSettings {
  id: string;
  quotation_prefix: string;
  invoice_prefix: string;
  proforma_prefix: string;
  receipt_prefix: string;
  credit_note_prefix: string;
  expense_prefix: string;
  default_quotation_validity_days: number;
  default_development_timeline_days: number;
  default_advance_pct: number;
  default_second_pct: number;
  default_final_pct: number;
  default_tax_enabled: boolean;
  default_tax_rate: number;
  default_pdf_template: DocumentTemplateCode;
  default_payment_terms: string;
  default_quotation_terms: string | null;
  default_invoice_terms: string | null;
  default_footer_note: string | null;
  ga_measurement_id: string | null;
  gtm_id: string | null;
  clarity_id: string | null;
  search_console_verification: string | null;
  robots_index_enabled: boolean;
}

export interface Customer {
  id: string;
  customer_code: string;
  customer_type: 'individual' | 'company';
  customer_name: string;
  company_name: string | null;
  contact_person: string | null;
  designation: string | null;
  mobile: string;
  whatsapp: string | null;
  email: string | null;
  gstin: string | null;
  pan: string | null;
  billing_address: string | null;
  shipping_address: string | null;
  country: string;
  state: string;
  state_code: string;
  city: string | null;
  pin_code: string | null;
  payment_terms: string | null;
  opening_balance: number;
  internal_notes: string | null;
  status: 'active' | 'inactive' | 'blocked';
  source_lead_id: string | null;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  short_title: string | null;
  tagline: string | null;
  description: string;
  content_html: string | null;
  icon_name: string | null;
  category: string | null;
  features: string[];
  benefits: string[];
  process_steps: string[];
  deliverables: string[];
  technologies: string[];
  faqs: { question: string; answer: string }[];
  related_slugs: string[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  meta_title: string | null;
  meta_description: string | null;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  tagline: string | null;
  overview: string;
  description: string | null;
  icon_name: string | null;
  cover_image_url: string | null;
  brochure_url: string | null;
  category: string | null;
  deployment_options: string[];
  integrations: string[];
  benefits: string[];
  faqs: { question: string; answer: string }[];
  related_slugs: string[];
  demo_available: boolean;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  meta_title: string | null;
  meta_description: string | null;
}
