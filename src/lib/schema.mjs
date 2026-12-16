import { z } from 'zod';

export const familyIds = ['identity_documents', 'justice', 'money_payments', 'social_security', 'employment_support', 'housing', 'health', 'education', 'utilities_billing', 'transport', 'local_wilaya', 'digital_safety'];
export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const code = z.string().regex(/^(?:0[1-9]|[1-5][0-9]|6[0-9])$/);
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => {
  const date = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === s && s <= new Date().toISOString().slice(0, 10);
}, 'A real, non-future ISO date is required');
const text = z.string().trim().min(1).max(600);
export const translation = z.object({
  title: text, summary: text, who: text,
  requirements: z.array(text).min(1), steps: z.array(text).min(1), cost: text, delay: text,
}).strict();
export const serviceSchema = z.object({
  id, family: z.enum(familyIds), scope: z.enum(['national', 'wilaya', 'commune']),
  wilayas: z.union([z.literal('all'), z.array(code).min(1)]), provider_id: id,
  translation_status: z.enum(['complete', 'pending']).default('complete'),
  i18n: z.object({ ar: translation, fr: translation.optional() }).strict(),
  official_url: z.string().url(), alternatives: z.array(z.string().url()),
  channels: z.array(z.enum(['web', 'mobile_app', 'ussd', 'office'])).min(1),
  languages: z.array(z.enum(['ar', 'fr'])).min(1), cost_dzd: z.number().nonnegative().nullable(),
  delay: text, verified_at: isoDate.nullable(),
  confidence: z.enum(['high', 'medium', 'low']), status: z.enum(['verified', 'stale', 'broken', 'draft']),
  sources: z.array(z.string().url()).min(1), notes: z.string(),
}).strict().superRefine((s, ctx) => {
  if (!s.i18n.fr && s.translation_status !== 'pending') ctx.addIssue({ code: 'custom', path: ['i18n', 'fr'], message: 'Missing French requires pending translation' });
  if (s.status !== 'draft' && !s.verified_at) ctx.addIssue({ code: 'custom', path: ['verified_at'], message: 'Published services require a real verification date' });
  if (s.status !== 'draft' && new Set(s.sources).size < 2) ctx.addIssue({ code: 'custom', path: ['sources'], message: 'Two distinct reviewed sources required before publishing' });
  if (s.status === 'broken' && !s.alternatives.length && !s.channels.some(c => c === 'office' || c === 'ussd')) ctx.addIssue({ code: 'custom', path: ['alternatives'], message: 'Broken services need an alternative channel' });
  if (s.scope !== 'national' && s.wilayas === 'all') ctx.addIssue({ code: 'custom', path: ['wilayas'], message: 'Local scope needs explicit wilaya coverage' });
});
export const providerSchema = z.object({ id, name_ar: text, name_fr: text, official_url: z.string().url() }).strict();
export const wilayaSchema = z.object({ code, name_ar: text, name_fr: text, lat: z.number().min(18).max(38), lng: z.number().min(-10).max(13) }).strict();
export function isAllowedUrl(value, hosts) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port && hosts.has(u.hostname);
  } catch { return false; }
}
export function isPublished(s) { return s.status !== 'draft'; }
export function effectiveStatus(s, today = new Date()) {
  if (s.status === 'verified' && s.verified_at && today.valueOf() - new Date(`${s.verified_at}T00:00:00Z`).valueOf() > 90 * 86400000) return 'stale';
  return s.status;
}
