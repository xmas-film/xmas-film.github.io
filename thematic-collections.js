/* Static thematic collections; the catalogue and its Excel JSON sheet share one source. */
(function(root){'use strict';
const rows=[
['best-christmas-movies','Найкращі різдвяні фільми','Najlepsze filmy świąteczne','Best Christmas films','Перевірений різдвяний сюжет, рекомендація ШІ 4–5 та IMDb від 7 за щонайменше 1 000 голосів або улюблене автора.','Potwierdzony motyw Bożego Narodzenia, rekomendacja AI 4–5 i IMDb od 7 przy co najmniej 1000 głosów lub ulubiony film autora.','Confirmed Christmas stories with an AI recommendation of 4–5 and IMDb 7+ from at least 1,000 votes, or an author favourite.'],
['christmas-animation','Різдвяні мультфільми','Świąteczne animacje','Christmas animation','Анімація з підтвердженим різдвяним сюжетом. Це не автоматична рекомендація для дітей.','Animacje z potwierdzonym motywem świątecznym. Nie oznacza to automatycznie treści dla dzieci.','Animation with a confirmed Christmas connection. Animation does not automatically mean suitable for children.'],
['ukrainian-christmas-movies','Українські різдвяні фільми','Ukraińskie filmy świąteczne','Ukrainian Christmas films','Різдвяні історії українського виробництва або копродукції.','Świąteczne historie produkcji lub koprodukcji ukraińskiej.','Christmas stories produced or co-produced in Ukraine.'],
['christmas-classics-1920-1950','Різдвяна класика 1920–1950 років','Świąteczna klasyka 1920–1950','Christmas classics, 1920–1950','Різдвяні стрічки 1920–1950 років з рекомендацією ШІ від 4 та IMDb від 7.','Filmy z lat 1920–1950 z motywem Bożego Narodzenia, rekomendacją AI od 4 i IMDb od 7.','Christmas films released in 1920–1950 with an AI recommendation of at least 4 and IMDb of at least 7.'],
['imdb-over-8','Різдвяні фільми з IMDb понад 8','Filmy świąteczne z IMDb powyżej 8','Christmas films rated above 8 on IMDb','Рейтинг строго понад 8 за наявними даними бази. Кількість голосів може бути невідомою; рейтинг не означає вікової придатності.','Ocena ściśle powyżej 8 według bazy. Liczba głosów może być nieznana; ocena nie określa wieku widza.','Ratings strictly above 8 in the source database. Vote counts may be unknown; scores do not indicate age suitability.'],
['teen-movies','Рекомендовано підліткам','Polecane nastolatkom','Recommended for teens','Невелика редакційна добірка для 12–15 років. Перевірено вікові довідки; окремі сцени можуть лякати. Батькам варто прочитати опис змісту.','Niewielki wybór redakcyjny dla wieku 12–15 lat z weryfikacją informacji wiekowych. Niektóre sceny mogą przestraszyć; warto sprawdzić opis treści.','A small editorial selection for ages 12–15, checked against classification guidance. Some scenes may be frightening; parents should review content advice.'],
['family-movies','Для сімейного перегляду','Na rodzinny seans','For a family movie night','Редакційно відібрані історії для спільного перегляду дорослими та дітьми. Чутливість дітей різна; це не універсальна вікова гарантія.','Historie wybrane do wspólnego oglądania przez dzieci i dorosłych. Wrażliwość dzieci jest różna; nie jest to gwarancja dla każdego wieku.','Editorially selected stories for adults and children to enjoy together. Children vary in sensitivity; this is not a universal age guarantee.'],
['romantic-movies','Для романтичного вечора','Na romantyczny wieczór','For a romantic evening','Підтверджене Різдво, романтичний жанр і рекомендація ШІ від 3; без жанрів жахів та трилера.','Potwierdzone Boże Narodzenie, gatunek romantyczny i rekomendacja AI od 3; bez horrorów i thrillerów.','Confirmed Christmas stories in the romance genre with AI recommendation 3+, excluding horror and thriller.'],
['christmas-classics','Різдвяна класика','Świąteczna klasyka','Christmas classics','Редакційний вибір відомих святкових стрічок різних десятиліть. Не лише старе кіно.','Redakcyjny wybór znanych filmów świątecznych z różnych dekad. Nie tylko dawne kino.','An editorial selection of well-known festive films across different decades, including modern favourites.'],
['festive-mood','Для створення святкового настрою','Na świąteczny nastrój','For a festive mood','Різдво або Новий рік — основа сюжету; рекомендація ШІ від 3. Без жахів, трилерів, бойовиків і негативної авторської оцінки.','Boże Narodzenie lub Nowy Rok w centrum fabuły, rekomendacja AI od 3. Bez horrorów, thrillerów, filmów akcji i negatywnej oceny autora.','Christmas or New Year is central to the story, with AI recommendation 3+. Excludes horror, thriller, action and an author dislike.'],
['underrated-movies','Недооцінені фільми','Niedoceniane filmy','Underseen festive films','Маловідомі за даними IMDb: 1 000–9 999 голосів, рейтинг від 7 і рекомендація ШІ від 4. Це прозорий критерій малопомітності, а не доказ художньої переваги.','Mało znane według IMDb: 1000–9999 głosów, ocena od 7 i rekomendacja AI od 4. To kryterium widoczności, nie dowód wyższości artystycznej.','Underseen by IMDb vote count: 1,000–9,999 votes, rating 7+ and AI recommendation 4+. This measures visibility, not artistic superiority.']];
const split=v=>Array.isArray(v)?v:String(v||'').split(/[;,]/).map(s=>s.trim()).filter(Boolean);
function definitions(now=new Date()){
 const all=rows.map(r=>({id:r[0],title:{uk:r[1],pl:r[2],en:r[3]},description:{uk:r[4],pl:r[5],en:r[6]}}));
 for(const y of [2026])all.splice(1,0,
 {id:'new-year-'+y+'-'+(y+1),title:{uk:'Новорічні фільми '+y+'–'+(y+1),pl:'Filmy na Nowy Rok '+y+'–'+(y+1),en:'New Year films '+y+'–'+(y+1)},description:{uk:'Підтверджені новорічні сюжети для сезону '+y+'–'+(y+1)+'. Рік у назві — сезон добірки, а не рік випуску.',pl:'Potwierdzone historie noworoczne na sezon '+y+'–'+(y+1)+'. To sezon zestawienia, nie rok produkcji.',en:'Confirmed New Year stories for the '+y+'–'+(y+1)+' season. These are season labels, not release-year restrictions.'}},
 {id:'new-christmas-'+y,title:{uk:'Нові різдвяні фільми '+y+' року',pl:'Nowe filmy świąteczne '+y,en:'New Christmas films of '+y},description:{uk:'Різдвяні прем’єри '+y+' року, наявні у базі. Оцінки можуть бути попередніми.',pl:'Świąteczne premiery z '+y+' roku obecne w bazie. Oceny mogą być wstępne.',en:'Christmas releases from '+y+' in the database. Ratings may be provisional.'}});
 return all;
}
function valid(id){return typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&id.length<=120;}
function normalize(v){const ids=[...new Set(split(v))];if(ids.some(id=>!valid(id)))throw Error('Невідомий ID тематичної добірки.');return ids;}
// Static collections. filmIds in catalogue.thematicDefinitions are authoritative.
function context(){return root.XMAS_PUBLIC_CATALOG||root.CHRIS_CATALOG;}
function membership(f,defs){
 const all=defs||context()?.thematicDefinitions;
 return all?all.filter(d=>(d.filmIds||[]).includes(f.id)).map(d=>d.id):split(f.thematicCollections);
}
function resolve(id,defs){return (defs||context()?.thematicDefinitions||[]).find(d=>d.id===id||(d.aliases||[]).includes(id))?.id||id;}
function matches(f,id){return membership(f).includes(resolve(id));}
function slug(title){return String(title||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'');}
function prepareDefinitions(input,previous,films){
 const draft=validateDefinitions(input,films,{allowMissing:true}),old=new Map((previous||[]).map(d=>[d.id,d])),legacy=id=>/^collection-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
 const reserved=new Set([...draft.filter(d=>old.has(d.id)&&!legacy(d.id)).map(d=>d.id),...(previous||[]).flatMap(d=>[d.id,...(d.aliases||[])])]);
 for(const d of draft){
  if(legacy(d.id)||!old.has(d.id)){
   const base=slug(d.title.en);if(!base)throw Error('Англійська назва має містити латинські літери або цифри для URL.');
   let id=base,n=2;while(reserved.has(id))id=base+'-'+n++;reserved.add(id);
   if(old.has(d.id))d.aliases=[...new Set([...(d.aliases||[]),d.id])];d.id=id;
  }
 }
 return validateDefinitions(draft,films,{allowMissing:true});
}
function ordered(films,ids,defs){const positions=new Map();for(const id of ids)for(const filmId of (defs||context()?.thematicDefinitions||[]).find(d=>d.id===id)?.filmIds||[])if(!positions.has(filmId))positions.set(filmId,positions.size);return [...films].sort((a,b)=>(positions.get(a.id)??Infinity)-(positions.get(b.id)??Infinity));}
function validateDefinitions(input,films,{allowMissing=false}={}){
 if(!Array.isArray(input)||input.length>500)throw Error('Некоректний список добірок (до 500).');
 const seen=new Set(),ids=new Set(films.map(f=>f.id)),addresses=new Set();
 return input.map(d=>{
  if(!d||typeof d.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.id)||d.id.length>120||seen.has(d.id))throw Error('Некоректний або повторний ID добірки.');seen.add(d.id);
  const out={id:d.id,title:{},description:{},hidden:d.hidden===true,local:d.local!==false,public:d.public!==false,filmIds:[],...(Array.isArray(d.aliases)&&d.aliases.length?{aliases:[...d.aliases]}:{})};
  for(const lang of ['uk','pl','en'])for(const key of ['title','description']){
   const value=d[key]?.[lang];if(typeof value!=='string'||!value.trim()||value.length>(key==='title'?300:5000))throw Error('Заповніть назву й опис усіма трьома мовами.');
   if(/(?:[a-z]:[\\/]|file:\/\/|\\\\|Posters__3_Only Local|__catalog\/posters)/i.test(value))throw Error('Текст добірки не може містити локальні шляхи.');
   out[key][lang]=value.trim();
  }
  if(!Array.isArray(d.filmIds)||d.filmIds.length>films.length+10000||d.filmIds.some(id=>typeof id!=='string'||!id||id.length>200||(!allowMissing&&!ids.has(id))))throw Error('Невідомий ID фільму. Оновіть редактор.');
  const aliases=out.aliases||[];
  if(aliases.length>100||aliases.some(id=>!valid(id))||new Set(aliases).size!==aliases.length)throw Error('Некоректні попередні адреси добірки.');
  for(const id of [out.id,...aliases]){if(addresses.has(id))throw Error('Адреса добірки вже використовується.');addresses.add(id);}
  out.filmIds=[...new Set(d.filmIds)];return out;
 });
}
function ensureSeries(catalogue){
 const id='tv-series',old=catalogue.thematicDefinitions.find(d=>d.id===id),definition=old||{id,title:{uk:'Серіали',pl:'Seriale',en:'TV series'},description:{uk:'Серіали та мінісеріали з наявного каталогу, включно з анімаційними серіалами.',pl:'Seriale i miniseriale z katalogu, w tym seriale animowane.',en:'Series and miniseries in the catalogue, including animated series.'},hidden:false,local:true,public:true};
 const before=JSON.stringify(catalogue.thematicDefinitions);definition.filmIds=catalogue.films.filter(f=>['series','miniseries'].includes(f.type)||/серіал|mini.?series|tv.?series/i.test([f.sourceType,f.originalType].filter(Boolean).join(' '))).map(f=>f.id);catalogue.thematicDefinitions=catalogue.thematicDefinitions.filter(d=>d.id!==id);catalogue.thematicDefinitions.splice(1,0,definition);return JSON.stringify(catalogue.thematicDefinitions)!==before;
}
function ensure(catalogue){
 if(Array.isArray(catalogue.thematicDefinitions))return ensureSeries(catalogue);
 catalogue.thematicDefinitions=definitions().map(d=>({...d,hidden:false,local:true,public:true,filmIds:catalogue.films.filter(f=>split(f.thematicCollections).includes(d.id)).map(f=>f.id)}));ensureSeries(catalogue);return true;
}
function project(catalogue){ensure(catalogue);for(const f of catalogue.films){f.thematicCollections=membership(f,catalogue.thematicDefinitions);delete f.collectionInclude;delete f.collectionExclude;}}
function visible(catalogue,publicSite=false){return(catalogue?.thematicDefinitions||definitions()).filter(d=>!d.hidden&&d[publicSite?'public':'local']!==false);}
const words={uk:{title:'Тематичні добірки',all:'Усі добірки',copy:'Копіювати посилання',open:'Відкрити сторінку добірки',copied:'Посилання скопійовано'},pl:{title:'Kolekcje tematyczne',all:'Wszystkie kolekcje',copy:'Kopiuj link',open:'Otwórz stronę kolekcji',copied:'Link skopiowany'},en:{title:'Thematic collections',all:'All collections',copy:'Copy link',open:'Open collection page',copied:'Link copied'}};
const api={definitions,normalize,ordered,slug,resolve,prepareDefinitions,membership,matches,words,split,validateDefinitions,ensure,project,visible};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMAS_THEMATIC=api;
})(typeof globalThis==='undefined'?this:globalThis);
