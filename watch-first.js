/* Unlisted sharing view. This is not access control. */
(()=>{'use strict';
 const enabled=new URLSearchParams(location.search).getAll('thematic').includes('Watch_first');window.XMAS_WATCH_FIRST_PAGE=enabled;if(!enabled)return;
 function metadata(){
  const lang=['uk','pl','en'].includes(document.documentElement.lang)?document.documentElement.lang:'uk',name=({uk:'Дивитися першими',pl:'Obejrzeć najpierw',en:'Watch first'})[lang];
  let robots=document.querySelector('meta[name=robots]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots);}robots.content='noindex,nofollow,noarchive';
  document.title=name+' — Xmas Film Collection';
  const canonical=document.querySelector('link[rel=canonical]');if(canonical)canonical.href='https://xmas-film.github.io/'+(lang==='uk'?'':lang+'/')+'?thematic=Watch_first';
  for(const a of document.querySelectorAll('link[hreflang],a[data-lang]')){const u=new URL(a.href,location.href);u.searchParams.set('thematic','Watch_first');a.href=u.href;}
  for(const m of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]'))m.content=name;
  for(const m of document.querySelectorAll('meta[property="og:url"]'))m.content=canonical?.href||location.href;
 }
 metadata();document.addEventListener('DOMContentLoaded',metadata,{once:true});document.addEventListener('xmas:public-language',()=>queueMicrotask(metadata));
})();
