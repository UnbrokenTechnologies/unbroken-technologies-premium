import { NextRequest, NextResponse } from 'next/server';
import { enquirySchema } from '@/lib/validations/schemas';
import { checkRateLimit, verifyTurnstileToken } from '@/lib/security/rate-limit';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sendEmailWithLogging, wrapBrandedEmailHtml } from '@/lib/email/mailer';
import { escapeHtml } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const rl = checkRateLimit(`enquiry:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many submissions. Please wait a minute and try again.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.honeypot && data.honeypot.length > 0) {
      return NextResponse.json({ error: 'Spam check failed' }, { status: 400 });
    }

    const turnstileOk = await verifyTurnstileToken(body.turnstileToken);
    if (!turnstileOk) {
      return NextResponse.json({ error: 'Bot verification failed' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: 'Database connection is not configured yet. Please email info@unbroken-tech.in directly.' },
        { status: 503 }
      );
    }

    const { data: leadCodeData } = await admin.rpc('generate_document_number', {
      p_doc_type: 'lead',
      p_fy_code: null,
    });
    const leadCode = (leadCodeData as string) || `UT/LEAD/${Date.now().toString().slice(-6)}`;

    const sourceMap = {
      contact: 'website_contact',
      quote: 'request_quote',
      consultation: 'consultation',
      demo: 'product_demo',
    } as const;

    const { data: lead, error: leadErr } = await admin
      .from('leads')
      .insert({
        lead_code: leadCode,
        full_name: data.name,
        company_name: data.company || null,
        email: data.email,
        phone: data.phone,
        source: sourceMap[data.type],
        status: 'new',
        priority: data.type === 'quote' ? 'high' : 'medium',
        service_interest: data.type !== 'demo' ? data.serviceOrProduct || null : null,
        product_interest: data.type === 'demo' ? data.serviceOrProduct || null : null,
        requirements: data.message,
        utm_source: data.utmSource || null,
        utm_medium: data.utmMedium || null,
        utm_campaign: data.utmCampaign || null,
        landing_page: data.landingPage || null,
      })
      .select('id, lead_code')
      .single();

    if (leadErr || !lead) {
      return NextResponse.json({ error: leadErr?.message || 'Failed to save enquiry' }, { status: 500 });
    }

    await admin.from('lead_activities').insert({
      lead_id: lead.id,
      activity_type: 'created',
      title: `New ${data.type} enquiry captured from website`,
      description: data.serviceOrProduct ? `Interest: ${data.serviceOrProduct}` : data.message.slice(0, 140),
    });

    if (data.type === 'consultation') {
      await admin.from('consultation_requests').insert({
        lead_id: lead.id,
        full_name: data.name,
        email: data.email,
        phone: data.phone,
        company_name: data.company || null,
        topic: data.serviceOrProduct || 'Architecture & Discovery Consultation',
        preferred_date: data.preferredDate || null,
        preferred_time_slot: data.preferredTimeSlot || null,
        notes: data.message,
      });
    } else if (data.type === 'demo') {
      await admin.from('demo_requests').insert({
        lead_id: lead.id,
        product_name: data.serviceOrProduct || 'Enterprise Software Demo',
        full_name: data.name,
        email: data.email,
        phone: data.phone,
        company_name: data.company || null,
        preferred_date: data.preferredDate || null,
        requirements: data.message,
      });
    } else if (data.type === 'quote') {
      await admin.from('quotation_requests').insert({
        lead_id: lead.id,
        full_name: data.name,
        email: data.email,
        phone: data.phone,
        company_name: data.company || null,
        service_name: data.serviceOrProduct || null,
        project_title: data.serviceOrProduct || 'Custom Project Quote',
        budget_range: data.budgetRange || null,
        timeline_expectation: data.timeline || null,
        requirements: data.message,
      });
    }

    // Send non-blocking acknowledgement & admin alert
    await sendEmailWithLogging({
      to: data.email,
      subject: `We received your ${data.type} request (${lead.lead_code}) — Unbroken Technologies`,
      html: wrapBrandedEmailHtml(
        'Thank You for Reaching Out',
        `<p>Dear ${escapeHtml(data.name)},</p>
         <p>Thank you for contacting Unbroken Technologies. Your enquiry reference is <strong>${escapeHtml(lead.lead_code)}</strong>.</p>
         <p>Our team will review your requirements and get back to you within 24 business hours.</p>`
      ),
      templateCode: 'lead_enquiry_confirmation',
      entityType: 'lead',
      entityId: lead.id,
    });

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
    if (adminEmail) {
      await sendEmailWithLogging({
        to: adminEmail,
        subject: `[${lead.lead_code}] New ${data.type.toUpperCase()} enquiry from ${data.name}`,
        html: wrapBrandedEmailHtml(
          `New ${data.type.toUpperCase()} Lead: ${escapeHtml(lead.lead_code)}`,
          `<p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
           <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
           <p><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>
           <p><strong>Company:</strong> ${escapeHtml(data.company || 'N/A')}</p>
           <p><strong>Interest:</strong> ${escapeHtml(data.serviceOrProduct || 'N/A')}</p>
           <p><strong>Message:</strong><br/>${escapeHtml(data.message)}</p>`
        ),
        entityType: 'lead',
        entityId: lead.id,
      });
    }

    return NextResponse.json({
      success: true,
      referenceCode: lead.lead_code,
    });
  } catch (error) {
    console.error('Enquiry POST error:', error);
    return NextResponse.json({ error: 'Unexpected error processing enquiry' }, { status: 500 });
  }
}
