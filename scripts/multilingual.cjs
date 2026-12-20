'use strict';
const base=require('./seo.cjs');
const config=require('../public-languages.js');
const analytics=require('./public-analytics.cjs');
const origin='https://xmas-film.github.io';
const languages=['uk','pl','en'];
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const words={
 uk:{name:'Різдвяна кіноколекція',full:'Повний каталог різдвяних і новорічних фільмів українською',summary:n=>`${n} фільмів, мультфільмів і серіалів про Різдво та Новий рік. Українські й оригінальні назви, описи сюжетів та рекомендації для перегляду.`,link:'Повний каталог різдвяних і новорічних фільмів — описи українською',back:'Перейти до інтерактивного каталогу з пошуком і фільтрами',original:'Оригінальна назва',directors:'Режисери',duration:'Тривалість',minutes:'хв',why:'Чому дивитися на свята',years:'Фільми за роками',unknown:'Рік не вказано',top:'Угору',notice:'Це некомерційний кіногід для вибору святкового кіно. Описи й рекомендації підготовлені за допомогою ШІ та можуть містити неточності. Тут немає онлайн-перегляду фільмів.',nojs:'Для пошуку та фільтрів увімкніть JavaScript. Повний каталог з описами доступний за посиланням вище.',preview:'Затишна різдвяна кімната з українськими святковими прикрасами',reading:['Рекомендації на передсвятковий місяць','Історія різдвяного кіно'],scroll:['Уверх каталогу','Униз каталогу'],columns:'Кількість колонок',types:['Фільм','Мультфільм','Короткометражний фільм','Серіал','Мінісеріал','Телевізійний спецвипуск']},
 pl:{name:'Świąteczna kolekcja filmowa',full:'Pełny katalog filmów świątecznych i noworocznych po polsku',summary:n=>`${n} filmów, animacji i seriali na Boże Narodzenie i Nowy Rok. Tytuły, opisy fabuł i rekomendacje na świąteczny seans.`,link:'Pełny katalog filmów świątecznych — opisy po polsku',back:'Przejdź do interaktywnego katalogu z wyszukiwaniem i filtrami',original:'Tytuł oryginalny',directors:'Reżyserzy',duration:'Czas trwania',minutes:'min',why:'Dlaczego warto obejrzeć w święta',years:'Filmy według lat',unknown:'Nieznany rok',top:'Do góry',notice:'Niekomercyjny przewodnik po kinie świątecznym. Opisy i rekomendacje przygotowano z pomocą AI i mogą zawierać nieścisłości. Strona nie udostępnia filmów do oglądania.',nojs:'Włącz JavaScript, aby korzystać z wyszukiwania i filtrów. Pełny katalog z opisami jest dostępny pod odnośnikiem powyżej.',preview:'Przytulny świąteczny pokój z ukraińskimi dekoracjami',reading:['Rekomendacje na miesiąc przed świętami','Historia kina świątecznego'],scroll:['Początek katalogu','Koniec katalogu'],columns:'Liczba kolumn',types:['Film','Animacja','Film krótkometrażowy','Serial','Miniserial','Program specjalny']},
 en:{name:'Christmas Film Collection',full:'Full Christmas and New Year film catalogue in English',summary:n=>`${n} Christmas and New Year films, animation and series. Titles, plot summaries and recommendations for festive viewing.`,link:'Full Christmas and New Year film catalogue — English descriptions',back:'Open the interactive catalogue with search and filters',original:'Original title',directors:'Directors',duration:'Duration',minutes:'min',why:'Why watch during the holidays',years:'Films by year',unknown:'Unknown year',top:'Back to top',notice:'A noncommercial guide to choosing festive films. Descriptions and recommendations were prepared with AI assistance and may contain inaccuracies. Films are not available to watch on this website.',nojs:'Enable JavaScript for search and filters. The full catalogue with descriptions is available at the link above.',preview:'A cosy Christmas room with Ukrainian festive decorations',reading:['Recommendations for the month before Christmas','The history of Christmas cinema'],scroll:['Top of catalogue','Bottom of catalogue'],columns:'Number of columns',types:['Film','Animation','Short film','Series','Miniseries','TV special']}
};
const urlFor=(lang,kind='home')=>origin+config.paths[lang]+(kind==='catalogue'?'catalogue.html':'');
function alternates(kind='home'){
 return [...languages.map(lang=>`<link rel="alternate" hreflang="${lang}" href="${urlFor(lang,kind)}">`),`<link rel="alternate" hreflang="x-default" href="${urlFor('uk',kind)}">`].join('\n');
}
function metadata(lang,kind,catalog){
 const w=words[lang],title=kind==='home'?config.titles[lang]:w.full,description=kind==='home'?config.descriptions[lang]:w.summary(catalog.films.length),url=urlFor(lang,kind);
 return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates(kind)}
<meta property="og:type" content="website"><meta property="og:locale" content="${config.locales[lang]}">
<meta property="og:site_name" content="${escape(w.name)}"><meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/assets/social-preview.jpg"><meta property="og:image:secure_url" content="${origin}/assets/social-preview.jpg">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(w.preview)}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${origin}/assets/social-preview.jpg"><meta name="twitter:image:alt" content="${escape(w.preview)}">`;
}
function homeSchema(lang){return {'@context':'https://schema.org','@graph':[
 {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:words.uk.name,inLanguage:languages},
 {'@type':'CollectionPage','@id':urlFor(lang)+'#webpage',url:urlFor(lang),name:config.titles[lang],description:config.descriptions[lang],inLanguage:lang,isPartOf:{'@id':origin+'/#website'},hasPart:{'@id':urlFor(lang,'catalogue')+'#webpage'}}
]};}
function rootAssets(html){
 // Keep fragment references local and share every asset/data file from the site root.
 return html.replace(/\b(src|href)="((?:assets|data)\/[^"#]*|[^/"#:?]+\.(?:css|js|xlsx)(?:\?[^"#]*)?)"/g,'$1="/$2"');
}
function updateHome(source,catalog={},lang='uk'){
 if(!languages.includes(lang))throw Error('Unsupported language');
 const w=words[lang],m=config.messages[lang];
 let html=base.updateHome(source,catalog);
 html=html.replace(/<!-- SEO:HEAD -->[\s\S]*?<!-- \/SEO:HEAD -->/,`<!-- SEO:HEAD -->\n${metadata(lang,'home',catalog)}\n<script type="application/ld+json" data-language-schema>${json(homeSchema(lang))}</script>\n<!-- /SEO:HEAD -->`);
 html=html.replace(/<html lang="[^"]*"/,'<html lang="'+lang+'"');
 html=html.replace(/<([a-z0-9]+)(\b[^>]*\bdata-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/gi,(match,tag,attrs,key)=>m[key]===undefined?match:`<${tag}${attrs}>${escape(m[key]).replace(/\n/g,'<br>')}</${tag}>`);
 html=html.replace(/<a data-lang="(uk|pl|en)"([^>]*)>/g,(_,code,attrs)=>'<a data-lang="'+code+'"'+attrs.replace(/aria-pressed="[^"]*"/,'aria-pressed="'+(code===lang)+'"')+'>');
 html=html.replace(/(<a\b[^>]*data-seo-catalogue[^>]*href=")[^"]*(">)[\s\S]*?<\/a>/,(_,a,b)=>a+config.paths[lang]+'catalogue.html'+b+escape(w.link)+'</a>');
 html=html.replace(/(<input id="search"[^>]*placeholder=")[^"]*(" aria-label=")[^"]*"/,(_,a,b)=>a+escape(m.search)+b+escape(m.search)+'"');
 html=html.replace(/(<button id="dialog-close"[^>]*aria-label=")[^"]*"/,'$1'+escape(m.close)+'"');
 html=html.replace(/(<span data-duration-title>)[^<]*/,'$1'+escape(w.duration));
 for(let i=0;i<2;i++){
  html=html.replace(new RegExp('(<button type="button" data-public-reading="'+['preholiday','history'][i]+'">)[^<]*'),'$1'+escape(w.reading[i]));
  html=html.replace(new RegExp('(<button type="button" id="scroll-'+['top','bottom'][i]+'"[\\s\\S]*?<span>)[^<]*'),'$1'+escape(w.scroll[i]));
 }
 html=html.replace(/(<div class="grid-switch" aria-label=")[^"]*"/,'$1'+w.columns+'"');
 html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,`<noscript><p class="noscript">${escape(w.nojs)}</p></noscript>`);
 if(lang!=='uk')html=html.replace(/(<button data-collection="ukrainian")/,'$1 hidden');
 return analytics.decorate(rootAssets(html),lang);
}
function filmTitle(f,lang){return f[({uk:'titleUK',pl:'titlePL',en:'titleEN'})[lang]]||f.originalTitle||f.titleEN||f.titleUK||f.id;}
function translated(f,key,lang){const value=lang==='uk'?f[key]:f[key+lang.toUpperCase()];return value?`<p>${escape(value)}</p>`:(f[key]?`<p lang="uk">${escape(f[key])}</p>`:'');}
function languageLinks(kind){return '<nav aria-label="Language">'+languages.map(lang=>`<a href="${config.paths[lang]+(kind==='catalogue'?'catalogue.html':'')}" hreflang="${lang}" lang="${lang}">${{uk:'Українська',pl:'Polski',en:'English'}[lang]}</a>`).join(' · ')+'</nav>';}
function catalogueHTML(catalog,lang='uk'){
 if(!Array.isArray(catalog.films)||!catalog.films.length)throw Error('SEO catalogue requires public films');
 const films=catalog.films,w=words[lang],url=urlFor(lang,'catalogue');
 if(new Set(films.map(f=>f.id)).size!==films.length||films.some(f=>!f.id))throw Error('Duplicate or missing public film ID');
 const items=films.map((f,i)=>({'@type':'ListItem',position:i+1,item:{'@type':['series','miniseries'].includes(f.type)?'TVSeries':'Movie','@id':url+'#'+base.filmAnchor(f),url:url+'#'+base.filmAnchor(f),name:filmTitle(f,lang),...(f.originalTitle&&f.originalTitle!==filmTitle(f,lang)?{alternateName:f.originalTitle}:{})}}));
 const graph=homeSchema(lang);graph['@graph'][1]={'@type':'CollectionPage','@id':url+'#webpage',url,name:w.full,description:w.summary(films.length),inLanguage:lang,isPartOf:{'@id':origin+'/#website'},mainEntity:{'@id':url+'#films'}};
 graph['@graph'].push({'@type':'ItemList','@id':url+'#films',name:w.full,numberOfItems:films.length,itemListOrder:'https://schema.org/ItemListOrderUnordered',itemListElement:items});
 const groups=new Map();for(const f of films){const year=f.year||w.unknown;if(!groups.has(year))groups.set(year,[]);groups.get(year).push(f);}
 const yearAnchor=year=>'year-'+(typeof year==='number'?year:'unknown');
 const types=Object.fromEntries(['movie','animation','short','series','miniseries','special'].map((key,i)=>[key,w.types[i]]));
 const sections=[...groups].map(([year,entries])=>`<section aria-labelledby="${yearAnchor(year)}"><h2 id="${yearAnchor(year)}">${escape(year)}</h2>${entries.map(f=>`<article id="${escape(base.filmAnchor(f))}"><h3><a href="#${escape(base.filmAnchor(f))}">${escape(filmTitle(f,lang))}</a></h3>
<p class="seo-meta">${escape([types[f.type]||f.type,f.year].filter(Boolean).join(' · '))}${f.countries?' · <span lang="uk">'+escape(f.countries)+'</span>':''}${f.genres?' · <span lang="uk">'+escape(f.genres)+'</span>':''}</p>
${f.originalTitle?`<p>${w.original}: ${escape(f.originalTitle)}</p>`:''}${f.directors?`<p>${w.directors}: ${escape(f.directors)}</p>`:''}${f.duration?`<p>${w.duration}: ${escape(f.duration)} ${w.minutes}</p>`:''}
${translated(f,'synopsis',lang)}${(f.christmasReason||f['christmasReason'+lang.toUpperCase()])?'<p><strong>'+w.why+':</strong></p>'+translated(f,'christmasReason',lang):''}
</article>`).join('\n')}</section>`).join('\n');
 return analytics.decorate(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(lang,'catalogue',catalog)}
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="icon" sizes="48x48" type="image/png" href="/assets/favicon-48.png">
<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/seo-catalogue.css">
<script type="application/ld+json">${json(graph)}</script></head><body id="top"><main class="seo-catalogue">${languageLinks('catalogue')}
<nav><a href="${config.paths[lang]}">${escape(w.name)}</a> › ${escape(w.full)}</nav>
<header><h1>${escape(w.full)}</h1><p>${escape(w.summary(films.length))}</p><p><a class="public-trailer" href="${config.paths[lang]}">${escape(w.back)}</a></p><p>${escape(w.notice)}</p></header>
<nav aria-label="${w.years}">${[...groups.keys()].map(year=>`<a href="#${yearAnchor(year)}">${escape(year)}</a>`).join(' · ')}</nav>
${sections}<footer><a href="${config.paths[lang]}">${escape(w.back)}</a> · <a href="#top">${w.top}</a></footer></main></body></html>\n`,lang);
}
module.exports={...base,updateHome,catalogueHTML,words,urlFor,languages};
