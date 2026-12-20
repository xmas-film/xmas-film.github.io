'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const seo=require('./multilingual.cjs');
const config=require('../public-languages.js');
test('localized HTML exposes translated descriptions without JavaScript and keeps reciprocal alternates',()=>{
 const catalog={films:[{id:'one',titleUK:'Сам удома',titlePL:'Kevin sam w domu',titleEN:'Home Alone',originalTitle:'Home Alone',year:1990,synopsis:'Український опис',synopsisPL:'Polski opis <test>',synopsisEN:'English plot & summary',christmasReason:'Святкова історія',christmasReasonPL:'Świąteczna historia',christmasReasonEN:'A Christmas story'}]};
 const source='<html lang="uk"><head><title>Old</title></head><body><h1 data-i18n="myChristmas">Старий текст</h1><footer></footer></body></html>';
 for(const lang of ['uk','pl','en']){
  const home=seo.updateHome(source,catalog,lang),full=seo.catalogueHTML(catalog,lang);
  assert.equal(seo.updateHome(home,catalog,lang),home,'idempotent home generation');
  assert.ok(home.includes('<html lang="'+lang+'"'));
  assert.ok(home.includes(config.titles[lang]));
  for(const kind of ['home','catalogue']){
   const html=kind==='home'?home:full;
   assert.ok(html.includes('rel="canonical" href="'+seo.urlFor(lang,kind)+'"'));
   for(const code of ['uk','pl','en'])assert.ok(html.includes('hreflang="'+code+'" href="'+seo.urlFor(code,kind)+'"'));
  }
  assert.ok(full.includes(lang==='uk'?'Український опис':lang==='pl'?'Polski opis &lt;test&gt;':'English plot &amp; summary'));
  if(lang!=='uk')assert.ok(!full.includes('Український опис'));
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
