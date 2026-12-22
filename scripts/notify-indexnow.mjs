import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import config from './indexnow-config.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function payloadFromSitemap(xml){
 const urlList=[...new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/gs)].map(m=>m[1].replace(/&amp;/g,'&')))];
 if(!urlList.length||urlList.length>10000)throw Error('Invalid IndexNow URL count');
 for(const value of urlList){const url=new URL(value);if(url.protocol!=='https:'||url.host!==config.host||url.hash||url.search||url.username||url.password)throw Error('Unexpected public URL: '+value);}
 return {host:config.host,key:config.key,keyLocation:`https://${config.host}/${config.key}.txt`,urlList};
}
export async function notify({dryRun=false,sitemapXML,fetcher=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 const sitemap=sitemapXML??await fs.readFile(path.join(process.env.GITHUB_ACTIONS==='true'?path.join(root,'_site'):root,'sitemap.xml'),'utf8');
 const payload=payloadFromSitemap(sitemap);
 if(dryRun){console.log(JSON.stringify({dryRun:true,endpoint:config.endpoint,...payload},null,2));return;}
 // GitHub Pages CDN propagation can lag behind a successful deployment.
 let ready=false;
 for(let attempt=0;attempt<6;attempt++){
  try{
   const options={redirect:'error',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}};
   const key=await fetcher(payload.keyLocation,options);
   if(key.status!==200||(await key.text()).trim()!==config.key)throw Error('Ownership key is not live');
   const live=await fetcher(`https://${config.host}/sitemap.xml`,options);
   if(live.status!==200||(await live.text())!==sitemap)throw Error('New sitemap is not live');
   for(const url of payload.urlList){const response=await fetcher(url,{...options,method:'HEAD',signal:AbortSignal.timeout(20000)});if(response.status!==200)throw Error(url+' is not live: '+response.status);}
   ready=true;break;
  }catch(error){console.warn('Waiting for deployed pages: '+error.message);if(attempt<5)await sleep(10000);}
 }
 if(!ready)throw Error('Deployment not verified; IndexNow notification was not sent');
 for(let attempt=0;attempt<3;attempt++){
  const response=await fetcher(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(30000)});
  if(response.status===200||response.status===202){console.log(`IndexNow accepted ${payload.urlList.length} URLs (HTTP ${response.status}); indexing is not guaranteed.`);return;}
  if((response.status===429||response.status>=500)&&attempt<2){await sleep(10000);continue;}
  throw Error('IndexNow rejected notification: HTTP '+response.status+' '+(await response.text()).slice(0,500));
 }
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)await notify({dryRun:process.argv.includes('--dry-run')});
