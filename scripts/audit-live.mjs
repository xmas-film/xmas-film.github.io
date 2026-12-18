import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const origin='https://xmas-film.github.io/';
const report={checkedAt:new Date().toISOString(),pages:[],assets:[],repository:null,workflow:null};
async function request(url,method='GET'){
  const start=performance.now();
  try{
    const r=await fetch(url,{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Xmas-Catalogue-SEO-Audit','Accept':'*/*'}});
    const text=method==='HEAD'?'':await r.text();
    return {url,status:r.status,location:r.headers.get('location'),contentType:r.headers.get('content-type'),hsts:r.headers.get('strict-transport-security'),contentEncoding:r.headers.get('content-encoding'),contentLength:r.headers.get('content-length'),elapsedMs:Math.round(performance.now()-start),bytes:Buffer.byteLength(text),sha256:crypto.createHash('sha256').update(text).digest('hex'),text};
  }catch(e){return {url,error:e.message};}
}
for(const name of ['', 'index.html','SI_GitHub_Xmas_collection_page.html','catalogue.html','robots.txt','sitemap.xml','google6e52af575685c05e.html','seo-audit-missing-page.html']){
  const r=await request(origin+name);const {text,...entry}=r;
  if(name===''&&text){
    report.home={title:text.match(/<title>(.*?)<\/title>/s)?.[1],description:text.match(/<meta name="description" content="([^"]*)"/)?.[1],canonical:text.match(/<link rel="canonical" href="([^"]*)"/)?.[1]||null,openGraph:(text.match(/property="og:/g)||[]).length,jsonLD:(text.match(/application\/ld\+json/g)||[]).length,hasCatalogueLink:/href="catalogue.html"/.test(text),insecureResources:[...text.matchAll(/(?:src|href)="(http:\/\/[^"#]+)"/g)].map(m=>m[1])};
    const urls=[...new Set([...text.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&'),origin).href).filter(u=>u.startsWith(origin)))];
    for(let i=0;i<urls.length;i+=6)for(const a of await Promise.all(urls.slice(i,i+6).map(u=>request(u,'HEAD')))){const {text,...v}=a;report.assets.push(v);}
  }
  if(name==='catalogue.html'&&text){report.catalogue={articles:(text.match(/<article\b/g)||[]).length,jsonLD:(text.match(/application\/ld\+json/g)||[]).length};}
  if(['robots.txt','sitemap.xml'].includes(name))entry.body=text;
  report.pages.push(entry);
}
report.http=await request('http://xmas-film.github.io/');delete report.http.text;
const repo=await request('https://api.github.com/repos/xmas-film/xmas-film.github.io');
if(repo.status===200){const r=JSON.parse(repo.text);report.repository={status:repo.status,fullName:r.full_name,description:r.description,homepage:r.homepage,topics:r.topics,private:r.private,hasPages:r.has_pages,defaultBranch:r.default_branch};}else report.repository={status:repo.status,error:repo.error};
const pages=await request('https://api.github.com/repos/xmas-film/xmas-film.github.io/pages');report.pagesSettings={status:pages.status,note:'Anonymous request; 404 does not establish missing Pages configuration'};
const runs=await request('https://api.github.com/repos/xmas-film/xmas-film.github.io/actions/workflows/pages.yml/runs?per_page=1');
if(runs.status===200){const r=JSON.parse(runs.text).workflow_runs?.[0];report.workflow=r?{status:r.status,conclusion:r.conclusion,commit:r.head_sha,url:r.html_url}:null;}
const psi=await request('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https%3A%2F%2Fxmas-film.github.io%2F&strategy=mobile&category=performance');
report.pageSpeed={status:psi.status,error:psi.error};
if(psi.status===200){const p=JSON.parse(psi.text);report.pageSpeed={status:200,field:p.loadingExperience,lighthouse:{score:p.lighthouseResult?.categories?.performance?.score,metrics:p.lighthouseResult?.audits?.metrics?.details?.items?.[0]}};}
const output=process.argv[2];if(output)await fs.writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({checkedAt:report.checkedAt,pages:report.pages.map(({url,status,error})=>({url,status,error})),home:report.home,repository:report.repository,workflow:report.workflow,assetsChecked:report.assets.length,assetFailures:report.assets.filter(r=>r.status!==200),pageSpeed:report.pageSpeed},null,2));
