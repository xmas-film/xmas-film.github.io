import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import planner from './page-plan.cjs';
import search from './search-index.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
if(process.env.GITHUB_ACTIONS!=='true'){
 await import('./generate-seo.mjs');
}else{
 // One plan for CI and the read-only local preflight. Deployment output is CI-only.
 const {files,catalog,verificationBytes}=await planner.plan(root),out=path.join(root,'_site');
 await fs.rm(out,{recursive:true,force:true});await fs.mkdir(out,{recursive:true});
 for(const entry of await fs.readdir(root,{withFileTypes:true}))if(['assets','data'].includes(entry.name)||(entry.isFile()&&(entry.name==='BingSiteAuth.xml'||/\.(?:html|css|js|xlsx)$/.test(entry.name))))await fs.cp(path.join(root,entry.name),path.join(out,entry.name),{recursive:true});
 for(const [name,bytes] of files){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
 await fs.writeFile(path.join(out,'.nojekyll'),'');
 if(!(await fs.readFile(path.join(out,search.verification))).equals(verificationBytes))throw Error('Google Search Console verification copy mismatch');
 console.log('Built verified Pages deployment with '+catalog.films.length+' film records');
}
