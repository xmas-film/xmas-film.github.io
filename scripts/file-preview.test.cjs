const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const {portable}=require('./file-preview.cjs');
test('portable resources remain relative to the project root at every language/collection depth',()=>{
 for(const [canonical,prefix] of [['/',''],['/pl/','../'],['/collections/family-movies/','../../'],['/en/collections/family-movies/','../../../']]){
  const html='<html><head><link rel="canonical" href="https://xmas-film.github.io'+canonical+'"><link href="/site.css"><script src="/site.js"></script></head><body><a href="/pl/">PL</a><svg><use href="#icon"></use></svg></body></html>';
  const result=portable(html);assert(result.includes('href="'+prefix+'site.css"'));assert(result.includes('src="'+prefix+'site.js"'));assert(result.includes('href="'+prefix+'pl/"'));assert(result.includes('href="#icon"'));assert(result.includes('href="https://xmas-film.github.io'+canonical+'"'));assert.equal(portable(result),result);
 }
});
test('file previews resolve images and language pages locally but share the public URL',()=>{
 const html=portable('<html><head><link rel="canonical" href="https://xmas-film.github.io/pl/"></head><body></body></html>');
 const script=html.match(/<!-- FILE-PREVIEW --><script>(.*?)<\/script>/s)[1],url=new URL('file:///C:/Film%20Collection/pl/index.html?thematic=family-movies');
 const context={window:{},location:{href:url.href,protocol:url.protocol,pathname:url.pathname,search:url.search,hash:''},URL,document:{documentElement:{},addEventListener(){},querySelector(){return{href:'https://xmas-film.github.io/pl/'};}},MutationObserver:class{observe(){}}};
 vm.runInNewContext(script,context);
 assert.equal(context.window.XMAS_PUBLIC_URL('/assets/poster.webp'),'file:///C:/Film%20Collection/assets/poster.webp');assert.equal(context.window.XMAS_PUBLIC_URL('/en/'),'file:///C:/Film%20Collection/en/index.html');assert.equal(context.window.XMAS_PUBLIC_PATHNAME(),'/pl/index.html');assert.equal(context.window.XMAS_PUBLIC_SHARE_URL(),'https://xmas-film.github.io/pl/?thematic=family-movies');
});

test('local HTTP public preview preserves the language and public asset root',()=>{
 const html=portable('<html><head><link rel="canonical" href="https://xmas-film.github.io/en/"></head><body></body></html>');
 const script=html.match(/<!-- FILE-PREVIEW --><script>(.*?)<\/script>/s)[1],url=new URL('http://127.0.0.1:4200/__catalog/public-preview/en/index.html');
 const context={window:{},location:url,URL,document:{documentElement:{},addEventListener(){},querySelector(){return{href:'https://xmas-film.github.io/en/'};}},MutationObserver:class{observe(){}}};
 vm.runInNewContext(script,context);
 assert.equal(context.window.XMAS_PUBLIC_PATHNAME(),'/en/index.html');
 assert.equal(context.window.XMAS_PUBLIC_URL('/assets/poster.webp'),'http://127.0.0.1:4200/__catalog/public-preview/assets/poster.webp');
 assert.equal(context.window.XMAS_PUBLIC_URL('/pl/'),'http://127.0.0.1:4200/__catalog/public-preview/pl/index.html');
});
