import fs from 'node:fs';
import {normalise} from './lib/discovery.mjs';

const candidates = JSON.parse(fs.readFileSync('data/candidates.json', 'utf8'));
const receipts = JSON.parse(fs.readFileSync('data/verification.json', 'utf8'));
const candidatesByHost = new Map(candidates.map(candidate => [candidate.key, candidate]));

// These records are deliberately explicit. A verified page becomes publishable only
// after its title and description have been reviewed as a product entry.
const records = [
  {
    id: 'tasrihatcom', keys: ['https://tasrihatcom.dz'], category: 'work', owner: 'public_enterprise',
    nameAr: 'تصريحاتكم — كاكوبات', nameFr: 'Tasrihatcom — CACOBATPH',
    taglineAr: 'التصريح عن بعد لدى كاكوبات', taglineFr: 'Télédéclaration de la CACOBATPH',
    descriptionAr: 'تعرض Tasrihatcom بوابة كاكوبات للتصريح عن بعد. يذكر وصف الصفحة التصريحين DAC وDAS.',
    descriptionFr: 'Tasrihatcom présente le portail de télédéclaration de la CACOBATPH. La description de la page mentionne les déclarations DAC et DAS.',
    whoAr: 'تناسبك إذا كنت تتعامل مع كاكوبات.', whoFr: 'Pour vous si vous êtes en relation avec la CACOBATPH.',
    howToStartAr: 'افتح البوابة واقرأ خيارات التصريح المعروضة.', howToStartFr: 'Ouvrez le portail et consultez les options de déclaration affichées.',
  },
  {
    id: 'at-virtual-store', keys: ['https://store.at.dz', 'https://store.at.dz/1-ar/index.html', 'https://store.at.dz/1-en/index.html'], category: 'utilities', owner: 'public_enterprise',
    nameAr: 'الوكالة الافتراضية لاتصالات الجزائر', nameFr: 'Agence virtuelle d’Algérie Télécom',
    taglineAr: 'مدخل الوكالة الافتراضية', taglineFr: 'Accès à l’agence virtuelle',
    descriptionAr: 'تعرض صفحات الوكالة الافتراضية مدخلًا رقميًا لاتصالات الجزائر بالعربية والإنجليزية. يقتصر هذا الوصف على الصفحة الرسمية المتاحة.',
    descriptionFr: 'Les pages de l’agence virtuelle présentent un accès numérique d’Algérie Télécom en arabe et en anglais. Cette fiche décrit la page officielle disponible.',
    whoAr: 'تناسبك إذا كنت تبحث عن مدخل الوكالة الافتراضية لاتصالات الجزائر.', whoFr: 'Pour vous si vous recherchez l’accès à l’agence virtuelle d’Algérie Télécom.',
    howToStartAr: 'افتح الصفحة واختر اللغة أو الخيار الظاهر فيها.', howToStartFr: 'Ouvrez la page et choisissez la langue ou l’option affichée.',
  },
  {
    id: 'at-payment', keys: ['https://paiement.algerietelecom.dz/index.php?p=voucher_internet&produit=in', 'https://paiement.at.dz/AR/index.php?p=voucher_internet'], category: 'utilities', owner: 'public_enterprise',
    nameAr: 'الدفع وإعادة التعبئة — اتصالات الجزائر', nameFr: 'Paiement et rechargement — Algérie Télécom',
    taglineAr: 'مدخل الدفع وإعادة التعبئة', taglineFr: 'Accès au paiement et au rechargement',
    descriptionAr: 'تعرض الصفحتان الرسميتان مدخل الدفع وإعادة التعبئة لاتصالات الجزائر. تختلف اللغة والمسار، وتؤدي القناتان إلى الخدمة الرسمية.',
    descriptionFr: 'Les deux pages officielles présentent l’accès au paiement et au rechargement d’Algérie Télécom. La langue et le chemin diffèrent, mais les deux canaux renvoient au service officiel.',
    whoAr: 'تناسبك إذا كنت تستخدم خدمة الدفع أو إعادة التعبئة لدى اتصالات الجزائر.', whoFr: 'Pour vous si vous utilisez le paiement ou le rechargement d’Algérie Télécom.',
    howToStartAr: 'افتح القناة المناسبة واتبع الحقول المعروضة فيها.', howToStartFr: 'Ouvrez le canal voulu et suivez les champs affichés.',
  },
  {
    id: 'progres-rdv-doleances', keys: ['https://progres.mesrs.dz/rdvdoleance'], category: 'education', owner: 'government',
    nameAr: 'منصة مواعيد وتظلمات بروغرس', nameFr: 'Plateforme PROGRES des rendez-vous et doléances',
    taglineAr: 'إدارة المواعيد والتظلمات', taglineFr: 'Gestion des rendez-vous et doléances',
    descriptionAr: 'تقدم الصفحة منصة إدارة المواعيد والتظلمات التابعة لقطاع التعليم العالي. يقتصر الوصف على الوظيفة المذكورة في عنوان الصفحة.',
    descriptionFr: 'La page présente une plateforme de gestion des rendez-vous et doléances du secteur de l’enseignement supérieur. La fiche reprend la fonction indiquée par son titre.',
    whoAr: 'تناسبك إذا كنت تبحث عن هذه المنصة التابعة لقطاع التعليم العالي.', whoFr: 'Pour vous si vous recherchez cette plateforme du secteur de l’enseignement supérieur.',
    howToStartAr: 'افتح المنصة وراجع الخيارات المعروضة.', howToStartFr: 'Ouvrez la plateforme et consultez les options affichées.',
  },
  {
    id: 'study-in-algeria', keys: ['https://studyinalgeria.dz'], category: 'education', owner: 'government',
    nameAr: 'الدراسة في الجزائر', nameFr: 'Study in Algeria', taglineAr: 'استكشاف الجامعات الجزائرية', taglineFr: 'Explorer les universités algériennes',
    descriptionAr: 'تعرض الصفحة الرسمية أداة لاستكشاف الجامعات الجزائرية. هذا الوصف يقتصر على عنوان الصفحة ومحتواها التعريفي.',
    descriptionFr: 'La page officielle présente un outil pour explorer les universités algériennes. Cette fiche reprend son titre et son contenu de présentation.',
    whoAr: 'تناسبك إذا كنت تبحث عن الجامعات الجزائرية.', whoFr: 'Pour vous si vous recherchez des universités algériennes.',
    howToStartAr: 'افتح الموقع وابدأ من خيارات استكشاف الجامعات.', howToStartFr: 'Ouvrez le site et commencez par les options d’exploration des universités.',
  },
  {
    id: 'pnst', keys: ['https://www.pnst.cerist.dz'], category: 'education', owner: 'public_enterprise',
    nameAr: 'البوابة الوطنية للإبلاغ عن الأطروحات', nameFr: 'Portail national de signalement des thèses', taglineAr: 'فهرسة الأطروحات', taglineFr: 'Signalement des thèses',
    descriptionAr: 'تعرض الصفحة البوابة الوطنية للإبلاغ عن الأطروحات. الاسم والوصف مستمدان من عنوان الصفحة الرسمية.',
    descriptionFr: 'La page présente le Portail national de signalement des thèses. Le nom et la description reprennent le titre de la page officielle.',
    whoAr: 'تناسبك إذا كنت تبحث عن بوابة الأطروحات الوطنية.', whoFr: 'Pour vous si vous recherchez le portail national des thèses.',
    howToStartAr: 'افتح البوابة وابحث في الخيارات المنشورة.', howToStartFr: 'Ouvrez le portail et consultez les options publiées.',
  },
  {
    id: 'sndl', keys: ['https://www.sndl.cerist.dz'], category: 'education', owner: 'public_enterprise',
    nameAr: 'النظام الوطني للتوثيق عبر الخط', nameFr: 'Système national de documentation en ligne', taglineAr: 'الوصول إلى التوثيق العلمي', taglineFr: 'Accès à la documentation scientifique',
    descriptionAr: 'تعرض الصفحة النظام الوطني للتوثيق عبر الخط. يصف هذا السجل المدخل العام الظاهر في الصفحة الرسمية.',
    descriptionFr: 'La page présente le Système national de documentation en ligne. Cette fiche décrit l’accès public visible sur la page officielle.',
    whoAr: 'تناسبك إذا كنت تبحث عن مدخل التوثيق الوطني عبر الخط.', whoFr: 'Pour vous si vous recherchez l’accès national à la documentation en ligne.',
    howToStartAr: 'افتح الموقع وراجع المدخل الظاهر أمامك.', howToStartFr: 'Ouvrez le site et consultez l’accès affiché.',
  },
  {
    id: 'arpce-online-payment', keys: ['https://epay.arpce.dz'], category: 'money', owner: 'government',
    nameAr: 'الدفع الإلكتروني لفواتير سلطة الضبط', nameFr: 'Paiement en ligne des factures de l’ARPCE', taglineAr: 'دفع فواتير سلطة الضبط', taglineFr: 'Payer les factures de l’ARPCE',
    descriptionAr: 'تعرض الصفحة مدخل الدفع الإلكتروني لفواتير سلطة ضبط البريد والاتصالات الإلكترونية. يقتصر الوصف على الخدمة المذكورة في عنوان الصفحة.',
    descriptionFr: 'La page présente le paiement en ligne des factures de l’Autorité de régulation de la poste et des communications électroniques. La fiche reprend le service indiqué par son titre.',
    whoAr: 'تناسبك إذا كنت تبحث عن مدخل دفع فواتير سلطة الضبط.', whoFr: 'Pour vous si vous recherchez l’accès au paiement des factures de l’ARPCE.',
    howToStartAr: 'افتح الصفحة واقرأ الحقول المطلوبة فيها.', howToStartFr: 'Ouvrez la page et consultez les champs demandés.',
  },
  {
    id: 'jawdati', keys: ['https://play.google.com/store/apps/details?id=dz.arpce.jawdati'], category: 'utilities', owner: 'government',
    nameAr: 'جودتي', nameFr: 'Jawdati', taglineAr: 'قياس جودة خدمة الإنترنت', taglineFr: 'Mesurer la qualité du service Internet',
    descriptionAr: 'يذكر وصف التطبيق في Google Play أنه يقيس جودة خدمة الإنترنت لصالح سلطة الضبط في الجزائر. هذه البطاقة تشير إلى صفحة التطبيق في المتجر.',
    descriptionFr: 'La description Google Play indique que l’application mesure la qualité du service Internet pour l’ARPCE en Algérie. Cette fiche renvoie à sa page dans le store.',
    whoAr: 'تناسبك إذا كنت تريد الاطلاع على تطبيق جودتي.', whoFr: 'Pour vous si vous recherchez l’application Jawdati.',
    howToStartAr: 'افتح صفحة التطبيق واقرأ معلومات التثبيت في Google Play.', howToStartFr: 'Ouvrez la page de l’application et consultez les informations d’installation sur Google Play.',
  },
  {
    id: 'prfu', keys: ['https://www.prfu-mesrs.dz/index.php?lng=fr'], category: 'education', owner: 'government',
    nameAr: 'منصة مشاريع التكوين والبحث الجامعي', nameFr: 'Plateforme des projets de recherche et de formation universitaire', taglineAr: 'تسيير مشاريع البحث والتكوين', taglineFr: 'Gérer les projets de recherche et de formation',
    descriptionAr: 'تعرض الصفحة منصة تسيير مشاريع البحث والتكوين الجامعي. يطابق الوصف وظيفة المنصة المذكورة في عنوانها الرسمي.',
    descriptionFr: 'La page présente une plateforme de gestion des projets de recherche et de formation universitaire. La fiche reprend la fonction indiquée dans son titre officiel.',
    whoAr: 'تناسبك إذا كنت تتعامل مع مشاريع البحث أو التكوين الجامعي.', whoFr: 'Pour vous si vous travaillez avec des projets de recherche ou de formation universitaire.',
    howToStartAr: 'افتح المنصة واختر اللغة أو الخيار المتاح.', howToStartFr: 'Ouvrez la plateforme et choisissez la langue ou l’option disponible.',
  },
  {
    id: 'asjp', keys: ['https://www.asjp.cerist.dz'], category: 'education', owner: 'public_enterprise',
    nameAr: 'منصة المجلات العلمية الجزائرية', nameFr: 'Plateforme des revues scientifiques algériennes', taglineAr: 'الوصول إلى المجلات العلمية', taglineFr: 'Accéder aux revues scientifiques',
    descriptionAr: 'تعرض الصفحة منصة المجلات العلمية الجزائرية المطورة من سيرست. يقتصر هذا السجل على المدخل العام الظاهر.',
    descriptionFr: 'La page présente la plateforme des revues scientifiques algériennes développée par le CERIST. Cette fiche se limite à l’accès public visible.',
    whoAr: 'تناسبك إذا كنت تبحث عن المجلات العلمية الجزائرية.', whoFr: 'Pour vous si vous recherchez des revues scientifiques algériennes.',
    howToStartAr: 'افتح المنصة وابحث في المجلات المعروضة.', howToStartFr: 'Ouvrez la plateforme et recherchez parmi les revues affichées.',
  },
  {
    id: 'bac-recommender', keys: ['https://bac.mesrs.dz'], category: 'education', owner: 'government',
    nameAr: 'مساعد توجيه حاملي البكالوريا', nameFr: 'BAC Recommender', taglineAr: 'استكشاف خيارات التوجيه', taglineFr: 'Explorer les options d’orientation',
    descriptionAr: 'تعرض الصفحة أداة BAC Recommender. لا تتجاوز هذه البطاقة اسم الأداة والمدخل الرسمي المتاح.',
    descriptionFr: 'La page présente l’outil BAC Recommender. Cette fiche se limite au nom de l’outil et à son accès officiel.',
    whoAr: 'تناسبك إذا كنت تبحث عن أداة مرتبطة بتوجيه حاملي البكالوريا.', whoFr: 'Pour vous si vous recherchez un outil lié à l’orientation des bacheliers.',
    howToStartAr: 'افتح الأداة واقرأ الخيارات المعروضة.', howToStartFr: 'Ouvrez l’outil et consultez les options affichées.',
  },
  {
    id: 'elbahth', keys: ['https://www.elbahth.dz'], category: 'business', owner: 'government',
    nameAr: 'البحث — خدمات ومعدات المختبرات', nameFr: 'ElBahth — services et équipements de laboratoires', taglineAr: 'البحث عن خدمات ومعدات البحث', taglineFr: 'Rechercher des services et équipements de recherche',
    descriptionAr: 'يصف الموقع نفسه بأنه منصة للعثور على معدات المختبرات والتحاليل وخدمات البحث في الجزائر. ويذكر ارتباطه بـ ANVREDET.',
    descriptionFr: 'Le site se décrit comme une plateforme pour trouver des équipements de laboratoire, des analyses et des services de recherche en Algérie. Il mentionne son lien avec l’ANVREDET.',
    whoAr: 'تناسبك إذا كنت تبحث عن معدات أو خدمات لمختبر بحثي.', whoFr: 'Pour vous si vous recherchez des équipements ou services pour un laboratoire de recherche.',
    howToStartAr: 'افتح المنصة وابحث عن المعدات أو الخدمة المطلوبة.', howToStartFr: 'Ouvrez la plateforme et recherchez l’équipement ou le service voulu.',
  },
  {
    id: 'cnas-conventionnement', keys: ['https://pnc.cnas.dz'], category: 'social', owner: 'government',
    nameAr: 'البوابة الوطنية للتعاقد — كناس', nameFr: 'Portail national de conventionnement — CNAS', taglineAr: 'مدخل التعاقد لدى كناس', taglineFr: 'Accès au conventionnement de la CNAS',
    descriptionAr: 'تعرض الصفحة البوابة الوطنية للتعاقد التابعة لكناس. يقتصر السجل على الوظيفة المذكورة في عنوان الصفحة.',
    descriptionFr: 'La page présente le Portail national de conventionnement de la CNAS. La fiche reprend la fonction indiquée par le titre officiel.',
    whoAr: 'تناسبك إذا كنت تبحث عن بوابة التعاقد التابعة لكناس.', whoFr: 'Pour vous si vous recherchez le portail de conventionnement de la CNAS.',
    howToStartAr: 'افتح البوابة وراجع الخيارات المنشورة.', howToStartFr: 'Ouvrez le portail et consultez les options publiées.',
  },
  {
    id: 'my-idoom', keys: ['https://play.google.com/store/apps/details?id=com.at.dz', 'https://apps.apple.com/dz/app/myidoom/id1660522792'], category: 'utilities', owner: 'public_enterprise',
    nameAr: 'تطبيق ماي إيدوم', nameFr: 'Application MY IDOOM', taglineAr: 'مدخل تطبيق اتصالات الجزائر', taglineFr: 'Accès à l’application d’Algérie Télécom',
    descriptionAr: 'تعرض صفحتا Google Play وApp Store تطبيق MY IDOOM التابع لاتصالات الجزائر. تجمع البطاقة قناتي المتجر اللتين تم التحقق منهما.',
    descriptionFr: 'Les pages Google Play et App Store présentent l’application MY IDOOM d’Algérie Télécom. Cette fiche regroupe les deux canaux de store vérifiés.',
    whoAr: 'تناسبك إذا كنت تبحث عن تطبيق MY IDOOM.', whoFr: 'Pour vous si vous recherchez l’application MY IDOOM.',
    howToStartAr: 'افتح المتجر المناسب واقرأ معلومات التطبيق قبل التثبيت.', howToStartFr: 'Ouvrez le store voulu et consultez les informations avant l’installation.',
  },
  {
    id: 'idoom-market', keys: ['https://idoom-market.com.dz/fr'], category: 'utilities', owner: 'public_enterprise',
    nameAr: 'إيدوم ماركت', nameFr: 'Idoom Market', taglineAr: 'مدخل إيدوم ماركت', taglineFr: 'Accès à Idoom Market',
    descriptionAr: 'تعرض الصفحة الرسمية مدخل Idoom Market. يقتصر هذا السجل على الصفحة العامة التي تم التحقق منها.',
    descriptionFr: 'La page officielle présente l’accès à Idoom Market. Cette fiche se limite à la page publique vérifiée.',
    whoAr: 'تناسبك إذا كنت تبحث عن مدخل Idoom Market.', whoFr: 'Pour vous si vous recherchez l’accès à Idoom Market.',
    howToStartAr: 'افتح الصفحة واقرأ الخيارات المعروضة.', howToStartFr: 'Ouvrez la page et consultez les options affichées.',
  },
  {
    id: 'rag-mesrs', keys: ['https://rag.mesrs.dz'], category: 'education', owner: 'government',
    nameAr: 'دليل التسجيل الجامعي', nameFr: 'Guide d’inscription universitaire', taglineAr: 'مساعد التسجيل الجامعي', taglineFr: 'Assistant à l’inscription universitaire',
    descriptionAr: 'يصف الموقع نفسه بأنه مساعد للذكاء الاصطناعي لتسجيل خريجي البكالوريا الجزائرية في الجامعة. تنقل البطاقة هذا الوصف كما ظهر في الصفحة.',
    descriptionFr: 'Le site se décrit comme un assistant d’intelligence artificielle pour l’inscription universitaire des bacheliers algériens. La fiche reprend cette description affichée.',
    whoAr: 'تناسبك إذا كنت من خريجي البكالوريا وتبحث عن دليل للتسجيل الجامعي.', whoFr: 'Pour vous si vous êtes bachelier et recherchez un guide d’inscription universitaire.',
    howToStartAr: 'افتح الموقع واقرأ المساعدة المعروضة.', howToStartFr: 'Ouvrez le site et consultez l’aide affichée.',
  },
];

const output = {};
for (const record of records) {
  for (const key of record.keys) {
    const candidate = candidatesByHost.get(normalise(key)) ?? candidates.find(item => item.key.startsWith(normalise(key)));
    if (!candidate) continue;
    const receipt = receipts[candidate.key];
    if (!receipt || receipt.status !== 200 || receipt.error || !receipt.document?.title) continue;
    output[candidate.key] = {...record, mergeId: record.id};
  }
}

fs.writeFileSync('data/editorial.json', JSON.stringify(output, null, 2) + '\n');
console.log(`Generated ${Object.keys(output).length} reviewed target entries for ${records.length} product groups.`);
