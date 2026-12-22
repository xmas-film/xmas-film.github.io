import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import searchIndex from './search-index.cjs';
import seo from './multilingual.cjs';
import indexNow from './indexnow-config.cjs';
import analytics from './public-analytics.cjs';
import collections from './collection-pages.cjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Local work updates the actual public folder. Isolated deployment output is CI-only.
if(process.env.GITHUB_ACTIONS!=='true'){
  await import('./generate-seo.mjs');
  await fs.writeFile(path.join(root,indexNow.key+'.txt'),indexNow.key);
  console.log('Updated public files in the repository root; no local build copy created');
}else{
const out = path.join(root, '_site');
const source = 'SI_GitHub_Xmas_collection_page.html';
const catalog = JSON.parse(await fs.readFile(path.join(root, 'data/catalog.json'), 'utf8'));
const html = Buffer.from(seo.updateHome(await fs.readFile(path.join(root, source), 'utf8'), catalog));
const catalogue = seo.legacyCatalogueHTML('uk');
// Stop before replacing a deployment if ownership verification is missing.
const verificationBytes = await searchIndex.checkVerification(root);
// Recreate only this script's build directory. Never modify the source HTML.
await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });
for (const entry of await fs.readdir(root, { withFileTypes: true })) {
  if (['assets', 'data'].includes(entry.name) ||
      (entry.isFile() && entry.name === 'BingSiteAuth.xml') ||
      (entry.isFile() && /\.(?:html|css|js|xlsx)$/.test(entry.name))) {
    await fs.cp(path.join(root, entry.name), path.join(out, entry.name), { recursive: true });
  }
}
// Preserve additional published language information pages without copying private folders.
for(const [name,bytes] of await searchIndex.publicHTML(root))if(/^(?:pl|en)\//.test(name)&&!/^((pl|en)\/)?collections\//.test(name)){const target=path.join(out,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);}
await fs.writeFile(path.join(out, 'index.html'), html);
await fs.writeFile(path.join(out, source), html);
await fs.writeFile(path.join(out, 'catalogue.html'), catalogue);
for (const lang of ['pl','en']) {
  await fs.mkdir(path.join(out,lang),{recursive:true});
  await fs.writeFile(path.join(out,lang,'index.html'),seo.updateHome(await fs.readFile(path.join(root,source),'utf8'),catalog,lang));
  await fs.writeFile(path.join(out,lang,'catalogue.html'),seo.legacyCatalogueHTML(lang));
}
await fs.writeFile(path.join(out,indexNow.key+'.txt'),indexNow.key);
for(const lang of ['uk','pl','en'])await fs.writeFile(path.join(out,lang==='uk'?'privacy.html':lang+'/privacy.html'),analytics.privacyHTML(lang));
// Cover future public HTML pages too; never touch ownership verification.
async function decoratePages(directory){
  for(const entry of await fs.readdir(directory,{withFileTypes:true})){
    const file=path.join(directory,entry.name);
    if(entry.isDirectory())await decoratePages(file);
    else if(entry.name!=='catalogue.html'&&/\.html$/i.test(entry.name)&&!/^google[a-z0-9]+\.html$/i.test(entry.name)){
      const current=await fs.readFile(file,'utf8'),lang=path.relative(out,file).split(path.sep)[0];
      await fs.writeFile(file,analytics.decorate(current,['pl','en'].includes(lang)?lang:'uk'));
    }
  }
}
await decoratePages(out);
await fs.writeFile(path.join(out, '.nojekyll'), '');
if (!(await fs.readFile(path.join(out, searchIndex.verification))).equals(verificationBytes)) {
  throw Error('Google Search Console verification copy mismatch');
}
if (!(await fs.readFile(path.join(out, 'index.html'))).equals(html)) throw Error('Index mismatch');
for(const [name,bytes] of collections.files(catalog)){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
for(const [name,bytes] of await searchIndex.searchFiles(out,{canonicalAliases:[source,'catalogue.html','pl/catalogue.html','en/catalogue.html']}))await fs.writeFile(path.join(out,name),bytes);
console.log('Built _site with SEO metadata and ' + catalog.films.length + ' public film records');

}
