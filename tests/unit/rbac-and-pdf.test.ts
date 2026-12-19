import { describe, it, expect } from 'vitest';
import { checkPermission, assertPermission, type StaffSession } from '@/lib/permissions/rbac';
import { renderFinancialPdfBuffer, generateUpiQrDataUrl } from '@/lib/pdf/render';
import type { DocumentTemplateCode } from '@/types/database';

function makeSession(roles: string[], perms: StaffSession['permissions']): StaffSession {
  return {
    userId: 'user-1',
    email: 'staff@unbroken-tech.in',
    fullName: 'Test User',
    roles,
    permissions: perms,
    isSuperAdmin: roles.includes('super_admin'),
  };
}

describe('RBAC Permission Enforcement', () => {
  it('restricts Sales Executive from reversing financial transactions', () => {
    const salesExec = makeSession(['sales_executive'], new Set(['quotations.create', 'leads.view']));
    expect(checkPermission(salesExec, 'quotations.create')).toBe(true);
    expect(checkPermission(salesExec, 'payments.reverse')).toBe(false);
    expect(() => assertPermission(salesExec, 'payments.reverse')).toThrow('Forbidden');
  });

  it('restricts Content Manager from financial and settings modules', () => {
    const contentMgr = makeSession(['content_manager'], new Set(['cms.view', 'cms.manage']));
    expect(checkPermission(contentMgr, 'cms.manage')).toBe(true);
    expect(checkPermission(contentMgr, 'invoices.issue')).toBe(false);
    expect(checkPermission(contentMgr, 'settings.manage')).toBe(false);
  });

  it('grants Super Admin full permission coverage', () => {
    const superAdmin = makeSession(['super_admin'], new Set());
    expect(checkPermission(superAdmin, 'payments.reverse')).toBe(true);
    expect(checkPermission(superAdmin, 'permissions.manage')).toBe(true);
  });
});

describe('Multi-Page A4 PDF Rendering with ₹ Rupee Font & UPI QR', () => {
  it('renders valid multi-page PDF buffers across all 3 templates', async () => {
    const qr = await generateUpiQrDataUrl({
      upiId: 'unbroken@upi',
      payeeName: 'Unbroken Technologies',
      amount: 70000,
      note: 'UT/26-27/0001',
    });
    expect(qr.startsWith('data:image/png;base64,')).toBe(true);

    const manyItems = Array.from({ length: 24 }).map((_, idx) => ({
      slNo: idx + 1,
      name: `Enterprise Module #${idx + 1}`,
      description: 'Includes architecture, API development, validation, and documentation.',
      hsnSacCode: '998314',
      quantity: 1,
      unit: 'Module',
      rate: 3000,
      discount: 0,
      taxableValue: 3000,
      cgst: 270,
      sgst: 270,
      igst: 0,
      lineTotal: 3540,
    }));

    const templates: DocumentTemplateCode[] = [
      'premium_corporate',
      'modern_minimal',
      'classic_professional',
    ];

    for (const templateCode of templates) {
      const pdfBuffer = await renderFinancialPdfBuffer({
        kind: 'TAX INVOICE',
        templateCode,
        qrCodeDataUrl: qr,
        company: {
          legalName: 'Unbroken Technologies',
          address: 'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091',
          email: 'info@unbroken-tech.in',
          phone: '+91 8918035775',
          website: 'https://www.unbroken-tech.in',
        },
        document: {
          number: 'UT/26-27/0001',
          date: '19 Dec 2026',
          secondaryDateLabel: 'Due Date',
          secondaryDateValue: '03 Jan 2027',
          projectName: 'Multi-Page Enterprise Suite',
          placeOfSupply: 'West Bengal (19)',
        },
        customer: {
          name: 'Test Client',
          companyName: 'Acme India Pvt Ltd',
          address: 'Kolkata, West Bengal',
          phone: '+91 9876543210',
          email: 'billing@acme.example',
        },
        taxEnabled: true,
        isInterstate: false,
        items: manyItems,
        totals: {
          subtotal: 72000,
          discount: 0,
          taxableAmount: 72000,
          cgstAmount: 6480,
          sgstAmount: 6480,
          igstAmount: 0,
          grandTotal: 84960,
          amountPaid: 35000,
          balanceDue: 49960,
        },
        bank: {
          accountName: 'Unbroken Technologies',
          bankName: 'HDFC Bank',
          accountNumber: '50200012345678',
          ifscCode: 'HDFC0000123',
          upiId: 'unbroken@upi',
        },
        termsAndConditions: 'Payment due within 15 days.',
      });

      expect(Buffer.isBuffer(pdfBuffer)).toBe(true);
      expect(pdfBuffer.byteLength).toBeGreaterThan(5000);
      expect(pdfBuffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    }
  }, 30000);
});
