import type { CategoryItem } from '../types/mihwar';

export const CATEGORIES: CategoryItem[] = [
  {id:'documents',labelAr:'وثائق وإدارة',labelFr:'Documents et administration',icon:'compass'},
  {id:'money',labelAr:'مال ودفع',labelFr:'Argent et paiement',icon:'wallet'},
  {id:'work',labelAr:'عمل وتشغيل',labelFr:'Travail et emploi',icon:'briefcase'},
  {id:'housing',labelAr:'سكن وعمران',labelFr:'Logement',icon:'building'},
  {id:'health',labelAr:'صحة وضمان',labelFr:'Santé et protection sociale',icon:'heart'},
  {id:'education',labelAr:'تعليم وجامعة',labelFr:'Éducation et université',icon:'book'},
  {id:'transport',labelAr:'نقل وتنقّل',labelFr:'Transport',icon:'route'},
  {id:'utilities',labelAr:'طاقة وماء واتصالات',labelFr:'Énergie, eau et télécoms',icon:'bolt'},
  {id:'market',labelAr:'تسوّق وخدمات',labelFr:'Achat et services',icon:'cart'},
  {id:'safety',labelAr:'أمان رقمي',labelFr:'Sécurité numérique',icon:'shield'},
];
