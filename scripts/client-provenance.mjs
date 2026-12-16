import fs from 'node:fs';
import path from 'node:path';
export function clientProvenance() {
  let client = false;
  return {
    name: 'mihwar-client-provenance',
    configResolved(config) { client = !config.build.ssr; },
    generateBundle(_options, bundle) {
      if (!client) return;
      const packages = new Map(); const chunks = [];
      for (const [file, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk') continue;
        chunks.push(file);
        for (const module of Object.keys(chunk.modules)) {
          if (!module.includes('node_modules')) continue;
          let dir = path.dirname(module.replace(/^\0/, '').split('?')[0]);
          while (dir !== path.dirname(dir)) {
            const manifest = path.join(dir, 'package.json');
            if (fs.existsSync(manifest)) { const p = JSON.parse(fs.readFileSync(manifest, 'utf8')); packages.set(p.name, { name: p.name, version: p.version, license: p.license, root: dir }); break; }
            dir = path.dirname(dir);
          }
        }
      }
      fs.mkdirSync('artifacts', { recursive: true });
      fs.writeFileSync('artifacts/client-modules.json', JSON.stringify({ packages: [...packages.values()], chunks }, null, 2));
    },
  };
}
