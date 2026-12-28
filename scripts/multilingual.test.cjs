'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const seo=require('./multilingual.cjs');
const config=require('../public-languages.js');
test('localized home pages retain reciprocal alternates; retired full catalogue only redirects',()=>{
 const source='<html lang="uk"><head><title>Old</title></head><body><h1 data-i18n="myChristmas">Старий текст</h1><footer><p><a data-seo-catalogue href="catalogue.html">Old</a></p><details class="thematic-directory"><summary>Old</summary></details></footer></body></html>';
 for(const lang of ['uk','pl','en']){
  const home=seo.updateHome(source,{films:[]},lang),redirect=seo.legacyCatalogueHTML(lang);
  assert.equal(seo.updateHome(home,{films:[]},lang),home);
  assert(home.includes('<html lang="'+lang+'"'));assert(home.includes(config.titles[lang]));
  for(const code of ['uk','pl','en'])assert(home.includes('hreflang="'+code+'" href="'+seo.urlFor(code)+'"'));
  assert(!home.includes('data-seo-catalogue'));assert(!home.includes('thematic-directory'));
  assert(redirect.includes('http-equiv="refresh" content="0;url=./"'));assert(redirect.includes('rel="canonical" href="'+seo.urlFor(lang)+'"'));assert(!redirect.includes('<article'));assert(!redirect.includes('public-analytics.js'));
 }
});
test('URL chooses language independently of a saved browser preference',()=>{
 for(const [pathname,expected]of [['/','uk'],['/index.html','uk'],['/SI_GitHub_Xmas_collection_page.html','uk'],['/pl/','pl'],['/pl/catalogue.html','pl'],['/en/','en']])assert.equal(config.languageFromPath(pathname),expected);
});
test('IndexNow payload submits only canonical HTTPS pages from this site',async()=>{
 const {payloadFromSitemap}=await import('./notify-indexnow.mjs');
 const payload=payloadFromSitemap('<urlset><url><loc>https://xmas-film.github.io/</loc></url><url><loc>https://xmas-film.github.io/pl/</loc></url></urlset>');
 assert.equal(payload.host,'xmas-film.github.io');assert.equal(payload.urlList.length,2);
 assert.ok(payload.keyLocation.endsWith('/'+payload.key+'.txt'));
 for(const url of ['http://xmas-film.github.io/','https://other.example/','https://xmas-film.github.io/#film'])assert.throws(()=>payloadFromSitemap('<loc>'+url+'</loc>'));
});
test('IndexNow waits for a verified deployment and handles accepted notifications',async()=>{
 const {notify}=await import('./notify-indexnow.mjs');
 const {key}=require('./indexnow-config.cjs');
 const xml='<urlset><url><loc>https://xmas-film.github.io/pl/</loc></url></urlset>';
 const calls=[];
 await notify({sitemapXML:xml,fetcher:async(url,options)=>{
  calls.push([url,options.method||'GET']);
  return new Response(url.endsWith('.txt')?key:url.endsWith('sitemap.xml')?xml:'',{status:options.method==='POST'?202:200});
 },sleep:async()=>{}});
 assert.deepEqual(calls.map(c=>c[1]),['GET','GET','HEAD','POST']);
 let submitted=false;
 await assert.rejects(notify({sitemapXML:xml,fetcher:async(url,options)=>{if(options.method==='POST')submitted=true;return new Response('not ready',{status:404});},sleep:async()=>{}}),/Deployment not verified/);
 assert.equal(submitted,false);
});

test('regeneration updates visible dates and data revision from the current public dataset',()=>{
 const html='<html lang="uk"><head><title>Old</title><script src="data/catalog-data.js?rev=old"></script></head><body><time id="hero-date">—</time><time id="public-build-date" datetime="2026-12-22">22.12.2026</time></body></html>';
 const catalog={films:[],thematicDefinitions:[],updatedAt:'2026-12-24T13:00:00.000Z'};
 const current=seo.updateHome(html,catalog);
 assert(current.includes('<time id="hero-date" datetime="2026-12-24T13:00:00.000Z">24.12.2026</time>'));
 const configText=require('node:fs').readFileSync(require('node:path').join(__dirname,'../data/site-config.js'),'utf8');
 const codeDate=/siteBuildDate:["']([^"']+)["']/.exec(configText)[1];
 assert(current.includes('<time id="public-build-date" datetime="'+codeDate+'">'+codeDate.split('-').reverse().join('.')+'</time>'));
 assert(current.includes('data/catalog-data.js?rev='+Date.parse(catalog.updatedAt)));
 assert.equal(seo.updateHome(current,catalog),current);
});
