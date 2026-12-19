import {it,expect} from 'vitest';
import sharp from 'sharp';
import {encodeIco} from 'icojs';
import {prepareIcon} from '../../scripts/lib/icon-image.mjs';
import {extraIconSources,manifestIcons,sameIconHost} from '../../scripts/lib/first-party-icons.mjs';

const colourIcon=(size:number)=>sharp(Buffer.from(`<svg width="${size}" height="${size}"><rect width="100%" height="100%" fill="red"/><circle cx="${size/2}" cy="${size/2}" r="${size/3}" fill="blue"/></svg>`)).png().toBuffer();
it('decodes the usable ICO frame before validating and resizing',async()=>{
  const ico=Buffer.from(await encodeIco([{buffer:await colourIcon(16)},{buffer:await colourIcon(64)}]));
  const bytes=await prepareIcon(ico,{contentType:'image/x-icon'});
  expect((await sharp(bytes).metadata()).width).toBe(64);
});
it('resolves manifest and social icons only on the product host, including redirect scope',()=>{
  const page='https://www.product.dz/start/';
  const sources=extraIconSources('<link rel="manifest" href="/app.webmanifest"><meta property="og:image" content="/logo.png"><meta property="og:image" content="https://cdn.third.test/logo.png">',page);
  expect(sources.manifests).toEqual(['https://www.product.dz/app.webmanifest']);expect(sources.images).toEqual(['https://www.product.dz/logo.png']);expect(sources.rejected).toHaveLength(1);
  expect(manifestIcons({icons:[{src:'./icon.png'},{src:'https://third.test/icon.png'}]},sources.manifests[0],page)).toEqual(['https://www.product.dz/icon.png']);
  for(const url of ['https://third.test/logo.png','https://product.dz.evil.test/logo.png','https://user@product.dz/icon.png','data:image/png,abc'])expect(sameIconHost(url,page)).toBe(false);
  expect(sameIconHost('https://product.dz/logo.png',page)).toBe(true);
});
it('keeps small coloured icons and rejects defaults with the HTTP status retained',async()=>{
  await expect(prepareIcon(await colourIcon(64))).resolves.toBeInstanceOf(Buffer);
  await expect(prepareIcon(await colourIcon(16))).rejects.toMatchObject({message:'under-32px',status:200});
  const placeholder=await sharp({create:{width:64,height:64,channels:3,background:'#aaa'}}).png().toBuffer();
  await expect(prepareIcon(placeholder)).rejects.toMatchObject({message:'under-1kb-monochrome-placeholder',status:200});
  await expect(prepareIcon(Buffer.from('<html>'),{contentType:'text/html'})).rejects.toMatchObject({status:200});
});
