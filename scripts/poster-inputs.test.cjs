const test=require('node:test'),assert=require('node:assert/strict'),{publicPosterPaths}=require('./poster-inputs.cjs');
const external='https://i.ytimg.com/vi/TqNTPFOynBM/hqdefault.jpg';
test('optimizer and SEO inputs keep verified documentary thumbnails remote',()=>{
 const f={id:'doc',genres:'Документальний',posterPath:external,externalPosterURL:external,youtubeUrl:'https://www.youtube.com/watch?v=TqNTPFOynBM&t=1s',aiPosterPath:'assets/ai-posters/test.webp'};
 const paths=publicPosterPaths({films:[f]});assert(paths.includes(f.aiPosterPath));assert(!paths.some(p=>p.startsWith('https:')));
 for(const bad of [{...f,posterPath:'https://other.example/poster.jpg'},{...f,youtubeUrl:'https://www.youtube.com/watch?v=PorAi6AoYFk'},{...f,aiPosterPath:external},{...f,aiPosterPath:'assets/../private.jpg'}])assert.throws(()=>publicPosterPaths({films:[bad]}));
});
