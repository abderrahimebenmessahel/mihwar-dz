import https from 'node:https';
import http from 'node:http';
import {constants} from 'node:crypto';
import {request,documentInfo,rejection} from './discovery.mjs';

// Verification is relaxed for one recorded retry, never for the Node process.
export function tolerantFetch(url,options={}){
  return new Promise((resolve,reject)=>{
    const client=new URL(url).protocol==='https:'?https:http;
    const req=client.request(url,{method:'GET',headers:options.headers,signal:options.signal,rejectUnauthorized:false,secureOptions:constants.SSL_OP_LEGACY_SERVER_CONNECT,ciphers:'DEFAULT@SECLEVEL=0'},response=>{
      const headers=new Headers();for(const [key,value] of Object.entries(response.headers))if(value)headers.set(key,Array.isArray(value)?value.join(', '):value);
      resolve(new Response(ReadableStream.from(response),{status:response.statusCode,headers}));
    });req.on('error',reject);req.end();
  });
}
const tlsFailure=error=>/CERT|SSL|TLS|SELF_SIGNED|UNABLE_TO_VERIFY|EXPIRED|HANDSHAKE/i.test(error??'');
export async function platformRequest(raw,{fetcher=fetch,insecureFetcher=tolerantFetch,...options}={}){
  const attempts=[];
  async function attempt(url){
    let r=await request(url,{accept:u=>!rejection(u),fetcher,...options});
    if(r.error&&tlsFailure(r.error)){
      const {bytes,...failed}=r;attempts.push(failed);
      r=await request(url,{accept:u=>!rejection(u),fetcher:insecureFetcher,timeout:15000,limit:3*1024*1024,...options});r.tls='invalid';
    }
    if(r.bytes&&/html|xhtml/i.test(r.contentType)){r.document=documentInfo(r.bytes.toString('utf8'),r.finalUrl);}
    if(r.error||r.status===200&&!r.document?.title){
      const {bytes,...failed}=r;attempts.push(failed);
      const retry=await request(url,{accept:u=>!rejection(u),fetcher:r.tls==='invalid'?insecureFetcher:fetcher,timeout:15000,limit:3*1024*1024,...options});
      if(r.tls==='invalid')retry.tls='invalid';r=retry;
      if(r.bytes&&/html|xhtml/i.test(r.contentType))r.document=documentInfo(r.bytes.toString('utf8'),r.finalUrl);
    }
    return r;
  }
  let r;
  if(raw.startsWith('http:')){
    const secure=new URL(raw);secure.protocol='https:';r=await attempt(secure.href);
    if(r.status!==200){const {bytes,...failed}=r;attempts.push(failed);r=await attempt(raw);}
  }else r=await attempt(raw);
  if([r.finalUrl,...r.redirects].some(url=>url.startsWith('http:')))r.insecure=true;
  r.requested=raw;r.attempts=attempts;return r;
}
