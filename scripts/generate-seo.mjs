import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import seo from './multilingual.cjs';
import searchIndex from './search-index.cjs';
import analytics from './public-analytics.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await searchIndex.checkVerification(root);
const source='SI_GitHub_Xmas_collection_page.html';
const catalog=JSON.parse(await fs.readFile(path.join(root,'data/catalog.json'),'utf8'));
const html=seo.updateHome(await fs.readFile(path.join(root,source),'utf8'),catalog);
await fs.writeFile(path.join(root,source),html);
await fs.writeFile(path.join(root,'index.html'),html);
await fs.writeFile(path.join(root,'catalogue.html'),seo.catalogueHTML(catalog));
for(const lang of ['pl','en']){
  await fs.mkdir(path.join(root,lang),{recursive:true});
  await fs.writeFile(path.join(root,lang,'index.html'),seo.updateHome(html,catalog,lang));
  await fs.writeFile(path.join(root,lang,'catalogue.html'),seo.catalogueHTML(catalog,lang));
}
for(const lang of ['uk','pl','en'])await fs.writeFile(path.join(root,lang==='uk'?'privacy.html':lang+'/privacy.html'),analytics.privacyHTML(lang));
for(const [name,bytes] of await searchIndex.searchFiles(root,{extraPages:['catalogue.html','pl/','en/','pl/catalogue.html','en/catalogue.html','privacy.html','pl/privacy.html','en/privacy.html'],canonicalAliases:[source]}))await fs.writeFile(path.join(root,name),bytes);
console.log('Generated metadata, static catalogue, sitemap and robots');
