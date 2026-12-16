// One-time reproducible preparation of UNVERIFIED records. Never promotes a draft.
import fs from 'node:fs';
import { stringify } from 'yaml';
const families = [
  ['identity_documents', 'الهوية والوثائق', 'Identité et documents', 'id-card'],
  ['justice', 'العدالة', 'Justice', 'scale'],
  ['money_payments', 'الأموال والدفع', 'Argent et paiements', 'wallet'],
  ['social_security', 'الضمان الاجتماعي', 'Sécurité sociale', 'shield'],
  ['employment_support', 'العمل والدعم', 'Emploi et aides', 'briefcase'],
  ['housing', 'السكن', 'Logement', 'house'],
  ['health', 'الصحة', 'Santé', 'heart'],
  ['education', 'التعليم', 'Éducation', 'graduation-cap'],
  ['utilities_billing', 'الفواتير والخدمات', 'Factures et réseaux', 'receipt'],
  ['transport', 'النقل', 'Transport', 'bus'],
  ['local_wilaya', 'الخدمات المحلية', 'Services locaux', 'map-pin'],
  ['digital_safety', 'السلامة الرقمية', 'Sécurité numérique', 'lock'],
];
const seeds = [
  ['dzds-portal', 0, 'https://dzds.dz', 'البوابة الوطنية للخدمات الرقمية', 'Portail national des services numériques'],
  ['acte-naissance-12s', 0, 'https://dzds.dz', 'شهادة الميلاد 12S', 'Acte de naissance 12S'],
  ['acte-mariage', 0, 'https://dzds.dz', 'شهادة الزواج', 'Acte de mariage'],
  ['acte-deces', 0, 'https://dzds.dz', 'شهادة الوفاة', 'Acte de décès'],
  ['casier-judiciaire', 1, 'https://dzds.dz', 'صحيفة السوابق القضائية', 'Casier judiciaire — bulletin n° 3'],
  ['certificat-nationalite', 1, 'https://dzds.dz', 'شهادة الجنسية', 'Certificat de nationalité'],
  ['interieur-etat-civil', 0, 'https://services.interieur.gov.dz', 'بوابة الحالة المدنية', 'Portail de l’état civil'],
  ['bawabatic-catalogue', 0, 'https://bawabatic.dz', 'دليل بوابتي', 'Catalogue Bawabatic'],
  ['cnas-assure', 3, 'https://cnas.dz', 'خدمات الضمان الاجتماعي للأجراء', 'Services aux assurés CNAS'],
  ['cnas-elhanaa', 3, 'https://elhanaa.cnas.dz', 'فضاء الهناء', 'Espace El Hanaa'],
  ['cnas-teletransmission', 3, 'https://teledeclaration.cnas.dz', 'التصريح عن بعد للضمان الاجتماعي', 'Télédéclaration CNAS'],
  ['casnos-eservices', 3, 'https://eservices.casnos.com.dz', 'الخدمات الإلكترونية لغير الأجراء', 'Services en ligne CASNOS'],
  ['baridimob', 2, 'https://poste.dz', 'بريدي موب', 'BaridiMob'],
  ['baridiweb', 2, 'https://baridiweb.poste.dz', 'بريدي واب', 'BaridiWeb'],
  ['edahabia-adhesion', 2, 'https://edcarte.poste.dz', 'الاشتراك في البطاقة الذهبية', 'Adhésion à la carte Edahabia'],
  ['aadl-plateforme', 5, 'https://aadl.dz', 'منصة عدل', 'Plateforme AADL'],
  ['sakani', 5, 'https://sakani.dz', 'سكني', 'Sakani'],
  ['housing-e-portals', 5, 'https://plateforme.mhuv.gov.dz', 'منصات السكن', 'Plateformes de l’habitat'],
  ['ade-water-bill', 8, 'https://ade.dz', 'فاتورة الماء', 'Facture d’eau ADE'],
  ['algie-telecom-payment', 8, 'https://paiement.algerietelecom.dz', 'دفع اتصالات الجزائر', 'Paiement Algérie Télécom'],
  ['progres-orientation', 7, 'https://mesrs.dz', 'التوجيه والتسجيل الجامعي', 'Orientation et inscription universitaire'],
  ['bac-registration', 7, 'https://bac.onec.dz', 'التسجيل في البكالوريا', 'Inscription au baccalauréat'],
  ['arkami-sim-check', 11, 'https://arpce.dz', 'التحقق من شرائح الهاتف — أرقامي', 'Vérification des cartes SIM — Arkami'],
];
const save = (file, data) => {
  if (fs.existsSync(file)) throw new Error(`Refusing to overwrite an existing editorial file: ${file}`);
  fs.mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  fs.writeFileSync(file, stringify(data));
};
save('data/families.yaml', families.map(([id, label_ar, label_fr, icon], i) => ({ id, label_ar, label_fr, icon, sort: i + 1 })));
const providers = new Map();
for (const [id, family, official_url, ar, fr] of seeds) {
  const host = new URL(official_url).hostname;
  const provider_id = `portal-${host.replaceAll('.', '-')}`;
  providers.set(provider_id, { id: provider_id, name_ar: `بوابة ${host}`, name_fr: `Portail ${host}`, official_url });
  save(`content/services/${id}.yaml`, {
    id, family: families[family][0], scope: 'national', wilayas: 'all', provider_id, translation_status: 'complete',
    i18n: {
      ar: { title: ar, summary: 'هذه بطاقة تحريرية قيد المراجعة وغير منشورة. لم تُتحقق بعد شروط الخدمة أو آثارها الإدارية.', who: 'الفئات المعنية قيد التحقق من المصدر الرسمي.', requirements: ['قائمة المتطلبات قيد التحقق من المصدر الرسمي.'], steps: ['خطوات الإجراء قيد التحقق من المصدر الرسمي.'], cost: 'غير مؤكدة؛ لا يعني ذلك أن الخدمة مجانية.', delay: 'غير مؤكدة؛ لا يوجد أجل مضمون.' },
      fr: { title: fr, summary: 'Cette fiche éditoriale est en cours de vérification et reste inédite. Les conditions et effets administratifs ne sont pas encore confirmés.', who: 'Public concerné à vérifier auprès de la source officielle.', requirements: ['Prérequis à vérifier auprès de la source officielle.'], steps: ['Démarche à vérifier auprès de la source officielle.'], cost: 'Non confirmé ; cela ne signifie pas que le service est gratuit.', delay: 'Non confirmé ; aucun délai garanti.' },
    },
    official_url, alternatives: [], channels: id === 'arkami-sim-check' ? ['ussd'] : id === 'baridimob' ? ['mobile_app'] : ['web'], languages: ['ar', 'fr'], cost_dzd: null, delay: 'Unverified; not for publication', verified_at: null, confidence: 'low', status: 'draft', sources: [official_url],
    notes: 'Candidate supplied by the owner; root URL is a lead, not evidence for prerequisites, legal validity, cost or delay. Review two sources before publication. Language and channel declarations also require verification. Preserve immutable ID even when it differs from the French title.',
  });
}
for (const p of providers.values()) save(`content/providers/${p.id}.yaml`, p);
console.log('Prepared 23 bilingual draft records and 12 families. No government procedure published.');
