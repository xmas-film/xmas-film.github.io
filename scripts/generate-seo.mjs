import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import planner from './page-plan.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Validate all inputs before changing any generated file. Never rewrite Google proof.
const {files}=await planner.plan(root);
for(const [name,bytes] of files){
 const file=path.join(root,name);let current;try{current=await fs.readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;}
 if(current?.equals(bytes))continue;
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
}
console.log('Updated public files in place using the verified page plan');
