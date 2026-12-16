import type { z } from 'zod';
import { serviceSchema, providerSchema, wilayaSchema } from './schema.mjs';
export type Service = z.infer<typeof serviceSchema>;
export type Provider = z.infer<typeof providerSchema>;
export type Wilaya = z.infer<typeof wilayaSchema>;
export interface Family { id: string; label_ar: string; label_fr: string; icon: string; sort: number; }
export function loadContent(): {
  services: Service[]; published: Service[]; providers: Provider[];
  wilayas: Wilaya[]; families: Family[]; tiers: Record<'service' | 'evidence' | 'attribution', Set<string>>;
};
