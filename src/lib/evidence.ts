import type { Locale } from './i18n';
export const evidenceLabels = {
  ar: { official_page: 'مصدر رسمي', official_statement: 'تصريح رسمي منشور', press: 'حسب مصدر صحفي', unverified: 'غير مؤكد — قيد المراجعة' },
  fr: { official_page: 'Source officielle', official_statement: 'Déclaration officielle publiée', press: 'Selon la presse', unverified: 'Non vérifié' },
};
export const linkLabels = {
  ar: { live: 'الرابط متاح', redirect: 'الرابط يحوّل داخل النطاقات المسموحة', unknown: 'تعذر تأكيد إتاحة الرابط؛ قد يكون العطل مؤقتًا', broken: 'الرابط مفقود في فحصين أسبوعيين متتاليين' },
  fr: { live: 'Lien accessible', redirect: 'Redirection vers un domaine autorisé', unknown: 'Disponibilité non confirmée ; l’indisponibilité peut être temporaire', broken: 'Lien absent lors de deux contrôles hebdomadaires consécutifs' },
};
export const checkedLabel = (l: Locale) => l === 'ar' ? 'آخر فحص ناجح للرابط' : 'Dernier contrôle réussi du lien';
export const unknownDate = (l: Locale) => l === 'ar' ? 'لم يُسجل فحص ناجح' : 'Aucun contrôle réussi enregistré';
