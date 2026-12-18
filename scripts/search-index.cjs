const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'https://xmas-film.github.io/';
const verification = 'google6e52af575685c05e.html';
const verificationPattern = /^google[a-z0-9]+\.html$/i;
const escapeXML = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Match the build's public file selection; do not crawl private source folders.
async function publicPages(root) {
  const pages = [];
  async function visit(directory, prefix = '') {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const name = prefix + entry.name;
      if (entry.isDirectory() && (prefix || ['assets', 'data'].includes(entry.name))) {
        await visit(path.join(directory, entry.name), name + '/');
      } else if (entry.isFile() && /\.html$/i.test(entry.name) && !verificationPattern.test(entry.name)) {
        pages.push(name === 'index.html' ? '' : name);
      }
    }
  }
  await visit(root);
  // The build always publishes index.html from the original catalogue HTML.
  pages.push('');
  return [...new Set(pages)].sort();
}

async function searchFiles(root, {extraPages = [], canonicalAliases = []} = {}) {
  const pages = [...new Set([...(await publicPages(root)), ...extraPages])].filter(name => !canonicalAliases.includes(name)).sort();
  const urls = pages.map(name => new URL(name.split('/').map(encodeURIComponent).join('/'), origin).href);
  return new Map([
    ['sitemap.xml', Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => '  <url><loc>' + escapeXML(url) + '</loc></url>').join('\n') + '\n</urlset>\n')],
    ['robots.txt', Buffer.from('User-agent: *\nAllow: /\n\nSitemap: ' + origin + 'sitemap.xml\n')],
  ]);
}

async function checkVerification(root) {
  const bytes = await fs.readFile(path.join(root, verification));
  if (bytes.toString('utf8').trim() !== 'google-site-verification: ' + verification) {
    throw Error('Invalid Google Search Console verification file: ' + verification);
  }
  return bytes;
}

module.exports = { searchFiles, checkVerification, verification };
