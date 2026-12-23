import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import social from './social-preview.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function verify({fetcher=fetch,maxAttempts=12,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 let failure;
 for(let attempt=1;attempt<=maxAttempts;attempt++){
  try{
   const pages=[],images=new Map();
   for(const lang of ['uk','en','pl']){
    const url='https://xmas-film.github.io/'+(lang==='uk'?'':lang+'/');
    const response=await fetcher(url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
    assert.equal(response.status,200,url+' HTTP status');
    const html=await response.text(),image=social.image(lang);
    const expected={'og:url':url,'og:image':image.url,'og:image:secure_url':image.url,'og:image:type':image.type,'og:image:alt':image.alt,'og:image:width':String(image.width),'og:image:height':String(image.height),'twitter:image':image.url,'twitter:image:alt':image.alt};
    for(const [key,value] of Object.entries(expected)){
     const tags=[...html.matchAll(/<meta\b[^>]*>/gi)].filter(m=>new RegExp('(?:property|name)="'+key+'"').test(m[0]));
     assert.equal(tags.length,1,url+' '+key+' count');
     assert.equal(tags[0][0].match(/\bcontent="([^"]*)"/)?.[1],value,url+' '+key);
    }
    assert(!html.includes('social-preview.jpg'),url+' still includes the old preview');
    if(!images.has(image.url)){
     const r=await fetcher(image.url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
     assert.equal(r.status,200,image.url+' HTTP status');
     const type=(r.headers.get('content-type')||'').split(';')[0];assert.equal(type,image.type);
     const bytes=Buffer.from(await r.arrayBuffer()),local=await fs.readFile(path.join(root,decodeURIComponent(new URL(image.url).pathname).slice(1)));
     assert(bytes.equals(local),image.url+' image bytes differ');
     const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);assert(image.url.endsWith('-'+hash+'.webp'));
     images.set(image.url,{url:image.url,status:r.status,type,bytes:bytes.length,width:image.width,height:image.height,hash});
    }
    pages.push({language:lang,url,status:response.status,image:image.url,width:image.width,height:image.height,alt:image.alt});
   }
   return {passed:true,attempt,pages,images:[...images.values()]};
  }catch(error){failure=error;if(attempt<maxAttempts){console.log('Waiting for current social metadata: '+error.message);await sleep(5000);}}
 }
 throw failure;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 try{console.log(JSON.stringify(await verify()));}catch(error){console.error(error.message);process.exitCode=1;}
}
