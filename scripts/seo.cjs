'use strict';
const origin = 'https://xmas-film.github.io/';
const title = 'Різдвяні та новорічні фільми — каталог українською';
const description = 'Каталог різдвяних і новорічних фільмів, мультфільмів та серіалів: українські назви, описи сюжетів, роки виходу, жанри й рекомендації для святкових вечорів.';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const filmTitle = f => f.titleUK || f.originalTitle || f.titleEN || f.titlePL || f.id;
const filmAnchor = f => 'film-' + encodeURIComponent(f.id);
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
    {'@type':'CollectionPage','@id':origin+'#webpage',url:origin,name:title,description,inLanguage:'uk',isPartOf:{'@id':origin+'#website'},hasPart:{'@id':origin+'catalogue.html#webpage'}},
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
  if (!html.includes('data-seo-catalogue')) html = html.replace('<footer>', '<footer><p><a class="public-trailer" data-seo-catalogue href="catalogue.html">Повний каталог різдвяних і новорічних фільмів — описи українською</a></p>');
  return html;
}
function catalogueHTML(catalog) {
  if (!Array.isArray(catalog.films) || !catalog.films.length) throw Error('SEO catalogue requires public films');
  const films = catalog.films;
  if (new Set(films.map(f=>f.id)).size !== films.length || films.some(f=>!f.id)) throw Error('Duplicate or missing public film ID');
  const url = origin + 'catalogue.html';
  const pageTitle = 'Повний каталог різдвяних і новорічних фільмів українською';
  const pageDescription = `${films.length} фільмів, мультфільмів і серіалів про Різдво та Новий рік. Українські й оригінальні назви, описи сюжетів та рекомендації для перегляду.`;
  const items = films.map((f,i)=>({'@type':'ListItem',position:i+1,item:{'@type':['series','miniseries'].includes(f.type)?'TVSeries':'Movie','@id':url+'#'+filmAnchor(f),url:url+'#'+filmAnchor(f),name:filmTitle(f),...(f.originalTitle && f.originalTitle!==filmTitle(f)?{alternateName:f.originalTitle}:{})}}));
  const graph = {'@context':'https://schema.org','@graph':[
    homeSchema()['@graph'][0],
    {'@type':'CollectionPage','@id':url+'#webpage',url,name:pageTitle,description:pageDescription,inLanguage:'uk',isPartOf:{'@id':origin+'#website'},mainEntity:{'@id':url+'#films'},breadcrumb:{'@id':url+'#breadcrumbs'}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:[{'@type':'ListItem',position:1,name:'Різдвяна кіноколекція',item:origin},{'@type':'ListItem',position:2,name:'Повний каталог',item:url}]},
    {'@type':'ItemList','@id':url+'#films',name:pageTitle,numberOfItems:films.length,itemListOrder:'https://schema.org/ItemListOrderUnordered',itemListElement:items},
  ]};
  const labels = {movie:'Фільм',animation:'Мультфільм',short:'Короткометражний фільм',series:'Серіал',miniseries:'Мінісеріал',special:'Телевізійний спецвипуск'};
  const groups = new Map();
  for(const f of films){const year=f.year||'Рік не вказано';if(!groups.has(year))groups.set(year,[]);groups.get(year).push(f);}
  const yearAnchor = year => 'year-' + (typeof year === 'number' ? year : 'unknown');
  const sections = [...groups].map(([year,entries])=>`<section aria-labelledby="${yearAnchor(year)}"><h2 id="${yearAnchor(year)}">${escape(year)}</h2>${entries.map(f=>`<article id="${escape(filmAnchor(f))}"><h3><a href="#${escape(filmAnchor(f))}">${escape(filmTitle(f))}</a></h3>
<p class="seo-meta">${escape([labels[f.type]||f.type,f.year,f.countries,f.genres].filter(Boolean).join(' · '))}</p>
${f.originalTitle?`<p>Оригінальна назва: ${escape(f.originalTitle)}</p>`:''}${f.directors?`<p>Режисери: ${escape(f.directors)}</p>`:''}${f.duration?`<p>Тривалість: ${escape(f.duration)} хв</p>`:''}
${f.synopsis?`<p>${escape(f.synopsis)}</p>`:''}${f.christmasReason?`<p><strong>Чому дивитися на свята:</strong> ${escape(f.christmasReason)}</p>`:''}
</article>`).join('\n')}</section>`).join('\n');
  return `<!doctype html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(pageTitle,pageDescription,url)}
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg"><link rel="icon" sizes="48x48" type="image/png" href="assets/favicon-48.png">
<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="seo-catalogue.css">
<script type="application/ld+json">${json(graph)}</script></head>
<body id="top"><main class="seo-catalogue"><nav aria-label="Хлібні крихти"><a href="/">Різдвяна кіноколекція</a> › Повний каталог</nav>
<header><h1>${pageTitle}</h1><p>${escape(pageDescription)}</p><p><a class="public-trailer" href="/">Перейти до інтерактивного каталогу з пошуком і фільтрами</a></p>
<p>Це некомерційний кіногід для вибору святкового кіно. Описи й рекомендації підготовлені за допомогою ШІ та можуть містити неточності. Тут немає онлайн-перегляду фільмів.</p></header>
<nav aria-label="Фільми за роками">${[...groups.keys()].map(year=>`<a href="#${yearAnchor(year)}">${escape(year)}</a>`).join(' · ')}</nav>
${sections}<footer><a href="/">Пошук, фільтри та голосування в інтерактивному каталозі</a> · <a href="#top">Угору</a></footer></main></body></html>\n`;
}
const analytics=require('./public-analytics.cjs');
module.exports = {title,description,updateHome:(...args)=>analytics.decorate(updateHome(...args),'uk'),catalogueHTML:(...args)=>analytics.decorate(catalogueHTML(...args),'uk'),filmAnchor};
