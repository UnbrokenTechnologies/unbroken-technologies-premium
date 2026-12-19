import React from 'react';
import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import { registerPdfFonts, getBrandingLogoDataPath } from '@/lib/pdf/fonts';
import {
  FinancialDocumentPdf,
  type FinancialPdfPayload,
} from '@/lib/pdf/FinancialDocumentPdf';

export async function generateUpiQrDataUrl(params: {
  upiId: string;
  payeeName: string;
  amount?: number | string;
  note?: string;
}): Promise<string> {
  const url = new URL('upi://pay');
  url.searchParams.set('pa', params.upiId);
  url.searchParams.set('pn', params.payeeName);
  url.searchParams.set('cu', 'INR');
  if (params.amount && Number(params.amount) > 0) {
    url.searchParams.set('am', Number(params.amount).toFixed(2));
  }
  if (params.note) {
    url.searchParams.set('tn', params.note);
  }
  return QRCode.toDataURL(url.toString(), { margin: 1, width: 160 });
}

export async function renderFinancialPdfBuffer(
  payload: Omit<FinancialPdfPayload, 'logoSrc'> & { logoSrc?: string }
): Promise<Buffer> {
  registerPdfFonts();
  const fullPayload: FinancialPdfPayload = {
    ...payload,
    logoSrc: payload.logoSrc || getBrandingLogoDataPath(),
  };

  return renderToBuffer(
    React.createElement(FinancialDocumentPdf, { data: fullPayload }) as unknown as React.ReactElement<DocumentProps>
  );
}
