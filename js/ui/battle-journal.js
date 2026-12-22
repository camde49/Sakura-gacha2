/* =====================================================================
   JOURNAL DE COMBAT : historique des actions en direct + statistiques.
   Chargé à la fin de postLogin : ses enveloppes passent par-dessus celles des personnages.
   Ne change AUCUNE mécanique : on observe hit / doAct / rb, le texte de B.log et les PV.
   · hit      : qui frappe qui, dégâts, bouclier, critique, esquive
   · PV       : tout ce qui ne passe pas par hit (soins, brûlures, renvois…)
   · window.SGJ : données (B.jr) réutilisées par l'écran de fin (battle-result.js)
   ===================================================================== */
(function(){
"use strict";
if(window.SGJ||typeof hit!="function"||typeof doAct!="function"||typeof rb!="function"||typeof btHTML!="function")return;

const MAX=800,cur=()=>typeof B!="undefined"&&B&&B.P&&B.E?B:null;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let ctx=null,depth=0,filter="all",open=false;

function data(b){
 return b.jr||(b.jr={list:[],units:[],map:new WeakMap(),keys:{},seen:0,n:0})}
/* fiche de statistiques d'une unité (retrouvée par objet, sinon par place : en ligne, l'invité reçoit des copies) */
function rec(b,u){
 const J=data(b);let r=J.map.get(u);if(r){r.u=u;return r}
 const side=u.side=="e"?"e":"p",i=(side=="p"?b.P:b.E).indexOf(u),key=i<0?null:side+i+u.n;
 r=key&&J.keys[key];
 if(!r){r={u,side,hp:u.hp,mh:u.mh,dmg:0,taken:0,heal:0,kills:0,crit:0,dodge:0,shield:0,best:0,by:null};J.units.push(r);if(key)J.keys[key]=r}
 r.u=u;J.map.set(u,r);return r}
function add(b,k,t,side){
 const J=data(b);t=t.replace(/<[^>]*>/g,"").replace(/ {2,}/g," ").trim();J.list.push({k,t,side:side||"",i:++J.n});if(J.list.length>MAX)J.list.shift()}
const kindOf=s=>/^— Tour/.test(s)?"turn":/K\.O\.|revient à la vie/.test(s)?"ko":/ → /.test(s)?"act":/💚|soigné|récupère/.test(s)?"heal":"fx";
/* recopie les nouvelles lignes écrites par le jeu */
function flushLog(b,max){
 const J=data(b),L=b.log||[];if(J.seen>L.length)J.seen=L.length;
 for(const end=Math.min(L.length,max==null?L.length:J.seen+max);J.seen<end;J.seen++){const s=String(L[J.seen]);add(b,kindOf(s),s)}}
const who=u=>(u.e?u.e+" ":"")+u.n+(u.side=="e"?" (adv.)":"");
function died(b,r){
 if(r.u.hp>0||r.out)return;r.out=1;if(r.by&&r.by.side!=r.side)r.by.kills++}   /* la ligne « est K.O. » vient du jeu */
/* compare les PV de tout le monde avec la dernière lecture */
function scan(b,src){
 for(const u of[...b.P,...b.E]){
  const r=rec(b,u),was=Math.max(0,r.hp),now=Math.max(0,u.hp),sameMax=r.mh==u.mh;
  r.hp=u.hp;r.mh=u.mh;
  if(now>0)r.out=0;
  if(now==was)continue;
  if(!sameMax&&now>0&&was>0)continue;   /* transformation : PV max modifiés, ce n'est ni un soin ni un coup */
  if(now>was){const n=now-was;
   if(was==0)add(b,"ko",`✨ ${who(u)} revient au combat (${now} PV)`,r.side);
   else{if(src&&rec(b,src).side==r.side)rec(b,src).heal+=n;else r.heal+=n;add(b,"heal",`💚 ${who(u)} récupère ${n} PV`,r.side)}}
  else{const n=was-now;r.taken+=n;
   const a=src&&rec(b,src);if(a&&a.side!=r.side){a.dmg+=n;r.by=a}
   add(b,"dmg",`🩸 ${who(u)} perd ${n} PV`,r.side);died(b,r)}}}
function sync(){
 const b=cur();if(!b||ctx||depth)return;
 try{flushLog(b);scan(b,null);paint()}catch(e){console.error("[journal]",e)}}

const _hit=hit;
hit=function(a,d,mv){
 const b=cur();if(!b||!a||!d)return _hit.apply(this,arguments);
 let pre=null;
 try{if(!ctx&&!depth){flushLog(b)}if(!depth)scan(b,ctx&&ctx.u);pre={hp:Math.max(0,d.hp),shd:d.shd||0,log:b.log.length}}catch(e){console.error("[journal]",e)}
 depth++;let res;
 try{res=_hit.apply(this,arguments)}finally{depth--}
 if(!pre)return res;
 try{
  const A=rec(b,a),D=rec(b,d),n=Math.max(0,pre.hp-Math.max(0,d.hp)),ab=Math.max(0,Math.round(pre.shd-(d.shd||0))),dg=hit.dg&&!n&&!ab,cr=hit.crit&&(n||ab);
  A.dmg+=n;D.taken+=n;D.shield+=ab;D.hp=d.hp;D.mh=d.mh;if(n){D.by=A;A.best=Math.max(A.best,n)}
  let t,k="dmg";
  if(dg){D.dodge++;k="dodge";t=`💨 ${who(d)} esquive l’attaque de ${who(a)}`}
  else{if(cr)A.crit++;
   t=n||ab?`${cr?"💥":"⚔️"} ${who(a)} inflige ${n} dégâts à ${who(d)}${cr?" (critique)":""}${ab?` · 🛡️ ${ab} absorbés`:""}`:`🛡️ ${who(d)} ne subit aucun dégât de ${who(a)}`}
  const put=()=>{add(b,k,t,A.side);died(b,D)};
  if(ctx)ctx.later.push(put);else{flushLog(b);put();paint()}
 }catch(e){console.error("[journal]",e)}
 return res};

const _doAct=doAct;
doAct=function(u,k,t){
 const b=cur();if(!b||ctx)return _doAct.apply(this,arguments);
 sync();ctx={u,later:[]};
 try{return _doAct.apply(this,arguments)}
 finally{const c=ctx;ctx=null;
  /* ordre : l'annonce de l'attaque, le détail cible par cible, puis le reste (K.O., passifs…) */
  try{flushLog(b,1);c.later.forEach(f=>f());scan(b,u);flushLog(b);paint()}catch(e){console.error("[journal]",e)}}};

const _rb=rb;
rb=function(){sync();return _rb.apply(this,arguments)};
setInterval(sync,500);

/* ---------- affichage ---------- */
const FILTERS=[["all","Tout"],["dmg","Dégâts"],["heal","Soins"],["ko","K.O."]];
const match=(e,f)=>f=="all"||e.k=="turn"||(f=="dmg"?e.k=="dmg"||e.k=="dodge":e.k==f);
const line=e=>e.k=="turn"?`<div class="jrt">${esc(e.t.replace(/—/g,"").trim())}</div>`:`<div class="jrl k-${e.k} s-${e.side}">${esc(e.t)}</div>`;
function listHTML(b,f){
 const L=(b&&b.jr?b.jr.list:[]).filter(e=>match(e,f||"all"));
 return L.length?L.map(line).join(""):`<p class="jre">Rien à afficher pour l’instant.</p>`}
const chips=(f,fn)=>`<div class="jrf">${FILTERS.map(([id,n])=>`<button class="${f==id?"on":""}" onclick="${fn}('${id}')">${n}</button>`).join("")}</div>`;
const lastLine=b=>{const L=b&&b.jr?b.jr.list:[];for(let i=L.length-1;i>=0;i--)if(L[i].k!="turn")return L[i].t;return"Le combat commence…"};

let shown="";
function close(){open=false;shown="";const o=document.getElementById("jrp");if(o)o.remove()}
function paint(){
 const b=cur(),bar=document.querySelector(".jrbar span");
 if(!b){close();return}
 if(bar){const t=lastLine(b);if(bar.textContent!=t)bar.textContent=t}
 const o=document.getElementById("jrp");if(!o)return;
 const key=(b.jr?b.jr.n:0)+"|"+filter;if(key==shown)return;
 const box=o.querySelector(".jrb"),end=!shown||box.scrollHeight-box.scrollTop-box.clientHeight<40;
 shown=key;box.innerHTML=listHTML(b,filter);if(end)box.scrollTop=box.scrollHeight}
function show(){
 close();open=true;
 const o=document.createElement("div");o.id="jrp";
 o.innerHTML=`<div class="jrh"><b>📜 Journal du combat</b><button onclick="SGJ.close()" aria-label="Fermer">✕</button></div>${chips(filter,"SGJ.filter")}<div class="jrb"></div>`;
 document.body.appendChild(o);paint()}

const _bt=btHTML;
btHTML=function(){
 let h=_bt.apply(this,arguments);
 try{const b=cur();
  if(!b)close();
  else if(typeof h=="string")h=h.replace('<div class="cb-main">',`<button class="jrbar" onclick="SGJ.toggle()"><i>📜</i><span>${esc(lastLine(b))}</span><em>Journal ▸</em></button><div class="cb-main">`)}
 catch(e){console.error("[journal]",e)}
 return h};

window.SGJ={sync,listHTML,chips,close,
 stats:b=>b&&b.jr?b.jr.units:[],
 toggle:()=>open?close():show(),
 filter:f=>{filter=f;show()}};

const css=document.createElement("style");css.textContent=`
.jrbar{display:flex;align-items:center;gap:8px;width:100%;margin:4px 0;padding:7px 10px;border-radius:12px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:12px;text-align:left;grid-column:1/-1}
.jrbar i,.jrbar em{flex:none;font-style:normal}
.jrbar em{font-weight:800;color:#ffd34a}
.jrbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:500}
#jrp{position:fixed;left:0;right:0;bottom:0;height:48vh;z-index:31;display:flex;flex-direction:column;gap:6px;padding:10px 10px calc(10px + env(safe-area-inset-bottom));box-sizing:border-box;color:#fff;background:rgba(22,13,48,.97);border-top:2px solid #ffd34a;border-radius:18px 18px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.55)}
@media (min-width:900px){#jrp{left:auto;top:0;height:auto;width:360px;border-radius:0;border-top:0;border-left:2px solid #ffd34a}}
.jrh{display:flex;justify-content:space-between;align-items:center}
.jrh button{width:32px;height:32px;padding:0;border-radius:10px;background:rgba(255,255,255,.15);color:#fff}
.jrf{display:flex;gap:5px}
.jrf button{flex:1;padding:6px 4px;font-size:12px;border-radius:99px;background:rgba(255,255,255,.1);color:#fff}
.jrf button.on{background:#ffd34a;color:#2a1b4a;font-weight:800}
.jrb{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.jrl{flex:none;padding:6px 9px;border-radius:9px;font-size:12px;line-height:1.4;background:rgba(255,255,255,.07);border-left:3px solid #8a7bb8;text-align:left}
.jrl.k-dmg{border-left-color:#ff6b6b}.jrl.k-dmg.s-p{border-left-color:#5ab8ff}
.jrl.k-heal{border-left-color:#4cd964}.jrl.k-dodge{border-left-color:#9be7ff;font-style:italic}
.jrl.k-ko{border-left-color:#ffd34a;background:rgba(255,211,74,.16);font-weight:700}
.jrl.k-act{background:rgba(183,140,255,.18);border-left-color:#b78cff}
.jrt{flex:none;align-self:center;margin:4px 0;padding:2px 12px;border-radius:99px;font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.14)}
.jre{margin:auto;font-size:12.5px;opacity:.7}
`;
document.head.appendChild(css);
})();
