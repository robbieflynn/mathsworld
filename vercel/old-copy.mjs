/* node vercel/old-copy.mjs OUTDIR https://new.home/play/ : the copy of the game that GitHub Pages shows once the game has moved.
   It is this repository as it stands, with vercel/old-address.js added to the top of every page. */
import fs from 'fs';import path from 'path';
const [,,out,home]=process.argv;if(!out||!/^https?:\/\/[^'"]+\/$/.test(home||''))throw new Error('usage: old-copy.mjs OUTDIR https://new.home/play/');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw new Error(out+' is not empty');
const SKIP=new Set(['vercel-out','vercel','vercel.json','.git','.vercel','node_modules','.gitignore']),js=fs.readFileSync('vercel/old-address.js','utf8').replace('__NEW__',()=>home);
for(const f of fs.readdirSync('.'))if(!SKIP.has(f))fs.cpSync(f,path.join(out,f),{recursive:true});
let pages=0;(function walk(d,up){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
  if(e.isDirectory())walk(p,up+'../');
  else if(e.name==='index.html'){const h=fs.readFileSync(p,'utf8');if(!/<head[^>]*>/i.test(h))throw new Error('no head in '+p);
    fs.writeFileSync(p,h.replace(/<head[^>]*>/i,m=>`${m}<script data-up="${up||'./'}">${js}</script>`));pages++;}}})(out,'');
console.log(pages+' pages send players to '+home);
