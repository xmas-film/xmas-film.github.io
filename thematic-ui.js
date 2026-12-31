/* Native filter integration and shareable URLs; no analytics or network calls. */
(()=>{'use strict';
function start(){const C=window.XMAS_THEMATIC,select=document.querySelector('[name=thematic]'),form=document.querySelector('#filters');if(!C||!select||!form)return;
const watchFirst=!!window.XMAS_WATCH_FIRST_PAGE;
const publicSite=!!window.XMAS_PUBLIC_CATALOG,source=()=>publicSite?window.XMAS_PUBLIC_CATALOG:window.CHRIS_CATALOG,lang=()=>['uk','pl','en'].includes(document.documentElement.lang)?document.documentElement.lang:'uk';
const field=select.closest('.field')||select.closest('label'),label=field.querySelector('label,[data-thematic-label]');
const chosen=()=>[...select.selectedOptions].map(o=>o.value).filter(Boolean);let restoring=false;
let tools,copy,open;
const namesBlock=document.createElement('div');namesBlock.id='selected-thematic-titles';namesBlock.setAttribute('aria-live','polite');
const island=document.querySelector(publicSite?'.search-panel':'.catalog-controls');island?.after(namesBlock);
function updateNames(){
 const ids=chosen(),defs=C.visible(source(),publicSite),reference=document.querySelector(publicSite?'[data-i18n=shelf]':'#collection-title'),style=reference&&getComputedStyle(reference);
 const active=document.querySelector(publicSite?'[data-collection].active':'[data-view].active');
 const section=active?.querySelector('[data-i18n]')?.textContent?.trim();
 const titles=[];if(watchFirst)titles.push(({uk:'Дивитися першими',pl:'Obejrzeć najpierw',en:'Watch first'})[lang()]);
 if(section&&!(publicSite?active.dataset.collection==='all':active.dataset.view==='catalog'))titles.push(section);
 titles.push(...ids.map(id=>defs.find(d=>d.id===id)).filter(Boolean).map(d=>d.title[lang()]));
 namesBlock.replaceChildren(...titles.map(title=>{const h=document.createElement('h2');h.textContent=title;h.style.cssText='margin:12px 0 0;overflow-wrap:anywhere';if(style){h.style.font=style.font;h.style.letterSpacing=style.letterSpacing;h.style.textTransform=style.textTransform;}if(!publicSite&&active?.dataset.view==='watchfirst'&&title===section){h.style.display='flex';h.style.alignItems='baseline';h.style.flexWrap='wrap';h.style.gap='8px 18px';const a=document.createElement('a');a.href='https://xmas-film.github.io/'+(lang()==='uk'?'':lang()+'/')+'?thematic=Watch_first';a.target='_blank';a.rel='noopener noreferrer';a.textContent=({uk:'Відкрити в інтернеті ↗',pl:'Otwórz w internecie ↗',en:'Open online ↗'})[lang()];a.style.cssText='font:400 14px/1.4 inherit;font-size:14px;font-weight:400;letter-spacing:normal;text-transform:none;color:inherit';h.append(a);}return h;}));namesBlock.hidden=!namesBlock.children.length;
}

if(publicSite){tools=document.createElement('div');tools.className='thematic-tools';tools.style.cssText='grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;font-size:12px';copy=document.createElement('button');copy.type='button';open=document.createElement('a');open.style.cssText='color:inherit;align-self:center';tools.append(copy,open);form.append(tools);
 copy.addEventListener('click',async()=>{sync();const url=window.XMAS_PUBLIC_SHARE_URL?window.XMAS_PUBLIC_SHARE_URL():location.href;try{await navigator.clipboard.writeText(url);copy.textContent=C.words[lang()].copied;}catch{window.prompt(C.words[lang()].copy,url);}});
}
function refresh(){const previous=chosen(),selected=previous.map(id=>C.resolve(id,source()?.thematicDefinitions)),w=C.words[lang()],films=source()?.films||[];label.textContent=w.title;select.replaceChildren(new Option(w.all,''),...C.visible(source(),publicSite).map(d=>new Option(d.title[lang()]+' ('+films.filter(f=>C.matches(f,d.id)).length+')',d.id)));for(const o of select.options)o.selected=selected.includes(o.value);updateTools();if(JSON.stringify(previous)!==JSON.stringify(chosen()))select.dispatchEvent(new Event('change',{bubbles:true}));}
function updateTools(){updateNames();if(!tools)return;const ids=chosen(),w=C.words[lang()],extra=[...new FormData(form)].some(([key,value])=>key!=='thematic'&&value)||!!document.querySelector('#search')?.value.trim();tools.hidden=false;tools.style.display='flex';copy.textContent=({uk:'Копіювати посилання на цей список',pl:'Kopiuj link do tej listy',en:'Copy link to this list'})[lang()];open.hidden=ids.length!==1||extra||!(source()?.films||[]).some(f=>C.matches(f,ids[0]));open.textContent=w.open;if(!open.hidden)open.href=(window.XMAS_PUBLIC_URL||(v=>v))((lang()==='uk'?'/':'/'+lang()+'/')+'collections/'+ids[0]+'/');else open.removeAttribute('href');}
const sort=document.querySelector(publicSite?'#vote-sort':'#sort');let previousSort=sort?.value;
if(sort){const sortLabel=()=>{let option=sort.querySelector('[value="thematic-order"]');if(!option){option=new Option('','thematic-order');sort.add(option);}option.textContent=(publicSite?{uk:'За оцінкою автора: ❤️ → 👍 → без оцінки → 👎',pl:'Według oceny autora: ❤️ → 👍 → brak oceny → 👎',en:'Author rating: ❤️ → 👍 → unrated → 👎'}:{uk:'За моєю оцінкою: ❤️ → 👍 → без оцінки → 👎',pl:'Według mojej oceny: ❤️ → 👍 → brak oceny → 👎',en:'My rating: ❤️ → 👍 → unrated → 👎'})[lang()];};sortLabel();
 select.addEventListener('change',()=>{if(chosen().length){if(sort.value!=='thematic-order')previousSort=sort.value;sort.value='thematic-order';}else if(sort.value==='thematic-order')sort.value=previousSort;sortLabel();sort.dispatchEvent(new Event('change',{bubbles:true}));});
 for(const name of ['xmas:language','xmas:public-language'])document.addEventListener(name,sortLabel);
}
const headingReference=document.querySelector(publicSite?'[data-i18n=shelf]':'#collection-title');
if(headingReference&&window.ResizeObserver)new ResizeObserver(updateNames).observe(headingReference);
window.addEventListener('resize',updateNames);
const controls=()=>[...form.querySelectorAll('select[name],input[name]')],names=()=>[...new Set(controls().map(e=>e.name))];
function restore(){restoring=true;const q=new URLSearchParams(location.search);for(const element of controls()){
 if(!q.has(element.name))continue;const values=q.getAll(element.name);
 if(element.multiple){const canonical=element===select?values.map(id=>C.resolve(id,source()?.thematicDefinitions)):values;for(const option of element.options)option.selected=!!option.value&&canonical.includes(option.value);}else element.value=values[0]||'';
 element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));
 }const search=document.querySelector('#search');if(q.has('q')&&search){search.value=q.get('q');search.dispatchEvent(new Event('input',{bubbles:true}));}restoring=false;updateTools();}
function sync(){if(restoring)return;if(sort?.value==='thematic-order'&&!chosen().length){sort.value=previousSort;sort.dispatchEvent(new Event('change',{bubbles:true}));}const u=new URL(location.href);for(const name of names())u.searchParams.delete(name);for(const [key,value]of new FormData(form))if(value)u.searchParams.append(key,value);if(watchFirst)u.searchParams.set('thematic','Watch_first');u.searchParams.delete('q');const search=document.querySelector('#search')?.value.trim();if(search)u.searchParams.set('q',search);if(u.href!==location.href)history.replaceState(null,'',u);updateTools();}
form.addEventListener('change',()=>queueMicrotask(sync));form.addEventListener('reset',()=>setTimeout(sync,0));document.querySelector('#reset-filters')?.addEventListener('click',()=>{setTimeout(sync,0);});document.querySelector('#search')?.addEventListener('input',()=>queueMicrotask(sync));
for(const name of ['xmas:language','xmas:public-language','xmas:catalogue-replaced'])document.addEventListener(name,()=>queueMicrotask(refresh));
window.addEventListener('popstate',()=>{restoring=true;const reset=document.querySelector('#reset-filters');if(reset)reset.click();else form.reset();const search=document.querySelector('#search');if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}setTimeout(()=>{refresh();restore();},0);});
document.addEventListener('xmas:section-rendered',updateNames);
refresh();restore();sync();document.documentElement.dataset.thematicReady='true';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
