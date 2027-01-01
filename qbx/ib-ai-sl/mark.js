/* Marking code from mrflynnib.com Years 1 to 9 banks, with the additions in tools/qbank/marker.py. */
window.MWMARK=(function(){
function norm(s){s=String(s).trim().replace(/[\u2212\u2013\u2014]/g,'-').replace(/[\u00d7\u00b7\u22c5]/g,'*').replace(/\u00f7/g,'/').replace(/\u00b2/g,'^2').replace(/\u00b3/g,'^3').replace(/\u2074/g,'^4').replace(/\u221a/g,'sqrt').replace(/\u03c0/g,'pi')
  .replace(/\u2264|=</g,'<=').replace(/\u2265|=>/g,'>=').replace(/\u00bd/g,' 1/2').replace(/\u00bc/g,' 1/4').replace(/\u00be/g,' 3/4').replace(/\*\*/g,'^').replace(/\bPi\b|\bPI\b/g,'pi');
  return s.replace(/(\d),(?=\d{3}(\D|$))/g,'$1').trim();}
function parse(src,xmul){ // syntax tree of an expression, or null
  var s=norm(src);s=xmul?s.replace(/[xX]/g,'*'):s.replace(/([\w)]) [xX] (?=[\da-zA-Z(])/g,'$1*');
  s=s.replace(/(\d) (?=\d{3}(\D|$))/g,'$1');
  var mm;while(mm=/(^|[^\d.\/^])(\d+) +(\d+)\/(\d+)/.exec(s))s=s.slice(0,mm.index)+mm[1]+'('+mm[2]+'+'+mm[3]+'/'+mm[4]+')'+s.slice(mm.index+mm[0].length);
  var t=[],m,re=/\s*(\d+\.?\d*|\.\d+|sqrt|cbrt|pi|[a-zA-Z]|[-+*\/^()])/y;re.lastIndex=0;s=s.trim();
  while(re.lastIndex<s.length){m=re.exec(s);if(!m)return null;t.push(m[1]);}
  var i=0;if(!t.length)return null;
  function sum(){var a=[],g=1;a.push(term());while(t[i]==='+'||t[i]==='-'){g=t[i++]==='-'?-1:1;var x=term();a.push(g<0?{t:'neg',a:x}:x);}return a.length>1?{t:'sum',a:a}:a[0];}
  function term(){var r=fac();while(i<t.length&&t[i]!=='+'&&t[i]!=='-'&&t[i]!==')'){var d=0;if(t[i]==='*')i++;else if(t[i]==='/'){i++;d=1;}else if(t[i]==='^')throw 0;var f=fac();r=d?{t:'div',a:r,b:f}:{t:'mul',a:r,b:f};}return r;}
  function fac(){if(t[i]==='-'){i++;return {t:'neg',a:fac()};}if(t[i]==='+'){i++;return fac();}var b=base();if(t[i]==='^'){i++;var e=fac();if(e.t==='grp'&&e.a.t==='num')e=e.a;return {t:'pow',a:b,b:e};}return b;}
  function base(){var k=t[i++];if(k===undefined)throw 0;if(k==='('){var r=sum();if(t[i++]!==')')throw 0;return r.t==='sum'?r:{t:'grp',a:r};}
    if(k==='cbrt')return {t:'cbrt',a:base()};if(k==='sqrt')return {t:'sqrt',a:base()};if(k==='pi')return {t:'pi'};if(/^[\d.]/.test(k))return {t:'num',v:parseFloat(k),s:k};if(/^[a-zA-Z]$/.test(k))return {t:'let',v:k};throw 0;}
  try{var r=sum();if(i!==t.length)return null;return r;}catch(e){return null;}
}
function ev(n,E){switch(n.t){case 'num':return n.v;case 'pi':return Math.PI;case 'let':return E&&(n.v in E)?E[n.v]:NaN;case 'neg':return -ev(n.a,E);case 'grp':return ev(n.a,E);case 'cbrt':return Math.cbrt(ev(n.a,E));case 'sqrt':return Math.sqrt(ev(n.a,E));
  case 'sum':return n.a.reduce(function(x,y){return x+ev(y,E);},0);case 'mul':return ev(n.a,E)*ev(n.b,E);case 'div':return ev(n.a,E)/ev(n.b,E);case 'pow':return Math.pow(ev(n.a,E),ev(n.b,E));}}
function kids(n){return n.t==='sum'?n.a:[n.a,n.b].filter(function(x){return x&&x.t;});}
function walk(n,f){f(n);kids(n).forEach(function(k){walk(k,f);});}
function letters(n){var L={};walk(n,function(k){if(k.t==='let')L[k.v]=1;});return Object.keys(L).sort();}
function size(n){if(n.t==='num'||n.t==='let'||n.t==='pi')return 1;if(n.t==='pow'&&strip(n.a).t==='sum'&&n.b.t==='num')return n.b.v*size(n.a);return kids(n).reduce(function(s,k){return s+size(k);},0);}
function lets(n){if(n.t==='let')return 1;if(n.t==='pow'&&strip(n.a).t==='sum'&&n.b.t==='num')return n.b.v*lets(n.a);return kids(n).reduce(function(s,k){return s+lets(k);},0);}
function strip(n){while(n.t==='grp'||n.t==='neg')n=n.a;return n;}
function inner(n){var c=0;(function go(k,top){if(k.t==='sum'&&!top)c++;if(k.t==='pow'&&strip(k.a).t==='sum'&&k.b.t==='num'){c+=k.b.v;strip(k.a).a.forEach(function(x){go(x,false);});return;}kids(k).forEach(function(x){go(x,false);});})(n,true);return c;}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b>1e-9){var r=a%b;a=b;b=r;}return a;}
function coef(n){n=strip(n);if(n.t==='num')return n.v;if(n.t==='mul')return coef(n.a)*coef(n.b);return 1;}
function common(n){var bad=0;walk(n,function(k){if(k.t!=='sum'||k===n)return;var g=0,ok=1;k.a.forEach(function(x){var c=coef(x);if(c!==Math.round(c))ok=0;g=gcd(g,c);});if(ok&&g>1)bad++;
  var L=null;k.a.forEach(function(x){var l=letters(x);L=L===null?l:L.filter(function(y){return l.indexOf(y)>=0;});});if(L&&L.length)bad++;});return bad;}
function surd(n){var m=0;walk(n,function(k){if(k.t==='sqrt'){var v=ev(k.a,{});if(v>m)m=v;}});return m;}
function same(a,b){return isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));}
var PTS=[.731,1.387,2.119,.543,1.871,2.677,.917,1.553,3.071,.389,2.341,1.249];
function env(L,k){var E={};L.forEach(function(l,i){var h=Math.sin((i+1)*12.9898+(k+1)*78.233)*43758.5453;h-=Math.floor(h);E[l]=.3+h*(k%3===0?2:k%3===1?5:9);});return E;}
function fixcase(n,L){walk(n,function(k){if(k.t==='let'&&L.indexOf(k.v)<0){var o=k.v===k.v.toLowerCase()?k.v.toUpperCase():k.v.toLowerCase();if(L.indexOf(o)>=0)k.v=o;}});}
var UNREAD='I cannot read that. Check how to enter the answer.';
function R(ok,msg){return {ok:!!ok,msg:msg||''};}
// one number: whole, decimal, fraction a/b or mixed number w a/b
/* year-bank units */
function markWords(s,key){
  const words=t=>String(t).trim().toLowerCase().replace(/[-‐‑–]/g,' ').replace(/\s+/g,' ')
  const expected=words(key)
  const ok=words(s)===expected||words(s)===expected.replace(/ and /g,' ')
  return {ok,msg:ok?'':'Check the spelling and the order of the number words.'}
}
function stripUnit(text, post) {
  const match = text.match(/\s*(%|°\s*[CF]?|[a-zA-Z][a-zA-Z/ ]*(?:\^?[23])?)$/i);
  if (!match) return text;

  function unit(value) {
    const raw = value.trim().replace(/\s+/g, " ").replace(/\^([23])$/, "$1");
    if (/^°\s*[cf]$/i.test(raw)) return raw.replace(/\s/g, "").toUpperCase();
    const names = {
      degree: "°", degrees: "°", min: "minutes", mins: "minutes", hr: "hours",
      hrs: "hours", sec: "seconds", secs: "seconds", l: "litres",
      millilitres: "ml", metres: "m", centimetres: "cm", kilometres: "km",
      grams: "g", kilograms: "kg", "square centimetres": "cm2",
      "cubic centimetres": "cm3", "square metres": "m2", "cubic metres": "m3",
    };
    return Object.hasOwn(names, raw) ? names[raw] : raw;
  }

  const typed = unit(match[1]);
  const expected = unit(post || "");
  if (typed === expected || (typed.length > 2 && typed + "s" === expected)) {
    return text.slice(0, match.index);
  }
  return text;
}
function number(s,post,pre){
  s=norm(s);
  const assignment = s.match(/^([a-zA-Z])\s*=\s*/);
  if (assignment) {
    const label = (pre || "").match(/([a-zA-Z])=/);
    if (label && label[1] !== assignment[1]) return null;
    s=s.slice(assignment[0].length);
  }
  const cash = /^(-?)\s*(AED|Dhs?|CHF|SAR|[ASC]?\$|[£€])\s*/i;
  const money = s.match(cash);
  if (money) {
    const currency = money[2].toUpperCase().replace(/^DHS?$/, "AED");
    if ((pre || "").trim() !== currency) return null;
    s=money[1]+s.slice(money[0].length);
  } else if (pre && /^(AED|CHF|SAR)$/.test(pre.trim())) {
    s=s.replace(new RegExp("\\s*"+pre.trim()+"$","i"), "");
  }
  s=stripUnit(s, norm(post || "")).replace(/(\d)\s(?=\d{3}(\D|$))/g,'$1').trim();
  var m;if(m=/^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))return +m[4]?{v:(m[1]?-1:1)*(+m[2]+m[3]/m[4]),k:'mixed',n:+m[3],d:+m[4],w:+m[2]}:null;
  if(m=/^\(?(-?)\s*(\d+)\)?\s*\/\s*(-?)(\d+)$/.exec(s))return +m[4]?{v:(m[1]?-1:1)*(m[3]?-1:1)*m[2]/m[4],k:'frac',n:+m[2],d:+m[4]}:null;
  if(/^[-+]?\s*(\d+\.?\d*|\.\d+)$/.test(s)){s=s.replace(/\s|\+/g,'');return {v:parseFloat(s),k:s.indexOf('.')<0?'int':'dec',dp:(s.split('.')[1]||'').length};}return null;}
function num(s,a,o,post,pre){o=o||{};var x=number(s,post,pre),y=number(a);if(!x)return R(0,UNREAD);
  if(!same(x.v,y.v)&&!(o.tol&&Math.abs(x.v-y.v)<=o.tol+1e-9)){if(o.r&&Math.abs(x.v-y.v)<=1.01*Math.pow(10,-(y.dp||0)))return R(0,'Nearly. Check your rounding.');
    if(o.r&&Math.abs(x.v-y.v)<Math.abs(y.v)*.006)return R(0,'Nearly. Check your rounding.');if(same(x.v,-y.v)&&y.v)return R(0,'Not quite. Check the sign.');return R(0,'Not quite. Try again.');}
  if(o.z&&x.dp!==y.dp)return R(0,'Right value, but check how many figures the answer needs to show.');
  if(o.d3&&!/^\d{3}(\.\d+)?\D*$/.test(norm(s)))return R(0,'Right angle. Now write the bearing with 3 figures.');
  if((o.f==='dec'||o.dp)&&(x.k==='frac'||x.k==='mixed'))return R(0,'Right value. Now write it as a decimal.');if(o.dp&&(x.dp||0)!==o.dp)return R(0,'Right value. Now write it with '+o.dp+' decimal place'+(o.dp>1?'s':'')+'.');if(o.f==='fr'&&x.k==='dec')return R(0,'Right value. Now write it as a fraction.');
  if(o.f==='frac'||o.f==='mixed'||o.f==='top'){if(x.k==='dec')return R(0,'Right value. Now write it as a fraction.');if(x.n&&gcd(x.n,x.d)>1)return R(0,'Right value, but the fraction is not in its simplest form.');
    if(o.f==='mixed'&&x.k==='frac'&&x.n>x.d)return R(0,'Right value. Now write it as a mixed number.');if(o.f==='top'&&x.k==='mixed')return R(0,'Right value. Now write it as one fraction.');
    if(x.k==='mixed'&&x.n>=x.d)return R(0,'Right value, but the fraction part must be less than 1.');}
  return R(1);}
function many(s){s=String(s);if(!/,\s/.test(s))s=s.replace(/,/g,' , ');return norm(s).replace(/[{}()]/g,'').split(/\s*(?:,|;|\band\b|\bor\b)\s*/).filter(function(x){return x!=='';});}
function list(s,a,o){s=String(s).replace(/[£$€]/g,'');var r=list1(s,a,o);if(!r.ok&&/,/.test(s)&&/,\s/.test(s)){var q=list1(String(s).replace(/,\s*/g,' , '),a,o);if(q.ok)return q;}return r;}
function list1(s,a,o){
  const keys=many(a);
  const x=many(s).map((token,i)=>{
    const pct=keys[i]?.endsWith('%');
    if (token.endsWith('%') !== pct) return null;
    return number(token, pct ? '%' : '');
  });
  const y=keys.map(token=>number(token, '%'));
  if (!x.length || x.some(k=>!k)) return R(0,UNREAD);
  if(o&&o.u){var c=function(p,q){return p.v-q.v;};x.sort(c);y.sort(c);}
  if(x.length<y.length){if(x.every(function(p){return y.some(function(q){return same(p.v,q.v);});}))return R(0,'So far so good, but there is more to find.');}
  return x.length===y.length&&x.every(function(p,i){return same(p.v,y[i].v)||(o&&o.tol&&Math.abs(p.v-y[i].v)<=o.tol+1e-9);})?R(1):R(0,'Not quite. Try again.');}
function coord(s,a){var x=many(s).map(function(z){return number(z);}),y=many(a).map(function(z){return number(z);});if(x.length!==2||!x[0]||!x[1])return R(0,UNREAD);if(same(x[0].v,y[0].v)&&same(x[1].v,y[1].v))return R(1);
  return same(x[0].v,y[1].v)&&same(x[1].v,y[0].v)?R(0,'Check the order of the two numbers.'):R(0,'Not quite. Try again.');}
function ratio(s,a,o){var f=function(z){return norm(z).split(/\s*(?::|\bto\b)\s*/).map(function(z){return number(z);});},x=f(s),y=f(a);if(x.length<2||x.some(function(k){return !k;}))return R(0,UNREAD);if(x.length!==y.length)return R(0,'Not quite. Try again.');
  if(x.every(function(p,i){return same(p.v,y[i].v);}))return R(1);return x.every(function(p,i){return same(p.v*y[0].v,y[i].v*x[0].v);})?R(o&&o.any&&x[0].v,'That ratio is equal, but it is not in the form asked for.'):R(0,'Not quite. Try again.');}
function clock(s){var m=/^(\d{1,2})\s*[:.h]?\s*(\d{2})?\s*(am|pm|a\.m\.?|p\.m\.?)?$/i.exec(norm(s));if(!m&&/^noon|midday$/i.test(s))return {h:12,m:0,p:'p'};if(!m)return null;var q=/^\d{4}$/.test(norm(s));var h=+m[1],n=+(m[2]||0);if(h>24||n>59)return null;return {h:h,m:n,p:m[3]?m[3][0].toLowerCase():'',q:q};}
function h24(c){return (c.p==='p'&&c.h<12?c.h+12:c.p==='a'&&c.h===12?0:c.h)*60+c.m;}
function time(s,a){var x=clock(s),y=clock(a);if(!x)return R(0,UNREAD);if(x.p&&(x.h>12||x.h<1))return R(0,'With am or pm, the hour goes from 1 to 12.');if(h24(x)===h24(y)){if(y.p&&!x.p)return R(0,'Right time. Now write it with am or pm.');if(!y.p&&x.p)return R(0,'Right time. Now write it with the 24-hour clock.');return R(1);}if(!x.p&&x.h%12===y.h%12&&x.m===y.m)return R(0,'Check morning or afternoon: use am or pm, or the 24-hour clock.');return R(0,'Not quite. Try again.');}
function nocash(s){return String(s).replace(/AED|CHF|SAR|[ASC]?\$|[\u00a3\u20ac]/g,'');}
function expr(s,a,o){s=nocash(s);var y=parse(a),L=letters(y),noX=L.indexOf('x')<0&&L.indexOf('X')<0,t=noX&&L.length?norm(s).replace(/([\d)])\s*[xX]\s*(?=[\d(])|(\S) [xX] (?=\S)/g,'$1$2*'):s,x=parse(t,noX&&!L.length);if(!x)return R(0,UNREAD);fixcase(x,L);
  var M=letters(x);if(M.some(function(l){return L.indexOf(l)<0;}))return R(0,L.length?'Use only the letters in the question.':UNREAD);
  for(var k=0,c=0;k<60&&c<6;k++){var E=env(L,k),p=ev(x,E),q=ev(y,E);if(!isFinite(q))continue;c++;if(!same(p,q))return R(0,'Not quite. Try again.');}if(!c)return R(0,UNREAD);if(o&&o.any)return R(1);
  var has=function(n,t){var c=0;walk(n,function(k){if(t(k))c=1;});return c;},root=function(k){return k.t==='sqrt'||k.t==='cbrt';},isPi=function(k){return k.t==='pi';};
  if(has(y,isPi)&&!has(x,isPi))return R(0,'Right value. Now write it with π.');if(has(y,root)&&!has(x,root)&&!L.length)return R(0,'Right value. Now write it with a root.');
  if(!has(y,function(k){return k.t==='div'&&has(k.b,root);})&&has(x,function(k){return k.t==='div'&&has(k.b,root);}))return R(0,'Right value. Now write it without a root on the bottom.');
  if(!L.length&&/^\d(\.\d+)?\*10\^/.test(a.replace(/\s/g,''))){if(!/^\d(\.\d+)?\*10\^\(?-?\d+\)?$/.test(norm(s).replace(/\s/g,'').replace(/x/gi,'*'))||/^0/.test(norm(s)))return R(0,'Right value. Now write it in standard form.');return R(1);}
  if(!L.length&&/\^/.test(a)&&!/sqrt|pi/.test(a)&&!/\^/.test(norm(s)))return R(0,'Right value. Now write it with powers.');
  if(L.length&&a.indexOf('*')<0&&norm(t).indexOf('*')>=0)return R(0,'That is equal. Now write it without a multiplication sign.');
  var np=function(n){var c=0;walk(n,function(k){if(k.t==='pow'&&ev(k.b,{})<0)c=1;});return c;};if(L.length&&np(x)>np(y))return R(0,'That is equal. Now write it without negative powers.');
  var sx=strip(x).t==='sum',sy=strip(y).t==='sum';
  var dec=0;walk(y,function(k){if(k.t==='num'&&k.v!==Math.round(k.v))dec=1;});if(size(x)>size(y)+dec||lets(x)>lets(y)||inner(x)!==inner(y)||(sx!==sy)||common(x)>common(y)||surd(x)>surd(y)+1e-9)return R(0,'That is equal, but it is not finished or not in the form asked for.');return R(1);}
function sides(s,xm){var p=norm(s).split('=');if(p.length!==2)return null;var l=parse(p[0],xm),r=parse(p[1],xm);return l&&r?[l,r]:null;}
function eqn(s,a,o){o=o||{};s=nocash(s);if(/\u00b1/.test(s))return R(0,UNREAD);var y=sides(a),L=letters({t:'sum',a:y}),x=sides(s,L.indexOf('x')<0&&L.indexOf('X')<0);if(!x)return R(0,'Enter an equation with an = sign.');x.forEach(function(k){fixcase(k,L);});
  if(letters({t:'sum',a:x}).some(function(l){return L.indexOf(l)<0;}))return R(0,'Use only the letters in the question.');
  var one=function(p){return p.some(function(u,i){return u.t==='let'&&strip(p[1-i]).t==='num';});};if(one(x)&&!one(y))return R(0,'That looks like the solution. Enter the equation.');
  if(o.int){var bad=0;x.forEach(function(u){walk(u,function(k){if(k.t==='div'||(k.t==='num'&&k.v!==Math.round(k.v)))bad=1;});});}var c=null;for(var k=0,cnt=0;k<60&&cnt<7;k++){var E=env(L,k),p=ev(x[0],E)-ev(x[1],E),q=ev(y[0],E)-ev(y[1],E);if(!isFinite(q))continue;cnt++;if(!isFinite(p))return R(0,'Not quite. Try again.');if(Math.abs(q)<1e-9)continue;var z=p/q;if(c===null)c=z;else if(Math.abs(z-c)>1e-7*Math.max(1,Math.abs(c)))c=0;if(!c||Math.abs(c)<1e-9)break;}
  if(!c||Math.abs(c)<1e-9){var sub=strip(y[0]).t==='let'&&letters(y[1]).indexOf(y[0].v)<0;if(sub){var i0=x[0].t==='let'&&x[0].v===y[0].v?1:x[1].t==='let'&&x[1].v===y[0].v?0:-1;if(i0>=0){for(var ok=1,fin=0,j=0;j<60;j++){var F=env(L,j);if(!isFinite(ev(y[1],F)))continue;fin++;if(!same(ev(x[i0],F),ev(y[1],F)))ok=0;}if(ok&&fin>2)return R(1);}}return R(0,'Not quite. Try again.');}
  if(bad)return R(0,'That is equal. Now write it with whole numbers only.');if(o.any)return R(1);
  if(y.every(function(u){return u.t!=='let';})&&x.some(function(u){return u.t==='let';})&&(o.form||L.length===1))return R(0,'That is equal, but it is not in the form asked for.');
  if(y[0].t==='let'&&letters(y[1]).indexOf(y[0].v)<0){var i=x[0].t==='let'&&x[0].v===y[0].v?1:x[1].t==='let'&&x[1].v===y[0].v?0:-1;if(i<0)return R(0,'That is equal, but write it as '+y[0].v+' = ...');if(size(x[i])>size(y[1])+1||inner(x[i])>inner(y[1])+1)return R(0,'That is equal, but it is not finished.');}
  return R(1);}
function ineq1(s){s=norm(s).replace(/(\d)\s+(?=\d+\s*\/\s*\d)/g,'$1_').replace(/\s/g,'').replace(/_/g,' ');var p=s.split(/(<=|>=|<|>)/),n=p.map(function(k,i){return i%2?k:/^[a-zA-Z]$/.test(k)?'v':number(k);});var f=function(op){return op[1]==='=';};
  if(n.length===3){if(!n[0]||!n[2]||(n[0]==='v')===(n[2]==='v'))return null;var op=n[1],v=n[0]==='v'?n[2].v:n[0].v,lt=op[0]==='<';if(n[0]!=='v')lt=!lt;return lt?[-1e99,false,v,f(op)]:[v,f(op),1e99,false];}
  if(n.length===5&&n[2]==='v'&&n[0]&&n[4]&&n[1][0]===n[3][0]){return n[1][0]==='<'?[n[0].v,f(n[1]),n[4].v,f(n[3])]:[n[4].v,f(n[3]),n[0].v,f(n[1])];}return null;}
/* year-bank inequalities */
function ineq(s,a){
  // The key describes one interval or a union of intervals. Never silently
  // reinterpret an intersection as a union, or discard the variable name.
  if (/\band\b/i.test(s)) return R(0, 'Check whether both conditions must hold at once.');
  s=s.replace(/\bor\b/gi,'or');
  const variable=a.match(/[A-Za-z]/)[0];
  const variables=s.replace(/\bor\b/g,' ').match(/[A-Za-z]/g) || [];
  if (variables.some(v=>v!==variable)) return R(0,'Use the letter '+variable+' from the question.');
  var g=function(z){return z.split(/\s*(?:,|\bor\b|\band\b)\s*/).map(ineq1).sort(function(p,q){return (p?p[0]:0)-(q?q[0]:0);});},x=g(s),y=g(a);if(x.some(function(k){return !k;}))return R(0,UNREAD);
  if(x.length!==y.length)return R(0,'Not quite. Try again.');var val=1,inc=1;x.forEach(function(p,i){var q=y[i];if(!same(p[0],q[0])||!same(p[2],q[2]))val=0;if(p[1]!==q[1]||p[3]!==q[3])inc=0;});return val&&inc?R(1):val?R(0,'Nearly. Think about whether the end number is included.'):R(0,'Not quite. Try again.');}
function powers(s){var n=parse(s,true);if(!n)return null;var o=[];(function go(k){if(k.t==='mul'){go(k.a);go(k.b);return;}if(k.t==='grp'){go(k.a);return;}if(k.t==='pow')o.push([ev(k.a,{}),ev(k.b,{})]);else o.push([ev(k,{}),1]);})(n);return o.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});}
function pow(s,a){var x=powers(s),y=powers(a);if(!x)return R(0,UNREAD);if(x.length===y.length&&x.every(function(p,i){return same(p[0],y[i][0])&&same(p[1],y[i][1]);}))return R(1);var v=function(z){return z.reduce(function(t,p){return t+p[1]*Math.log(Math.abs(p[0]));},0);};return Math.abs(v(x)-v(y))<1e-9?R(0,'That is equal, but it is not in the form asked for.'):R(0,'Not quite. Try again.');}
var K={words:markWords,num:num,list:list,coord:coord,ratio:ratio,time:time,expr:expr,eqn:eqn,ineq:ineq,pow:pow};
// picture of what was typed, as LaTeX
function tex(n){switch(n.t){case 'num':return n.s;case 'pi':return '\\pi ';case 'let':return n.v;case 'neg':return '-'+(n.a.t==='sum'?'('+tex(n.a)+')':tex(n.a));case 'grp':return tex(n.a);case 'cbrt':return '\\sqrt[3]{'+tex(n.a)+'}';case 'sqrt':return '\\sqrt{'+tex(n.a)+'}';
  case 'sum':return n.a.map(function(k,i){var t=tex(k);return i&&t[0]!=='-'?'+'+t:t;}).join('');case 'div':return '\\dfrac{'+tex(n.a)+'}{'+tex(n.b)+'}';
  case 'mul':var w=function(k){var q=k.t==='grp'&&(k.a.t==='neg')?k:k;return q.t==='sum'||q.t==='neg'||(q.t==='grp'&&q.a.t==='neg')?'('+tex(q)+')':tex(q);},l=w(n.a),r=w(n.b);return l+(/^[\d.]/.test(r)?'\\times ':'')+r;
  case 'pow':return (n.a.t==='num'||n.a.t==='let'?tex(n.a):'('+tex(n.a)+')')+'^{'+tex(n.b)+'}';}}
function show(kind,s,a){s=norm(s);var m;if(kind==='num'){var x=number(s);if(!x)return '';if(x.k==='mixed')return (x.v<0?'-':'')+x.w+'\\dfrac{'+x.n+'}{'+x.d+'}';if(x.k==='frac')return (x.v<0?'-':'')+'\\dfrac{'+x.n+'}{'+x.d+'}';return '';}
  if(kind==='expr'||kind==='pow'){var xm=kind==='pow'||(a&&!/x/i.test(a)),p=parse(s,xm);return p?tex(p):'';}
  if(kind==='eqn'){var q=sides(s,a&&!/x/i.test(a));return q?tex(q[0])+'='+tex(q[1]):'';}
  if(kind==='ineq'){var z=s.replace(/<=/g,'\\le ').replace(/>=/g,'\\ge ').replace(/</g,'\\lt ').replace(/>/g,'\\gt ').replace(/\bor\b/g,'\\text{ or }');return z;}return '';}
return {mark:function(kind,s,a,o,post,pre){if(!String(s).trim())return R(0,'Type your answer first.');return K[kind](s,a,o||{},post,pre);},show:show,parse:parse};
})();

