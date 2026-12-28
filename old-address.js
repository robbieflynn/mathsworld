/* THE OLD ADDRESS'S HALF OF THE MOVE TO mrflynnib.com/play. Every page opened at robbieflynn.github.io loads this file first (the line straight after <head>, the same in every page).
   It does nothing unless ON is true AND the page is open at robbieflynn.github.io: the same files are also shown at
   mrflynnib.com/play and on Vercel, and there it must stay quiet. To undo the move, set ON to false.
   ?stay=1 still plays here, and ?bring=1 is left alone. It only ever sends saves to NEW, and only sends games and
   settings, never a class sign-in. Nothing here is ever deleted. */
(()=>{const ON=false,HERE='robbieflynn.github.io',NEW='https://www.mrflynnib.com/play/',q=new URLSearchParams(location.search);
if(!ON||location.hostname!==HERE||q.has('stay')||q.has('bring')||window.top!==window)return;
const s=document.currentScript,root=new URL('./',s.src),n=q.get('give');
if(n===null){const to=location.pathname.slice(root.pathname.length)+location.search+location.hash;location.replace(NEW+'move/index.html?to='+encodeURIComponent(to));return;}
if(!/^[0-9a-f]{32}$/.test(n))return;
(async()=>{const a={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(mathsworld-(save-v1|opts$|qb-|onehit$)|mwbr-)/.test(k))a[k]=localStorage.getItem(k);}
  let b=new TextEncoder().encode(JSON.stringify(a));
  if(window.CompressionStream)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));t=btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  location.replace(NEW+'move/index.html#n='+n+(t.length<1.5e6?'&d='+t:'&big=1'));})();})();
