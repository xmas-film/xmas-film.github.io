'use strict';
// Shared by the read-only preflight and the Python CI image optimizer.
function publicPosterPaths(catalog){
 const paths=new Set(['assets/placeholders/ai-default.webp','assets/placeholders/netflix-placeholder.webp']);
 for(const film of catalog.films||[])for(const key of ['aiPosterPath','placeholderPosterPath','posterPath']){
  const value=film[key];if(!value)continue;
  if(/^https?:/i.test(value)){
   const match=/^https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/(?:hqdefault|maxresdefault)\.jpg$/.exec(value);
   if(key!=='posterPath'||value!==film.externalPosterURL||!match||!String(film.genres||'').includes('Документальний')||!String(film.youtubeUrl||'').startsWith('https://www.youtube.com/watch?v='+match[1]))throw Error(film.id+': unsupported external poster '+value);
   continue; // Keep a remote thumbnail remote; never fetch or feed it to Pillow.
  }
  if(!value.startsWith('assets/')||value.includes('\\')||value.split('/').some(part=>part==='..'||part==='.')||/[?#\x00]/.test(value))throw Error(film.id+': invalid local poster path '+value);
  paths.add(value);
 }
 return [...paths].sort();
}
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=process.argv[2]||path.resolve(__dirname,'..');const catalog=JSON.parse(fs.readFileSync(path.join(root,'data/catalog.json'),'utf8'));process.stdout.write(JSON.stringify(publicPosterPaths(catalog)));}
module.exports={publicPosterPaths};
