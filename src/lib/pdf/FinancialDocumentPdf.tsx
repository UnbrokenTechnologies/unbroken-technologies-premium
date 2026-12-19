import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import type { DocumentTemplateCode } from '@/types/database';
import { amountInWordsINR } from '@/lib/finance/amount-in-words';
import { formatINR } from '@/lib/utils';

export interface PdfLineItem {
  slNo: number;
  name: string;
  description?: string | null;
  hsnSacCode?: string | null;
  quantity: number | string;
  unit: string;
  rate: number | string;
  discount: number | string;
  taxableValue: number | string;
  cgst: number | string;
  sgst: number | string;
  igst: number | string;
  lineTotal: number | string;
}

export interface PdfMilestoneItem {
  title: string;
  percentage: number | string;
  amount: number | string;
  dueStage?: string | null;
}

export interface FinancialPdfPayload {
  kind: 'QUOTATION' | 'TAX INVOICE' | 'INVOICE' | 'PROFORMA INVOICE' | 'BILL OF SUPPLY' | 'PAYMENT RECEIPT' | 'CREDIT NOTE' | 'CUSTOMER STATEMENT' | 'BUSINESS REPORT';
  templateCode: DocumentTemplateCode;
  logoSrc: string;
  qrCodeDataUrl?: string | null;
  signatureSrc?: string | null;
  stampSrc?: string | null;
  company: {
    legalName: string;
    address: string;
    email: string;
    phone: string;
    website: string;
    gstin?: string | null;
    pan?: string | null;
  };
  document: {
    number: string;
    date: string;
    secondaryDateLabel?: string;
    secondaryDateValue?: string;
    referenceLabel?: string;
    referenceValue?: string;
    projectName?: string | null;
    placeOfSupply?: string | null;
    validityNote?: string | null;
    timelineNote?: string | null;
  };
  customer: {
    name: string;
    companyName?: string | null;
    address?: string | null;
    gstin?: string | null;
    phone?: string | null;
    email?: string | null;
  };
  taxEnabled: boolean;
  isInterstate: boolean;
  items: PdfLineItem[];
  milestones?: PdfMilestoneItem[];
  totals: {
    subtotal: number | string;
    discount: number | string;
    taxableAmount: number | string;
    cgstAmount: number | string;
    sgstAmount: number | string;
    igstAmount: number | string;
    additionalCharges?: number | string;
    roundOff?: number | string;
    grandTotal: number | string;
    advanceApplied?: number | string;
    amountPaid?: number | string;
    balanceDue?: number | string;
  };
  bank?: {
    accountName: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    branch?: string | null;
    upiId?: string | null;
  } | null;
  narrativeSections?: { title: string; body: string }[];
  termsAndConditions?: string | null;
  footerNote?: string | null;
}

function createStyles(template: DocumentTemplateCode) {
  const accent =
    template === 'premium_corporate'
      ? '#08A9DB'
      : template === 'modern_minimal'
      ? '#328BCB'
      : '#3467C8';
  const headerBg =
    template === 'premium_corporate'
      ? '#071326'
      : template === 'modern_minimal'
      ? '#FFFFFF'
      : '#F5F8FC';
  const headerText = template === 'premium_corporate' ? '#FFFFFF' : '#101828';

  return StyleSheet.create({
    page: {
      fontFamily: 'NotoSans',
      fontSize: 8.5,
      color: '#101828',
      backgroundColor: '#FFFFFF',
      paddingTop: 28,
      paddingBottom: 52,
      paddingHorizontal: 28,
    },
    headerCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: headerBg,
      borderRadius: 6,
      padding: 14,
      borderBottomWidth: 3,
      borderBottomColor: accent,
      marginBottom: 14,
    },
    logoBox: {
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 4,
      marginBottom: 6,
      alignSelf: 'flex-start',
    },
    logo: {
      height: 30,
      width: 100,
      objectFit: 'contain',
    },
    companyTitle: {
      fontSize: 11,
      fontWeight: 'bold',
      color: headerText,
    },
    companyMeta: {
      fontSize: 7.5,
      color: template === 'premium_corporate' ? '#CBD5E1' : '#475467',
      marginTop: 2,
      maxWidth: 290,
    },
    docTitleBox: {
      alignItems: 'flex-end',
    },
    docTitle: {
      fontSize: 15,
      fontWeight: 'bold',
      color: template === 'premium_corporate' ? '#08A9DB' : accent,
      letterSpacing: 0.6,
    },
    docNumber: {
      fontSize: 10,
      fontWeight: 'bold',
      color: headerText,
      marginTop: 3,
    },
    docDate: {
      fontSize: 7.8,
      color: template === 'premium_corporate' ? '#CBD5E1' : '#475467',
      marginTop: 2,
    },
    infoGrid: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 14,
    },
    infoCol: {
      flex: 1,
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 6,
      padding: 10,
      backgroundColor: '#F5F8FC',
    },
    infoLabel: {
      fontSize: 7,
      fontWeight: 'bold',
      color: accent,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    infoStrong: {
      fontSize: 9.5,
      fontWeight: 'bold',
      color: '#101828',
      marginBottom: 2,
    },
    infoText: {
      fontSize: 8,
      color: '#475467',
      lineHeight: 1.4,
    },
    table: {
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 4,
      marginBottom: 12,
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: '#071326',
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 7.5,
      paddingVertical: 7,
      paddingHorizontal: 6,
    },
    tableRow: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: '#E4EAF2',
      paddingVertical: 6,
      paddingHorizontal: 6,
      alignItems: 'flex-start',
    },
    tableRowAlt: {
      backgroundColor: '#F9FBFD',
    },
    colSl: { width: '5%' },
    colDesc: { width: '37%' },
    colHsn: { width: '9%' },
    colQty: { width: '8%', textAlign: 'right' },
    colRate: { width: '12%', textAlign: 'right' },
    colTax: { width: '13%', textAlign: 'right' },
    colTotal: { width: '16%', textAlign: 'right' },
    summaryWrapper: {
      flexDirection: 'row',
      gap: 14,
      marginTop: 4,
      marginBottom: 12,
    },
    leftSummary: {
      flex: 1.15,
      gap: 8,
    },
    rightTotals: {
      flex: 0.85,
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 6,
      padding: 10,
      backgroundColor: '#FFFFFF',
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 3,
      fontSize: 8.2,
      color: '#475467',
    },
    grandTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 6,
      paddingTop: 7,
      borderTopWidth: 1.5,
      borderTopColor: accent,
      fontSize: 10.5,
      fontWeight: 'bold',
      color: '#071326',
    },
    wordsBox: {
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 6,
      padding: 8,
      backgroundColor: '#F5F8FC',
    },
    bankBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 6,
      padding: 9,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
    },
    qrImage: {
      width: 62,
      height: 62,
    },
    sectionCard: {
      borderWidth: 1,
      borderColor: '#E4EAF2',
      borderRadius: 6,
      padding: 9,
      marginBottom: 8,
    },
    signatureRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: 14,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: '#E4EAF2',
    },
    footer: {
      position: 'absolute',
      bottom: 18,
      left: 28,
      right: 28,
      borderTopWidth: 1,
      borderTopColor: '#E4EAF2',
      paddingTop: 6,
      flexDirection: 'row',
      justifyContent: 'space-between',
      fontSize: 7,
      color: '#64748B',
    },
  });
}

export function FinancialDocumentPdf({ data }: { data: FinancialPdfPayload }) {
  const styles = createStyles(data.templateCode);

  return (
    <Document title={`${data.kind} ${data.document.number}`} author={data.company.legalName}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerCard}>
          <View>
            <View style={styles.logoBox}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={data.logoSrc} style={styles.logo} />
            </View>
            <Text style={styles.companyTitle}>{data.company.legalName}</Text>
            <Text style={styles.companyMeta}>{data.company.address}</Text>
            <Text style={styles.companyMeta}>
              {data.company.email} | {data.company.phone} | {data.company.website}
            </Text>
            {(data.company.gstin || data.company.pan) && (
              <Text style={styles.companyMeta}>
                {data.company.gstin ? `GSTIN: ${data.company.gstin}` : ''}
                {data.company.gstin && data.company.pan ? '   |   ' : ''}
                {data.company.pan ? `PAN: ${data.company.pan}` : ''}
              </Text>
            )}
          </View>

          <View style={styles.docTitleBox}>
            <Text style={styles.docTitle}>{data.kind}</Text>
            <Text style={styles.docNumber}>{data.document.number}</Text>
            <Text style={styles.docDate}>Date: {data.document.date}</Text>
            {data.document.secondaryDateLabel && data.document.secondaryDateValue && (
              <Text style={styles.docDate}>
                {data.document.secondaryDateLabel}: {data.document.secondaryDateValue}
              </Text>
            )}
            {data.document.referenceLabel && data.document.referenceValue && (
              <Text style={styles.docDate}>
                {data.document.referenceLabel}: {data.document.referenceValue}
              </Text>
            )}
          </View>
        </View>

        {/* Customer & Project Info */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Bill To / Customer</Text>
            <Text style={styles.infoStrong}>
              {data.customer.companyName || data.customer.name}
            </Text>
            {data.customer.companyName && (
              <Text style={styles.infoText}>Attn: {data.customer.name}</Text>
            )}
            {data.customer.address && <Text style={styles.infoText}>{data.customer.address}</Text>}
            {(data.customer.phone || data.customer.email) && (
              <Text style={styles.infoText}>
                {[data.customer.phone, data.customer.email].filter(Boolean).join(' • ')}
              </Text>
            )}
            {data.customer.gstin && (
              <Text style={styles.infoText}>Customer GSTIN: {data.customer.gstin}</Text>
            )}
          </View>

          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Document &amp; Engagement Details</Text>
            {data.document.projectName && (
              <Text style={styles.infoStrong}>Project: {data.document.projectName}</Text>
            )}
            {data.document.placeOfSupply && (
              <Text style={styles.infoText}>Place of Supply: {data.document.placeOfSupply}</Text>
            )}
            {data.document.validityNote && (
              <Text style={styles.infoText}>{data.document.validityNote}</Text>
            )}
            {data.document.timelineNote && (
              <Text style={styles.infoText}>{data.document.timelineNote}</Text>
            )}
            <Text style={styles.infoText}>Currency: INR (₹)</Text>
          </View>
        </View>

        {/* Line Items Table (Repeating Header on Multi-Page) */}
        <View style={styles.table}>
          <View style={styles.tableHeader} fixed>
            <Text style={styles.colSl}>#</Text>
            <Text style={styles.colDesc}>Item / Service Description</Text>
            <Text style={styles.colHsn}>HSN/SAC</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colRate}>Rate</Text>
            <Text style={styles.colTax}>{data.taxEnabled ? 'Tax' : 'Disc'}</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>

          {data.items.map((item, idx) => (
            <View
              key={idx}
              wrap={false}
              style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
            >
              <Text style={styles.colSl}>{item.slNo}</Text>
              <View style={styles.colDesc}>
                <Text style={{ fontWeight: 'bold', fontSize: 8.3 }}>{item.name}</Text>
                {item.description ? (
                  <Text style={{ fontSize: 7.4, color: '#475467', marginTop: 1.5 }}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.colHsn}>{item.hsnSacCode || '—'}</Text>
              <Text style={styles.colQty}>
                {item.quantity} {item.unit}
              </Text>
              <Text style={styles.colRate}>{formatINR(item.rate)}</Text>
              <Text style={styles.colTax}>
                {data.taxEnabled
                  ? formatINR(Number(item.cgst) + Number(item.sgst) + Number(item.igst))
                  : formatINR(item.discount)}
              </Text>
              <Text style={[styles.colTotal, { fontWeight: 'bold' }]}>
                {formatINR(item.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        {/* Summary, Words & Bank */}
        <View style={styles.summaryWrapper} wrap={false}>
          <View style={styles.leftSummary}>
            <View style={styles.wordsBox}>
              <Text style={styles.infoLabel}>Amount in Words</Text>
              <Text style={{ fontSize: 8.3, fontWeight: 'bold', color: '#101828' }}>
                {amountInWordsINR(data.totals.grandTotal)}
              </Text>
            </View>

            {data.bank && (
              <View style={styles.bankBox}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.infoLabel}>Bank &amp; Payment Details</Text>
                  <Text style={styles.infoText}>Account Name: {data.bank.accountName}</Text>
                  <Text style={styles.infoText}>
                    Bank: {data.bank.bankName} {data.bank.branch ? `(${data.bank.branch})` : ''}
                  </Text>
                  <Text style={styles.infoText}>
                    A/C: {data.bank.accountNumber} | IFSC: {data.bank.ifscCode}
                  </Text>
                  {data.bank.upiId && <Text style={styles.infoText}>UPI ID: {data.bank.upiId}</Text>}
                </View>
                {data.qrCodeDataUrl ? (
                  // eslint-disable-next-line jsx-a11y/alt-text
                  <Image src={data.qrCodeDataUrl} style={styles.qrImage} />
                ) : null}
              </View>
            )}
          </View>

          <View style={styles.rightTotals}>
            <View style={styles.totalRow}>
              <Text>Subtotal</Text>
              <Text>{formatINR(data.totals.subtotal)}</Text>
            </View>
            {Number(data.totals.discount) > 0 && (
              <View style={styles.totalRow}>
                <Text>Discount</Text>
                <Text>-{formatINR(data.totals.discount)}</Text>
              </View>
            )}
            <View style={styles.totalRow}>
              <Text>Taxable Value</Text>
              <Text>{formatINR(data.totals.taxableAmount)}</Text>
            </View>
            {data.taxEnabled && !data.isInterstate && (
              <>
                <View style={styles.totalRow}>
                  <Text>CGST</Text>
                  <Text>{formatINR(data.totals.cgstAmount)}</Text>
                </View>
                <View style={styles.totalRow}>
                  <Text>SGST</Text>
                  <Text>{formatINR(data.totals.sgstAmount)}</Text>
                </View>
              </>
            )}
            {data.taxEnabled && data.isInterstate && (
              <View style={styles.totalRow}>
                <Text>IGST</Text>
                <Text>{formatINR(data.totals.igstAmount)}</Text>
              </View>
            )}
            {Number(data.totals.additionalCharges || 0) > 0 && (
              <View style={styles.totalRow}>
                <Text>Additional Charges</Text>
                <Text>{formatINR(data.totals.additionalCharges || 0)}</Text>
              </View>
            )}
            {Number(data.totals.roundOff || 0) !== 0 && (
              <View style={styles.totalRow}>
                <Text>Round Off</Text>
                <Text>{formatINR(data.totals.roundOff || 0)}</Text>
              </View>
            )}
            <View style={styles.grandTotalRow}>
              <Text>Grand Total</Text>
              <Text>{formatINR(data.totals.grandTotal)}</Text>
            </View>

            {data.totals.amountPaid !== undefined && (
              <>
                <View style={[styles.totalRow, { marginTop: 4 }]}>
                  <Text>Amount Received</Text>
                  <Text>{formatINR(data.totals.amountPaid)}</Text>
                </View>
                <View style={[styles.totalRow, { fontWeight: 'bold', color: '#B51B83' }]}>
                  <Text>Balance Due</Text>
                  <Text>{formatINR(data.totals.balanceDue || 0)}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Payment Milestones (for Quotations) */}
        {data.milestones && data.milestones.length > 0 && (
          <View style={styles.sectionCard} wrap={false}>
            <Text style={styles.infoLabel}>Payment Schedule</Text>
            {data.milestones.map((m, idx) => (
              <View key={idx} style={styles.totalRow}>
                <Text>
                  {m.title} ({m.percentage}%) {m.dueStage ? `— ${m.dueStage}` : ''}
                </Text>
                <Text style={{ fontWeight: 'bold' }}>{formatINR(m.amount)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Narrative Sections */}
        {data.narrativeSections?.map((sec, idx) => (
          <View key={idx} style={styles.sectionCard} wrap={false}>
            <Text style={styles.infoLabel}>{sec.title}</Text>
            <Text style={styles.infoText}>{sec.body}</Text>
          </View>
        ))}

        {/* Terms & Signature */}
        <View style={styles.signatureRow} wrap={false}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            {data.termsAndConditions ? (
              <>
                <Text style={styles.infoLabel}>Terms &amp; Conditions</Text>
                <Text style={styles.infoText}>{data.termsAndConditions}</Text>
              </>
            ) : null}
          </View>
          <View style={{ alignItems: 'center', minWidth: 130 }}>
            {data.signatureSrc && (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={data.signatureSrc} style={{ height: 32, width: 90, objectFit: 'contain' }} />
            )}
            <Text style={{ fontSize: 8, fontWeight: 'bold', marginTop: 4 }}>
              For {data.company.legalName}
            </Text>
            <Text style={{ fontSize: 7, color: '#64748B' }}>Authorized Signatory</Text>
          </View>
        </View>

        {/* Fixed Page Footer */}
        <View style={styles.footer} fixed>
          <Text>
            {data.footerNote ||
              `${data.company.legalName} • ${data.company.email} • ${data.company.phone}`}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
