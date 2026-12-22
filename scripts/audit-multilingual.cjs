'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {inspectHTML,attributes}=require('./search-index.cjs');
const origin='https://xmas-film.github.io/';
async function audit(root){
 const text=new TextDecoder('utf-8',{fatal:true});
 const xml=text.decode(await fs.readFile(path.join(root,'sitemap.xml'))),txt=text.decode(await fs.readFile(path.join(root,'sitemap.txt')));
 assert(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
 assert(xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&'));
 const robots=await fs.readFile(path.join(root,'robots.txt'),'utf8');
 for(const name of ['sitemap.xml','sitemap.txt'])assert(robots.split(/\r?\n/).includes('Sitemap: '+origin+name),'robots.txt missing '+name);
 assert.deepEqual(txt.trim().split('\n'),urls,'XML and text sitemap URLs differ');
 assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URL');assert(urls.length>0&&urls.length<=50000);
 const cache=new Map(),rows=[];let checkedLinks=0;
 async function fileFor(url){const u=new URL(url),name=decodeURIComponent(u.pathname).slice(1)+(u.pathname.endsWith('/')?'index.html':'');const file=path.resolve(root,name);assert(file.startsWith(path.resolve(root)+path.sep),'path outside site');return file;}
 async function read(file){if(!cache.has(file))cache.set(file,await fs.readFile(file,'utf8'));return cache.get(file);}
 for(const url of urls){
  const u=new URL(url);assert.equal(u.origin+'/',origin);assert(!u.search&&!u.hash);assert(!u.pathname.endsWith('/index.html'));
  const file=await fileFor(url),html=await read(file),info=inspectHTML(html),lang=/^\/(pl|en)\//.exec(u.pathname)?.[1]||'uk';
  assert(!info.redirect&&!info.noindex,url+' is not indexable');assert.equal(info.lang,lang,url+' HTML lang');
  assert.deepEqual(info.canonicals,[url],url+' canonical');assert(info.title,url+' missing title');
  assert.equal((html.match(/<title\b/gi)||[]).length,1,url+' duplicate title');
  assert.equal(info.descriptions.length,1,url+' description count');assert(info.descriptions[0].trim(),url+' empty description');
  const base=u.pathname.replace(/^\/(?:pl|en)\//,'/');
  for(const code of ['uk','pl','en','x-default']){
   const expected=origin+(['uk','x-default'].includes(code)?'':code+'/')+base.slice(1);
   const alternatives=info.alternates.filter(a=>a.hreflang===code);assert.equal(alternatives.length,1,url+' alternate '+code);assert.equal(alternatives[0].href,expected);
   assert(urls.includes(expected),'alternate missing from sitemap: '+expected);
   const other=inspectHTML(await read(await fileFor(expected)));assert(other.alternates.some(a=>a.hreflang===lang&&a.href===url),'missing reciprocal alternate: '+expected);
  }
  for(const match of html.matchAll(/<(?:a|link|script|img|use)\b[^>]*>/gi)){
   const a=attributes(match[0]),value=a.href??a.src;if(!value||/^(?:mailto:|tel:|data:|javascript:)/i.test(value))continue;
   const target=new URL(value,url);if(target.origin!==u.origin)continue;
   const targetFile=await fileFor(target);await fs.access(targetFile);checkedLinks++;
   if(target.hash&&/\.(?:html|svg)$/i.test(targetFile)){
    const content=await read(targetFile),id=decodeURIComponent(target.hash.slice(1));assert(content.includes('id="'+id+'"')||content.includes("id='"+id+"'"),url+' broken fragment '+value);
   }
   if(/^<a\b/i.test(match[0])&&a['data-lang'])assert.equal(target.pathname,({uk:'/',pl:'/pl/',en:'/en/'})[a['data-lang']],url+' language link');
  }
  rows.push({url,language:lang,title:info.title,description:info.descriptions[0],canonical:info.canonicals[0],hreflang:['uk','pl','en','x-default']});
 }
 return {passed:true,urlCount:urls.length,perLanguage:Object.fromEntries(['uk','pl','en'].map(l=>[l,rows.filter(r=>r.language===l).length])),checkedLinks,pages:rows};
}
module.exports={audit};
