import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {files} from '../check-allowlist.mjs';

export function releaseFingerprint(){
  const inputs=['src','scripts','tests','content','data','public','design/fixtures','.github'].flatMap(root=>files(root)).concat(['package.json','pnpm-lock.yaml','astro.config.mjs','playwright.config.ts','vitest.config.ts','tsconfig.json','wrangler.jsonc']).filter(file=>fs.existsSync(file)).sort();
  const hash=createHash('sha256');
  for(const file of inputs){hash.update(file);hash.update(fs.readFileSync(file));}
  return hash.digest('hex');
}
