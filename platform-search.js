(function(root){'use strict';
  const list=value=>Array.isArray(value)?value:typeof value==='string'?value.split(/[;,]/):[];
  function isUkrainian(film){
    if(!film)return false;
    if([...list(film.productionGroups),...list(film.productionRegions)].some(value=>String(value).trim().toLowerCase()==='ukraine'))return true;
    if(list(film.countryCodes).some(code=>String(code).toUpperCase()==='UA'))return true;
    return list(film.countries).flatMap(value=>value&&typeof value==='object'?Object.values(value):[value]).some(value=>/^(?:україна|ukraine|ukraina)$/i.test(String(value).trim()));
  }
  function kyivstarURL(film){
    if(!isUkrainian(film))return '';
    const title=[film.titles?.uk,film.titleUK,film.titles?.original,film.originalTitle,film.titles?.en,film.titleEN,film.titles?.pl,film.titlePL].find(value=>typeof value==='string'&&value.trim());
    const realHistory=/реальна історія/i.test(film.youtubeChannel||'')||(film.links||[]).some(link=>/реальна історія/i.test(link.label||''))||/реальна історія/i.test(title||'');
    const query=realHistory?'Реальна історія':title;
    return query?'https://tv.kyivstar.ua/ua/search?query='+encodeURIComponent(query.trim()):'';
  }
  function links(film,lang='uk'){
    if((film.links||[]).some(link=>link.kind==='suppression'&&link.target==='kyivstar-search'))return [];
    const url=kyivstarURL(film);return url?[{url,kind:'kyivstar-search',source:'catalogue',label:({uk:'Київстар ТБ · пошук фільму',pl:'Kyivstar TV · szukaj filmu',en:'Kyivstar TV · film search'})[lang]||'Kyivstar TV'}]:[];
  }
  const api={isUkrainian,kyivstarURL,links};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMAS_PLATFORM_SEARCH=api;
})(typeof globalThis==='undefined'?this:globalThis);
