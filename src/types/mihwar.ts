export type Lang = 'ar' | 'fr';

export type AppOwner = 'gov' | 'public' | 'private';
export type AppPlatform = 'web' | 'android' | 'ios' | 'ussd';
export type AppCost = 'free' | 'freemium' | 'paid';
export type ArabicSupport = 'full' | 'partial' | 'none';
export type Channel =
  | { kind: 'web' | 'android' | 'ios'; url: string; label?: {ar: string; fr: string}; primary: boolean; tls?: 'invalid'; insecure?: boolean; }
  | { kind: 'ussd'; code: string; label?: {ar: string; fr: string}; primary: boolean; };
export interface ProductIcon { src: string; credit: string; sourceUrl: string | null; }

export interface App {
  id: string;
  nameAr: string;
  nameFr: string;
  editorialRank: number;
  taglineAr: string;
  taglineFr: string;
  descriptionAr: string;
  descriptionFr: string;
  whoAr?: string;
  whoFr?: string;
  category: string;
  owner: AppOwner;
  scope: string;
  coverage: 'national' | number[];
  platforms: AppPlatform[];
  cost: AppCost;
  howToStartAr?: string;
  howToStartFr?: string;
  lastChecked: string;
  sources: string[];
  costScope: 'public-entry-page';
  coverageVerified: boolean;
  linkStatus?: 'live' | 'unknown' | 'broken';
  costVerified?: boolean;
  arabicSupportVerified?: boolean;
  arabicSupport: ArabicSupport;
  channels: Channel[];
  icon: ProductIcon;
  editorialStatus: 'auto' | 'reviewed';
  ownerVerified?: boolean;
  editorialBasis?: 'seed-owner';
  tls?: 'invalid';
  insecure?: boolean;
}

export interface WilayaItem {
  code: number;
  nameAr: string;
  nameFr: string;
  path: string;
}

export interface CategoryItem {
  id: string;
  labelAr: string;
  labelFr?: string;
  icon: string;
}

export interface FilterOption {
  id: string;
  labelAr: string;
  labelFr?: string;
  count?: number;
}

export interface FilterGroup {
  id: string;
  labelAr: string;
  labelFr?: string;
  type: 'single' | 'toggle';
  options: FilterOption[];
}

export interface FilterState {
  category: string | null;
  freeOnly: boolean;
  arabicOnly: boolean;
  wilayaOnly: boolean;
}
