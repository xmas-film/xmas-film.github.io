'use strict';
const path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
function git(args){return execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();}
try{
 let current='';try{current=git(['config','--get','core.hooksPath']);}catch(e){if(e.status!==1)throw e;}
 if(current&&current!=='.githooks')throw Error('Existing core.hooksPath='+current+'. Integrate the preflight with those hooks before replacing them.');
 git(['config','--local','core.hooksPath','.githooks']);
 console.log('Installed: GitHub Desktop Commit and Push now require the publication preflight. No commit or push was performed.');
}catch(e){console.error(e.message);process.exitCode=1;}
