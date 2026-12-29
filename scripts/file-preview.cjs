'use strict';
// Keep generated pages usable both on GitHub Pages and when opened from disk.
function portable(html){
 const canonical=/<link rel="canonical" href="https:\/\/xmas-film\.github\.io([^"?#]*)"/.exec(html)?.[1]||'/';
 const directory=canonical.endsWith('/')?canonical:canonical.slice(0,canonical.lastIndexOf('/')+1);
 const depth=directory.split('/').filter(Boolean).length,prefix='../'.repeat(depth);
 html=html.replace(/<!-- FILE-PREVIEW -->[\s\S]*?<!-- \/FILE-PREVIEW -->\s*/g,'');
 html=html.replace(/\b(src|href)="([^"<>]*)"/g,(match,attribute,value)=>{
  if(!value||value.startsWith('#')||value.startsWith('//')||/^[a-z][a-z0-9+.-]*:/i.test(value))return match;
  const rooted=value.replace(/^(?:\.\.?\/)+/,'').replace(/^\//,'');
  return attribute+'="'+(prefix+rooted||(attribute==='href'?'./':''))+'"';
 });
 const bootstrap=`(function(){'use strict';var file=location.protocol==='file:',preview=/^\\/__catalog\\/public-preview\\//.test(location.pathname),root=file?new URL(${JSON.stringify(prefix||'./')},location.href):preview?new URL('/__catalog/public-preview/',location.href):null;
window.XMAS_PUBLIC_URL=function(value){if(!root||typeof value!=='string'||value[0]!=='/'||value.slice(0,2)==='//')return value;var u=new URL(value.slice(1),root);if(u.pathname.endsWith('/'))u.pathname+='index.html';return u.href;};
window.XMAS_PUBLIC_PATHNAME=function(){return root?'/'+location.pathname.slice(root.pathname.length):location.pathname;};
window.XMAS_PUBLIC_SHARE_URL=function(){if(!root)return location.href;var canonical=document.querySelector('link[rel=canonical]');return new URL(location.search+location.hash,canonical?canonical.href:'https://xmas-film.github.io/').href;};
if(!root)return;
function fix(element){if(element.nodeType!==1)return;for(var attribute of ['src','href']){if(attribute==='href'&&element.tagName!=='A')continue;var value=element.getAttribute(attribute);if(!value)continue;var resolved=window.XMAS_PUBLIC_URL(value);if(attribute==='href'&&resolved===value&&!value.startsWith('#')){try{var u=new URL(value,location.href);if(u.protocol==='file:'&&u.pathname.endsWith('/')){u.pathname+='index.html';resolved=u.href;}}catch(e){}}if(resolved!==value)element.setAttribute(attribute,resolved);}}
function scan(node){fix(node);if(node.querySelectorAll)node.querySelectorAll('img[src],a[href]').forEach(fix);}
new MutationObserver(function(records){for(var record of records){if(record.type==='attributes')fix(record.target);else record.addedNodes.forEach(scan);}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href']});
document.addEventListener('DOMContentLoaded',function(){scan(document.body);},{once:true});
})();`;
 return html.replace(/(<head\b[^>]*>)/i,'$1<!-- FILE-PREVIEW --><script>'+bootstrap+'</script><!-- /FILE-PREVIEW -->\n');
}
module.exports={portable};
