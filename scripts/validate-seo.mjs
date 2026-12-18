import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import searchIndex from './search-index.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'_site'),origin='https://xmas-film.github.io/';
const catalog=JSON.parse(await fs.readFile(path.join(out,'data/catalog.json'),'utf8'));
const schemas=[];let links=0;
for(const name of ['index.html','SI_GitHub_Xmas_collection_page.html','catalogue.html']){
 const html=await fs.readFile(path.join(out,name),'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,name+' needs exactly one H1');
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
 assert.ok(html.includes('lang="uk"'));
 assert.ok(html.includes('content="summary_large_image"'));
 for(const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))schemas.push(JSON.parse(m[1]));
 for(const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  const href=m[1].replace(/&amp;/g,'&');assert.ok(!href.startsWith('http:'),'Insecure resource: '+href);
  const url=new URL(href,origin+name);if(url.origin!==origin.slice(0,-1))continue;
  const relative=decodeURIComponent(url.pathname).slice(1)||'index.html';
  const target=path.resolve(out,relative);assert.ok(target.startsWith(out+path.sep));
  await fs.access(target);links++;
  if(url.hash){const targetHTML=relative===name?html:await fs.readFile(target,'utf8');const id=decodeURIComponent(url.hash.slice(1));assert.ok(targetHTML.includes('id="'+id+'"'),'Missing anchor '+href);}
 }
}
const full=await fs.readFile(path.join(out,'catalogue.html'),'utf8');
assert.equal((full.match(/<article\b/g)||[]).length,catalog.films.length);
const list=schemas.flatMap(s=>s['@graph']||[]).find(s=>s['@type']==='ItemList');
assert.equal(list.numberOfItems,catalog.films.length);
assert.equal(list.itemListElement.length,catalog.films.length);
assert.equal(new Set(list.itemListElement.map(i=>i.item.url)).size,catalog.films.length);
const sitemap=await fs.readFile(path.join(out,'sitemap.xml'),'utf8');
assert.ok(sitemap.includes(origin+'catalogue.html'));
assert.ok(!sitemap.includes('google')&&!sitemap.includes('SI_GitHub_Xmas_collection_page.html'));
for(const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g))await fs.access(path.join(out,new URL(match[1]).pathname.slice(1)||'index.html'));
const proof=await searchIndex.checkVerification(root);
assert.ok(proof.equals(await fs.readFile(path.join(out,searchIndex.verification))));
for(const f of catalog.films)for(const key of ['posterPath','placeholderPosterPath','aiPosterPath'])if(f[key])await fs.access(path.join(out,f[key]));
const context={window:{}};vm.runInNewContext(await fs.readFile(path.join(out,'data/poster-previews.js'),'utf8'),context,{timeout:1000});
for(const variants of Object.values(context.window.XMAS_POSTER_PREVIEWS))for(const v of variants)await fs.access(path.join(out,v.src));
console.log(JSON.stringify({passed:true,publicFilms:catalog.films.length,staticArticles:catalog.films.length,checkedLinks:links,structuredDataBlocks:schemas.length,optimizedPosterMappings:Object.keys(context.window.XMAS_POSTER_PREVIEWS).length,verificationUnchanged:true}));
