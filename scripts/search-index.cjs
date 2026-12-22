const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'https://xmas-film.github.io/';
const verification = 'google6e52af575685c05e.html';
const verificationPattern = /^google[a-z0-9]+\.html$/i;
const escapeXML = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const decodeHTML = value => value.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, c => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'"}[c]));
const pageName = name => name.replace(/\\/g,'/').replace(/(^|\/)index\.html$/i,'$1');
const pageURL = name => new URL(pageName(name).split('/').map(encodeURIComponent).join('/'), origin).href;
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decodeHTML(m[2]??m[3]??m[4])]));
}
function inspectHTML(html) {
  const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||html;
  const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0]));
  const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0]));
  const canonicals=links.filter(a=>(a.rel||'').toLowerCase().split(/\s+/).includes('canonical')).map(a=>a.href);
  return {lang:attributes(html.match(/<html\b[^>]*>/i)?.[0]||'').lang,
    title:decodeHTML(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim(),
    descriptions:metas.filter(a=>(a.name||'').toLowerCase()==='description').map(a=>a.content||''),
    canonicals,alternates:links.filter(a=>(a.rel||'').toLowerCase().split(/\s+/).includes('alternate')&&a.hreflang),
    noindex:metas.some(a=>['robots','googlebot'].includes((a.name||'').toLowerCase())&&/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(a.content||'')),
    redirect:metas.some(a=>(a['http-equiv']||'').toLowerCase()==='refresh')};
}

// Match the build's public file selection; do not crawl private source folders.
async function publicHTML(root) {
  const pages = new Map();
  async function visit(directory, prefix = '') {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const name = prefix + entry.name;
      if (entry.isDirectory() && (prefix || ['assets', 'data', 'pl', 'en', 'collections'].includes(entry.name))) {
        await visit(path.join(directory, entry.name), name + '/');
      } else if (entry.isFile() && /\.html$/i.test(entry.name) && !verificationPattern.test(entry.name)) {
        pages.set(name,await fs.readFile(path.join(directory,entry.name),'utf8'));
      }
    }
  }
  await visit(root);
  return pages;
}

async function searchFiles(root, {extraPages = [], canonicalAliases = [], generatedPages = new Map(), managedCollections = false} = {}) {
  const pages=await publicHTML(root),generated=new Map([...generatedPages].filter(([name])=>/\.html$/i.test(name)).map(([name,bytes])=>[name,bytes.toString()]));
  if(managedCollections)for(const name of pages.keys())if(/^(?:(?:pl|en)\/)?collections\//.test(name)&&!generated.has(name))pages.delete(name);
  for(const [name,html] of generated)pages.set(name,html);
  const aliases=new Set(canonicalAliases.map(pageName)),urls=new Set();
  for(const [name,html] of pages){
    const normalized=pageName(name);if(aliases.has(normalized)||verificationPattern.test(path.basename(name)))continue;
    const info=inspectHTML(html),url=pageURL(name);
    if(info.redirect||info.noindex)continue;
    if(info.canonicals.length>1)throw Error('Multiple canonicals: '+name);
    if(info.canonicals.length&&info.canonicals[0]!==url)continue;
    urls.add(url);
  }
  // Extra routes must resolve to real or freshly generated HTML, never phantom URLs.
  for(const name of extraPages)if(![...pages.keys()].some(file=>pageName(file)===pageName(name)))throw Error('Missing public page: '+name);
  const ordered=[...urls].sort();
  if(!ordered.length||ordered.length>50000)throw Error('Invalid sitemap URL count');
  return new Map([
    ['sitemap.xml', Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ordered.map(url => '  <url><loc>' + escapeXML(url) + '</loc></url>').join('\n') + '\n</urlset>\n')],
    ['sitemap.txt', Buffer.from(ordered.join('\n')+'\n')],
    ['robots.txt', Buffer.from('User-agent: *\nAllow: /\n\nSitemap: ' + origin + 'sitemap.xml\nSitemap: ' + origin + 'sitemap.txt\n')],
  ]);
}

async function checkVerification(root) {
  const bytes = await fs.readFile(path.join(root, verification));
  if (bytes.toString('utf8').trim() !== 'google-site-verification: ' + verification) {
    throw Error('Invalid Google Search Console verification file: ' + verification);
  }
  return bytes;
}

module.exports = { searchFiles, checkVerification, verification, publicHTML, inspectHTML, attributes, pageName, pageURL };
