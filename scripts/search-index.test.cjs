const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const execFile = promisify(require('node:child_process').execFile);
const { searchFiles, verification } = require('./search-index.cjs');
const seo = require('./multilingual.cjs');
const vm = require('node:vm');

test('build discovers pages, preserves verification and fails safely when it is missing', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'xmas-search-'));
  try {
    await fs.cp(__dirname, path.join(root, 'scripts'), { recursive: true });
    await fs.copyFile(path.join(__dirname,'../public-languages.js'),path.join(root,'public-languages.js'));
    for(const file of ['public-analytics.js','public-analytics.css'])await fs.copyFile(path.join(__dirname,'..',file),path.join(root,file));
    await fs.mkdir(path.join(root, 'data'));
    await fs.mkdir(path.join(root, 'private'));
    const html = '<!doctype html><html lang="uk"><head><title>Catalogue</title><meta name="google-site-verification" content="keep-this"></head><body><h1>Catalogue</h1><footer></footer></body></html>';
    const catalog={films:[{id:'one',titleUK:'Film <script>alert(1)</script>',type:'movie',year:2025,synopsis:'Synopsis & more'},{id:'two',titleUK:'Series',type:'series'}]};
    await fs.writeFile(path.join(root,'data/catalog.json'),JSON.stringify(catalog));
    await fs.writeFile(path.join(root, 'SI_GitHub_Xmas_collection_page.html'), html);
    await fs.writeFile(path.join(root, 'about.html'), '<title>About</title>');
    await fs.writeFile(path.join(root, 'private', 'secret.html'), 'private');
    const proof = 'google-site-verification: ' + verification + '\n';
    await fs.writeFile(path.join(root, verification), proof);
    await fs.writeFile(path.join(root,'BingSiteAuth.xml'),'<users><user>owner-supplied</user></users>');
    const build = () => execFile(process.execPath, [path.join(root, 'scripts/build-pages.mjs')]);
    await build();
    const out = path.join(root, '_site');
    const sitemap = await fs.readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<loc>/g) || []).length, 10);
    assert.ok(sitemap.includes('<loc>https://xmas-film.github.io/</loc>'));
    assert.ok(sitemap.includes('/about.html</loc>'));
    assert.ok(sitemap.includes('/catalogue.html</loc>'));
    assert.ok(!sitemap.includes('/SI_GitHub_Xmas_collection_page.html</loc>'));
    assert.ok(!sitemap.includes('google') && !sitemap.includes('secret'));
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
    assert.equal(await fs.readFile(path.join(out,'BingSiteAuth.xml'),'utf8'),'<users><user>owner-supplied</user></users>');
    assert.equal(await fs.readFile(path.join(out, 'index.html'), 'utf8'), seo.updateHome(html));
    assert.equal(seo.updateHome(seo.updateHome(html)),seo.updateHome(html));
    const staticHTML=await fs.readFile(path.join(out,'catalogue.html'),'utf8');
    assert.equal((staticHTML.match(/<article\b/g)||[]).length,2);
    assert.ok(staticHTML.includes('Film &lt;script&gt;alert(1)&lt;/script&gt;'));
    const schema=JSON.parse(staticHTML.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const list=schema['@graph'].find(n=>n['@type']==='ItemList');
    assert.equal(list.numberOfItems,2);
    assert.equal(list.itemListElement[1].item['@type'],'TVSeries');
    assert.ok(seo.updateHome(html).includes('name="google-site-verification" content="keep-this"'));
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

test('poster preview delivery keeps full-size details and supports missing derivatives', async () => {
  const source=await fs.readFile(path.join(__dirname,'../public-catalog.js'),'utf8');
  const imageFunction=source.slice(source.indexOf('function image(f,'),source.indexOf('function imageFallback('));
  const context={window:{XMAS_POSTER_PREVIEWS:{'assets/poster.webp':[{src:'assets/small.webp',width:240}]}},safeImage:s=>s,esc:s=>s,title:f=>f.titleUK,language:()=> 'uk',isNew:()=>false,t:()=>'',result:null};
  const run=detail=>vm.runInNewContext(imageFunction+';image({titleUK:"Test",aiPosterPath:"assets/poster.webp"},'+detail+')',context);
  assert.ok(run(false).includes('src="/assets/small.webp"'));
  assert.ok(run(true).includes('src="/assets/poster.webp"'));
  assert.ok(!run(true).includes('srcset='));
  context.window.XMAS_POSTER_PREVIEWS={};
  assert.ok(run(false).includes('src="/assets/poster.webp"'));
});
