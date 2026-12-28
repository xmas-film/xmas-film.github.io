'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),{spawnSync,execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
function exactSnapshot(mode,read=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'})){
 if(!mode)return;
 const args=mode==='staged'?['diff','--name-only','-z']:['diff','HEAD','--name-only','-z'];
 const dirty=read(args).split('\0').filter(Boolean);
 const extra=read(['ls-files','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
 if(dirty.length||extra.length)throw Error('Cannot validate a different snapshot from the commit. '+(mode==='staged'?'Stage complete changed files in GitHub Desktop.':'Commit all intended changes before Push.')+'\n'+[...dirty,...extra].slice(0,20).join('\n'));
}
function run(args){const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',env:{...process.env,GITHUB_ACTIONS:'false'}});if(r.error)throw r.error;if(r.status!==0)throw Error('Failed: node '+args.join(' '));}
async function main(){
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Node.js 22+ is required (CI uses Node.js 24).');
 const mode=process.argv.includes('--staged')?'staged':process.argv.includes('--head')?'head':null;
 exactSnapshot(mode);
 console.log('[1/3] Tests: sitemap/verification, generators and public catalogue');
 const tests=(await fs.readdir(__dirname)).filter(n=>n.endsWith('.test.cjs')).sort().map(n=>'scripts/'+n);
 run(['--test',...tests]);
 console.log('[2/3] Read-only deployment plan and protected files');
 const {plan}=require('./page-plan.cjs'),{verification}=require('./search-index.cjs');
 const protectedNames=['sitemap.xml','sitemap.txt','robots.txt',verification,...(await fs.readdir(root)).filter(n=>/^google[a-z0-9]+\.html$/i.test(n)&&n!==verification)];
 const originals=new Map(await Promise.all(protectedNames.map(async n=>[n,await fs.readFile(path.join(root,n))])));
 const planned=await plan(root);
 for(const name of ['sitemap.xml','sitemap.txt','robots.txt'])if(!originals.get(name).equals(planned.files.get(name)))throw Error(name+' differs from current canonical routes. Review the route changes and regenerate intentionally; preflight never rewrites it.');
 if(!originals.get(verification).equals(planned.verificationBytes))throw Error('Google verification mismatch');
 run(['scripts/ci-build-memory-check.mjs']);
 for(const [name,bytes] of originals)if(!bytes.equals(await fs.readFile(path.join(root,name))))throw Error('Protected file changed during preflight: '+name);
 console.log('[3/3] SEO, multilingual routes and local resources');
 run(['scripts/validate-seo.mjs']);
 exactSnapshot(mode);
 console.log('PASS: publication preflight. No site copies, protected-file edits, commits or publication performed.');
}
if(require.main===module)main().catch(e=>{console.error('\nPUBLICATION BLOCKED: '+e.message);process.exitCode=1;});
module.exports={exactSnapshot};
