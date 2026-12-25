(()=>{const M=__MAP__,R=new URL(__UP__,location.href).href,
W=u=>{try{const s=String(u);if(/^(data|blob):/.test(s))return u;const a=new URL(s,document.baseURI);if(!a.href.startsWith(R)||a.search)return u;const h=M[decodeURIComponent(a.pathname.slice(new URL(R).pathname.length))];return h?a.href+'?h='+h:u;}catch(e){return u;}},
F=window.fetch;window.fetch=function(u,o){return F.call(this,typeof u==='string'||u instanceof URL?W(u):u,o);};
for(const c of[HTMLMediaElement,HTMLImageElement,HTMLScriptElement]){const d=Object.getOwnPropertyDescriptor(c.prototype,'src');Object.defineProperty(c.prototype,'src',{...d,set(v){d.set.call(this,W(v));}});}
{const d=Object.getOwnPropertyDescriptor(HTMLLinkElement.prototype,'href');Object.defineProperty(HTMLLinkElement.prototype,'href',{...d,set(v){d.set.call(this,W(v));}});}})();
