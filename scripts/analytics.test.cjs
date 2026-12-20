'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const analytics=require('./public-analytics.cjs'),seo=require('./seo.cjs'),multilingual=require('./multilingual.cjs');
test('public generators retain one consent bootstrap and privacy link across regeneration',()=>{
 const catalog={films:[{id:'one',titleUK:'Тест',synopsis:'Опис'}]};
 const source='<html lang="uk"><head><title>Test</title></head><body><h1>Test</h1><footer></footer></body></html>';
 for(const lang of ['uk','pl','en'])for(const html of [multilingual.updateHome(source,catalog,lang),multilingual.catalogueHTML(catalog,lang),analytics.privacyHTML(lang)]){
  assert.equal((html.match(/src="\/public-analytics\.js\?/g)||[]).length,1);
  assert.ok(html.includes('data-analytics-settings'));
  assert.ok(html.includes((lang==='uk'?'/':'/'+lang+'/')+'privacy.html'));
  assert.equal(analytics.decorate(html,lang),html);
  assert.ok(!html.includes('googletagmanager.com'));
 }
 // The Excel exporter uses this public SEO API; no local application code is changed.
 const exported=seo.updateHome(source,catalog);
 assert.ok(exported.includes('/public-analytics.js'));
 assert.equal(seo.updateHome(exported,catalog),exported);
 assert.equal(analytics.decorate('google-site-verification: keep'),'google-site-verification: keep');
});
test('local app, localhost previews and file URLs never initialise analytics',()=>{
 const script=fs.readFileSync(require.resolve('../public-analytics.js'),'utf8');
 for(const location of [{protocol:'http:',hostname:'localhost'},{protocol:'http:',hostname:'127.0.0.1'},{protocol:'file:',hostname:''},{protocol:'https:',hostname:'other.example'}]){
  const window={};vm.runInNewContext(script,{window,location});assert.deepEqual(window,{});
 }
});
