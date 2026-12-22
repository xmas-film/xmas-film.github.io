import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import seo from './multilingual.cjs';
import searchIndex from './search-index.cjs';
import analytics from './public-analytics.cjs';
import collections from './collection-pages.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await searchIndex.checkVerification(root);
const source='SI_GitHub_Xmas_collection_page.html';
const catalog=JSON.parse(await fs.readFile(path.join(root,'data/catalog.json'),'utf8'));
const html=seo.updateHome(await fs.readFile(path.join(root,source),'utf8'),catalog);
await fs.writeFile(path.join(root,source),html);
await fs.writeFile(path.join(root,'index.html'),html);
await fs.writeFile(path.join(root,'catalogue.html'),seo.legacyCatalogueHTML('uk'));
for(const lang of ['pl','en']){
  await fs.mkdir(path.join(root,lang),{recursive:true});
  await fs.writeFile(path.join(root,lang,'index.html'),seo.updateHome(html,catalog,lang));
  await fs.writeFile(path.join(root,lang,'catalogue.html'),seo.legacyCatalogueHTML(lang));
}
for(const lang of ['uk','pl','en'])await fs.writeFile(path.join(root,lang==='uk'?'privacy.html':lang+'/privacy.html'),analytics.privacyHTML(lang));
for(const [name,bytes] of collections.files(catalog)){const file=path.join(root,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
for(const [name,bytes] of await searchIndex.searchFiles(root,{extraPages:[...collections.urls(catalog),'pl/','en/','privacy.html','pl/privacy.html','en/privacy.html'],managedCollections:true,generatedPages:collections.files(catalog),canonicalAliases:[source,'catalogue.html','pl/catalogue.html','en/catalogue.html']}))await fs.writeFile(path.join(root,name),bytes);
console.log('Generated metadata, legacy redirects, collections, sitemap and robots');
