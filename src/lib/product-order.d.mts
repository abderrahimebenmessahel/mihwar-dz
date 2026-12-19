export interface OrderedProduct {
  channels: readonly {kind: string; primary?: boolean}[];
  editorialRank?: number;
  nameAr: string;
}
export interface CoveredProduct extends OrderedProduct { coverage: 'national' | number[]; }
export const CHANNEL_ORDER: readonly ['android', 'ios', 'web', 'ussd'];
export function isMobileApp(product: OrderedProduct): boolean;
export function compareProducts(left: OrderedProduct, right: OrderedProduct): number;
export function compareWilayaProducts(left: CoveredProduct, right: CoveredProduct, code: number | null): number;
export function sortProducts<T extends OrderedProduct>(products: readonly T[]): T[];
export const HOME_PRODUCT_IDS: readonly string[];
export function homeProducts<T extends OrderedProduct & {id: string}>(products: readonly T[]): T[];
export function orderedChannels<T extends {kind: string; primary: boolean}>(channels: readonly T[]): T[];
