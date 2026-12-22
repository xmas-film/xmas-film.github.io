const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
test('named WebP placeholders are accepted and every exported placeholder exists with a WebP header',async()=>{
 const source=await fs.readFile(root+'/public-catalog.js','utf8'),start=source.indexOf('safeImage=p=>'),end=source.indexOf(';',start),context={};
 vm.runInNewContext('const '+source.slice(start,end)+';this.safeImage=safeImage;',context);
 const names=(await fs.readdir(root+'/assets/placeholders')).filter(n=>n.endsWith('.webp'));
 assert(names.length>0);
 for(const name of names){const file='assets/placeholders/'+name;assert.equal(context.safeImage(file),file);const bytes=await fs.readFile(root+'/'+file);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
 for(const bad of ['../private.webp','assets/placeholders/../secret.webp','https://other.example/x.webp','assets/placeholders/x.svg','assets/placeholders/.hidden.webp'])assert.equal(context.safeImage(bad),'assets/placeholders/ai-default.webp');
 const catalog=JSON.parse(await fs.readFile(root+'/data/catalog.json','utf8'));
 for(const file of new Set(catalog.films.map(f=>f.placeholderPosterPath))){assert(file.endsWith('.webp'),file);assert.equal(context.safeImage(file),file);await fs.access(root+'/'+file);}
});
