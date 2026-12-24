const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
const pub=path.resolve(__dirname,"..");
const C=require(pub+'/thematic-collections.js'),pages=require(pub+'/scripts/collection-pages.cjs');
const films=[{id:'one',titleUK:'One',year:2026},{id:'two',titleUK:'Two',year:1990}];
const def={id:'a-static-collection',title:{uk:'Добірка',pl:'Kolekcja',en:'Collection'},description:{uk:'Опис',pl:'Opis',en:'Description'},filmIds:['two','one'],hidden:false,local:true,public:true};
test('only explicit IDs assign films, across overlapping collections',()=>{
 const defs=[def,{...def,id:'another-collection',filmIds:['one']}];
 assert.deepEqual(C.membership(films[0],defs),['a-static-collection','another-collection']);
 assert.deepEqual(C.membership({id:'missing',year:2026,type:'animation',recommendationLevel:5,ratings:[{source:'IMDb',value:10,votes:100000}]},defs),[]);
 assert.deepEqual(C.membership({...films[0],thematicCollections:'a-static-collection'}),['a-static-collection']);
});
test('deduplicates films but keeps explicit order; rejects invalid definitions',()=>{
 assert.deepEqual(C.validateDefinitions([{...def,filmIds:['two','one','two']}],films)[0].filmIds,['two','one']);
 for(const d of [{...def,id:'../unsafe'},{...def,title:{uk:'Only one language'}},{...def,description:{...def.description,en:'file:///C:/private/poster.jpg'}},{...def,filmIds:['unknown']}])assert.throws(()=>C.validateDefinitions([d],films));
 assert.throws(()=>C.validateDefinitions([def,def],films));
 assert.deepEqual(C.ordered(films,[def.id],[def]).map(f=>f.id),['two','one']);
});
test('visibility is independent for local/public and hide overrides both',()=>{
 const catalogue={films,thematicDefinitions:[{...def,local:false}]};assert.equal(C.visible(catalogue).length,0);assert.equal(C.visible(catalogue,true).length,1);
 catalogue.thematicDefinitions[0].hidden=true;assert.equal(C.visible(catalogue,true).length,0);
});
test('all translations preserve stable URLs, canonical/hreflang and film ordering',()=>{
 const files=pages.files({films,thematicDefinitions:[def]});assert.equal(files.size,3);
 for(const lang of ['uk','pl','en']){const file=(lang==='uk'?'':lang+'/')+'collections/'+def.id+'/index.html',html=files.get(file).toString();assert(html.includes('hreflang="x-default"'));assert(html.includes(def.title[lang]));assert(html.indexOf('id="film-two"')<html.indexOf('id="film-one"'));assert(html.includes('rel="canonical"'));}
 assert.equal(pages.files({films,thematicDefinitions:[{...def,hidden:true}]}).size,0);
 assert.equal(pages.files({films,thematicDefinitions:[{...def,filmIds:[]}]}).size,3);
});
test('no future automatic season creation; migration preserves existing fields and order',()=>{
 assert.deepEqual(C.definitions(new Date('2027-12-01')),C.definitions(new Date('2026-12-01')));
 const catalogue={films:[{id:'one',thematicCollections:['family-movies']},{id:'two',thematicCollections:['family-movies']}]};
 assert.equal(C.ensure(catalogue),true);assert.deepEqual(catalogue.thematicDefinitions.find(d=>d.id==='family-movies').filmIds,['one','two']);assert.equal(C.ensure(catalogue),false);
});

test('legacy catalogues without configured collections do not invent empty pages during CI',()=>{
 const fixture={films:[{id:'one',titleUK:'Film',type:'movie',year:2025},{id:'two',titleUK:'Series',type:'series'}]};
 assert.equal(pages.files(fixture).size,0);
 assert.equal(pages.navigation(fixture,'uk'),'');
 assert.equal(pages.files({...fixture,thematicDefinitions:[]}).size,0);
 assert.equal(pages.files({...fixture,thematicDefinitions:[{...def,filmIds:[]}]}).size,3);
});
