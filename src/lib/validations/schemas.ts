import { z } from 'zod';

const phoneRegex = /^\+?[0-9\s()-]{10,18}$/;
const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const enquirySchema = z.object({
  type: z.enum(['contact', 'quote', 'consultation', 'demo']).default('contact'),
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email address is required').max(255),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid 10–15 digit phone number'),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  serviceOrProduct: z.string().trim().max(160).optional().or(z.literal('')),
  budgetRange: z.string().trim().max(80).optional().or(z.literal('')),
  timeline: z.string().trim().max(80).optional().or(z.literal('')),
  preferredDate: z.string().trim().max(40).optional().or(z.literal('')),
  preferredTimeSlot: z.string().trim().max(40).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please share at least 10 characters about your requirement').max(3000),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  landingPage: z.string().max(255).optional(),
  honeypot: z.string().max(0, 'Invalid submission').optional().or(z.literal('')),
});

export const customerSchema = z.object({
  customerType: z.enum(['individual', 'company']).default('company'),
  customerName: z.string().trim().min(2, 'Customer name is required').max(150),
  companyName: z.string().trim().max(150).optional().or(z.literal('')),
  contactPerson: z.string().trim().max(120).optional().or(z.literal('')),
  designation: z.string().trim().max(100).optional().or(z.literal('')),
  mobile: z.string().trim().regex(phoneRegex, 'Valid mobile number required'),
  whatsapp: z.string().trim().max(20).optional().or(z.literal('')),
  email: z.string().trim().email('Valid email required').optional().or(z.literal('')),
  gstin: z.string().trim().toUpperCase().regex(gstinRegex, 'Invalid 15-character GSTIN').optional().or(z.literal('')),
  pan: z.string().trim().toUpperCase().regex(panRegex, 'Invalid 10-character PAN').optional().or(z.literal('')),
  billingAddress: z.string().trim().max(500).optional().or(z.literal('')),
  shippingAddress: z.string().trim().max(500).optional().or(z.literal('')),
  country: z.string().trim().default('India'),
  state: z.string().trim().default('West Bengal'),
  stateCode: z.string().trim().default('19'),
  city: z.string().trim().max(100).optional().or(z.literal('')),
  pinCode: z.string().trim().max(12).optional().or(z.literal('')),
  paymentTerms: z.string().trim().max(120).optional().or(z.literal('')),
  openingBalance: z.coerce.number().default(0),
  internalNotes: z.string().trim().max(2000).optional().or(z.literal('')),
  status: z.enum(['active', 'inactive', 'blocked']).default('active'),
});

export const lineItemSchema = z.object({
  itemId: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1, 'Item name is required').max(200),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  hsnSacCode: z.string().trim().max(20).optional().or(z.literal('')),
  quantity: z.coerce.number().positive('Quantity must be > 0'),
  unit: z.string().trim().min(1).default('Project'),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
  discountType: z.enum(['fixed', 'percent']).default('fixed'),
  discountValue: z.coerce.number().min(0).default(0),
  taxRate: z.coerce.number().min(0).max(100).default(0),
});

export const quotationSchema = z.object({
  customerId: z.string().uuid('Select a customer'),
  leadId: z.string().uuid().nullable().optional(),
  projectName: z.string().trim().min(2, 'Project name is required').max(200),
  quotationDate: z.string().min(1),
  validityDays: z.coerce.number().int().min(1).max(365).default(7),
  developmentTimelineDays: z.coerce.number().int().min(1).max(730).default(45),
  currency: z.string().default('INR'),
  taxEnabled: z.boolean().default(false),
  taxMode: z.enum(['exclusive', 'inclusive']).default('exclusive'),
  placeOfSupplyState: z.string().default('West Bengal'),
  placeOfSupplyCode: z.string().default('19'),
  overallDiscountType: z.enum(['fixed', 'percent']).default('fixed'),
  overallDiscountValue: z.coerce.number().min(0).default(0),
  additionalCharges: z.coerce.number().min(0).default(0),
  roundingEnabled: z.boolean().default(true),
  items: z.array(lineItemSchema).min(1, 'Add at least one line item'),
  milestones: z.array(
    z.object({
      title: z.string().trim().min(1),
      percentage: z.coerce.number().positive().max(100),
      dueStage: z.string().optional(),
    })
  ).optional(),
  projectOverview: z.string().optional(),
  scopeOfWork: z.string().optional(),
  keyDeliverables: z.array(z.string()).optional(),
  featuresModules: z.array(z.string()).optional(),
  technologyStack: z.array(z.string()).optional(),
  maintenanceSupport: z.string().optional(),
  exclusions: z.string().optional(),
  termsAndConditions: z.string().optional(),
  additionalNotes: z.string().optional(),
  templateCode: z.enum(['premium_corporate', 'modern_minimal', 'classic_professional']).default('premium_corporate'),
});

export const paymentRecordSchema = z.object({
  customerId: z.string().uuid(),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  paymentDate: z.string().min(1),
  methodCode: z.string().min(1),
  bankAccountId: z.string().uuid().nullable().optional(),
  transactionReference: z.string().trim().max(120).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  paymentProofPath: z.string().optional().nullable(),
  allocations: z.array(
    z.object({
      invoiceId: z.string().uuid(),
      amount: z.coerce.number().positive(),
    })
  ).default([]),
  idempotencyKey: z.string().optional(),
});
