/* THE OLD ADDRESS'S HALF OF THE MOVE. vercel/old-copy.mjs puts it, as an inline script, straight after <head> in every page
   of a frozen copy of the game, with NEW set to the new home. GitHub Pages shows that copy from the day of the switch; main
   never carries these lines, so nothing changes in how the game is published, and pointing Pages back at main undoes it.
   ?stay=1 still plays here, and ?bring=1 is left alone: that is the class game's own way of fetching an old save.
   It only ever sends saves to NEW, and only sends games and settings, never a class sign-in. */
(()=>{const NEW='__NEW__',q=new URLSearchParams(location.search);
if(q.has('stay')||q.has('bring')||!/^https?:/.test(NEW)||window.top!==window)return;
const s=document.currentScript,up=s&&s.dataset.up||'./',root=new URL(up,location.href),n=q.get('give');
if(n===null){const to=location.pathname.slice(root.pathname.length)+location.search+location.hash;location.replace(NEW+'move/index.html?to='+encodeURIComponent(to));return;}
if(!/^[0-9a-f]{32}$/.test(n))return;
(async()=>{const a={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(mathsworld-(save-v1|opts$|qb-|onehit$)|mwbr-)/.test(k))a[k]=localStorage.getItem(k);}
  let b=new TextEncoder().encode(JSON.stringify(a));
  if(window.CompressionStream)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));t=btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  location.replace(NEW+'move/index.html#n='+n+(t.length<1.5e6?'&d='+t:'&big=1'));})();})();
