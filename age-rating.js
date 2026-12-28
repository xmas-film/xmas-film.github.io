(function(root){'use strict';
const values=['','16+','18+'];
function value(film){return values.includes(film?.ageRating)?film.ageRating:'';}
function validate(input){if(input===null||input===undefined)return '';if(!values.includes(input))throw Error('Вікова категорія: без позначення, 16+ або 18+.');return input;}
function fromSource(input){const s=String(input||'').trim().toUpperCase();return /^NC[ -]?17$/.test(s)?'18+':/^(16|18)\+?$/.test(s)?s.replace(/\+?$/,'+'):'';}
function html(film){const age=value(film);return age?'<span class="age-badge age-'+age.slice(0,2)+'" aria-label="'+age+'">'+age+'</span>':'';}
const api={values,value,validate,fromSource,html};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMAS_AGE_RATING=api;
})(typeof globalThis==='undefined'?this:globalThis);
