(function(root){'use strict';
 const words={uk:{channel:'Канал',hint:''},pl:{channel:'Kanał',hint:'Tytuł przetłumaczono z ukraińskiego. Dźwięk jest po ukraińsku. Jeśli film ma napisy, w YouTube wybierz Ustawienia → Napisy → Tłumaczenie automatyczne → polski.'},en:{channel:'Channel',hint:'Title translated from Ukrainian. Audio is in Ukrainian. If captions are available, on YouTube choose Settings → Subtitles/CC → Auto-translate → English.'}};
 const list=v=>Array.isArray(v)?v:String(v||'').split(/[;,]/).map(s=>s.trim());
 function info(film){const direct=(film?.links||[]).find(l=>l.youtubePermanent&&l.kind==='full'),url=film?.youtubeUrl||direct?.url||'',uk=list(film?.originalLanguages||film?.originalLanguage).includes('uk');const documentary=list(film?.genres).includes('Документальний')&&uk&&/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}(?:&|$)/.test(direct?.url||url);const channel=String(film?.youtubeChannel||direct?.label?.replace(/^YouTube\s*·\s*/,'').replace(/\s*·\s*повне відео$/,'')||'').trim();return{documentary,channel:documentary?channel:''};}
 function secondary(film,lang='uk'){const item=info(film),original=film?.titles?.original||film?.originalTitle||'';return lang==='uk'&&item.channel?{label:words.uk.channel+':',text:item.channel}:{label:'ORIG:',text:original};}
 function channelText(film,lang='uk'){const channel=info(film).channel;return channel?(words[lang]||words.uk).channel+': '+channel:'';}
 function hint(film,lang='uk'){return info(film).documentary?(words[lang]||words.uk).hint:'';}
 const api={info,secondary,channelText,hint};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMAS_DOCUMENTARY=api;
})(typeof globalThis==='undefined'?this:globalThis);
