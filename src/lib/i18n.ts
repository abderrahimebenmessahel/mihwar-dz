export type Locale = 'ar' | 'fr';
export const locales: Locale[] = ['ar', 'fr'];
export const pathFor = (locale: Locale, route = '') => `${locale === 'fr' ? '/fr' : ''}/${route.replace(/^\/+|\/+$/g, '')}${route ? '/' : ''}`;
export function otherLanguage(path: string, locale: Locale) { return locale === 'ar' ? `/fr${path}` : path.replace(/^\/fr(?=\/|$)/, '') || '/'; }
export function formatDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}
export const words = {
  ar: {
    brand: 'مِحور', tagline: 'دليل مستقل للخدمات العمومية الرقمية', home: 'الرئيسية', services: 'دليل الخدمات', wilayas: 'الولايات', about: 'عن الدليل', skip: 'انتقل إلى المحتوى',
    title: 'اعرف وجهتك قبل أن تغادر بيتك', intro: 'ابحث عن الخدمة واقرأ متطلباتها ثم انتقل إلى المصدر الرسمي.',
    preview: 'نسخة قيد الإعداد: لم تُنشر بطاقات الخدمات بعد، لأن مراجعة مصادرها لم تكتمل.',
    independent: 'هذا الموقع مستقل وغير حكومي. المعلومات إرشادية وقد تتغير. تحقق دائمًا من الرابط الرسمي.',
    empty: 'لا توجد خدمات منشورة حاليًا. نراجع المصادر قبل عرض أي إجراءات أو متطلبات.',
    all: 'جميع الخدمات', family: 'المجال', scope: 'النطاق', national: 'وطني', wilaya: 'ولائي', commune: 'بلدي',
    who: 'لمن هذه الخدمة؟', requirements: 'ما الذي تحتاجه؟', steps: 'كيف تبدأ؟', cost: 'التكلفة', delay: 'المدة',
    official: 'انتقل إلى الموقع الرسمي', verified: 'آخر مراجعة', source: 'المصادر', stale: 'قد تكون المعلومات قديمة. تحقق من الجهة الرسمية قبل التنقل.',
    broken: 'الرابط غير متاح حسب آخر فحص. جرّب القناة البديلة المذكورة.', alternative: 'قناة بديلة', pending: 'الترجمة الفرنسية قيد الإعداد.',
    coverage: 'الخدمات الوطنية المنشورة والمتاحة في هذه الولاية', territory: 'قائمة الولايات وفق التقسيم الإداري لعام 2026',
    geo: 'الأسماء والحدود بيانات إرشادية؛ تحقق من الجهة المختصة بشأن الاختصاص الإداري.',
    noPersonal: 'لا حسابات ولا جمع لوثائق أو معلومات شخصية.', notfound: 'الصفحة غير موجودة', back: 'العودة إلى الرئيسية',
    credits: 'مصادر البيانات والتراخيص', geocredit: 'بيانات جغرافية: © مساهمو خريطة الشارع المفتوحة، وفق رخصة قاعدة البيانات المفتوحة.',
    select: 'اختر ولاية', preparation: 'المراجعة التحريرية جارية', count: 'ولاية', localeName: 'Français',
    review: 'منهج المراجعة', reviewText: 'نبيّن مصدر كل ادعاء ومستوى الدليل: صفحة رسمية أو تصريح رسمي منشور أو مصدر صحفي. فحص الرابط لا يؤكد الشروط أو الرسوم أو الآجال.',
    draftDate: 'لم تكتمل مراجعة معلومات الخدمات بعد.',
  },
  fr: {
    brand: 'Mihwar', tagline: 'Guide indépendant des services publics numériques', home: 'Accueil', services: 'Services', wilayas: 'Wilayas', about: 'À propos', skip: 'Aller au contenu',
    title: 'Préparez votre démarche avant de vous déplacer', intro: 'Trouvez un service, consultez ses prérequis puis rejoignez la source officielle.',
    preview: 'Version en préparation : les fiches restent inédites tant que leurs sources ne sont pas vérifiées.',
    independent: 'Ce site est indépendant et non gouvernemental. Les informations sont indicatives et peuvent changer. Vérifiez toujours la source officielle.',
    empty: 'Aucun service publié pour le moment. Nous vérifions les sources avant de présenter des démarches ou des prérequis.',
    all: 'Tous les services', family: 'Domaine', scope: 'Portée', national: 'Nationale', wilaya: 'Wilaya', commune: 'Commune',
    who: 'À qui s’adresse ce service ?', requirements: 'Que préparer ?', steps: 'Comment commencer ?', cost: 'Coût', delay: 'Délai',
    official: 'Consulter le site officiel', verified: 'Dernière vérification', source: 'Sources', stale: 'Ces informations peuvent être anciennes. Vérifiez auprès de l’organisme avant de vous déplacer.',
    broken: 'Le lien était indisponible au dernier contrôle. Consultez le canal alternatif indiqué.', alternative: 'Autre canal', pending: 'La version française est en préparation. Le contenu arabe est présenté ci-dessous.',
    coverage: 'Services nationaux publiés disponibles dans cette wilaya', territory: 'Liste des wilayas selon le découpage administratif de 2026',
    geo: 'Noms et limites donnés à titre indicatif ; confirmez la compétence territoriale auprès de l’organisme concerné.',
    noPersonal: 'Aucun compte et aucune collecte de documents ou de données personnelles.', notfound: 'Page introuvable', back: 'Retour à l’accueil',
    credits: 'Sources et licences des données', geocredit: 'Géodonnées : © les contributeurs OpenStreetMap, sous licence ODbL.',
    select: 'Choisir une wilaya', preparation: 'Vérification éditoriale en cours', count: 'wilayas', localeName: 'العربية',
    review: 'Méthode de vérification', reviewText: 'Chaque information indique sa source et son niveau de preuve : page officielle, déclaration publiée ou presse. Un contrôle de lien ne confirme ni prérequis, ni tarifs, ni délais.',
    draftDate: 'La vérification des informations sur les services reste à terminer.',
  },
} as const;
