import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { checkPermission } from '@/lib/permissions/rbac';

const ALLOWED_BUCKETS = new Set([
  'website-images',
  'product-images',
  'portfolio-images',
  'blog-images',
  'brochures',
  'customer-documents',
  'payment-proofs',
  'expense-receipts',
  'signatures',
  'company-stamps',
]);

const uploadReqSchema = z.object({
  bucket: z.string(),
  fileName: z.string().min(1).max(160),
  contentType: z.string().min(1).max(100),
  sizeBytes: z.number().int().positive().max(25 * 1024 * 1024), // 25 MB limit
});

export async function POST(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = uploadReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid upload request' }, { status: 400 });
  }

  const { bucket, fileName } = parsed.data;
  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: 'Invalid storage bucket' }, { status: 400 });
  }

  const isCmsBucket = ['website-images', 'product-images', 'portfolio-images', 'blog-images', 'brochures'].includes(bucket);
  if (isCmsBucket && !checkPermission(session, 'cms.manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: 'Storage not configured' }, { status: 503 });
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;

  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    return NextResponse.json({ error: error?.message || 'Failed to create signed upload URL' }, { status: 500 });
  }

  return NextResponse.json({
    bucket,
    storagePath,
    signedUrl: data.signedUrl,
    token: data.token,
  });
}
