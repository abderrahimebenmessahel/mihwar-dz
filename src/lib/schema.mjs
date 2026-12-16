import { z } from 'zod';
export const familyIds = ['identity_documents', 'justice', 'money_payments', 'social_security', 'employment_support', 'housing', 'health', 'education', 'utilities_billing', 'transport', 'local_wilaya', 'digital_safety'];
export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const code = z.string().regex(/^(?:0[1-9]|[1-5][0-9]|6[0-9])$/);
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => { const d = new Date(`${s}T00:00:00Z`); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === s && s <= new Date().toISOString().slice(0, 10); }, 'Observed non-future ISO date required');
const text = z.string().trim().min(1).max(900);
const level = z.enum(['official_page', 'official_statement', 'press', 'unverified']);
export const translation = z.object({ title: text, summary: text, who: text, requirements: z.array(text).min(1), steps: z.array(text).min(1), cost: text, delay: text }).strict();
export const serviceSchema = z.object({
  id, family: z.enum(familyIds), scope: z.enum(['national', 'wilaya', 'commune']), wilayas: z.union([z.literal('all'), z.array(code).min(1)]), provider_id: id,
  translation_status: z.enum(['complete', 'pending']).default('complete'), i18n: z.object({ ar: translation, fr: translation.optional() }).strict(),
  official_url: z.string().url(), alternatives: z.array(z.string().url()), channels: z.array(z.enum(['web', 'mobile_app', 'ussd', 'office'])).min(1), languages: z.array(z.enum(['ar', 'fr'])).min(1),
  cost_dzd: z.number().nonnegative().nullable(), delay: text, confidence: z.enum(['high', 'medium', 'low']), notes: z.string(),
  evidence_level: level,
  evidence: z.array(z.object({ url: z.string().url(), publisher: text, date: z.union([isoDate, z.string().regex(/^\d{4}-\d{2}$/)]).nullable(), quote: z.string().max(500), level, claim: z.enum(['availability', 'acceptance', 'guidance']).default('availability') }).strict()),
  link_checked_at: isoDate.nullable(), link_status: z.enum(['live', 'redirect', 'unknown', 'broken']), reviewed_at: isoDate.nullable(),
}).strict().superRefine((s, ctx) => {
  if (!s.i18n.fr && s.translation_status !== 'pending') ctx.addIssue({ code: 'custom', message: 'Missing French requires pending translation' });
  if (s.evidence_level !== 'unverified' && !s.evidence.length) ctx.addIssue({ code: 'custom', message: 'Publication needs evidence' });
  if (s.evidence_level !== 'unverified' && !s.evidence.some(e => e.level === s.evidence_level)) ctx.addIssue({ code: 'custom', message: 'Primary level must have a corresponding source' });
  if (['live', 'redirect'].includes(s.link_status) && !s.link_checked_at) ctx.addIssue({ code: 'custom', message: 'Successful checks require observed dates' });
  if (s.scope !== 'national' && s.wilayas === 'all') ctx.addIssue({ code: 'custom', message: 'Local coverage needs explicit codes' });
});
export const providerSchema = z.object({ id, name_ar: text, name_fr: text, official_url: z.string().url() }).strict();
export const wilayaSchema = z.object({ code, name_ar: text, name_fr: text, lat: z.number().min(18).max(38), lng: z.number().min(-10).max(13) }).strict();
export const isPublished = s => s.evidence_level !== 'unverified';
export const effectiveStatus = s => !isPublished(s) ? 'draft' : s.link_status === 'broken' ? 'published_with_notice' : 'published';
export const isStale = (s, today = new Date()) => !s.link_checked_at || today.valueOf() - new Date(`${s.link_checked_at}T00:00:00Z`).valueOf() > 90 * 86400000;
