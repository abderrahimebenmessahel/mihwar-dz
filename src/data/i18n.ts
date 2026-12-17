import type { AppCost, AppOwner, AppPlatform, ArabicSupport, Lang } from '../types/mihwar';

export const STRINGS = {
  ar: {
    brand: 'مِحور',
    headerBadge: 'دليل رقمي مستقل',
    headerSearchPlaceholder: 'ابحث عن تطبيق...',
    navHome: 'الرئيسية',
    navExplore: 'كل التطبيقات',
    navWilayas: 'الولايات',
    navAbout: 'عن الدليل',
    langToggle: 'FR',
    langToggleAria: 'التبديل إلى اللغة الفرنسية',
    heroKicker: 'أطلس التطبيقات الرقمية الجزائرية · 69 ولاية',
    heroTitle: 'مِحور — دليلك الشامل للمنتجات والخدمات الرقمية الجزائرية',
    heroSubtitle: 'تطبيقات حكومية، عمومية، وخاصة مفيدة في منصة واحدة مستقلة',
    searchPlaceholder: 'ابحث عن تطبيق، خدمة، أو ولاية...',
    searchSubmit: 'بحث',
    searchClear: 'مسح البحث',
    mapTitle: 'خريطة الولايات الـ69',
    mapSubtitle: 'اختر ولاية لاستعراض التطبيقات المتوفرة محلياً أو الوطنية الشاملة',
    mapPlaceholderNote:
      'خريطة تمثيلية للولايات الـ69 في انتظار ملف الحدود الهندسي (wilayas-69.svg).',
    mapResetNational: 'الجزائر ككل',
    mapSearchPlaceholder: 'اكتب اسم ولاية أو رقمها (مثلاً: 31 وهران)...',
    mapAppsCount: (n: number) => {
      if (n === 1) return 'تطبيق واحد';
      if (n === 2) return 'تطبيقان';
      if (n >= 3 && n <= 10) return `${n} تطبيقات`;
      return `${n} تطبيقاً`;
    },
    mapAppsLabel: (name: string, n: number) => {
      if (n === 1) return `${name} — تطبيق واحد`;
      if (n === 2) return `${name} — تطبيقان`;
      if (n >= 3 && n <= 10) return `${name} — ${n} تطبيقات`;
      return `${name} — ${n} تطبيقاً`;
    },
    mostUsedTitle: 'من الدليل',
    mostUsedAction: 'تصفّح الدليل الكامل',
    categoriesTitle: 'القطاعات',
    wilayaBreadcrumbRoot: 'الجزائر',
    wilayaViewTitle: (name: string, code: number) => `دليل ${name} (${String(code).padStart(2, '0')})`,
    wilayaNationalNote: 'لا توجد تغطية محلية موثقة؛ تُعرض المنصات المصنفة وطنياً.',
    resultsTitle: 'نتائج البحث والتصفية',
    resultsCount: (n: number) => {
      if (n === 0) return 'لا توجد نتائج';
      if (n === 1) return 'منتج رقمي واحد';
      if (n === 2) return 'منتجان رقميان';
      if (n >= 3 && n <= 10) return `${n} منتجات رقمية`;
      return `${n} منتجاً رقمياً`;
    },
    clearFilters: 'إعادة ضبط الفلاتر',
    allCategories: 'كل الفئات',
    filterCategoryLabel: 'الفئة',
    filterFreeLabel: 'تصفح مجاني',
    filterArabicLabel: 'عربي',
    filterWilayaLabel: (wilayaName?: string) => (wilayaName ? `ولايتي: ${wilayaName}` : 'ولايتي'),
    sheetWhatItDoes: 'ماذا يقدم',
    sheetWhoFor: 'لمن هو موجّه',
    sheetHowToStart: 'كيف تبدأ',
    sheetStartNeedsAccount: 'يتطلب إنشاء حساب أو تفعيل بيانات الدخول قبل الاستخدام.',
    sheetStartOpen: 'متاح للاستخدام المباشر دون اشتراط تسجيل حساب مسبق.',
    sheetOpenWeb: 'افتح الموقع',
    sheetDownloadApp: 'حمّل التطبيق',
    sheetClose: 'إغلاق التفاصيل',
    sheetCoverageNational: 'تصنيف وطني؛ التوفر المحلي غير مؤكد',
    sheetCoverageLocal: (count: number) => {
      if (count === 1) return 'تغطية محلية في ولاية واحدة';
      if (count === 2) return 'تغطية جهوية في ولايتين';
      if (count >= 3 && count <= 10) return `تغطية جهوية في ${count} ولايات`;
      return `تغطية جهوية في ${count} ولاية`;
    },
    emptyNoResultsTitle: 'لم نجد تطبيقاً يطابق بحثك',
    emptyNoResultsBody:
      'جرّب البحث بكلمة أقصر أو إزالة بعض الفلاتر المفعّلة للعودة إلى الدليل الكامل.',
    emptyNoWilayaTitle: 'اختر ولاية من الخريطة أو القائمة',
    emptyNoWilayaBody:
      'حدد إحدى الولايات الـ69 لعرض الخدمات المحلية الخاصة بها إلى جانب المنصات الوطنية.',
    emptyErrorTitle: 'الصفحة غير موجودة (404)',
    emptyErrorBody:
      'الرابط المطلوب غير متاح داخل الدليل. يمكنك العودة إلى الصفحة الرئيسية أو استكشاف التطبيقات.',
    emptyActionHome: 'العودة إلى الرئيسية',
    emptyActionReset: 'عرض كل التطبيقات',
    testNotFoundTrigger: 'معاينة صفحة 404',
    footerDisclaimer: 'مِحور دليل مستقل غير حكومي — المعلومات إرشادية، والرابط الرسمي هو المرجع.',
  },
  fr: {
    brand: 'Mihwar',
    headerBadge: 'Guide indépendant',
    headerSearchPlaceholder: 'Rechercher...',
    navHome: 'Accueil',
    navExplore: 'Catalogue',
    navWilayas: 'Wilayas',
    navAbout: 'À propos',
    langToggle: 'عربي',
    langToggleAria: 'Basculer vers l\'arabe',
    heroKicker: 'Atlas numérique algérien · 69 wilayas',
    heroTitle: 'Mihwar — Votre guide complet des services numériques algériens',
    heroSubtitle:
      'Applications publiques, d\'entreprises et privées utiles réunies sur une plateforme indépendante',
    searchPlaceholder: 'Rechercher une application, un service ou une wilaya...',
    searchSubmit: 'Rechercher',
    searchClear: 'Effacer',
    mapTitle: 'Carte des 69 wilayas',
    mapSubtitle: 'Sélectionnez une wilaya pour afficher les services locaux et nationaux',
    mapPlaceholderNote:
      'Grille géométrique de substitution des 69 wilayas en l\'absence du fichier wilayas-69.svg.',
    mapResetNational: 'Toute l\'Algérie',
    mapSearchPlaceholder: 'Filtrer par nom ou code (ex: 31 Oran)...',
    mapAppsCount: (n: number) => (n <= 1 ? `${n} application` : `${n} applications`),
    mapAppsLabel: (name: string, n: number) => `${name} — ${n} applications`,
    mostUsedTitle: 'Dans le répertoire',
    mostUsedAction: 'Voir tout le répertoire',
    categoriesTitle: 'Secteurs',
    wilayaBreadcrumbRoot: 'Algérie',
    wilayaViewTitle: (name: string, code: number) => `Répertoire de ${name} (${String(code).padStart(2, '0')})`,
    wilayaNationalNote: 'Aucune couverture locale vérifiée ; les plateformes classées nationales sont affichées.',
    resultsTitle: 'Résultats et filtres',
    resultsCount: (n: number) => `${n} produits numériques`,
    clearFilters: 'Réinitialiser les filtres',
    allCategories: 'Toutes les catégories',
    filterCategoryLabel: 'Catégorie',
    filterFreeLabel: 'Consultation gratuite',
    filterArabicLabel: 'Arabe',
    filterWilayaLabel: (wilayaName?: string) => (wilayaName ? `Ma wilaya : ${wilayaName}` : 'Ma wilaya'),
    sheetWhatItDoes: 'Ce qu\'elle propose',
    sheetWhoFor: 'Pour qui',
    sheetHowToStart: 'Comment démarrer',
    sheetStartNeedsAccount: 'Nécessite la création d\'un compte ou des identifiants d\'accès.',
    sheetStartOpen: 'Utilisable directement sans création de compte préalable.',
    sheetOpenWeb: 'Ouvrir le site',
    sheetDownloadApp: 'Télécharger l\'app',
    sheetClose: 'Fermer',
    sheetCoverageNational: 'Classement national ; disponibilité locale non confirmée',
    sheetCoverageLocal: (count: number) => `Couverture régionale (${count} wilayas)`,
    emptyNoResultsTitle: 'Aucun produit ne correspond à votre recherche',
    emptyNoResultsBody:
      'Essayez un mot-clé plus simple ou réinitialisez les filtres actifs pour explorer tout le catalogue.',
    emptyNoWilayaTitle: 'Choisissez une wilaya sur la carte ou la liste',
    emptyNoWilayaBody:
      'Sélectionnez l\'une des 69 wilayas pour consulter ses services locaux et les plateformes nationales.',
    emptyErrorTitle: 'Page introuvable (404)',
    emptyErrorBody:
      'L\'adresse demandée n\'existe pas dans ce répertoire. Retournez à l\'accueil pour explorer les applications.',
    emptyActionHome: 'Retour à l\'accueil',
    emptyActionReset: 'Voir toutes les applications',
    testNotFoundTrigger: 'Aperçu page 404',
    footerDisclaimer:
      'Mihwar est un guide indépendant non gouvernemental — les informations sont indicatives, le lien du service fait foi.',
  },
} as const;

export function formatOwner(owner: AppOwner, lang: Lang): string {
  const map: Record<AppOwner, { ar: string; fr: string }> = {
    government: { ar: 'مؤسسة عمومية / إدارة', fr: 'Administration publique' },
    public_enterprise: { ar: 'مؤسسة وطنية', fr: 'Entreprise publique' },
    private: { ar: 'مبادرة خاصة', fr: 'Secteur privé' },
    ngo: { ar: 'جمعية / مجتمع مدني', fr: 'Association' },
  };
  return map[owner][lang];
}

export function formatCost(cost: AppCost, lang: Lang): string {
  const map: Record<AppCost, { ar: string; fr: string }> = {
    free: { ar: 'تصفح عام مجاني', fr: 'Consultation publique gratuite' },
    freemium: { ar: 'مجاني جزئياً', fr: 'Freemium' },
    paid: { ar: 'مدفوع', fr: 'Payant' },
  };
  return map[cost][lang];
}

export function formatArabicSupport(support: ArabicSupport, lang: Lang): string {
  const map: Record<ArabicSupport, { ar: string; fr: string }> = {
    full: { ar: 'عربي', fr: 'Arabe complet' },
    partial: { ar: 'عربي جزئي', fr: 'Arabe partiel' },
    none: { ar: 'فرنسية / لاتينية', fr: 'Français uniquement' },
  };
  return map[support][lang];
}

export function formatPlatform(platform: AppPlatform, lang: Lang): string {
  const map: Record<AppPlatform, { ar: string; fr: string }> = {
    web: { ar: 'ويب', fr: 'Web' },
    android: { ar: 'أندرويد', fr: 'Android' },
    ios: { ar: 'آيفون', fr: 'iOS' },
    ussd: { ar: 'USSD', fr: 'USSD' },
    office: { ar: 'شباك محلي', fr: 'Guichet' },
  };
  return map[platform][lang];
}
