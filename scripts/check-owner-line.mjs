import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {parse} from 'parse5';

export const OWNER_LINE='الجزائر تحبكم فلا تتخلو عنها';
const walk=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{
  const full=path.join(directory,entry.name);
  return entry.isDirectory()?walk(full):[full];
});
const textContent=node=>node.nodeName==='#text'?node.value:(node.childNodes??[]).map(textContent).join('');
const ownerNodes=(node,found=[])=>{
  if(node.attrs?.some(attribute=>attribute.name==='data-owner-line'))found.push(node);
  for(const child of node.childNodes??[])ownerNodes(child,found);
  return found;
};
export function auditOwnerLine(html){
  const nodes=ownerNodes(parse(html,{sourceCodeLocationInfo:true}));
  if(nodes.length!==1)return false;
  const node=nodes[0],location=node.sourceCodeLocation;
  const raw=location?.startTag&&location?.endTag?html.slice(location.startTag.endOffset,location.endTag.startOffset):'';
  return textContent(node)===OWNER_LINE&&Buffer.from(raw).equals(Buffer.from(OWNER_LINE))&&node.attrs.some(attribute=>attribute.name==='lang'&&attribute.value==='ar')&&node.attrs.some(attribute=>attribute.name==='dir'&&attribute.value==='rtl');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const pages=walk('dist').filter(file=>file.endsWith('.html'));
  const renderedPages=pages.filter(file=>!/<meta\s+http-equiv="refresh"/i.test(fs.readFileSync(file,'utf8')));
  const failures=renderedPages.filter(file=>!auditOwnerLine(fs.readFileSync(file,'utf8')));
  console.log(`Gate E owner line: ${renderedPages.length} rendered pages checked (${pages.length-renderedPages.length} redirect stubs skipped), ${failures.length} failures.`);
  if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
}
