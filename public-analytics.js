/* Public GA4 only. Basic consent mode: no Google script or measurement before opt-in. */
(()=>{'use strict';
if(location.protocol!=='https:'||location.hostname!=='xmas-film.github.io'||window.XMAS_ANALYTICS)return;
const ID='G-9SKW482MYY',KEY='xmas-analytics-consent',VERSION=2,TTL=180*86400000;
const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
const texts={
 uk:{title:'Аналітичні cookies',body:'З вашої згоди Google Analytics вимірюватиме відвідування й використання каталогу. Google отримуватиме технічні дані та псевдонімний cookie-ідентифікатор; можлива обробка у США. Рекламну персоналізацію вимкнено. Без згоди аналітика не завантажується. Вибір діє 180 днів; змінити його можна будь-коли.',accept:'Дозволити аналітику',reject:'Відхилити',withdraw:'Відкликати згоду',settings:'Налаштування cookies',privacy:'Конфіденційність',close:'Закрити',session:'Браузер не дозволяє зберегти вибір. Згода діятиме лише на цій сторінці.'},
 pl:{title:'Analityczne pliki cookie',body:'Za Twoją zgodą Google Analytics mierzy odwiedziny i korzystanie z katalogu. Google otrzymuje dane techniczne i pseudonimowy identyfikator cookie; dane mogą być przetwarzane w USA. Personalizacja reklam jest wyłączona. Bez zgody analityka nie jest ładowana. Wybór obowiązuje 180 dni i można go zmienić w każdej chwili.',accept:'Zezwól na analitykę',reject:'Odrzuć',withdraw:'Wycofaj zgodę',settings:'Ustawienia cookie',privacy:'Prywatność',close:'Zamknij',session:'Przeglądarka nie pozwala zapisać wyboru. Zgoda obowiązuje tylko na tej stronie.'},
 en:{title:'Analytics cookies',body:'With your consent, Google Analytics measures visits and catalogue use. Google receives technical data and a pseudonymous cookie identifier; processing may take place in the USA. Ad personalisation is disabled. Analytics is not loaded without consent. Your choice lasts 180 days and can be changed at any time.',accept:'Allow analytics',reject:'Reject',withdraw:'Withdraw consent',settings:'Cookie settings',privacy:'Privacy',close:'Close',session:'Your browser cannot save this choice. Consent applies only to this page.'}
};
const lang=()=>['uk','pl','en'].includes(document.documentElement.lang)?document.documentElement.lang:'uk';
const pathFor=()=>lang()==='uk'?'/':'/'+lang()+'/';
const cleanURL=()=>{try{const u=new URL(document.querySelector('link[rel=canonical]')?.href||location.href);if(u.origin==='https://xmas-film.github.io')return u.origin+u.pathname;}catch{}return 'https://xmas-film.github.io/';};
const campaign=()=>{const q=new URLSearchParams(location.search),out={};const source=q.get('utm_source'),medium=q.get('utm_medium'),name=q.get('utm_campaign');if(['telegram','facebook','threads','telegraph','editorial','directory','google','bing','github','reddit','wykop','hejto','drukarnia','liroom','newsletter'].includes(source))out.campaign_source=source;if(['social','referral','organic','email'].includes(medium))out.campaign_medium=medium;if(/^xmas[_-]20[0-9]{2}$/.test(name||''))out.campaign_name=name;return out;};
const safeReferrer=()=>{try{const u=new URL(document.referrer);return ['http:','https:'].includes(u.protocol)?u.origin+'/':'';}catch{return '';}};
let choice=null,memoryChoice=null,active=false,configured=false,loaded=false,panel=null,searchTimer,expiryTimer,lastSearch='',lastLanguage=lang();
window['ga-disable-G-CQP924J227']=true;
window['ga-disable-G-GQP924J227']=true;
window['ga-disable-'+ID]=true;
function readChoice(){
 let saved;try{saved=JSON.parse(localStorage.getItem(KEY));}catch{saved=memoryChoice;}
 if(!saved&&memoryChoice)saved=memoryChoice;
 if(!saved||saved.version!==VERSION||!['granted','denied'].includes(saved.value)||!Number.isFinite(saved.at)||saved.at>Date.now()||Date.now()-saved.at>=TTL)return null;
 return saved;
}
function removeCookies(){
 const names=document.cookie.split(';').map(s=>s.trim().split('=')[0]).filter(n=>n==='_ga'||n.startsWith('_ga_'));
 const paths=['/','/pl/','/en/'];
 for(const name of names)for(const p of paths)for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; Path='+p+'; SameSite=Lax; Secure'+(domain?'; Domain='+domain:'');
}
function stop(){
 active=false;stopArticles();window['ga-disable-'+ID]=true;clearTimeout(searchTimer);clearTimeout(expiryTimer);lastSearch='';removeCookies();
 // Do not call consent-update on withdrawal: basic mode must not send denied-state pings.
 // Empty any commands awaiting a slow/blocked tag, so old interactions cannot replay.
 if(!loaded&&Array.isArray(window.dataLayer)){window.dataLayer.length=0;configured=false;}
}
function hasConsent(){
 const current=readChoice();
 if(current?.value!=='granted'){if(active){stop();choice=current;render(!current);}return false;}
 return active;
}
function armExpiry(){clearTimeout(expiryTimer);if(!choice)return;expiryTimer=setTimeout(()=>{if(!readChoice()){choice=null;stop();render(true);}else armExpiry();},Math.min(Math.max(1,choice.at+TTL-Date.now()),2147483647));}
function gtag(){window.dataLayer.push(arguments);}
function context(){return {...campaign(),site_language:lang(),language:lang(),page_location:cleanURL(),page_title:document.title,page_referrer:safeReferrer()};}
function start(){
 if(active)return;
 active=true;window['ga-disable-'+ID]=false;armExpiry();observeArticles();
 if(configured)return;
 configured=true;window.dataLayer=window.dataLayer||[];window.gtag=gtag;
 gtag('consent','default',denied);
 gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,url_passthrough:false,allow_enhanced_conversions:false,cookie_domain:'xmas-film.github.io',cookie_path:'/',cookie_expires:TTL/1000,cookie_update:false,cookie_flags:'SameSite=Lax;Secure'});
 gtag('consent','update',{...denied,analytics_storage:'granted'});
 gtag('set','user_data',null);
 gtag('set',context());
 gtag('js',new Date());
 // One configuration per document, no manual page_view or history wrappers.
 // GA's normal page views and catalogue_* interaction reports remain separate.
 gtag('config',ID,{...context(),send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'xmas-film.github.io',cookie_path:'/',cookie_expires:TTL/1000,cookie_update:false,cookie_flags:'SameSite=Lax;Secure'});
 if(!document.getElementById('xmas-google-tag')){
  const script=document.createElement('script');script.id='xmas-google-tag';script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;
  script.addEventListener('load',()=>{loaded=true;if(!active)window['ga-disable-'+ID]=true;});document.head.append(script);
 }
}
function event(name,params={}){if(!hasConsent())return;gtag('event',name,{...context(),...params,send_to:ID});}
function save(value){
 choice={version:VERSION,value,at:Date.now()};memoryChoice=choice;let persistent=true;
 try{localStorage.setItem(KEY,JSON.stringify(choice));}catch{persistent=false;}
 if(value==='granted')start();else stop();
 render(false);
 if(!persistent){const note=document.createElement('p');note.className='analytics-storage-note';note.setAttribute('role','status');note.textContent=texts[lang()].session;document.querySelector('[data-analytics-links]')?.append(note);}
}
function render(open){
 const w=texts[lang()];panel?.remove();panel=null;
 document.querySelectorAll('[data-analytics-settings]').forEach(button=>button.textContent=w.settings);
 document.querySelectorAll('[data-privacy-link]').forEach(link=>{link.href=pathFor()+'privacy.html';link.textContent=w.privacy;});
 if(!open)return;
 panel=document.createElement('section');panel.id='analytics-consent';panel.setAttribute('role','region');panel.setAttribute('aria-labelledby','analytics-consent-title');panel.className='analytics-consent';
 const h=document.createElement('h2');h.id='analytics-consent-title';h.textContent=w.title;const p=document.createElement('p');p.textContent=w.body;
 const actions=document.createElement('div');actions.className='analytics-consent-actions';
 for(const [value,label]of [['denied',choice?.value==='granted'?w.withdraw:w.reject],['granted',w.accept]]){const button=document.createElement('button');button.type='button';button.dataset.analyticsChoice=value;button.textContent=label;button.addEventListener('click',()=>save(value));actions.append(button);}
 const link=document.createElement('a');link.href=pathFor()+'privacy.html';link.textContent=w.privacy;actions.append(link);
 if(choice){const close=document.createElement('button');close.type='button';close.textContent=w.close;close.addEventListener('click',()=>render(false));actions.append(close);}
 panel.append(h,p,actions);document.body.append(panel);
}
function sync(){const current=readChoice();if(current?.value==='granted'){choice=current;start();render(false);}else{choice=current;stop();render(!current);}}
window.XMAS_ANALYTICS=Object.freeze({settings:()=>render(true)});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-analytics-settings]')){render(true);return;}
 const category=e.target.closest('[data-collection]');if(category&&['all','favorites','worthwhile','recommended','others','new','netflix','ukrainian'].includes(category.dataset.collection))event('catalogue_collection',{collection:category.dataset.collection});
 const link=e.target.closest('a[href]');if(!link||e.button!==0)return;
 try{const u=new URL(link.href,location.href);if(u.protocol==='https:'&&u.hostname!==location.hostname&&!link.closest('#analytics-consent'))event('catalogue_outbound',{link_domain:u.hostname,link_type:u.hostname.endsWith('imdb.com')?'imdb':u.hostname.endsWith('youtube.com')?'youtube':'other'});}catch{}
},true);
document.addEventListener('auxclick',e=>{if(e.button!==1)return;const link=e.target.closest('a[href]');if(!link)return;try{const u=new URL(link.href);if(u.protocol==='https:'&&u.hostname!==location.hostname)event('catalogue_outbound',{link_domain:u.hostname,link_type:u.hostname.endsWith('imdb.com')?'imdb':u.hostname.endsWith('youtube.com')?'youtube':'other'});}catch{}},true);
document.addEventListener('change',e=>{
 const el=e.target;if(el.matches('#filters select')&&['decade','year','recommendation','type','country','status','genre','duration','holiday','thematic'].includes(el.name)){
  const selected=[...el.selectedOptions].filter(o=>o.value);event('catalogue_filter',{filter_name:el.name,selected_count:selected.length});
 }
 if(el.matches('#vote-sort'))event('catalogue_sort',{sort_order:['catalog','year-desc','year-asc','recommendation','title','popular','duration-asc'].includes(el.value)?el.value:'other'});
},true);
document.addEventListener('reset',e=>{if(e.target.id==='filters'){clearTimeout(searchTimer);lastSearch='';event('catalogue_filter_reset');}},true);
document.addEventListener('input',e=>{
 if(e.target.id!=='search')return;clearTimeout(searchTimer);if(!hasConsent())return;
 const query=e.target.value.trim();if(!query){lastSearch='';return;}
 searchTimer=setTimeout(()=>{if(query===lastSearch||!hasConsent())return;lastSearch=query;const n=query.length;const results=document.querySelector('#v108-results')||document.querySelector('.search-meta>[data-i18n="zeroFilms"]');const count=Number((results?.textContent||'').replace(/[^0-9]/g,''));event('catalogue_search',{query_length:n<=5?'1-5':n<=20?'6-20':'21+',...(Number.isFinite(count)?{results_count:count}:{})});},800);
},true);
document.addEventListener('xmas:public-language',()=>{
 const next=lang();if(next!==lastLanguage){const previous=lastLanguage;lastLanguage=next;if(hasConsent()){gtag('set',context());event('catalogue_language',{previous_language:previous});}render(Boolean(panel)||!choice);}
});
const filmById=id=>window.XMAS_PUBLIC_CATALOG?.films?.find(f=>f.id===id);
document.addEventListener('xmas:film-opened',e=>{const film=filmById(e.detail?.filmId);if(film)event('catalogue_film_view',{film_id:film.id,film_year:film.year||0,film_type:film.type||'unknown',view_context:'details'});});
let articleObserver=null;const articleTimers=new Map(),articleSeen=new Set();
function stopArticles(){articleObserver?.disconnect();articleObserver=null;for(const timer of articleTimers.values())clearTimeout(timer);articleTimers.clear();}
function observeArticles(){if(!active||articleObserver||!window.IntersectionObserver)return;articleObserver=new IntersectionObserver(entries=>{for(const entry of entries){const el=entry.target,id=decodeURIComponent(el.id.slice(5));if(!entry.isIntersecting||entry.intersectionRatio<0.5){clearTimeout(articleTimers.get(id));articleTimers.delete(id);continue;}if(articleSeen.has(id)||articleTimers.has(id)||!/^(?:[0-9]{3}_[0-9]{2,3}|local-[a-f0-9-]{36})$/.test(id))continue;articleTimers.set(id,setTimeout(()=>{articleTimers.delete(id);if(!hasConsent())return;articleSeen.add(id);event('catalogue_film_view',{film_id:id,view_context:'static_article'});},1000));}},{threshold:0.5});document.querySelectorAll('article[id^="film-"]').forEach(el=>articleObserver.observe(el));}
document.addEventListener('xmas:vote-saved',e=>{const d=e.detail;if(!d||!['film','author'].includes(d.kind)||typeof d.voted!=='boolean')return;event('catalogue_vote',{vote_target:d.kind,vote_action:d.voted?'add':'remove',...(d.kind==='film'&&filmById(d.filmId)?{film_id:d.filmId}:{})});});
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){memoryChoice=null;sync();}});
window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopArticles();else{sync();observeArticles();}});
sync();
})();
