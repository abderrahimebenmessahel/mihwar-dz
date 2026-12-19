import records from '../../content/apps.json';
import type { App } from '../types/mihwar';
import {sortProducts} from '../lib/product-order.mjs';
export const APPS: App[] = sortProducts(records as App[]);
