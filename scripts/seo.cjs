'use strict';
const origin = 'https://xmas-film.github.io/';
const title = 'Різдвяні та новорічні фільми — каталог українською';
const description = 'Каталог різдвяних і новорічних фільмів, мультфільмів та серіалів: українські назви, описи сюжетів, роки виходу, жанри й рекомендації для святкових вечорів.';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
function metadata(pageTitle = title, pageDescription = description, url = origin) {
  return `<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(pageDescription)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${escape(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Різдвяна кіноколекція">
<meta property="og:title" content="${escape(pageTitle)}">
<meta property="og:description" content="${escape(pageDescription)}">
<meta property="og:url" content="${escape(url)}">
<meta property="og:image" content="${origin}assets/social-preview.jpg">
<meta property="og:image:secure_url" content="${origin}assets/social-preview.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Затишна різдвяна кімната з українськими святковими прикрасами">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(pageTitle)}">
<meta name="twitter:description" content="${escape(pageDescription)}">
<meta name="twitter:image" content="${origin}assets/social-preview.jpg">
<meta name="twitter:image:alt" content="Затишна різдвяна кімната з українськими святковими прикрасами">`;
}
function homeSchema() {
  return {'@context':'https://schema.org','@graph':[
    {'@type':'WebSite','@id':origin+'#website',url:origin,name:'Різдвяна кіноколекція',inLanguage:['uk','pl','en']},
    {'@type':'CollectionPage','@id':origin+'#webpage',url:origin,name:title,description,inLanguage:'uk',isPartOf:{'@id':origin+'#website'}},
  ]};
}
function updateHome(html, catalog = {}) {
  if(catalog.updatedAt && Number.isFinite(Date.parse(catalog.updatedAt))){
    const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(catalog.updatedAt));
    html=html.replace(/(<time id="public-build-date" datetime=")[^"]*(">)[^<]*(<\/time>)/,(_,a,b,c)=>a+date+b+date.split('-').reverse().join('.')+c);
  }
  if(catalog.siteVersion)html=html.replace(/(<span data-public-version>)[^<]*(<\/span>)/,(_,a,b)=>a+'V'+escape(catalog.siteVersion)+b).replace(/(X-MAS COLLECTION · V)[\d.]+/g,'$1'+catalog.siteVersion);
  // Only owned SEO blocks are replaced; ownership verification tags remain untouched.
  html = html.replace(/<!-- SEO:HEAD -->[\s\S]*?<!-- \/SEO:HEAD -->\s*/g, '');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i, '');
  html = html.replace('</head>', `<!-- SEO:HEAD -->\n${metadata()}\n<script type="application/ld+json">${json(homeSchema())}</script>\n<!-- /SEO:HEAD -->\n</head>`);
  html = html.replace(/<p>\s*<a\b[^>]*data-seo-catalogue[^>]*>[\s\S]*?<\/a>\s*<\/p>/g, '');
  return html;
}
const analytics=require('./public-analytics.cjs');
module.exports = {title,description,updateHome:(...args)=>analytics.decorate(updateHome(...args),'uk')};
