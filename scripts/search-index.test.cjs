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

test('post-deployment check requires HTTP 200, correct MIME and the current build for both maps and robots',async()=>{
 const {verify}=await import('./verify-live-sitemaps.mjs');
 const expected=new Map([['sitemap.xml',Buffer.from('<urlset/>')],['sitemap.txt',Buffer.from('https://xmas-film.github.io/\n')],['robots.txt',Buffer.from('Sitemap: https://xmas-film.github.io/sitemap.xml\nSitemap: https://xmas-film.github.io/sitemap.txt\n')]]);
 const responder=(url)=>{const name=new URL(url).pathname.slice(1);return new Response(expected.get(name),{headers:{'Content-Type':name.endsWith('.xml')?'application/xml':'text/plain; charset=utf-8'}});};
 const result=await verify({expected,fetcher:async(url,options)=>{assert.equal(options.redirect,'error');return responder(url);},maxAttempts:1});
 assert.equal(result.files.length,3);assert.equal(result.passed,true);
 await assert.rejects(verify({expected,fetcher:async()=>new Response('missing',{status:404}),maxAttempts:1}),/HTTP 404/);
 await assert.rejects(verify({expected,fetcher:async()=>new Response('old',{headers:{'Content-Type':'text/html'}}),maxAttempts:1}),/Content-Type/);
 await assert.rejects(verify({expected,fetcher:async(url)=>url.endsWith('sitemap.txt')?new Response('old',{headers:{'Content-Type':'text/plain'}}):responder(url),maxAttempts:1}),/differs/);
 let requests=0;const retried=await verify({expected,fetcher:async url=>++requests<=3?new Response('not ready',{status:404}):responder(url),sleep:async()=>{},maxAttempts:2});assert.equal(retried.attempt,2);
});

test('both sitemap formats share canonical public URLs and exclude stale, private, noindex and redirect pages', async () => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'xmas-map-'));
  try{
    const put=async(name,html)=>{await fs.mkdir(path.dirname(path.join(root,name)),{recursive:true});await fs.writeFile(path.join(root,name),html);};
    await put('index.html','<link rel="canonical" href="https://xmas-film.github.io/">');
    await put('alias.html','<link href="https://xmas-film.github.io/" rel="canonical">');
    await put('hidden.html',"<meta content='noindex,follow' name='robots'>");
    await put('redirect.html',"<meta content='0;url=./' http-equiv='refresh'>");
    await put('external.html','<link rel="canonical" href="https://other.example/">');
    await put('private/secret.html','private');await put('Marketing/ad.html','private');
    await put('pl/info.html','<title>Informacje</title>');
    await put('en/index.html','<title>English</title>');
    await put('collections/retired/index.html','<title>Retired</title>');
    await put(verification,'verification');
    const generatedPages=new Map([['collections/new/index.html',Buffer.from('<title>New</title>')]]);
    const files=await searchFiles(root,{generatedPages,managedCollections:true});
    const urls=files.get('sitemap.txt').toString().trim().split('\n');
    assert.deepEqual(urls,['https://xmas-film.github.io/','https://xmas-film.github.io/collections/new/','https://xmas-film.github.io/en/','https://xmas-film.github.io/pl/info.html']);
    assert.deepEqual([...files.get('sitemap.xml').toString().matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),urls);
    await assert.rejects(searchFiles(root,{extraPages:['missing.html']}),/Missing public page/);
    await put('new-info.html','<title>New information</title>');
    assert((await searchFiles(root,{generatedPages,managedCollections:true})).get('sitemap.txt').toString().includes('/new-info.html\n'));
  }finally{await fs.rm(root,{recursive:true,force:true});}
});

test('build discovers pages, preserves verification and fails safely when it is missing', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'xmas-search-'));
  try {
    await fs.cp(__dirname, path.join(root, 'scripts'), { recursive: true });
    await fs.copyFile(path.join(__dirname,'../public-languages.js'),path.join(root,'public-languages.js'));
    for(const file of ['public-analytics.js','public-analytics.css','thematic-collections.js','thematic-ui.js'])await fs.copyFile(path.join(__dirname,'..',file),path.join(root,file));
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
    const build = () => execFile(process.execPath, [path.join(root, 'scripts/build-pages.mjs')], {env:{...process.env,GITHUB_ACTIONS:'false'}});
    await build();
    const out = root;
    await assert.rejects(fs.access(path.join(root,'_site')),'local preparation must not create another site folder');
    const sitemap = await fs.readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<loc>/g) || []).length, 7);
    assert.ok(sitemap.includes('<loc>https://xmas-film.github.io/</loc>'));
    assert.ok(sitemap.includes('/about.html</loc>'));
    assert.ok(!sitemap.includes('/catalogue.html</loc>'));
    assert.ok(!sitemap.includes('/SI_GitHub_Xmas_collection_page.html</loc>'));
    assert.ok(!sitemap.includes('google') && !sitemap.includes('secret'));
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
    assert.equal(await fs.readFile(path.join(out,'BingSiteAuth.xml'),'utf8'),'<users><user>owner-supplied</user></users>');
    assert.equal(await fs.readFile(path.join(out, 'index.html'), 'utf8'), seo.updateHome(html));
    assert.equal(seo.updateHome(seo.updateHome(html)),seo.updateHome(html));
    const legacyHTML=await fs.readFile(path.join(out,'catalogue.html'),'utf8');
    assert.ok(legacyHTML.includes('http-equiv="refresh"'));
    assert.ok(!legacyHTML.includes('<article'));
    assert.ok(seo.updateHome(html).includes('name="google-site-verification" content="keep-this"'));
    assert.equal(await fs.readFile(path.join(out, 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n\nSitemap: https://xmas-film.github.io/sitemap.xml\nSitemap: https://xmas-film.github.io/sitemap.txt\n');
    await fs.writeFile(path.join(root, 'new.html'), 'new');
    assert.ok((await searchFiles(root)).get('sitemap.xml').toString().includes('/new.html</loc>'));
    await build();
    assert.equal(await fs.readFile(path.join(out, verification), 'utf8'), proof);
    const beforeFailure=await fs.readFile(path.join(root,'index.html'),'utf8');
    await fs.unlink(path.join(root, verification));
    await assert.rejects(build());
    assert.equal(await fs.readFile(path.join(root,'index.html'),'utf8'),beforeFailure);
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
