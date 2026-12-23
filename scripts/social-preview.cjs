'use strict';
const origin='https://xmas-film.github.io';
const filenames={uk:'Ukrainian Christmas Film Collection.webp',pl:'Cozy Christmas Movie Collection Poster.webp',en:'Cozy Christmas Movie Collection Poster.webp'};
const descriptions={uk:'Українська різдвяна кіноколекція',pl:'Świąteczna kolekcja filmowa',en:'Cozy Christmas Movie Collection'};
function image(lang='uk'){
 if(!Object.hasOwn(filenames,lang))throw Error('Unsupported social preview language: '+lang);
 return {url:origin+'/assets/Open%20Graph/'+encodeURIComponent(filenames[lang]),width:1672,height:941,type:'image/webp',alt:descriptions[lang]};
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
