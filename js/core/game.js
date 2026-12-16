function pickR(min){
 
 if(FORCE){const f=FORCE;FORCE=null;return f}if((S.ur[BST]||0)>=199)return"UR";if((S.pity[BST]||0)>=49)return Math.random()<.1?"UR":"SSR";const ks=min?["SR","SSR","UR","LR","SEC"]:Object.keys(R);
 let t=ks.reduce((s,k)=>s+R[k].w,0)*Math.random();
 for(const k of ks){t-=R[k].w;if(t<=0)return k}return ks[0]}
let FCARD=null;
function roll(min){if(FCARD){const c=POOL.find(x=>x.n==FCARD);FCARD=null;if(c){FORCE=null;return c}}const fo=FORCE,r=pickR(min);if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1};
 const l=POOL.filter(c=>c.r==r&&(c.b||0)==BST);return l[Math.random()*l.length|0]}
function summon(n,c0){const cost=c0!=null?c0:n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 S.d-=cost;const res=[],seen={},fsh=FSH;FSH=0;
 for(let i=0;i<n;i++){
  const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");
  const c=roll(need);res.push({...c,sh:fsh||Math.random()<.001,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
 res.forEach(c=>{S.col[c.n]=(S.col[c.n]||0)+1;if(c.sh)S.sh[c.n]=(S.sh[c.n]||0)+1});
 save();msg="";const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&!isW(res)&&!isM(res)&&(FAKEF||Math.random()<.1),sh=res.some(c=>c.sh);FAKEF=0;isW(res)?wsfx(sh):isM(res)?msfx(sh):sfx(b,fk,sh);LASTR=[res,fk];render(res,fk)}

const VC={fire:"#ff7a2f",bolt:"#ffe84a",saber:"#ffd34a",staff:"#ffffff",bomb:"#ff9a3c",boom:"#ff4a1c"};
function bacl(x){return x.duoArt?(x.n=="Yunyun"?"carYd":"carRd"):acl(x.n,x.sh)}
function hb(x){const s=Math.max(0,Math.round(x.shd||0)),t=Math.max(x.mh,x.hp+s);return `<div class="bar hb"><div style="width:${x.hp/t*100}%"></div>${s?`<div class="sd" style="width:${s/t*100}%"></div>`:""}</div>`}

function rb(){if(TAB=="bt"){render();dkPos();if(window.FIO&&document.getElementById("dt"))fiche()}}
function tauntOf(u){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&(x.tnt>0||x.ut>0));return F[0]||null}
function dkRed(d){return Math.max(.25,d.adv>0?.8:0,d.ut>0?(d.ut>=2?.8:.3):0)}
function dkSelf(u,k,mv){
 if(mv.dkadv){u.adv=2;u.advf=1;u.fx="🟡 −80 %";B.log.push(`🟡 ${u.e} ${u.n} → ${mv.nm} (dégâts subis −80 % et +10 % de bouclier par tour pendant 2 tours)`)}
 else{u.ut=2;u.utf=1;u.uhc=0;u.fx="📣 Provocation";B.log.push(`📣 ${u.e} ${u.n} → ${mv.nm} : toutes les attaques ennemies sont attirées sur elle pendant 2 tours (1er tour : −80 % de dégâts subis)`);u.ch=0}
 u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};if(!mv.pre)sfx(k==2?"ult":"click")}
function dkTick(u){
 if(u.dkbt>0){if(u.dkbf)u.dkbf=0;else{u.dkbt--;if(u.dkbt==0){u.dkb=0;B.log.push(`⚔️ ${u.e} ${u.n} : fin du bonus d’attaque du Croisé indestructible`)}}}
 if(u.adv>0){if(u.advf)u.advf=0;else{const g=Math.round(u.mh*.1);u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));u.fx="🛡️+"+g;u.adv--;B.log.push(`🟡 ${u.e} ${u.n} gagne ${g} de bouclier (Je dois encaisser les attaques !)`)}}
 if(u.ut>0){if(u.utf)u.utf=0;else{u.ut--;
  if(u.ut==1){const b0=u.shd||0;u.shd=Math.min(u.mh,Math.round(b0+u.mh*.5));const g=Math.round(u.shd-b0);u.ush=g;u.fx="🛡️+"+g;B.log.push(`🔰 ${u.e} ${u.n} : 2e tour du Croisé indestructible (dégâts subis −30 %, bouclier +${g})`)}
  else if(u.ut==0){const n=u.uhc||0;u.uhc=0;
   if(u.ush>0&&u.hp>0){const lost=Math.min(u.shd||0,u.ush);u.shd=Math.max(0,(u.shd||0)-u.ush);u.fx="🛡️−"+lost;B.log.push(`🛡️ ${u.e} ${u.n} : le bouclier du Croisé indestructible disparaît (−${lost})`)}u.ush=0;
   if(u.hp>0&&n>0){const AL=(u.side=="p"?B.P:B.E).filter(x=>x!=u&&x.hp>0);
    if(AL.length){const al=AL.reduce((m,x)=>x.atk>m.atk?x:m);al.dkb=(al.dkb||0)+10*n;al.dkbt=2;al.dkbf=1;al.fx="⚔️+"+10*n+" %";B.log.push(`⚔️ ${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""} : ${al.e} ${al.n} gagne +${10*n} % d’attaque pendant 2 tours`)}
    else B.log.push(`${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""}, mais n’a aucun allié à renforcer`)}
   else B.log.push(`${u.e} ${u.n} : fin du Croisé indestructible`)}}}}
const DKS=96;
function dkPos(){if(!B)return;const sl=document.querySelector(".dkslot");if(!sl)return;const r=sl.getBoundingClientRect();
 const L=dkList();L.forEach((u,i)=>{const e=uEl(u);if(!e)return;const R=ctr(e);
  e.style.translate=`${Math.round((r.left+r.right)/2-R.x+dkOff(i,L.length,R.w))}px ${Math.round((r.top+r.bottom)/2-R.y)}px`;e.style.zIndex=8})}
/* plusieurs « Croisé indestructible » actifs en même temps : les cartes se rangent côte à côte dans l’emplacement au lieu de se superposer */
function dkList(){return B?[...B.P,...B.E].filter(u=>u.hp>0&&u.ut>0):[]}
function dkOff(i,n,w){return(i-(n-1)/2)*((w||DKS)+8)}

/* ===== Wolbach : passifs, compétences, animations (violet sombre) ===== */
PS.wlu=["Lune écarlate","Régénère automatiquement 10 % de son ultime à chaque tour"];
PS.wsa=["Deuil lunaire","Chaque fois qu’un allié meurt, elle se soigne de 20 % de ses PV max"];
PS.wso=["Dernière lune","Quand elle est seule sur le terrain, elle utilise automatiquement son attaque avancée (une seule fois), puis toutes ses stats augmentent de 15 %"];
const WOLU=p=>`Inflige ${p} % de l’attaque spéciale à 1 ennemi${p==500?"":" (500 % à la 1re utilisation)"}. Perd 100 % de dégâts à chaque utilisation (minimum 100 %). Si l’ennemi meurt, elle récupère 85 % de son ultime au tour suivant`;
KITS["Wolbach"]={mh:100,atk:70,spa:120,def:65,sdf:110,spd:85,ps:["wlu","wsa","wso"],mv:[
 {k:0,t:"p",nm:"Freeze gust",pw:66,sl:10,fz:.3,vfx:"wfrz",pre:1,ds:"Inflige 110 % de l’attaque, réduit la vitesse de la cible de 10 % et a 30 % de chances de la geler"},
 {k:1,t:"s",nm:"Inferno",pw:114,cd:2,aoe:9,wall:1,kheal:20,vfx:"winf",pre:1,ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis. Chaque ennemi tué la soigne de 20 % de ses PV actuels (pas de ses PV max)"},
 {k:2,t:"s",nm:"Explosion divine",pw:300,wdec:60,wmin:60,kult:85,vfx:"wdiv",pre:1,ds:WOLU(500)}]};
function wolDs(u){const m=u.mv[2];if(!m||!m.wdec)return;m.ds=WOLU(Math.round(Math.max(m.wmin||60,m.pw-m.wdec*(u.wuse||0))/.6))}
function wolKill(u,mv,KL){
 if(mv.wdec){u.wuse=(u.wuse||0)+1;wolDs(u)}
 if(!KL||u.hp<=0)return;
 if(mv.kheal){let t=0;for(let i=0;i<KL;i++){const h=Math.min(u.mh-u.hp,Math.round(u.hp*mv.kheal/100));u.hp+=h;t+=h}
  if(t>0){u.fx="💚+"+t;B.log.push(`${u.e} ${u.n} dévore ${KL>1?KL+" ennemis":"un ennemi"} et se soigne de ${t} PV`)}}
 if(mv.kult){u.krc=1;B.log.push(`💥 ${u.e} ${u.n} anéantit sa cible : elle récupérera ${mv.kult} % de son ultime au prochain tour`)}}
function wolTick(u){
 if(u.krc){u.krc=0;u.ch=Math.min(u.need,u.ch+Math.round(u.need*.85));B.log.push(`${u.e} ${u.n} récupère 85 % de son ultime`)}
 if(has(u,"wlu"))u.ch=Math.min(u.need,u.ch+Math.round(u.need*.1))}
function wolGrief(v,u){const h=Math.min(v.mh-v.hp,Math.round(v.mh*.2));if(h>0){v.hp+=h;v.fx="💚+"+h;B.log.push(`${v.e} ${v.n} (${PS.wsa[0]}) : ${u.n} est tombé, elle se soigne de ${h} PV`)}}
async function wolSolo(u){const b=B,E=(u.side=="p"?b.E:b.P).filter(x=>x.hp>0);
 b.log.push(`${u.e} ${u.n} est seule sur le terrain : ${PS.wso[0]} !`);rb();
 if(E.length){u.cd=0;doAct(u,1,E[0]);const po=await castAnim();if(B!==b)return;rb();po&&po()}
 if(u.hp>0){const oh=u.mh;["mh","atk","spa","def","sdf","spd"].forEach(q=>{u[q]=Math.round(u[q]*1.15)});u.hp=Math.min(u.mh,u.hp+(u.mh-oh));u.need=Math.round(u.mh*(u.ndr||.8));u.ch=Math.min(u.ch,u.need);
  if(u.o)["atk","spa","def","sdf","spd"].forEach(q=>{u.o[q]=u[q]});(u.pb=u.pb||[]).push("🌑 Dernière lune : toutes les stats +15 %");
  u.fx="⬆️ +15 %";b.log.push(`${u.e} ${u.n} : toutes ses stats augmentent de 15 %`)}
 rb()}
