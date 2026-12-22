/* Shared collection IDs and deterministic rules. Excel is the membership source. */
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
 for(let y=2026;y<=Math.max(2026,now.getFullYear());y++)all.splice(1,0,
 {id:'new-year-'+y+'-'+(y+1),title:{uk:'Новорічні фільми '+y+'–'+(y+1),pl:'Filmy na Nowy Rok '+y+'–'+(y+1),en:'New Year films '+y+'–'+(y+1)},description:{uk:'Підтверджені новорічні сюжети для сезону '+y+'–'+(y+1)+'. Рік у назві — сезон добірки, а не рік випуску.',pl:'Potwierdzone historie noworoczne na sezon '+y+'–'+(y+1)+'. To sezon zestawienia, nie rok produkcji.',en:'Confirmed New Year stories for the '+y+'–'+(y+1)+' season. These are season labels, not release-year restrictions.'}},
 {id:'new-christmas-'+y,title:{uk:'Нові різдвяні фільми '+y+' року',pl:'Nowe filmy świąteczne '+y,en:'New Christmas films of '+y},description:{uk:'Різдвяні прем’єри '+y+' року, наявні у базі. Оцінки можуть бути попередніми.',pl:'Świąteczne premiery z '+y+' roku obecne w bazie. Oceny mogą być wstępne.',en:'Christmas releases from '+y+' in the database. Ratings may be provisional.'}});
 return all;
}
function valid(id){return rows.some(r=>r[0]===id)||/^new-christmas-\d{4}$/.test(id)||/^new-year-(\d{4})-(\d{4})$/.test(id)&&Number(id.slice(-4))===Number(id.slice(9,13))+1;}
function normalize(v){const ids=[...new Set(split(v))];if(ids.some(id=>!valid(id)))throw Error('Невідомий ID тематичної добірки.');return ids;}
function facts(f){const r=(f.ratings||[]).find(r=>String(r.source).toLowerCase()==='imdb');return{score:Number(r?.value??f.imdbScore)||null,votes:Number(r?.votes??f.imdbVotes)||null,rec:Number(f.recommendationLevel)||0,genres:split(f.genres),holiday:String(f.holidayStory||''),reaction:f.personalReaction||f.authorRating,year:Number(f.year),countries:split(f.countries)};}
function automatic(f,now=new Date()){
 const a=facts(f),christmas=a.holiday.includes('Різдво'),newyear=a.holiday.includes('Новий рік'),festive=christmas||newyear,main=festive&&a.holiday.includes('основа'),bad=a.genres.some(g=>/Жахи|Трилер/.test(g)),out=[];
 if(!festive)return out;
 if(christmas){
 if((a.rec>=4&&a.score>=7&&a.votes>=1000)||['love','Дуже сподобалося'].includes(a.reaction))out.push('best-christmas-movies');
 if(f.type==='animation')out.push('christmas-animation');
 if(a.countries.some(v=>/Україна|Ukraine/i.test(v))||(f.countryCodes||[]).includes('UA'))out.push('ukrainian-christmas-movies');
 if(a.year>=1920&&a.year<=1950&&a.rec>=4&&a.score>=7)out.push('christmas-classics-1920-1950');
 if(a.score>8)out.push('imdb-over-8');
 if(a.genres.some(g=>/Романтика/.test(g))&&a.rec>=3&&!bad&&a.reaction!=='dislike')out.push('romantic-movies');
 }
 if(main&&a.rec>=3&&!bad&&!a.genres.some(g=>/Бойовик/.test(g))&&!['dislike','Не сподобалося'].includes(a.reaction))out.push('festive-mood');
 if(a.votes>=1000&&a.votes<10000&&a.score>=7&&a.rec>=4)out.push('underrated-movies');
 for(const d of definitions(now))if(d.id.startsWith('new-year-')&&newyear)out.push(d.id);else if(d.id==='new-christmas-'+a.year&&christmas)out.push(d.id);
 return out;
}
function membership(f,now=new Date()){
 if(Object.hasOwn(f,'titleUK'))return split(f.thematicCollections).filter(valid);
 const removed=new Set(split(f.collectionExclude));return [...new Set([...automatic(f,now),...split(f.collectionInclude)])].filter(id=>valid(id)&&!removed.has(id));
}
function matches(f,id){return membership(f).includes(id);}
const words={uk:{title:'Тематичні добірки',all:'Усі добірки',copy:'Копіювати посилання',open:'Відкрити сторінку добірки',copied:'Посилання скопійовано'},pl:{title:'Kolekcje tematyczne',all:'Wszystkie kolekcje',copy:'Kopiuj link',open:'Otwórz stronę kolekcji',copied:'Link skopiowany'},en:{title:'Thematic collections',all:'All collections',copy:'Copy link',open:'Open collection page',copied:'Link copied'}};
const api={definitions,normalize,automatic,membership,matches,facts,words,split};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMAS_THEMATIC=api;
})(typeof globalThis==='undefined'?this:globalThis);
