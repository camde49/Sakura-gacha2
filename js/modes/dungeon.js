/* =====================================================================
   DOUBLE DONJON — mode roguelike « Solo Leveling » (chargé en dernier, voir accounts.js)
   Nouveau sous-onglet « 🌀 Donjon » dans Combat. 20 salles générées au hasard à chaque partie,
   équipe de 4 tirée de ta collection, bénédictions, objets, événements, marchand, boss.
   Le moteur de combat (game.js / frieren.js / solo.js) n'est PAS modifié : on le prolonge par des
   enveloppes ciblées. Les vues et wrappers d’interface sont dans dungeon-ui.js.
   Les données (boss, bénédictions, objets, réglages) sont dans dungeon-data.js ; le style dans dungeon.css.
   Sauvegarde : S.dj (dans la sauvegarde normale du compte) · partie en cours : S.dj.run
   ===================================================================== */
(function(){
"use strict";
const D=window.DJ;
try{
 if(!D||typeof S=="undefined"||typeof mkU!="function"||typeof scU!="function"||typeof hit!="function"||typeof ko!="function"||
  typeof kzInit!="function"||typeof kzTick!="function"||typeof btHTML!="function"||typeof btSub!="function"||typeof render!="function"){
  console.error("[donjon] moteur de combat introuvable : mode désactivé");return}
}catch(e){console.error("[donjon]",e);return}
const {CFG,DIFFS,diffOf,BOSSES,BL,BW,RARN,ITM,UPG,SHOP,EXTRA,NOMOB}=D;
const RAR=["N","R","SR","SSR","UR","LR"];
const RT={combat:{n:"Combat",ic:"⚔️",c:"#4da3ff"},elite:{n:"Élite",ic:"💀",c:"#ff5ad1"},mini:{n:"Mini-boss",ic:"👹",c:"#ff9a3c"},
 treasure:{n:"Trésor",ic:"💰",c:"#ffcf4a"},event:{n:"Événement",ic:"❓",c:"#a06bff"},rest:{n:"Repos",ic:"🔥",c:"#4cd964"},
 shop:{n:"Marchand",ic:"🛒",c:"#2ff3e0"},boss:{n:"Boss",ic:"👑",c:"#ff3d6f"},special:{n:"Événement spécial",ic:"🌀",c:"#b05aff"}};
const FIGHT=new Set(["combat","elite","mini","boss"]);

/* ---------- Petits outils ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mul32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pickOf=(a,rng)=>a[(rng||Math.random)()*a.length|0];
const wpick=(o,rng)=>{let s=0;for(const k in o)s+=o[k];let x=(rng||Math.random)()*s;for(const k in o){x-=o[k];if(x<0)return k}return Object.keys(o)[0]};
const shuf=(a,rng)=>a.map(x=>[(rng||Math.random)(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const cardOf=n=>POOL.find(c=>c.n==n)||EXTRA[n]||null;
const guard=(f,fb)=>{try{return f()}catch(e){console.error("[donjon]",e);return fb}};
const sv=()=>{try{save()}catch(e){}};
const rr=()=>{try{rb()}catch(e){try{render()}catch(x){}}};
const say=t=>{V.msg=t};

/* ---------- Sauvegarde ---------- */
const V={tab:"hub",slot:null,q:"",rf:"all",msg:"",tp:null,rules:0};
function dS(){
 const d=S.dj=(S.dj&&typeof S.dj=="object")?S.dj:{};
 if(!Array.isArray(d.team))d.team=[];
 d.team=[0,1,2,3].map(i=>d.team[i]||null);
 d.best=+d.best||0;d.wins=+d.wins||0;d.runs=+d.runs||0;d.med=+d.med||0;
 if(!d.fc||typeof d.fc!="object")d.fc={};if(!d.bk||typeof d.bk!="object")d.bk={};
 if(d.run===undefined)d.run=null;
 if(!DIFFS[d.diff])d.diff="norm";if(!d.df||typeof d.df!="object")d.df={};
 return d}
const run=()=>dS().run;
/* progression par difficulté : le normal garde les champs historiques (best, wins, fc) */
function prog(id){const d=dS();if(!DIFFS[id]||id=="norm")return d;
 const p=d.df[id]=d.df[id]||{};p.best=+p.best||0;p.wins=+p.wins||0;p.fc=p.fc||{};return p}
/* le difficile compte aussi pour les succès historiques (plafonné à la salle 20) */
function record(id,room,won){const p=prog(id),d=dS();p.best=Math.max(p.best,room);if(won)p.wins++;
 if(id=="hard"){d.best=Math.max(d.best,Math.min(room,CFG.rooms));if(won)d.wins++}}

/* =====================================================================
   BÉNÉDICTIONS : cumul des effets, tirage des propositions
   ===================================================================== */
function bfOf(r){
 const f={dmg:0,red:0,regen:0,hpp:0,spd:0,ultc:0,crit:0,critd:0,lr:0,vamp:0,pen:0,boss:0,thorn:0,bloodl:0,sh0:0,ult:0,start:0,rev:0,loot:0,
  coin:0,drop:0,open:0,exec:0,full:0,low:0,harv:0,raise:0};
 for(const id in r.bl){const b=BL[id];if(b)b.fx(f,r.bl[id])}
 f.dmg+=(r.xtra&&r.xtra.dmg)||0;
 f.red=clamp(f.red,-.5,.65);f.ultc=clamp(f.ultc,0,.6);f.pen=clamp(f.pen,0,.6);f.vamp=clamp(f.vamp,0,.5);f.crit=clamp(f.crit,0,.6);
 return f}
function rollBless(r,src,n,rng){
 const w=BW[src]||BW.norm,out=[],have=r.bl||{};
 const avail=Object.keys(BL).filter(id=>(have[id]||0)<BL[id].mx);
 for(let i=0;i<(n||3);i++){
  const pool=avail.filter(id=>!out.includes(id));if(!pool.length)break;
  let rar=wpick(w,rng),cand=pool.filter(id=>BL[id].r==rar);
  if(!cand.length)cand=pool.filter(id=>w[BL[id].r]>0);
  if(!cand.length)cand=pool;
  out.push(pickOf(cand,rng))}
 return out}
const giveBless=(r,id)=>{r.bl[id]=(r.bl[id]||0)+1};
const blTxt=(id,s)=>BL[id].d(s);

/* =====================================================================
   OBJETS
   ===================================================================== */
const invN=r=>Object.values(r.inv).reduce((a,b)=>a+b,0);
function addItem(r,id){
 const it=ITM[id];if(!it)return"";
 if((r.inv[id]||0)>=CFG.invCap||invN(r)>=CFG.invTotal){const g=Math.round(it.cost/2);r.coins+=g;return`Inventaire plein : ${it.ic} ${it.n} converti en +${g} 🪙`}
 r.inv[id]=(r.inv[id]||0)+1;return`+1 ${it.ic} ${it.n}`}
const rollItem=(rng,min)=>{const o={};for(const k in ITM)if(!min||ITM[k].w<=min)o[k]=ITM[k].w;return wpick(o,rng)};
const alive=r=>r.team.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);
const dead=r=>r.team.map((m,i)=>m.dead?i:-1).filter(i=>i>=0);
function healT(r,pc){alive(r).forEach(i=>{r.team[i].hp=Math.min(1,r.team[i].hp+pc)})}
function hurtT(r,pc){alive(r).forEach(i=>{r.team[i].hp=Math.max(.02,r.team[i].hp-pc)})}
function revive(r,i,pc){const m=r.team[i];if(!m)return;m.dead=0;m.hp=Math.max(m.hp,pc)}
/* retourne { ok, msg } */
function useItem(r,id,i){
 const it=ITM[id];if(!it||!(r.inv[id]>0))return{ok:0,msg:"Objet indisponible."};
 const m=r.team[i];let msg="";
 if(id=="potion"){if(!m||m.dead||m.hp>=1)return{ok:0,msg:"Inutile sur ce personnage."};m.hp=Math.min(1,m.hp+.3);msg=`${esc(m.n)} récupère 30 % de ses PV.`}
 else if(id=="potion_g"){if(!alive(r).some(k=>r.team[k].hp<1))return{ok:0,msg:"Toute l’équipe est en pleine forme."};healT(r,.15);msg="L’équipe récupère 15 % de ses PV."}
 else if(id=="pierre"){if(!m||!m.dead)return{ok:0,msg:"Il faut un personnage K.O."};revive(r,i,.3);msg=`${esc(m.n)} revient à la vie (30 % des PV).`}
 else if(id=="cristal"){if(!m||m.dead)return{ok:0,msg:"Choisis un personnage en vie."};m.cr=3;msg=`${esc(m.n)} : +30 % de dégâts pendant 3 combats.`}
 else if(id=="relique"){const l=rollBless(r,"norm",1);if(!l.length)return{ok:0,msg:"Toutes tes bénédictions sont au maximum."};giveBless(r,l[0]);msg=`Bénédiction obtenue : ${BL[l[0]].ic} ${BL[l[0]].n} (niv. ${r.bl[l[0]]}).`}
 else if(id=="ration"){if(!alive(r).some(k=>r.team[k].hp<1))return{ok:0,msg:"Toute l’équipe est en pleine forme."};healT(r,.3);msg="L’équipe récupère 30 % de ses PV."}
 else if(id=="elixir"){if(!m||m.dead||m.hp>=1)return{ok:0,msg:"Inutile sur ce personnage."};m.hp=1;msg=`${esc(m.n)} récupère tous ses PV.`}
 else if(id=="phenix"){if(!dead(r).length)return{ok:0,msg:"Personne n’est K.O."};dead(r).forEach(k=>revive(r,k,.25));msg="La plume s’embrase : les personnages K.O. se relèvent."}
 else if(it.buff){r.buff=r.buff||{};if(r.buff[it.buff.k])return{ok:0,msg:"Cet effet est déjà actif."};r.buff[it.buff.k]={v:it.buff.v,n:it.buff.n};msg=`${it.ic} ${it.n} activé : ${it.d}.`}
 r.inv[id]--;if(r.inv[id]<=0)delete r.inv[id];
 return{ok:1,msg}}

/* =====================================================================
   GÉNÉRATION DES SALLES ET DES COMBATS
   ===================================================================== */
const rngFor=(r,room,salt)=>mul32((r.seed|0)+room*977+(salt||0)*131);
/* Donjons de 10 ou 50 salles : on répète des tranches de 10 (mini-boss au milieu, boss au bout) */
function genBlocks(rng,N){
 const T=Array(N+1).fill(null),W=o=>wpick(o,rng);
 for(let b=0;b<N;b+=10){
  for(let i=1;i<=4;i++)T[b+i]=b==0?(i==1?"combat":W({combat:55,event:45})):W({combat:38,elite:30,event:20,treasure:12});
  T[b+5]=(b%20==10&&rng()<.35)?"special":"mini";
  for(let i=6;i<=9;i++)T[b+i]=b==0?W({combat:50,elite:18,treasure:20,event:12}):W({combat:36,elite:36,event:18,treasure:10});
  const s=shuf([6,7,8,9],rng);T[b+s[0]]="rest";T[b+s[1]]="shop";
  T[b+10]="boss"}
 if(N>10)T[N-1]="rest";
 return T}
function genRooms(rng,diff){
 const N=diffOf({diff}).rooms;if(N!=CFG.rooms)return genBlocks(rng,N);
 const T=Array(N+1).fill(null),W=o=>wpick(o,rng),cnt=(a,b,t)=>{let n=0;for(let i=a;i<=b;i++)if(T[i]==t)n++;return n};
 T[1]="combat";for(let i=2;i<=4;i++)T[i]=W({combat:55,event:45});
 T[5]="mini";
 for(let i=6;i<=9;i++)T[i]=W({combat:42,elite:26,treasure:22,event:10});
 let s=shuf([6,7,8,9],rng);T[s[0]]="rest";T[s[1]]="shop";if(!cnt(6,9,"elite"))T[s[2]]="elite";
 T[10]="boss";
 for(let i=11;i<=14;i++)T[i]=W({combat:36,elite:32,event:16,treasure:10,rest:3,shop:3});
 s=shuf([11,12,13,14],rng);T[s[0]]="elite";if(cnt(11,14,"elite")<2)T[s[1]]="elite";if(rng()<.5)T[s[2]]="rest";
 T[15]=rng()<.65?"mini":"special";
 for(let i=16;i<=18;i++)T[i]=W({combat:46,elite:36,event:8,treasure:6,rest:4});
 T[pickOf([16,17,18],rng)]="shop";
 T[19]="rest";T[20]="boss";
 return T}
function pickBosses(rng,diff){
 const o={},slots=diffOf({diff}).slots,used=new Set();
 for(const room in slots){const l=BOSSES.filter(b=>b.room==slots[room]),free=l.filter(b=>!used.has(b.id));
  if(l.length){o[room]=pickOf(free.length?free:l,rng).id;used.add(o[room])}}
 return o}
const roomPow=(room,c=DIFFS.norm)=>c.base+c.step*(room-1);
const RANK=(room,c=diffOf(run()))=>c.rank[room-1]||"S";
function compFor(r,room,type,rng){
 const cf=diffOf(r),base=cf.rar[Math.min(room,cf.rooms)-1]||0;
 let n=room<=2?1+(rng()<.5?1:0):room<=6?2+(rng()<.4?1:0):room<=11?3:3+(rng()<.5?1:0),vn="patrouille",k=1;
 if(type=="combat"){const v=rng();if(v<.2&&room>=3){vn="horde";n=Math.min(4,n+1);k=.85}else if(v<.34){vn="duel";n=Math.max(1,Math.min(2,n-1));k=1.35}}
 if(type=="elite"){n=clamp(n,2,4);vn="élite"}
 const list=[];
 for(let i=0;i<n;i++){
  const lead=type=="elite"&&i==0,x=rng();let ri=x<.6?base:x<.85?base-1:base+1;if(lead)ri=base+1;ri=clamp(ri,0,5);
  let pool=POOL.filter(c=>c.r==RAR[ri]&&!NOMOB.has(c.n));
  if(!pool.length)pool=POOL.filter(c=>!NOMOB.has(c.n)&&["N","R","SR","SSR","UR"].includes(c.r));
  list.push({c:pickOf(pool,rng).n,k:lead?CFG.eliteK:k,el:lead?1:0})}
 return{vn,list}}
function mkBossUnit(spec,m,leader){
 const card=cardOf(spec.c);if(!card)return null;
 const u=scU(mkU(card,"e",0),m*(spec.k||1));
 if(leader)u.boss=1;
 if(spec.mv)for(const k in spec.mv)if(u.mv[k])Object.assign(u.mv[k],spec.mv[k]);
 u.dm=(spec.mech||[]).map(x=>({...x,n:0}));
 u.dm.forEach(x=>{const p="dj"+x.t;if(PS[p]&&!u.ps.includes(p))u.ps.push(p)});
 return u}
function buildEnemies(r,c){
 const room=r.room,m0=roomPow(room,diffOf(r)),E=[];
 if(c.bossId){
  const bs=BOSSES.find(x=>x.id==c.bossId);if(!bs)return null;
  const m=m0*(bs.pm||1);
  bs.team.forEach((sp,i)=>{const u=mkBossUnit(sp,m,i==0);if(u)E.push(u)});
  return{E,m,bs}}
 c.comp.list.forEach(sp=>{const card=cardOf(sp.c);if(!card)return;const u=scU(mkU(card,"e",0),m0*sp.k);if(sp.el){u.elite=1;u.boss=0}E.push(u)});
 return{E,m:m0,bs:null}}
function mkPlayers(r,bf){
 const P=[];
 r.team.forEach((m,i)=>{
  if(m.dead)return;const c=POOL.find(x=>x.n==m.n);if(!c)return;
  const tm=S.team.find(t=>t&&t.n==m.n&&!!t.sh==!!m.sh);
  const u=applyIt(mkU(c,"p",m.sh?1:0),ciOf(m.n)),md=m.mods||{};
  if(md.hp||bf.hpp)u.mh=Math.max(1,Math.round(u.mh*(1+(md.hp||0)+bf.hpp)));
  if(md.atk){u.atk=Math.round(u.atk*(1+md.atk));u.spa=Math.round(u.spa*(1+md.atk))}
  if(md.spd||bf.spd)u.spd=Math.round(u.spd*(1+(md.spd||0)+bf.spd));
  if(bf.ultc)u.need=Math.max(10,Math.round(u.need*(1-bf.ultc)));
  u.hp=Math.max(1,Math.round(u.mh*clamp(m.hp,.01,1)));
  u.dji=i;u.djC=(m.cr>0?.3:0)+(md.dmg||0);
  P.push(u)});
 return P}

/* Les extensions de combat du donjon sont chargées dans dungeon-combat.js. */

/* =====================================================================
   RÉSOLUTION D'UN COMBAT
   ===================================================================== */
function fightStart(){
 const r=run();if(!r||(r.ph!="room"&&r.ph!="event"))return;
 const room=r.room,c=r.cur=r.cur||{},type=c.forced?"mini":r.rooms[room];
 c.type=type;
 if(!c.bossId&&!c.comp){
  if(type=="mini"||type=="boss"){
   const id=c.forced||(r.boss&&r.boss[room]);c.bossId=id||(BOSSES.find(b=>b.room==diffOf(r).slots[room])||BOSSES.find(b=>b.t==type)||{}).id}
  else c.comp=compFor(r,room,type,rngFor(r,room,type=="elite"?5:1))}
 const bf=bfOf(r),en=buildEnemies(r,c);
 for(const k in r.buff||{}){bf[k]+=r.buff[k].v}   /* effets temporaires des objets */
 if(!en||!en.E.length){console.error("[donjon] composition introuvable");say("Erreur de génération : salle ignorée.");r.ph="done";c.res={msg:"Le portail se referme…"};sv();rr();return}
 const P=mkPlayers(r,bf);
 if(!P.length){lose(r,null);rr();return}
 sfx("click");
 const bs=en.bs,boss=bs||null;
 const meta={room,type,m:en.m,bossId:c.bossId||null,bonus:c.bonus?1:0,final:!!(bs&&bs.final),bossNm:bs?bs.nm:"",sub:bs?bs.sub:"",col:bs?bs.col:"",ic:bs?bs.ic:""};
 r.ph="battle";c.resolved=0;sv();
 const lines=[`🌀 Double Donjon (${diffOf(r).n}) — salle ${room}/${diffOf(r).rooms} · ${RT[type].n} · rang ${RANK(room,diffOf(r))}`];
 if(bs)lines.push(`${bs.ic} ${bs.nm}`);else lines.push(`Adversaires : ${en.E.map(u=>u.n).join(", ")}`);
 const b=B={P,E:en.E,round:1,order:[],cur:null,mv:null,info:null,over:null,res:null,paid:1,log:lines,dj:meta,djf:bf};
 render();
 djGo(b).catch(e=>{console.error("[donjon]",e);if(B===b&&!b.rvd)btRun().catch(x=>console.error(x))})}
async function djGo(b){
 if(b.dj.bossId)await bossIntro(b.dj);
 if(B!==b||b.over)return;
 b.log.push("Le combat commence !");rr();
 await btRun()}

function bankAdd(r,d,em,med){S.d=(+S.d||0)+d;S.em=(+S.em||0)+em;dS().med+=med;r.bank.d+=d;r.bank.em+=em;r.bank.med+=med}
function resolve(b){
 if(b.djDone)return;b.djDone=1;
 const r=run();if(!r||r.ph!="battle")return;
 b.P.forEach(u=>{if(u.dji==null)return;const m=r.team[u.dji];if(!m)return;
  if(u.hp<=0){m.dead=1;m.hp=0}else{m.dead=0;m.hp=clamp(u.hp/u.mh,.01,1)}});
 if(b.over=="p"&&r.team.some(m=>!m.dead))win(r,b);else lose(r,b);
 sv()}
function win(r,b){
 const c=r.cur,room=r.room,type=c.type,f=b.djf,cf=diffOf(r),lm=1+f.loot,bn=c.bonus?2:1,res=c.res={};
 r.st.kills+=b.djKills||0;r.st.fights++;
 res.coin=Math.round((CFG.coins[type]||CFG.coins.combat)(room)*bn*(lm+f.coin));r.coins+=res.coin;
 res.pd=Math.round((CFG.pend[type]||CFG.pend.combat)(room)*bn*lm*cf.rw);
 res.pe=Math.round((CFG.pendEm[type]||0)*bn*lm*cf.rw);res.pm=Math.round((CFG.pendMed[type]||0)*lm*cf.mm);
 const bs=c.bossId&&BOSSES.find(x=>x.id==c.bossId);
 if(bs&&bs.rw){res.pd+=Math.round((bs.rw.d||0)*lm*cf.rw);res.pe+=Math.round((bs.rw.em||0)*lm*cf.rw);res.pm+=Math.round((bs.rw.med||0)*lm*cf.mm)}
 r.pend.d+=res.pd;r.pend.em+=res.pe;r.pend.med+=res.pm;
 if(f.regen){healT(r,f.regen);res.regen=Math.round(f.regen*100)}
 r.team.forEach(m=>{if(!m.dead&&m.cr>0)m.cr--});
 for(const k in r.buff||{})if(--r.buff[k].n<=0)delete r.buff[k];
 if(f.raise&&(type=="mini"||type=="boss")){const l=dead(r).slice(0,f.raise>1?4:1);l.forEach(i=>revive(r,i,.25));if(l.length)res.raised=l.map(i=>r.team[i].n).join(", ")}
 if(type!="combat"||Math.random()<.3+f.drop){const id=rollItem(null);res.item=addItem(r,id)}
 try{if(window.EQ)res.eq=EQ.dungeonPend(r,type,room,!!c.bonus,lm*cf.gm)}catch(e){console.error("[équipements] butin",e)}   /* butin d'équipement : en attente, validé aux paliers comme 💎/💚/🏅 */
 const d=dS();
 if(bs){const first=!d.bk[bs.id];d.bk[bs.id]=(d.bk[bs.id]||0)+1;if(first){res.bm=bs.final?15:bs.t=="boss"?5:2;bankAdd(r,0,0,res.bm);res.bk=bs.nm}}
 let offer=null;
 if(room<cf.rooms){
  if(type=="boss")offer="boss";else if(type=="mini")offer="rare";else if(type=="elite")offer="elite";
  else{r.nb=(r.nb||0)+1;if(r.nb>=3||Math.random()<.38)offer="norm"}
  if(c.bonus)offer="epic";
  if(offer)r.nb=0}
 c.offer=offer;
 if(cf.miles.includes(room))milestone(r,room,res);
 r.ph="done"}
function milestone(r,room,res){
 const d=dS(),cf=diffOf(r),p=prog(cf.id);
 bankAdd(r,r.pend.d,r.pend.em,r.pend.med);res.bank={d:r.pend.d,em:r.pend.em,med:r.pend.med};r.pend={d:0,em:0,med:0};
 const fr=cf.first[room];
 if(fr&&!p.fc[room]){p.fc[room]=1;bankAdd(r,fr[0],fr[1],fr[2]);res.first={d:fr[0],em:fr[1],med:fr[2]}}
 try{if(window.EQ)EQ.dungeonBank(r,room,res)}catch(e){console.error("[équipements] validation",e)}   /* butin d'équipement validé avec le palier */
 const won=room>=cf.rooms;record(cf.id,room,won);if(won)r.won=1}
function lose(r,b){
 const d=dS();
 r.lost={...r.pend};r.pend={d:0,em:0,med:0};r.ph="end";r.out="lose";
 if(r.room>1)record(diffOf(r).id,r.room-1,false);
 if(b&&r.cur)r.cur.type=r.cur.type||"combat"}
function nextRoom(r){
 r.room++;r.cur=null;
 if(r.room>diffOf(r).rooms){r.ph="end";r.out="win";sv();return}
 r.ph="room";sv()}
function advance(){
 const r=run();if(!r)return;
 const c=r.cur||{};
 if(c.offer){const src=c.offer;r.cur={...c,offer:null,bl:rollBless(r,src,3),bsrc:src};r.ph="bless";sv();return}
 if(r.room>=diffOf(r).rooms&&r.won){r.ph="end";r.out="win";sv();return}
 nextRoom(r)}

/* ---------- Événements ---------- */
const ok1=r=>true;
const gold=(r,a,b)=>{const f=bfOf(r),g=Math.round((a+Math.random()*(b-a))*(1+f.loot+f.coin));r.coins+=g;return g};
const EV={
 autel:{ic:"🩸",n:"Autel maudit",d:"Un autel noir, gravé de runes qui pulsent comme un cœur, réclame un tribut de sang.",o:[
  {t:"Sacrifier 20 % des PV max de toute l’équipe",s:"Bénédiction rare (ou mieux) · ne peut pas tuer",f:r=>{hurtT(r,.2);return{msg:"L’autel boit votre sang… puis vous accorde sa puissance.",offer:"rare"}}},
  {t:"Refuser",s:"Continuer sans récompense",f:r=>({msg:"Vous tournez le dos à l’autel."})}]},
 tresor:{ic:"🏺",n:"Trésor ancien",d:"Un coffre antique entouré d’ossements luit faiblement dans la pénombre.",o:[
  {t:"Prendre les pièces",s:"Une bourse bien remplie",f:r=>({msg:`+${gold(r,50,90)+r.room*3} 🪙`})},
  {t:"Prendre l’objet de soin",s:"Potion de soin",f:r=>({msg:addItem(r,"potion")})},
  {t:"Tenter sa chance",s:"50 % bénédiction aléatoire · 30 % rien · 20 % piège (−10 % PV)",f:r=>{const x=Math.random();
   if(x<.5)return{msg:"Le coffre libère une énergie étrange…",offer:"norm"};if(x<.8)return{msg:"Le coffre est vide."};hurtT(r,.1);return{msg:"Piège ! L’équipe perd 10 % de ses PV max."}}}]},
 statue:{ic:"🗿",n:"Statue du Monarque",d:"Une statue colossale vous toise. Ses yeux s’illuminent d’un éclat violet.",o:[
  {t:"Ressusciter un personnage K.O.",s:"Revient avec 30 % de ses PV",tg:"dead",ok:r=>dead(r).length>0,f:(r,i)=>{revive(r,i,.3);return{msg:`${esc(r.team[i].n)} se relève, ranimé par la statue.`}}},
  {t:"Soigner toute l’équipe de 30 %",s:"Les PV de tous les personnages en vie",ok:r=>alive(r).some(i=>r.team[i].hp<1),f:r=>{healT(r,.3);return{msg:"Une lumière violette referme les blessures de l’équipe (+30 %)."}}},
  {t:"Bonus de dégâts permanent",s:"+10 % de dégâts jusqu’à la fin de la partie",f:r=>{r.xtra.dmg+=.1;return{msg:"La puissance de la statue vous envahit : +10 % de dégâts pour toute la partie."}}}]},
 fontaine:{ic:"⛲",n:"Fontaine miroitante",d:"Une eau cristalline coule d’une fontaine sans source. Elle semble vous appeler.",o:[
  {t:"Boire",s:"60 % soin de 35 % · 25 % rien · 15 % eau empoisonnée (−10 %)",f:r=>{const x=Math.random();if(x<.6){healT(r,.35);return{msg:"L’eau est pure : l’équipe récupère 35 % de ses PV."}}if(x<.85)return{msg:"L’eau n’a aucun effet."};hurtT(r,.1);return{msg:"L’eau est empoisonnée ! −10 % de PV pour l’équipe."}}},
  {t:"Remplir une fiole",s:"Potion de soin",f:r=>({msg:addItem(r,"potion")})},
  {t:"Passer son chemin",s:"Rien",f:r=>({msg:"Vous ignorez la fontaine."})}]},
 blesse:{ic:"🩹",n:"Chasseur blessé",d:"Un chasseur gît contre le mur, son équipement en lambeaux. Il vous supplie du regard.",o:[
  {t:"Lui donner une potion de soin",s:"Coûte 1 potion · bénédiction + pièces",ok:r=>(r.inv.potion||0)>0,f:r=>{r.inv.potion--;if(!r.inv.potion)delete r.inv.potion;const g=gold(r,30,50);return{msg:`Il vous remercie et vous confie ${g} 🪙 et un secret du donjon.`,offer:"norm"}}},
  {t:"Le dépouiller",s:"+80 pièces mais l’équipe perd 8 % de PV (il se débat)",f:r=>{const g=gold(r,70,100);hurtT(r,.08);return{msg:`Il se débat… vous repartez avec ${g} 🪙 et quelques blessures.`}}},
  {t:"Passer son chemin",s:"Rien",f:r=>({msg:"Vous détournez le regard."})}]},
 coffre:{ic:"📦",n:"Coffre piégé",d:"Un coffre en fer, couvert de glyphes d’alarme. Une aiguille dépasse de la serrure.",o:[
  {t:"Forcer la serrure",s:"55 % un objet rare · 45 % piège (−15 % PV)",f:r=>{if(Math.random()<.55){const id=pickOf(["pierre","cristal","relique"]);return{msg:addItem(r,id)}}hurtT(r,.15);return{msg:"Le piège se déclenche ! −15 % de PV pour l’équipe."}}},
  {t:"Désamorcer (50 pièces)",s:"Objet rare garanti",ok:r=>r.coins>=50,f:r=>{r.coins-=50;return{msg:addItem(r,pickOf(["pierre","cristal","relique"]))}}},
  {t:"Ignorer",s:"Rien",f:r=>({msg:"Vous laissez le coffre."})}]},
 forge:{ic:"⚒️",n:"Forge oubliée",d:"Une forge abandonnée, encore tiède. Des armes et armures inachevées jonchent le sol.",o:[
  {t:"Aiguiser une arme",s:"+15 % de dégâts pour un personnage (partie)",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.dmg=(m.mods.dmg||0)+.15;return{msg:`${esc(m.n)} : +15 % de dégâts pour toute la partie.`}}},
  {t:"Renforcer une armure",s:"+12 % de PV max pour un personnage (partie)",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.hp=(m.mods.hp||0)+.12;return{msg:`${esc(m.n)} : +12 % de PV max pour toute la partie.`}}},
  {t:"Fondre le métal",s:"+60 pièces",f:r=>({msg:`+${gold(r,55,70)} 🪙`})}]},
 pierre:{ic:"💎",n:"Pierre d’ombre",d:"Un éclat de pierre noire flotte au-dessus d’un piédestal. L’énergie qui s’en dégage vous donne le vertige.",o:[
  {t:"Absorber l’énergie",s:"+20 % d’attaque (et att. spé) pour un personnage, −15 % de PV max",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.atk=(m.mods.atk||0)+.2;m.mods.hp=(m.mods.hp||0)-.15;return{msg:`${esc(m.n)} absorbe la pierre : +20 % d’attaque, −15 % de PV max.`}}},
  {t:"Briser la pierre",s:"+80 pièces",f:r=>({msg:`+${gold(r,70,90)} 🪙`})}]},
 ambulant:{ic:"🐪",n:"Colporteur égaré",d:"Un petit homme encapuchonné traîne un sac bien trop grand pour lui.",o:[
  {t:"Acheter un sac surprise (60 pièces)",s:"Deux objets au hasard",ok:r=>r.coins>=60,f:r=>{r.coins-=60;return{msg:`${addItem(r,rollItem(null))} · ${addItem(r,rollItem(null))}`}}},
  {t:"Lui indiquer la sortie",s:"Il laisse un parchemin de barrière",f:r=>({msg:addItem(r,"parchemin")})}]},
 jeu:{ic:"🎲",n:"Table du démon",d:"Un démon souriant lance ses dés d’os et vous invite à vous asseoir.",o:[
  {t:"Miser 50 pièces",s:"45 % de récupérer 150 pièces",ok:r=>r.coins>=50,f:r=>{r.coins-=50;if(Math.random()<.45){r.coins+=150;return{msg:"Les dés vous sourient : +150 🪙 !"}}return{msg:"Le démon ramasse votre mise en ricanant."}}},
  {t:"Miser votre sang",s:"50 % bénédiction rare · 50 % −25 % PV",f:r=>{if(Math.random()<.5)return{msg:"Le démon paie ses dettes.",offer:"rare"};hurtT(r,.25);return{msg:"Perdu : l’équipe perd 25 % de ses PV max."}}},
  {t:"Refuser de jouer",s:"Rien",f:r=>({msg:"Vous passez votre chemin."})}]},
 biblio:{ic:"📚",n:"Bibliothèque interdite",d:"Des grimoires enchaînés murmurent sur leurs étagères.",o:[
  {t:"Lire un grimoire",s:"Bénédiction · −12 % de PV",f:r=>{hurtT(r,.12);return{msg:"Le savoir a un prix.",offer:"norm"}}},
  {t:"Emporter les parchemins",s:"Parchemin de barrière et Sablier brisé",f:r=>({msg:`${addItem(r,"parchemin")} · ${addItem(r,"sablier")}`})}]},
 camp:{ic:"⛺",n:"Camp abandonné",d:"Des braises rougeoient encore. Les occupants sont partis en hâte.",o:[
  {t:"Manger les provisions",s:"Soigne l’équipe de 20 %",ok:r=>alive(r).some(i=>r.team[i].hp<1),f:r=>{healT(r,.2);return{msg:"Un repas chaud : +20 % de PV."}}},
  {t:"Fouiller les tentes",s:"70 % un objet · 30 % embuscade (−12 % PV)",f:r=>{if(Math.random()<.7)return{msg:addItem(r,rollItem(null))};hurtT(r,.12);return{msg:"Embuscade ! L’équipe perd 12 % de ses PV max."}}}]},
 duel:{ic:"🤺",n:"Duel d’honneur",d:"Un spectre en armure lève son épée et désigne l’un de vous.",o:[
  {t:"Relever le défi",s:"Un personnage : −30 % de PV, mais +25 % de dégâts (partie)",tg:"alive",f:(r,i)=>{const m=r.team[i];m.hp=Math.max(.02,m.hp-.3);m.mods=m.mods||{};m.mods.dmg=(m.mods.dmg||0)+.25;return{msg:`${esc(m.n)} sort vainqueur : +25 % de dégâts.`}}},
  {t:"Saluer et partir",s:"Talisman de fureur",f:r=>({msg:addItem(r,"talisman")})}]},
 puits:{ic:"🕳️",n:"Puits des souhaits",d:"Au fond du puits, des milliers de pièces brillent faiblement.",o:[
  {t:"Jeter 40 pièces",s:"45 % objet · 30 % bénédiction · 25 % rien",ok:r=>r.coins>=40,f:r=>{r.coins-=40;const x=Math.random();if(x<.45)return{msg:addItem(r,rollItem(null))};if(x<.75)return{msg:"Le puits exauce votre vœu.",offer:"norm"};return{msg:"Seul l’écho vous répond."}}},
  {t:"Repêcher des pièces",s:"+40 à 70 pièces · −8 % de PV",f:r=>{const g=gold(r,40,70);hurtT(r,.08);return{msg:`+${g} 🪙, au prix de quelques écorchures.`}}}]},
 armurerie:{ic:"🗄️",n:"Armurerie des ombres",d:"Des râteliers d’armes noires attendent de nouveaux porteurs.",o:[
  {t:"Équiper des bottes légères",s:"Toute l’équipe : +8 % de vitesse (partie)",f:r=>{alive(r).forEach(i=>{const m=r.team[i];m.mods=m.mods||{};m.mods.spd=(m.mods.spd||0)+.08});return{msg:"Vos pas se font plus rapides."}}},
  {t:"Enfiler des cottes de mailles",s:"Toute l’équipe : +8 % de PV max (partie)",f:r=>{alive(r).forEach(i=>{const m=r.team[i];m.mods=m.mods||{};m.mods.hp=(m.mods.hp||0)+.08});return{msg:"Vos armures se renforcent."}}}]},
 ames:{ic:"👻",n:"Âmes errantes",d:"Des silhouettes translucides tournoient et implorent qu’on les libère.",o:[
  {t:"Les libérer",s:"Ranime un K.O. (20 %) ou soigne l’équipe de 15 %",f:r=>{const k=dead(r)[0];if(k!=null){revive(r,k,.2);return{msg:`Les âmes reconnaissantes relèvent ${esc(r.team[k].n)}.`}}healT(r,.15);return{msg:"Les âmes reconnaissantes vous soignent (+15 %)."}}},
  {t:"Les absorber",s:"+8 % de dégâts (partie) · −10 % de PV",f:r=>{r.xtra.dmg+=.08;hurtT(r,.1);return{msg:"Leur force devient la vôtre : +8 % de dégâts."}}}]},
 trone:{sp:1,ic:"🪑",n:"Le trône vide",d:"Un trône d’obsidienne attend son Monarque. L’air devient lourd.",o:[
  {t:"S’asseoir sur le trône",s:"Bénédiction épique (ou mieux) · −30 % de PV",f:r=>{hurtT(r,.3);return{msg:"Le trône juge votre valeur…",offer:"epic"}}},
  {t:"Piller les offrandes",s:"Une Plume de phénix et un Élixir royal",f:r=>({msg:`${addItem(r,"phenix")} · ${addItem(r,"elixir")}`})},
  {t:"S’incliner",s:"Soigne l’équipe de 25 %",f:r=>{healT(r,.25);return{msg:"Une ombre bienveillante vous soigne."}}}]},
 rouge:{sp:1,ic:"🔴",n:"Portail rouge",d:"Un portail rouge sang s’ouvre devant vous. Des hurlements en sortent. Récompenses doublées… si vous survivez.",o:[
  {t:"Entrer dans le portail rouge",s:"Combat contre un mini-boss · récompenses ×2 · bénédiction épique garantie",f:r=>({fight:1})},
  {t:"Ignorer le portail",s:"Une potion de groupe",f:r=>({msg:addItem(r,"potion_g")})}]},
 sanct:{sp:1,ic:"⛩️",n:"Sanctuaire des ombres",d:"Un sanctuaire silencieux, éclairé d’une lueur bleue. Les ombres des chasseurs tombés y reposent.",o:[
  {t:"Se purifier",s:"Ressuscite les K.O. (40 %) et soigne l’équipe de 40 %",f:r=>{dead(r).forEach(i=>revive(r,i,.4));healT(r,.4);return{msg:"Les ombres vous bénissent : l’équipe est ranimée et soignée."}}},
  {t:"Méditer",s:"Choisir une bénédiction épique (ou mieux)",f:r=>({msg:"Les ombres murmurent leurs secrets…",offer:"epic"})},
  {t:"Piller le sanctuaire",s:"+150 pièces et une Relique dimensionnelle",f:r=>({msg:`+${gold(r,140,160)} 🪙 · ${addItem(r,"relique")}`})}]}
};
const EVN=Object.keys(EV).filter(k=>!EV[k].sp),EVS=Object.keys(EV).filter(k=>EV[k].sp);
function openEvent(r){
 const sp=r.rooms[r.room]=="special",pool=(sp?EVS:EVN).filter(k=>!(r.seen||{})[k]);
 const rng=rngFor(r,r.room,9),id=pickOf(pool.length?pool:(sp?EVS:EVN),rng);
 r.seen=r.seen||{};r.seen[id]=1;r.cur={k:id};r.ph="event";sv()}
function pickEvOpt(i){
 const r=run();if(!r||r.ph!="event")return;const e=EV[r.cur.k],o=e&&e.o[i];if(!o)return;
 if(o.ok&&!o.ok(r)){sfx("no");return}
 sfx("click");
 if(o.tg){V.tp={t:"opt",i,need:o.tg};rr();return}
 doOpt(r,o)}
function doOpt(r,o,ti){
 const x=guard(()=>o.f(r,ti),{msg:"Rien ne se passe."});
 if(x.fight){r.cur={...r.cur,forced:pickBossFor(r),bonus:1};V.tp=null;fightStart();return}
 closeRoom(r,x.msg,x.offer)}
function pickBossFor(r){const l=BOSSES.filter(b=>b.t=="mini");return pickOf(l.length?l:BOSSES).id}
function closeRoom(r,msg,offer){r.cur={...r.cur,res:{msg},offer:offer||null};r.ph="done";V.tp=null;sv();rr()}

/* ---------- Marchand ---------- */
function openShop(r){
 const rng=rngFor(r,r.room,7),off=[];
 shuf(Object.keys(ITM),rng).slice(0,3).forEach(k=>off.push({k:"i:"+k,p:Math.round(ITM[k].cost*(.9+rng()*.3)),sold:0}));
 shuf(Object.keys(UPG),rng).slice(0,2).forEach(k=>off.push({k:"u:"+k,p:Math.round(UPG[k].cost*(.9+rng()*.2)),sold:0}));
 off.push({k:"b:rare",p:Math.round(140+rng()*20),sold:0});
 r.cur={k:"shop",off};r.ph="shop";sv()}
function buyOffer(i){
 const r=run();if(!r||r.ph!="shop")return;const o=r.cur.off[i];if(!o||o.sold)return;
 if(r.coins<o.p){sfx("no");say("Pas assez de pièces.");rr();return}
 const [t,k]=o.k.split(":");
 if(t=="i"){const it=ITM[k];if((r.inv[k]||0)>=CFG.invCap||invN(r)>=CFG.invTotal){sfx("no");say("Inventaire plein pour cet objet.");rr();return}
  r.coins-=o.p;o.sold=1;r.inv[k]=(r.inv[k]||0)+1;say(`Acheté : ${it.ic} ${it.n}`)}
 else if(t=="u"){V.tp={t:"buy",i,need:"alive"};sfx("click");rr();return}
 else{r.coins-=o.p;o.sold=1;r.cur={...r.cur,bl:rollBless(r,"rare",3),bsrc:"rare",back:"shop"};r.ph="bless"}
 try{coin()}catch(e){}sv();rr()}

/* ---------- Choix d'une cible (objets, événements, marchand, repos) ---------- */
function eligible(r,need){return r.team.map((m,i)=>need=="dead"?(m.dead?i:-1):need=="alive"?(m.dead?-1:i):i).filter(i=>i>=0)}
function applyTp(i){
 const r=run(),tp=V.tp;if(!r||!tp)return;
 const m=r.team[i];if(!m)return;
 if(tp.t=="item"){const x=useItem(r,tp.id,i);if(!x.ok){sfx("no");say(x.msg);V.tp=null;rr();return}
  sfx("click");say(x.msg);V.tp=null;sv();rr();return}
 if(tp.t=="opt"){const o=EV[r.cur.k].o[tp.i];V.tp=null;doOpt(r,o,i);return}
 if(tp.t=="rest"){V.tp=null;revive(r,i,.25);closeRoom(r,`${esc(m.n)} se relève devant le brasier (25 % des PV).`);return}
 if(tp.t=="buy"){const o=r.cur.off[tp.i],k=o.k.split(":")[1];
  if(!o||o.sold||r.coins<o.p){V.tp=null;rr();return}
  r.coins-=o.p;o.sold=1;m.mods=m.mods||{};
  if(k=="hp")m.mods.hp=(m.mods.hp||0)+.12;else if(k=="atk")m.mods.atk=(m.mods.atk||0)+.12;else m.mods.spd=(m.mods.spd||0)+.1;
  say(`${UPG[k].ic} ${UPG[k].n} équipé sur ${esc(m.n)}.`);V.tp=null;try{coin()}catch(e){}sv();rr()}}
function restPick(k){
 const r=run();if(!r||r.ph!="rest")return;
 if(k=="heal"){sfx("click");healT(r,.5);closeRoom(r,"Vous vous reposez au coin du feu : l’équipe récupère 50 % de ses PV.")}
 else if(k=="pray"){if(!dead(r).length){sfx("no");return}sfx("click");V.tp={t:"rest",need:"dead"};rr()}}

/* =====================================================================
   FLUX DE LA PARTIE
   ===================================================================== */
function newRun(){
 const d=dS(),T=d.team.filter(Boolean);
 if(!T.length){sfx("no");say("Choisis au moins un personnage.");rr();return}
 const seed=(Math.random()*2147483647)|0,rng=mul32(seed);
 d.run={v:1,diff:d.diff,seed,room:1,ph:"room",rooms:genRooms(rng,d.diff),boss:pickBosses(rng,d.diff),
  team:T.map(t=>({n:t.n,sh:t.sh?1:0,hp:1,dead:0,mods:{},cr:0})),
  bl:{},xtra:{dmg:0},inv:{potion:1},coins:20,pend:{d:0,em:0,med:0},bank:{d:0,em:0,med:0},
  st:{kills:0,fights:0},seen:{},nb:0,cur:null,t:Date.now()};
 d.runs++;V.tab="hub";V.tp=null;sv();sfx("click");rr();
 portalIntro(diffOf(d.run).rooms)}
function enterRoom(){
 const r=run();if(!r||r.ph!="room")return;
 const t=r.rooms[r.room];sfx("click");
 if(FIGHT.has(t)){r.cur={};fightStart();return}
 if(t=="treasure"){
  const g=gold(r,35,60)+r.room*3,id=rollItem(rngFor(r,r.room,3)),lines=[`+${g} 🪙`,addItem(r,id)];
  r.pend.d+=Math.round(CFG.pend.treasure(r.room)*(1+bfOf(r).loot)*diffOf(r).rw);
  let off=null;if(Math.random()<.2){off="rare";lines.push("Une aura étrange émane du coffre…")}
  closeRoom(r,lines.join(" · "),off);return}
 if(t=="event"||t=="special"){openEvent(r);rr();return}
 if(t=="rest"){r.cur={k:"rest"};r.ph="rest";sv();rr();return}
 if(t=="shop"){openShop(r);rr();return}}
function pickBless(i){
 const r=run();if(!r||r.ph!="bless")return;
 const id=r.cur.bl&&r.cur.bl[i];if(!id||!BL[id])return;
 giveBless(r,id);sfx("click");
 say(`${BL[id].ic} ${BL[id].n} — niveau ${r.bl[id]}`);
 const back=r.cur.back;r.cur={...r.cur,bl:null,bsrc:null,back:null};
 if(back){r.ph=back;sv();rr();return}
 nextRoom(r);rr()}
function skipBless(){
 const r=run();if(!r||r.ph!="bless")return;
 const g=Math.round(20+r.room*3);r.coins+=g;say(`Bénédictions refusées : +${g} 🪙`);
 const back=r.cur.back;r.cur={...r.cur,bl:null,bsrc:null,back:null};
 if(back){r.ph=back;sv();rr();return}
 nextRoom(r);rr()}
function leaveShop(){const r=run();if(!r||r.ph!="shop")return;sfx("click");nextRoom(r);rr()}
function endRun(clear){const d=dS();d.run=null;V.tab="hub";V.tp=null;sv();rr()}
function abandonRun(){
 const r=run();if(!r)return;
 let okk=true;try{okk=typeof confirm!="function"||confirm("Abandonner la partie ? Les récompenses en attente (non validées) seront perdues.")}catch(e){}
 if(!okk)return;
 if(r.ph!="end")lose(r,null);
 sv();rr()}

/* Pont explicite entre le moteur du donjon et son interface séparée. */
window.DJ_CORE=Object.freeze({
 CFG,DIFFS,diffOf,prog,BOSSES,BL,RARN,ITM,UPG,SHOP,RAR,RT,FIGHT,EV,esc,clamp,cardOf,norm,guard,sv,rr,say,dS,run,bfOf,blTxt,invN,alive,dead,eligible,resolve,RANK,V
});

/* L'interface et ses wrappers sont chargés par dungeon-ui.js juste après le moteur. */

/* ---------- Animations d'ambiance ---------- */
function overlay(html,cls,ms){
 return new Promise(res=>{
  try{if(typeof document=="undefined"||!document.body)return res();
   const o=document.createElement("div");o.className="dj-ov "+(cls||"");o.innerHTML=html;document.body.appendChild(o);
   let done=0;const end=()=>{if(done)return;done=1;o.classList.add("out");setTimeout(()=>{try{o.remove()}catch(e){}res()},350)};
   o.onclick=end;setTimeout(end,ms||2600)}catch(e){res()}})}
function portalIntro(n){
 return overlay(`<div class="dj-pt"><i></i><i></i><i></i><i></i></div><div class="dj-ot"><small>[ SYSTÈME ]</small><b>ENTRÉE DANS LE PORTAIL</b><em>Double Donjon — ${n} salles</em></div>`,"pt",2100)}
function bossIntro(m){
 const fin=m.final;
 return overlay(`<div class="dj-pt big"><i></i><i></i><i></i><i></i></div><div class="dj-ot" style="--c:${m.col||"#ff3d6f"}"><small>${fin?"[ ALERTE · BOSS FINAL ]":m.type=="mini"?"[ ALERTE · MINI-BOSS ]":"[ ALERTE · BOSS ]"}</small><b>${m.ic||""} ${esc(m.bossNm)}</b><em>${esc(m.sub||"")}</em>${fin?`<strong>ARISE</strong>`:""}</div>`,"boss"+(fin?" fin":""),fin?3600:2800)}

/* =====================================================================
   COMMANDES (appelées par les boutons)
   ===================================================================== */
const W=window;
W.djTab=k=>{sfx("click");V.tab=k;V.msg="";rr()};
W.djRules=()=>{sfx("click");V.rules=V.rules?0:1;rr()};
W.djDiff=k=>{if(!DIFFS[k]||run())return;sfx("click");dS().diff=k;sv();rr()};
W.djSlot=i=>{sfx("click");V.slot=i;V.q="";V.rf="all";rr()};
W.djRar=f=>{sfx("click");V.rf=f;rr()};
W.djSearch=v=>{V.q=v;rr();setTimeout(()=>{const e=document.getElementById("djq");if(e){e.focus();try{e.setSelectionRange(v.length,v.length)}catch(x){}}},0)};
W.djSet=(n,sh)=>{n=decodeURIComponent(n);const d=dS();if(V.slot==null||!(S.col[n]>0))return;d.team[V.slot]={n,sh:sh?1:0};V.slot=null;sfx("click");sv();rr()};
W.djClr=i=>{sfx("click");dS().team[i]=null;sv();rr()};
W.djClrAll=()=>{sfx("click");dS().team=[null,null,null,null];sv();rr()};
W.djCopy=()=>{sfx("click");const d=dS(),T=S.team.filter(Boolean);if(!T.length){say("Ton équipe Team est vide.");rr();return}
 d.team=[0,1,2,3].map(i=>T[i]?{n:T[i].n,sh:T[i].sh?1:0}:null);sv();rr()};
W.djLaunch=()=>newRun();
W.djResume=()=>{const r=run();if(r&&r.ph=="battle")fightStart()};
W.djEnter=enterRoom;
W.djOpt=pickEvOpt;
W.djRest=restPick;
W.djBuy=buyOffer;
W.djLeave=leaveShop;
W.djBless=pickBless;
W.djSkip=skipBless;
W.djNext=()=>{sfx("click");advance();rr()};
W.djTarget=applyTp;
W.djCancelTp=()=>{sfx("click");V.tp=null;rr()};
W.djUse=id=>{const r=run();if(!r||r.ph=="battle"||r.ph=="bless")return;const it=ITM[id];if(!it)return;sfx("click");
 if(it.tg=="one"){V.tp={t:"item",id,need:id=="pierre"?"dead":"alive"};if(!eligible(r,V.tp.need).length){V.tp=null;say(id=="pierre"?"Personne n’est K.O.":"Aucune cible.");}rr();return}
 const x=useItem(r,id,0);say(x.msg);if(x.ok)sv();rr()};
W.djAbandon=abandonRun;
W.djAgain=()=>{const d=dS();d.run=null;sv();newRun()};
W.djEnd=()=>endRun();
W.djAdvB=()=>{sfx("click");const r=run();B=null;if(r&&r.ph=="done")advance();rr()};
W.djAbandonB=()=>{let okk=true;try{okk=typeof confirm!="function"||confirm("Abandonner le donjon ? Les récompenses en attente seront perdues.")}catch(e){}if(okk)btAb()};
W.DJTEST={bfOf,genRooms,compFor,mkBossUnit,fightStart,resolve,dS,newRun,enterRoom,advance,EV,useItem,rollBless,giveBless,V};

/* =====================================================================
   SUCCÈS (catégorie « 🌀 Donjon » de l'onglet Quêtes)
   ===================================================================== */
const ACH=[
 {id:"a_dj5",ic:"👹",n:"Premier sang",t:"Bats le mini-boss de la salle 5 du Double Donjon",g:5,v:()=>dS().best,d:300,e:50},
 {id:"a_dj10",ic:"🐚",n:"Chasseur de rang S",t:"Bats le boss de la salle 10 du Double Donjon",g:10,v:()=>dS().best,d:700,e:120},
 {id:"a_dj15",ic:"🐜",n:"Au cœur du portail",t:"Franchis la salle 15 du Double Donjon",g:15,v:()=>dS().best,d:1200,e:200},
 {id:"a_dj20",ic:"🌑",n:"Monarque des Ombres",t:"Bats Sung Jin-Woo et termine le Double Donjon",g:1,v:()=>dS().wins>0?1:0,d:3000,e:500},
 {id:"a_djw5",ic:"👑",n:"Maître du donjon",t:"Termine 5 fois le Double Donjon",g:5,v:()=>dS().wins,d:2500,e:400}
].map(a=>({...a,c:"🌀 Donjon",secret:false,sk:"",cu:""}));
let tries=0;const iv=setInterval(()=>{
 if(window.SGQ&&window.SGQ.AC){clearInterval(iv);const A=window.SGQ.AC,last=A.length&&A[A.length-1].id=="a_all"?A.pop():null;
  for(const x of ACH)if(!A.some(a=>a.id==x.id))A.push(x);if(last)A.push(last)}
 else if(++tries>150)clearInterval(iv)},300);

/* ---------- Reprise après rechargement de la page : un combat interrompu reprend au début de la salle ---------- */
try{const r=dS().run;if(r&&r.ph=="battle"&&!(B&&B.dj)){r.ph=(r.cur&&r.cur.forced)?"event":"room";if(r.cur&&r.cur.forced)r.cur={...r.cur,forced:null,bonus:0,k:"rouge"};sv()}}catch(e){}
})();
