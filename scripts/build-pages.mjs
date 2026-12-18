import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import searchIndex from './search-index.cjs';
import seo from './seo.cjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_site');
const source = 'SI_GitHub_Xmas_collection_page.html';
const html = Buffer.from(seo.updateHome(await fs.readFile(path.join(root, source), 'utf8')));
const catalog = JSON.parse(await fs.readFile(path.join(root, 'data/catalog.json'), 'utf8'));
const catalogue = seo.catalogueHTML(catalog);
// Stop before replacing a deployment if ownership verification is missing.
const verificationBytes = await searchIndex.checkVerification(root);
const searchFiles = await searchIndex.searchFiles(root, {extraPages:['catalogue.html'], canonicalAliases:[source]});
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
await fs.writeFile(path.join(out, 'index.html'), html);
await fs.writeFile(path.join(out, source), html);
await fs.writeFile(path.join(out, 'catalogue.html'), catalogue);
await fs.writeFile(path.join(out, '.nojekyll'), '');
for (const [name, bytes] of searchFiles) await fs.writeFile(path.join(out, name), bytes);
if (!(await fs.readFile(path.join(out, searchIndex.verification))).equals(verificationBytes)) {
  throw Error('Google Search Console verification copy mismatch');
}
if (!(await fs.readFile(path.join(out, 'index.html'))).equals(html)) throw Error('Index mismatch');
console.log('Built _site with SEO metadata and ' + catalog.films.length + ' static catalogue entries');
