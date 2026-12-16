/* Kit et mécaniques de Darkness — extrait sans réécriture de game.js. */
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

