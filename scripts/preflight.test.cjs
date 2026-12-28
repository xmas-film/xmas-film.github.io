const test=require('node:test'),assert=require('node:assert/strict'),{exactSnapshot}=require('./preflight.cjs');
test('Desktop checks cannot approve a working copy different from staged or pushed content',()=>{
 const calls=[];exactSnapshot('staged',args=>{calls.push(args);return '';});assert.deepEqual(calls[0],['diff','--name-only','-z']);
 assert.throws(()=>exactSnapshot('staged',args=>args[0]==='diff'?'scripts/multilingual.cjs\0':''),/Stage complete changed files/);
 assert.throws(()=>exactSnapshot('head',args=>args[0]==='diff'?'index.html\0':''),/Commit all intended changes/);
 assert.throws(()=>exactSnapshot('staged',args=>args[0]==='ls-files'?'new-script.cjs\0':''),/new-script/);
});
