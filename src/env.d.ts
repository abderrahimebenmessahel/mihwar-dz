/// <reference types="astro/client" />
declare module 'astro' {
  interface AstroClientDirectives { 'client:visible-idle'?: boolean; 'client:interaction'?: boolean; }
}
export {};
