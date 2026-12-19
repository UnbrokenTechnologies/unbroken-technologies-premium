import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { BRAND } from '@/config/brand';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  templateCode?: string;
  entityType?: string;
  entityId?: string;
  attachments?: EmailAttachment[];
}

export function wrapBrandedEmailHtml(title: string, bodyHtml: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || BRAND.website;
  return `
  <!DOCTYPE html>
  <html lang="en">
    <body style="margin:0;padding:0;background:#F5F8FC;font-family:Arial,Helvetica,sans-serif;color:#101828;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:16px;border:1px solid #E4EAF2;overflow:hidden;">
              <tr>
                <td style="background:#071326;padding:24px 32px;border-bottom:3px solid #08A9DB;">
                  <img src="${siteUrl}${BRAND.logoPng}" alt="${BRAND.name}" height="42" style="display:block;height:42px;width:auto;background:#FFFFFF;padding:6px 12px;border-radius:8px;" />
                </td>
              </tr>
              <tr>
                <td style="padding:32px;">
                  <h1 style="margin:0 0 16px;font-size:20px;color:#101828;">${title}</h1>
                  <div style="font-size:14px;line-height:1.65;color:#475467;">
                    ${bodyHtml}
                  </div>
                </td>
              </tr>
              <tr>
                <td style="background:#F5F8FC;padding:20px 32px;border-top:1px solid #E4EAF2;font-size:12px;color:#475467;">
                  <strong>${BRAND.name}</strong><br/>
                  ${BRAND.corporateOffice}<br/>
                  ${BRAND.email} | ${BRAND.phone}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendEmailWithLogging(input: SendEmailInput): Promise<{
  sent: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}> {
  const from = process.env.EMAIL_FROM || `${BRAND.name} <${BRAND.email}>`;
  const resendKey = process.env.RESEND_API_KEY;
  const smtpHost = process.env.SMTP_HOST;
  const admin = createSupabaseAdminClient();

  let provider = 'none';
  let status: 'sent' | 'failed' = 'failed';
  let messageId: string | undefined;
  let errorMsg: string | undefined;

  try {
    if (resendKey) {
      provider = 'resend';
      const resend = new Resend(resendKey);
      const { data, error } = await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        attachments: input.attachments?.map((a) => ({
          filename: a.filename,
          content: a.content,
        })),
      });
      if (error) {
        errorMsg = error.message;
      } else {
        status = 'sent';
        messageId = data?.id;
      }
    } else if (smtpHost) {
      provider = 'smtp';
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      });
      const info = await transporter.sendMail({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        attachments: input.attachments?.map((a) => ({
          filename: a.filename,
          content: a.content,
          contentType: a.contentType,
        })),
      });
      status = 'sent';
      messageId = info.messageId;
    } else {
      errorMsg = 'No email provider configured (set RESEND_API_KEY or SMTP_HOST)';
    }
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : 'Unknown email error';
  }

  if (admin) {
    await admin.from('email_delivery_logs').insert({
      template_code: input.templateCode || null,
      recipient_email: input.to,
      subject: input.subject,
      provider,
      provider_message_id: messageId || null,
      status,
      error_message: errorMsg || null,
      entity_type: input.entityType || null,
      entity_id: input.entityId || null,
      sent_at: status === 'sent' ? new Date().toISOString() : null,
    });

    if (status === 'failed' && (resendKey || smtpHost)) {
      await admin.from('background_jobs').insert({
        job_type: 'send_email',
        payload: {
          to: input.to,
          subject: input.subject,
          html: input.html,
          templateCode: input.templateCode,
          entityType: input.entityType,
          entityId: input.entityId,
        },
        status: 'pending',
        next_run_at: new Date(Date.now() + 5 * 60_000).toISOString(),
      });
    }
  }

  return {
    sent: status === 'sent',
    provider,
    messageId,
    error: errorMsg,
  };
}
