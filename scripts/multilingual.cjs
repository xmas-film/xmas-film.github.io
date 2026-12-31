'use strict';
const base=require('./seo.cjs');
const collections=require('./collection-pages.cjs');
const config=require('../public-languages.js');
const analytics=require('./public-analytics.cjs');
const social=require('./social-preview.cjs');
const origin='https://xmas-film.github.io';
const languages=['uk','pl','en'];
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const words={
 uk:{name:'Різдвяна кіноколекція',duration:'Тривалість',nojs:'Для пошуку та фільтрів увімкніть JavaScript.',preview:'Затишна різдвяна кімната з українськими святковими прикрасами',reading:['Рекомендації на передсвятковий місяць','Історія різдвяного кіно'],scroll:['Уверх каталогу','Униз каталогу'],columns:'Кількість колонок'},
 pl:{name:'Świąteczna kolekcja filmowa',duration:'Czas trwania',nojs:'Włącz JavaScript, aby korzystać z wyszukiwania i filtrów.',preview:'Przytulny świąteczny pokój z ukraińskimi dekoracjami',reading:['Rekomendacje na miesiąc przed świętami','Historia kina świątecznego'],scroll:['Początek katalogu','Koniec katalogu'],columns:'Liczba kolumn'},
 en:{name:'Christmas Film Collection',duration:'Duration',nojs:'Enable JavaScript for search and filters.',preview:'A cosy Christmas room with Ukrainian festive decorations',reading:['Recommendations for the month before Christmas','The history of Christmas cinema'],scroll:['Top of catalogue','Bottom of catalogue'],columns:'Number of columns'}
};
const urlFor=lang=>origin+config.paths[lang];
function alternates(kind='home'){
 return [...languages.map(lang=>`<link rel="alternate" hreflang="${lang}" href="${urlFor(lang,kind)}">`),`<link rel="alternate" hreflang="x-default" href="${urlFor('uk',kind)}">`].join('\n');
}
function metadata(lang,kind,catalog){
 const w=words[lang],title=config.titles[lang],description=config.descriptions[lang],url=urlFor(lang);
 return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates(kind)}
<meta property="og:type" content="website"><meta property="og:locale" content="${config.locales[lang]}">
<meta property="og:site_name" content="${escape(w.name)}"><meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">${social.metadata(lang,url)}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}">
`;
}
function homeSchema(lang){return {'@context':'https://schema.org','@graph':[
 {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:words.uk.name,inLanguage:languages},
 {'@type':'CollectionPage','@id':urlFor(lang)+'#webpage',url:urlFor(lang),name:config.titles[lang],description:config.descriptions[lang],inLanguage:lang,isPartOf:{'@id':origin+'/#website'}}
]};}
function rootAssets(html){
 // Keep fragment references local and share every asset/data file from the site root.
 return html.replace(/\b(src|href)="((?:assets|data)\/[^"#]*|[^/"#:?]+\.(?:css|js|xlsx)(?:\?[^"#]*)?)"/g,'$1="/$2"');
}
function updateHome(source,catalog={},lang='uk',options={}){
 if(!languages.includes(lang))throw Error('Unsupported language');
 const w=words[lang],m=config.messages[lang];
 let html=base.updateHome(source,catalog);
 html=html.replace(/<!-- SEO:HEAD -->[\s\S]*?<!-- \/SEO:HEAD -->/,`<!-- SEO:HEAD -->\n${metadata(lang,'home',catalog)}\n<script type="application/ld+json" data-language-schema>${json(homeSchema(lang))}</script>\n<!-- /SEO:HEAD -->`);
 html=html.replace(/<html lang="[^"]*"/,'<html lang="'+lang+'"');
 html=html.replace(/<([a-z0-9]+)(\b[^>]*\bdata-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/gi,(match,tag,attrs,key)=>m[key]===undefined?match:`<${tag}${attrs}>${escape(m[key]).replace(/\n/g,'<br>')}</${tag}>`);
 html=html.replace(/<a data-lang="(uk|pl|en)"([^>]*)>/g,(_,code,attrs)=>'<a data-lang="'+code+'"'+attrs.replace(/\bhref="[^"]*"/,'href="'+config.paths[code]+'"').replace(/aria-pressed="[^"]*"/,'aria-pressed="'+(code===lang)+'"')+'>');
 html=html.replace(/(<input id="search"[^>]*placeholder=")[^"]*(" aria-label=")[^"]*"/,(_,a,b)=>a+escape(m.search)+b+escape(m.search)+'"');
 html=html.replace(/(<button id="dialog-close"[^>]*aria-label=")[^"]*"/,'$1'+escape(m.close)+'"');
 html=html.replace(/(<span data-duration-title>)[^<]*/,'$1'+escape(w.duration));
 for(let i=0;i<2;i++){
  html=html.replace(new RegExp('(<button type="button" data-public-reading="'+['preholiday','history'][i]+'">)[^<]*'),'$1'+escape(w.reading[i]));
  html=html.replace(new RegExp('(<button type="button" id="scroll-'+['top','bottom'][i]+'"[\\s\\S]*?<span>)[^<]*'),'$1'+escape(w.scroll[i]));
 }
 html=html.replace(/(<div class="grid-switch" aria-label=")[^"]*"/,'$1'+w.columns+'"');
 html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,`<noscript><p class="noscript">${escape(w.nojs)}</p>${collections.navigation(catalog,lang)}</noscript>`);
 if(lang!=='uk')html=html.replace(/(<button data-collection="ukrainian")/,'$1 hidden');
 html=html.replace(/<details class="thematic-directory"[^>]*>[\s\S]*?<\/details>/g,'');
 html=html.replace(/(<span data-thematic-label>)[^<]*(<\/span>)/,(_,a,b)=>a+escape(collections.words[lang].title)+b);
 html=html.replace(/(<select id="thematic-filter"[^>]*>)[\s\S]*?(<\/select>)/,(_,a,b)=>a+'<option value="">'+escape(collections.words[lang].all)+'</option>'+collections.available(catalog).map(d=>'<option value="'+d.id+'">'+escape(d.title[lang])+' ('+d.films.length+')</option>').join('')+b);
 html=html.replace(/((?:thematic-collections|thematic-ui|public-catalog)\.js)\?rev=[^"\s]+/g,"$1?rev=20261224-share");
 html=html.replace(/(thematic-ui\.js\?rev=)[^"\s]+/g,"$120261224-below-island");
 if(!html.includes('documentary-presentation.js'))html=html.replace(/<script\b[^>]*src="((?:\.\.\/)*\/?)public-catalog\.js[^>]*>/,(m,prefix)=>'<script src="'+prefix+'documentary-presentation.js?rev=2026-12-29-doc-locales" defer></script>'+m);
 const presentationConfig=options.presentationConfig??require('node:fs').readFileSync(require('node:path').join(__dirname,'../data/site-config.js'),'utf8');
 const codeDate=/siteBuildDate:["']([^"']+)["']/.exec(presentationConfig)?.[1];
 if(codeDate)html=html.replace(/<time\b[^>]*\bid="public-build-date"[^>]*>[\s\S]*?<\/time>/g,'<time id="public-build-date" datetime="'+codeDate+'">'+codeDate.split('-').reverse().join('.')+'</time>');
 const buildDate=new Date(catalog.updatedAt);
 if(Number.isFinite(buildDate.getTime())){
  const label=new Intl.DateTimeFormat('uk',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric'}).format(buildDate);
  html=html.replace(/<time\b[^>]*\bid="(hero-date)"[^>]*>[\s\S]*?<\/time>/g,(_,id)=>'<time id="'+id+'" datetime="'+buildDate.toISOString()+'">'+label+'</time>');
  html=html.replace(/(data\/catalog-data\.js)(?:\?[^"\s]*)?/g,(_,name)=>name+'?rev='+buildDate.getTime());
 }
 html=html.replace(/((?:multi-filter|thematic-ui|thematic-collections)\.js)\?rev=[^"\s]+/g,(_,name)=>name+'?rev=20261224-share');
 if(!html.includes('platform-search.js?rev=2026-12-29-doc-locales'))html=html.replace(/<script\b[^>]*src="((?:\.\.\/)*\/?)public-catalog\.js[^>]*>/,(m,prefix)=>'<script src="'+prefix+'platform-search.js?rev=2026-12-29-doc-locales" defer></script>'+m);
 html=html.replace(/((?:platform-search|public-catalog|thematic-ui|public-languages|data\/site-config)\.js)(?:\?rev=[^"\s]+)?/g,'$1?rev=2026-12-29-doc-locales');
 html=html.replace(/(thematic-ui\.js)(?:\?rev=[^"\s]+)?/g,'$1?rev='+(codeDate||new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()))+'-filter-share');
 return analytics.decorate(rootAssets(html),lang);
}
// Tiny compatibility pages replace the retired full-text catalogue; no GA on redirects.
function legacyCatalogueHTML(lang='uk'){const url=urlFor(lang),label={uk:'Відкрити каталог',pl:'Otwórz katalog',en:'Open the catalogue'}[lang];return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=./"><link rel="canonical" href="'+url+'"><title>'+label+'</title></head><body><a href="./">'+label+'</a></body></html>\n';}
module.exports={...base,updateHome,legacyCatalogueHTML,words,urlFor,languages};
