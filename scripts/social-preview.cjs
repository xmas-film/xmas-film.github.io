'use strict';
const origin='https://xmas-film.github.io';
// Content-versioned filenames give social crawlers a new URL after an artwork update.
const filenames={uk:'uk-christmas-collection-5826b34f6ba02e5a.webp',pl:'cozy-christmas-collection-63b70f9e161ea08f.webp',en:'cozy-christmas-collection-63b70f9e161ea08f.webp'};
const descriptions={uk:'Українська різдвяна кіноколекція',pl:'Świąteczna kolekcja filmowa',en:'Cozy Christmas Movie Collection'};
function image(lang='uk'){
 if(!Object.hasOwn(filenames,lang))throw Error('Unsupported social preview language: '+lang);
 return {url:origin+'/assets/Open%20Graph/'+encodeURIComponent(filenames[lang]),width:lang==='uk'?1671:1672,height:941,type:'image/webp',alt:descriptions[lang]};
}
function metadata(lang,url){
 const preview=image(lang);
 if(!url.startsWith(origin+'/'))throw Error('Social page URL must be an absolute site HTTPS URL');
 return `<meta property="og:url" content="${url}">
<meta property="og:image" content="${preview.url}">
<meta property="og:image:secure_url" content="${preview.url}">
<meta property="og:image:type" content="${preview.type}">
<meta property="og:image:width" content="${preview.width}">
<meta property="og:image:height" content="${preview.height}">
<meta property="og:image:alt" content="${preview.alt}">
<meta name="twitter:image" content="${preview.url}">
<meta name="twitter:image:alt" content="${preview.alt}">`;
}
module.exports={image,metadata};
