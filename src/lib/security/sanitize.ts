const DANGEROUS_TAGS_RE = /<(script|iframe|object|embed|style|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1>|<(script|iframe|object|embed|style|link|meta|base)\b[^>]*\/?>/gi;
const EVENT_HANDLER_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_URI_RE = /(href|src|action)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html):[^"']*\2/gi;

/**
 * Strips dangerous HTML tags, inline event handlers, and javascript: URIs
 * before rendering CMS-authored HTML via dangerouslySetInnerHTML.
 */
export function sanitizeCmsHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(DANGEROUS_TAGS_RE, '')
    .replace(EVENT_HANDLER_RE, '')
    .replace(JS_URI_RE, '$1="#"');
}
