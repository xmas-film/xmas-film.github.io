import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import searchIndex from './search-index.cjs';
import collections from './collection-pages.cjs';
import multilingualAudit from './audit-multilingual.cjs';
import social from './social-preview.cjs';
import posterInputs from './poster-inputs.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.env.GITHUB_ACTIONS==='true'?path.join(root,'_site'):root,origin='https://xmas-film.github.io/';
const catalog=JSON.parse(await fs.readFile(path.join(out,'data/catalog.json'),'utf8'));
const schemas=[];let links=0;
function verifySocial(html,lang,url){
 const image=social.image(lang);
 for(const [key,value] of Object.entries({'og:url':url,'og:image':image.url,'og:image:secure_url':image.url,'og:image:type':image.type,'og:image:alt':image.alt,'og:image:width':String(image.width),'og:image:height':String(image.height),'twitter:image':image.url,'twitter:image:alt':image.alt})){
  const tags=[...html.matchAll(new RegExp('<meta (?:property|name)="'+key+'" content="([^"]+)"','g'))];
  assert.equal(tags.length,1,url+' '+key+' count');assert.equal(tags[0][1],value,url+' '+key);
 }
 assert(image.url.startsWith('https://'));return fs.access(path.join(out,decodeURIComponent(new URL(image.url).pathname).slice(1)));
}
for(const name of ['index.html','SI_GitHub_Xmas_collection_page.html','pl/index.html','en/index.html','privacy.html','pl/privacy.html','en/privacy.html']){
 const html=await fs.readFile(path.join(out,name),'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,name+' needs exactly one H1');
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
 const lang=name.startsWith('pl/')?'pl':name.startsWith('en/')?'en':'uk';
 assert.ok(html.includes('<html lang="'+lang+'"'));
 const privacy=name.endsWith('privacy.html');
 if(!privacy){
  const fallback=html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]||'';
  const hrefs=new Set([...fallback.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m=>new URL(m[1],origin+name).pathname));
  for(const definition of collections.available(catalog))assert(hrefs.has(collections.pagePath(definition.id,lang)),name+' missing static collection link: '+definition.id);
  assert.equal(hrefs.size,collections.available(catalog).length,name+' static collection count');
 }
 const pageURL=origin+(lang==='uk'?'':lang+'/')+(privacy?'privacy.html':'');
 if(!privacy)await verifySocial(html,lang,pageURL);
 assert.ok(html.includes('rel="canonical" href="'+pageURL+'"'),name+' canonical');
 for(const code of ['uk','pl','en','x-default']){
  const alt=origin+(['uk','x-default'].includes(code)?'':code+'/')+(privacy?'privacy.html':'');
  assert.ok(html.includes('rel="alternate" hreflang="'+code+'" href="'+alt+'"'),name+' alternate '+code);
 }
 if(!privacy)assert.ok(html.includes('content="summary_large_image"'));
 assert.equal((html.match(/src="(?:[^"<>]*\/)?public-analytics\.js\?/g)||[]).length,1,name+' analytics bootstrap');
 assert.ok(html.includes('data-analytics-settings'),name+' consent settings');
 assert.ok(!html.includes('googletagmanager.com'),name+' must not preload Google');
 for(const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs))schemas.push(JSON.parse(m[1]));
 for(const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  const href=m[1].replace(/&amp;/g,'&');assert.ok(!href.startsWith('http:'),'Insecure resource: '+href);
  const url=new URL(href,origin+name);if(url.origin!==origin.slice(0,-1))continue;
  const relative=decodeURIComponent(url.pathname).slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  const target=path.resolve(out,relative);assert.ok(target.startsWith(out+path.sep));
  await fs.access(target);links++;
  if(url.hash){const targetHTML=relative===name?html:await fs.readFile(target,'utf8');const id=decodeURIComponent(url.hash.slice(1));assert.ok(targetHTML.includes('id="'+id+'"'),'Missing anchor '+href);}
 }
}
for(const lang of ['uk','pl','en']){const legacy=await fs.readFile(path.join(out,lang==='uk'?'catalogue.html':lang+'/catalogue.html'),'utf8');assert(legacy.includes('http-equiv="refresh"'));assert(!legacy.includes('<article'));assert(!legacy.includes('public-analytics.js'));}
const sitemap=await fs.readFile(path.join(out,'sitemap.xml'),'utf8');
assert.ok(!sitemap.includes('catalogue.html'));
assert.ok(!sitemap.includes('google')&&!sitemap.includes('SI_GitHub_Xmas_collection_page.html'));
// Discover current routes; adding a legitimate public page must not require a fixed count update.
for(const [name,bytes] of await searchIndex.searchFiles(out,{managedCollections:true,generatedPages:collections.files(catalog)}))assert((await fs.readFile(path.join(out,name))).equals(bytes),name+' differs from canonical public routes');
for(const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){const pathname=new URL(match[1]).pathname;await fs.access(path.join(out,pathname.slice(1)+(pathname.endsWith('/')?'index.html':'')));}
const proof=await searchIndex.checkVerification(root);
assert.ok(proof.equals(await fs.readFile(path.join(out,searchIndex.verification))));
for(const name of posterInputs.publicPosterPaths(catalog))await fs.access(path.join(out,name));
const context={window:{}};vm.runInNewContext(await fs.readFile(path.join(out,'data/poster-previews.js'),'utf8'),context,{timeout:1000});
for(const variants of Object.values(context.window.XMAS_POSTER_PREVIEWS))for(const v of variants)await fs.access(path.join(out,v.src));

// Collection pages are static, nonempty, translated and linked to shared assets.
for(const name of collections.files(catalog).keys()){
 const html=await fs.readFile(path.join(out,name),'utf8'),lang=name.startsWith('pl/')?'pl':name.startsWith('en/')?'en':'uk',slug=name.split('/').at(-2),definition=collections.available(catalog).find(d=>d.id===slug||(d.aliases||[]).includes(slug));
 assert(definition,name+' known collection');
 if(definition.id!==slug){
  const canonical=origin+(lang==='uk'?'':lang+'/')+'collections/'+definition.id+'/';
  assert(html.includes('name="robots" content="noindex,follow"'),name+' alias noindex');
  assert(html.includes('http-equiv="refresh"'),name+' alias redirect');
  assert(html.includes('rel="canonical" href="'+canonical+'"'),name+' alias canonical');
  assert(!sitemap.includes('<loc>'+origin+name.replace(/index\.html$/,'')+'</loc>'),name+' alias excluded from sitemap');
  continue;
 }
 assert.equal((html.match(/<h1\b/g)||[]).length,1,name+' H1');
 assert.equal((html.match(/<article\b/g)||[]).length,definition.films.length,name+' membership count');
 assert(html.includes('<html lang="'+lang+'"'));
 assert(html.includes('rel="canonical" href="'+origin+name.replace(/index\.html$/,'')+'"'));
 await verifySocial(html,lang,origin+name.replace(/index\.html$/,''));
 for(const code of ['uk','pl','en','x-default'])assert(html.includes('hreflang="'+code+'" href="'+origin+(['uk','x-default'].includes(code)?'':code+'/')+'collections/'+slug+'/"'));
 assert.equal((html.match(/src="(?:[^"<>]*\/)?public-analytics\.js\?/g)||[]).length,1,name+' analytics bootstrap');
 assert(!html.includes('googletagmanager.com'));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(schema['@graph'][1].numberOfItems,definition.films.length);
 schemas.push(schema);
 for(const m of html.matchAll(/<img src="([^"]+)"/g)){const image=new URL(m[1].replace(/&amp;/g,"&"),origin+name);await fs.access(path.join(out,decodeURIComponent(image.pathname).slice(1)));}
}

const audit=await multilingualAudit.audit(out);
console.log(JSON.stringify({passed:true,publicFilms:catalog.films.length,collectionPages:collections.urls(catalog).length,sitemapURLs:audit.urlCount,perLanguage:audit.perLanguage,checkedLinks:audit.checkedLinks,structuredDataBlocks:schemas.length,optimizedPosterMappings:Object.keys(context.window.XMAS_POSTER_PREVIEWS).length,verificationUnchanged:true}));
