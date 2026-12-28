// Exercise the real CI branch with all writes confined to a Map, never a disk folder.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import planner from './page-plan.cjs';
import search from './search-index.cjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'_site');
const original={...fs},memory=new Map(),planned=await planner.plan(root);
const isOutput=file=>path.resolve(String(file))===out||path.resolve(String(file)).startsWith(out+path.sep);
function guard(file){if(!isOutput(file))throw Error('CI memory check blocked a write outside virtual output: '+file);}
fs.rm=async file=>{guard(file);memory.clear();};
fs.mkdir=async file=>{guard(file);};
fs.writeFile=async(file,bytes)=>{guard(file);memory.set(path.resolve(file),Buffer.from(bytes));};
fs.cp=async(source,target)=>{guard(target);if(path.basename(source)===search.verification)memory.set(path.resolve(target),await original.readFile(source));};
fs.readFile=async(file,encoding)=>{if(!isOutput(file))return original.readFile(file,encoding);const bytes=memory.get(path.resolve(file));if(!bytes)throw Error('Missing virtual deployment file: '+file);return encoding?bytes.toString(encoding):bytes;};
try{
 process.env.GITHUB_ACTIONS='true';
 await import('./build-pages.mjs');
 for(const [name,bytes] of planned.files)assert(memory.get(path.join(out,name))?.equals(bytes),'CI output differs from page plan: '+name);
 assert(memory.get(path.join(out,search.verification)).equals(planned.verificationBytes));
 assert(memory.has(path.join(out,'.nojekyll')));
 console.log('PASS: real CI build branch verified entirely in memory; Google proof unchanged.');
}finally{Object.assign(fs,original);}
