import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileDown } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function QuotationPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('quotations.view');
  const { id } = await params;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link href={`/admin/quotations/${id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-royal hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Quotation
        </Link>
        <Button asChild size="sm" variant="brand">
          <a href={`/api/documents/quotation/${id}/pdf`} download>
            <FileDown className="h-4 w-4" /> Download A4 PDF
          </a>
        </Button>
      </div>
      <div className="enterprise-card overflow-hidden h-[82vh]">
        <iframe
          src={`/api/documents/quotation/${id}/pdf`}
          title="Quotation PDF Preview"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}
