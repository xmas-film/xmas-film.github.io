'use strict';
// One read-only plan shared by CI, local preparation and the publication preflight.
const fs=require('node:fs/promises'),path=require('node:path');
const seo=require('./multilingual.cjs'),search=require('./search-index.cjs'),collections=require('./collection-pages.cjs'),analytics=require('./public-analytics.cjs'),indexNow=require('./indexnow-config.cjs');
const source='SI_GitHub_Xmas_collection_page.html';
async function plan(root){
 const verificationBytes=await search.checkVerification(root);
 const catalog=JSON.parse(await fs.readFile(path.join(root,'data/catalog.json'),'utf8'));
 const presentationConfig=await fs.readFile(path.join(root,'data/site-config.js'),'utf8');
 if(!/siteBuildDate:["']\d{4}-\d{2}-\d{2}["']/.test(presentationConfig))throw Error('Missing valid siteBuildDate in data/site-config.js');
 const original=await fs.readFile(path.join(root,source),'utf8'),pages=new Map();
 for(const lang of ['uk','pl','en']){
  const prefix=lang==='uk'?'':lang+'/';
  pages.set(prefix+'index.html',Buffer.from(seo.updateHome(original,catalog,lang,{presentationConfig})));
  pages.set(prefix+'catalogue.html',Buffer.from(seo.legacyCatalogueHTML(lang)));
  pages.set(prefix+'privacy.html',Buffer.from(analytics.privacyHTML(lang)));
 }
 pages.set(source,pages.get('index.html'));
 for(const [name,bytes] of collections.files(catalog))pages.set(name,bytes);
 // Cover additional public pages using the same decoration as the CI deployment.
 for(const [name,html] of await search.publicHTML(root))if(!pages.has(name)&&!/^((pl|en)\/)?collections\//.test(name))pages.set(name,Buffer.from(analytics.decorate(html,/^(pl|en)\//.exec(name)?.[1]||'uk')));
 const files=await search.searchFiles(root,{generatedPages:pages,managedCollections:true,canonicalAliases:[source,'catalogue.html','pl/catalogue.html','en/catalogue.html']});
 files.set(indexNow.key+'.txt',Buffer.from(indexNow.key));
 for(const [name,bytes] of pages)files.set(name,bytes);
 return{files,pages,catalog,verificationBytes};
}
module.exports={plan,source};
