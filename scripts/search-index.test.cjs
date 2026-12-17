const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const execFile = promisify(require('node:child_process').execFile);
const { searchFiles, verification } = require('./search-index.cjs');

test('build discovers pages, preserves verification and fails safely when it is missing', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'xmas-search-'));
  try {
    await fs.cp(__dirname, path.join(root, 'scripts'), { recursive: true });
    await fs.mkdir(path.join(root, 'data'));
    await fs.mkdir(path.join(root, 'private'));
    const html = '<!doctype html><title>Catalogue</title>';
    await fs.writeFile(path.join(root, 'SI_GitHub_Xmas_collection_page.html'), html);
    await fs.writeFile(path.join(root, 'about.html'), '<title>About</title>');
    await fs.writeFile(path.join(root, 'private', 'secret.html'), 'private');
    const proof = 'google-site-verification: ' + verification + '\n';
    await fs.writeFile(path.join(root, verification), proof);
    const build = () => execFile(process.execPath, [path.join(root, 'scripts/build-pages.mjs')]);
    await build();
    const out = path.join(root, '_site');
    const sitemap = await fs.readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<loc>/g) || []).length, 3);
    assert.ok(sitemap.includes('<loc>https://xmas-film.github.io/</loc>'));
    assert.ok(sitemap.includes('/about.html</loc>'));
    assert.ok(sitemap.includes('/SI_GitHub_Xmas_collection_page.html</loc>'));
    assert.ok(!sitemap.includes('google') && !sitemap.includes('secret'));
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
    assert.equal(await fs.readFile(path.join(out, 'index.html'), 'utf8'), html);
    assert.equal(await fs.readFile(path.join(out, 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n\nSitemap: https://xmas-film.github.io/sitemap.xml\n');
    await fs.writeFile(path.join(root, 'new.html'), 'new');
    assert.ok((await searchFiles(root)).get('sitemap.xml').toString().includes('/new.html</loc>'));
    await build();
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
    await fs.unlink(path.join(root, verification));
    await assert.rejects(build());
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
  } finally {
    // root is an exclusively owned temporary fixture directory.
    await fs.rm(root, { recursive: true, force: true });
  }
});
