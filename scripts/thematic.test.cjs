const test=require('node:test'),assert=require('node:assert/strict'),C=require('../thematic-collections.js');
const sample={year:2026,type:'animation',countries:['Україна'],holidayStory:'Різдво — основа',recommendationLevel:4,ratings:[{source:'IMDb',value:8,votes:1000}]};
test('IMDb above 8 is strict and unknown vote counts do not imply obscurity',()=>{
 assert(!C.matches(sample,'imdb-over-8'));
 assert(C.matches({...sample,ratings:[{source:'IMDb',value:8.1,votes:1000}]},'imdb-over-8'));
 assert(C.matches(sample,'underrated-movies'));
 assert(!C.matches({...sample,ratings:[{source:'IMDb',value:8.1}]},'underrated-movies'));
 assert(!C.matches({...sample,ratings:[{source:'IMDb',value:8.1,votes:10000}]},'underrated-movies'));
});
test('unverified holidays and genre alone do not assign children’s collections',()=>{
 assert.equal(C.membership({...sample,holidayStory:'Не перевірено'}).length,0);
 assert(!C.matches({...sample,genres:['Сімейний']},'family-movies'));
 assert(!C.matches(sample,'teen-movies'));
});
test('editorial additions and exclusions survive automatic classification',()=>{
 assert(C.matches({...sample,collectionInclude:['teen-movies']},'teen-movies'));
 assert(!C.matches({...sample,collectionExclude:['christmas-animation']},'christmas-animation'));
 assert(!C.matches({...sample,collectionInclude:['teen-movies'],collectionExclude:['teen-movies']},'teen-movies'));
 assert.deepEqual(C.normalize('family-movies; teen-movies; family-movies'),['family-movies','teen-movies']);
 assert.throws(()=>C.normalize('unknown-collection'));
});
test('new seasons preserve previous annual addresses and do not invent release years',()=>{
 const next=new Date('2027-12-01T12:00:00Z'),defs=C.definitions(next);
 assert(defs.some(d=>d.id==='new-year-2026-2027'));
 assert(defs.some(d=>d.id==='new-year-2027-2028'));
 assert(defs.some(d=>d.id==='new-christmas-2026'));
 assert(!C.automatic(sample,next).includes('new-christmas-2027'));
 assert(C.automatic({...sample,holidayStory:'Новий рік — основа'},next).includes('new-year-2027-2028'));
});
test('public records use the Excel-generated membership rather than unavailable private ratings',()=>{
 assert(C.matches({titleUK:'Назва',thematicCollections:'family-movies; teen-movies'},'family-movies'));
 assert(!C.matches({titleUK:'Назва',thematicCollections:''},'best-christmas-movies'));
});
