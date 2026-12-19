// Amendment 9: one order for every production list, independent of UI language.
export const CHANNEL_ORDER = Object.freeze(['android', 'ios', 'web', 'ussd']);
const arabicNames = new Intl.Collator('ar');
export const isMobileApp = product => product.channels.some(channel => channel.kind === 'android' || channel.kind === 'ios');
export const compareProducts = (left, right) =>
  Number(!isMobileApp(left)) - Number(!isMobileApp(right)) ||
  (left.editorialRank ?? 9999) - (right.editorialRank ?? 9999) ||
  arabicNames.compare(left.nameAr, right.nameAr);
export const compareWilayaProducts = (left, right, code) => {
  const local = product => code !== null && product.coverage !== 'national' && product.coverage.includes(code);
  return Number(!local(left)) - Number(!local(right)) || compareProducts(left, right);
};
export const sortProducts = products => [...products].sort(compareProducts);
// Preserve the existing curated membership; only its presentation order changes.
export const HOME_PRODUCT_IDS = Object.freeze(['dzds', 'bawabatic', 'interieur-services', 'idjraati', 'joradp']);
export const homeProducts = products => sortProducts(products.filter(product => HOME_PRODUCT_IDS.includes(product.id)));
export const orderedChannels = channels => [...channels]
  .sort((left, right) => CHANNEL_ORDER.indexOf(left.kind) - CHANNEL_ORDER.indexOf(right.kind))
  .map((channel, index) => ({...channel, primary: index === 0}));
