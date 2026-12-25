/* The Vercel copy of the game. It takes the built game exactly as it stands in this repository and changes one thing:
   every file is asked for with its own fingerprint (?h=...), so a browser keeps it for a year and never asks again until
   that file really changes. GitHub Pages does not run this; the pages there stay as they are.
   Nothing in the game's own code needs to know: a few lines at the top of each page add the fingerprint. */
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';
const OUT='vercel-out',SKIP=new Set([OUT,'vercel','vercel.json','.git','.vercel','.nojekyll','README.md','node_modules','.gitignore']);
fs.rmSync(OUT,{recursive:true,force:true});
for(const f of fs.readdirSync('.'))if(!SKIP.has(f))fs.cpSync(f,path.join(OUT,f),{recursive:true});
const files=[];(function walk(d){for(const e of fs.readdirSync(path.join(OUT,d),{withFileTypes:true})){const p=d?d+'/'+e.name:e.name;if(e.isDirectory())walk(p);else files.push(p);}})('');
const hash=f=>createHash('sha256').update(fs.readFileSync(path.join(OUT,f))).digest('base64url').slice(0,8);
const map={};for(const f of files)if(/\.(txt|json|mp3|jpg|js|css)$/.test(f))map[f]=hash(f);
const shim=fs.readFileSync('vercel/fingerprints.js','utf8');
let pages=0;for(const f of files.filter(f=>/(^|\/)index\.html$/.test(f))){
  const depth=f.split('/').length-1,mine={};
  /* a page names its own scripts and the shared folders; it has no use for the other pages' scripts */
  for(const k in map)if(k.includes('/')?/^(assets|audio|qb|qbx)\//.test(k)||k.startsWith(f.replace('index.html','')):true)mine[k]=map[k];
  let h=fs.readFileSync(path.join(OUT,f),'utf8');
  h=h.replace(/(<script[^>]*\ssrc=")([^":?]+\.js)(\?[^"]*)?"/g,(m,a,s)=>{const k=path.posix.normalize(path.posix.join(/<base href="\.\.\/"/.test(h)?'.':path.posix.dirname(f),s));if(!map[k])throw new Error(f+' asks for '+s+', which is not here');return `${a}${s}?h=${map[k]}"`;});
  const head=/<head[^>]*>/i;if(!head.test(h))throw new Error('no head in '+f);
  h=h.replace(head,m=>m+'\n<script>'+shim.replace('__MAP__',()=>JSON.stringify(mine)).replace('__UP__',JSON.stringify('../'.repeat(depth)||'./'))+'</script>');
  fs.writeFileSync(path.join(OUT,f),h);pages++;}
fs.mkdirSync(path.join(OUT,'move'),{recursive:true});fs.copyFileSync('vercel/move.html',path.join(OUT,'move/index.html'));
console.log(`${files.length} files, ${pages} pages, ${Object.keys(map).length} fingerprints`);
