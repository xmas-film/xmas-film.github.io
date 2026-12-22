/* Native filter integration and shareable URLs; no analytics or network calls. */
(()=>{'use strict';
function start(){const C=window.XMAS_THEMATIC,select=document.querySelector('[name=thematic]'),form=document.querySelector('#filters');if(!C||!select||!form)return;
const publicSite=!!window.XMAS_PUBLIC_CATALOG,source=()=>publicSite?window.XMAS_PUBLIC_CATALOG:window.CHRIS_CATALOG,lang=()=>['uk','pl','en'].includes(document.documentElement.lang)?document.documentElement.lang:'uk';
const field=select.closest('.field')||select.closest('label'),label=field.querySelector('label,[data-thematic-label]');
const chosen=()=>[...select.selectedOptions].map(o=>o.value).filter(Boolean);let restoring=false;
let tools,copy,open;
if(publicSite){tools=document.createElement('div');tools.className='thematic-tools';tools.style.cssText='grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;font-size:12px';copy=document.createElement('button');copy.type='button';open=document.createElement('a');open.style.cssText='color:inherit;align-self:center';tools.append(copy,open);form.append(tools);
 copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(window.XMAS_PUBLIC_SHARE_URL?window.XMAS_PUBLIC_SHARE_URL():location.href);copy.textContent=C.words[lang()].copied;}catch{window.prompt(C.words[lang()].copy,window.XMAS_PUBLIC_SHARE_URL?window.XMAS_PUBLIC_SHARE_URL():location.href);}});
}
function refresh(){const selected=chosen(),w=C.words[lang()],films=source()?.films||[];label.textContent=w.title;select.replaceChildren(new Option(w.all,''),...(source()?.thematicDefinitions||C.definitions()).map(d=>new Option(d.title[lang()]+' ('+films.filter(f=>C.matches(f,d.id)).length+')',d.id)));for(const o of select.options)o.selected=selected.includes(o.value);updateTools();}
function updateTools(){if(!tools)return;const ids=chosen(),w=C.words[lang()];tools.hidden=ids.length===0;tools.style.display=ids.length?'flex':'none';copy.textContent=w.copy;open.hidden=ids.length!==1||!(source()?.films||[]).some(f=>C.matches(f,ids[0]));open.textContent=w.open;if(!open.hidden)open.href=(window.XMAS_PUBLIC_URL||(v=>v))((lang()==='uk'?'/':'/'+lang()+'/')+'collections/'+ids[0]+'/');else open.removeAttribute('href');}
const controls=()=>[...form.querySelectorAll('select[name],input[name]')],names=()=>[...new Set(controls().map(e=>e.name))];
function restore(){restoring=true;const q=new URLSearchParams(location.search);for(const element of controls()){
 if(!q.has(element.name))continue;const values=q.getAll(element.name);
 if(element.multiple){for(const option of element.options)option.selected=!!option.value&&values.includes(option.value);}else element.value=values[0]||'';
 element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));
 }const search=document.querySelector('#search');if(q.has('q')&&search){search.value=q.get('q');search.dispatchEvent(new Event('input',{bubbles:true}));}restoring=false;updateTools();}
function sync(){if(restoring)return;const u=new URL(location.href);for(const name of names())u.searchParams.delete(name);for(const [key,value]of new FormData(form))if(value)u.searchParams.append(key,value);u.searchParams.delete('q');const search=document.querySelector('#search')?.value.trim();if(search)u.searchParams.set('q',search);if(u.href!==location.href)history.replaceState(null,'',u);updateTools();}
form.addEventListener('change',()=>queueMicrotask(sync));form.addEventListener('reset',()=>setTimeout(sync,0));document.querySelector('#reset-filters')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();setTimeout(sync,0);});document.querySelector('#search')?.addEventListener('input',()=>queueMicrotask(sync));
for(const name of ['xmas:language','xmas:public-language','xmas:catalogue-replaced'])document.addEventListener(name,()=>queueMicrotask(refresh));
window.addEventListener('popstate',()=>{restoring=true;const reset=document.querySelector('#reset-filters');if(reset)reset.click();else form.reset();const search=document.querySelector('#search');if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}setTimeout(()=>{refresh();restore();},0);});
refresh();restore();document.documentElement.dataset.thematicReady='true';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
