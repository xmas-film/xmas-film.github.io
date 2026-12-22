import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='https://xmas-film.github.io/';
export async function verify({expected,fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),maxAttempts=6}={}){
 const names=['sitemap.xml','sitemap.txt','robots.txt'];
 expected??=new Map(await Promise.all(names.map(async name=>[name,await fs.readFile(path.join(process.env.GITHUB_ACTIONS==='true'?path.join(root,'_site'):root,name))])));
 let failure;
 for(let attempt=1;attempt<=maxAttempts;attempt++){
  try{
   const files=await Promise.all(names.map(async name=>{
    const r=await fetcher(origin+name,{redirect:'error',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
    if(r.status!==200)throw Error(name+': HTTP '+r.status);
    const type=(r.headers.get('content-type')||'').toLowerCase().split(';')[0].trim();
    if(!(name.endsWith('.xml')?['application/xml','text/xml']:['text/plain']).includes(type))throw Error(name+': unexpected Content-Type '+type);
    const bytes=Buffer.from(await r.arrayBuffer());new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    if(!bytes.equals(Buffer.from(expected.get(name))))throw Error(name+': deployed content differs from this build');
    return {name,status:r.status,contentType:type,bytes:bytes.length};
   }));
   return {passed:true,attempt,files};
  }catch(error){failure=error;if(attempt<maxAttempts){console.log('Waiting for sitemap deployment: '+error.message);await sleep(10000);}}
 }
 throw Error('Published sitemap verification failed: '+failure.message);
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 try{console.log(JSON.stringify(await verify()));}catch(error){console.error(error.message);process.exitCode=1;}
}
