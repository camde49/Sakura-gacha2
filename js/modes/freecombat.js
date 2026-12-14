/* =====================================================================
   COMBAT LIBRE — série de victoires, adversaires aléatoires, boss
   Chargé en dernier (voir FILES dans accounts.js), après game.js, combat-ui.js, etc.
   · Série : chaque victoire d'affilée augmente la puissance des adversaires ET les 💎 gagnés.
     Une défaite (ou un abandon, ou une page fermée en plein combat) remet la série à 0.
   · Niveau des adversaires : ils prennent le niveau de TA carte la plus haute niveau DANS L’ÉQUIPE.
     Même formule que pour tes cartes (levels.js) : niveau 1 = 50 % des stats, niveau 100 = 100 %. Se cumule avec la série.
   · Nombre d'adversaires aléatoire (de 1 à « taille de ton équipe + 1 », 4 max) :
     moins il y en a, plus ils sont puissants.
   · Boss : une chance de tomber sur un boss (de plus en plus fréquente avec la série), récompense ×1,5.
   · Sauvegarde : S.fw = série en cours · S.fb = record · S.fpend = combat en cours (anti-triche par rechargement)
   Pour équilibrer : change les valeurs de la section « Réglages » ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof btStart!="function"||typeof btHTML!="function"||typeof frWin!="function"||typeof btRun!="function"||typeof scU!="function"||typeof mkU!="function"){
 console.error("[combat libre] fonctions du jeu introuvables : module non activé");return}

/* ---------- Réglages ----------
   NERF (avant → après) : 10 victoires d'affilée doivent être plutôt simples.
   · puissance par victoire d'affilée : +8 % → +3 %   (10e combat : ×1,24 au lieu de ×1,72)
   · bonus selon le nombre d'adversaires : exposant 0,5 → 0,3   (1 seul adversaire contre 4 cartes : ×1,5 au lieu de ×2)
   · chance de boss : 8 % + 2 %/victoire (35 % max) → 5 % + 1 %/victoire (20 % max)
   · boss : +25 % → +10 % de puissance ; rareté du boss : on monte d'un cran toutes les 8 victoires (au lieu de 4)
   · récompenses (adaptées à la difficulté réduite) : +40 💎/victoire → +25 💎/victoire ; boss ×2 → ×1,5 */
const PW=.03;                 /* +3 % de puissance des adversaires par victoire d'affilée */
const RW=25;                  /* +25 💎 par victoire d'affilée (en plus des 100 💎 de base) */
const EXP=.3;                 /* puissance × (taille de ton équipe ÷ nombre d'adversaires) ^ EXP  → 1 seul adversaire contre 4 cartes : ×1,5 */
const BOSS0=.05,BOSSP=.01,BOSSMAX=.2;   /* chance de boss : 5 % + 1 % par victoire d'affilée, 20 % max */
const BOSSM=1.1;              /* le boss est 10 % plus fort que les autres adversaires */
const BOSSRW=1.5;             /* récompense ×1,5 quand le combat contient un boss */
const BOSSR=["SR","SSR","UR","LR"];      /* raretés possibles du boss : on monte d'un cran toutes les 8 victoires (2 raretés tirées au sort) */
const BOSSSTEP=8;             /* nombre de victoires d'affilée pour monter d'un cran de rareté de boss */

/* ---------- Calculs ---------- */
const ARCV=()=>typeof ARC=="number"?ARC:100;
const streak=()=>Math.max(0,+S.fw||0);
const pw=s=>1+PW*s;
const rw=(s,boss)=>Math.round((ARCV()+RW*s)*(boss?BOSSRW:1));
const bc=s=>Math.min(BOSSMAX,BOSS0+BOSSP*s);
const rnd=a=>a[Math.random()*a.length|0];
const plural=(n,w)=>n+" "+w+(n>1?"s":"");
/* niveau de ta carte la plus haute niveau (cartes de l’équipe) — 100 si le système de niveaux est absent */
const topLv=()=>{
 try{
  const X=window.LEVELS;if(!X||typeof X.lvOf!="function")return 100;
  let m=0;for(const t of S.team){if(t&&t.n)m=Math.max(m,X.lvOf(t.n))}   /* cartes de l’équipe uniquement */
  return m||1}
 catch(e){return 100}};
/* coefficient de stats d'un niveau (même formule que tes cartes) */
const lvm=L=>{const X=window.LEVELS;return X&&typeof X.mult=="function"?X.mult(L):1};

/* ---------- Spiegel : ennemi de raid uniquement ----------
   Hors raid (combat libre, tours, donjons…), un Spiegel adverse est remplacé par une autre carte.
   Les cristaux Spiegel du raid sont créés avec mkU0 (raid.js) : ils ne passent pas par ici. */
const _mkUsp=mkU;
mkU=function(c,side,sh){
 if(c&&c.n=="Spiegel"&&side=="e"){const l=POOL.filter(x=>x.n!="Spiegel");c=l[Math.random()*l.length|0]}
 return _mkUsp.call(this,c,side,sh)};

/* ---------- Lancement d'un combat libre ---------- */
const _btStart=btStart;
btStart=function(){
 const T=S.team.filter(Boolean);if(!T.length)return;
 if(S.fpend)S.fw=0;                       /* le combat précédent n'a jamais été terminé (page fermée) : série perdue */
 const prev=B,_run=btRun;
 btRun=function(){return Promise.resolve()};   /* le jeu crée le combat (musique, effets…) mais on le lance nous-mêmes juste après */
 try{_btStart.apply(this,arguments)}finally{btRun=_run}
 if(!B||B===prev||B.tw)return;
 const b=B,P=b.P,s=streak(),boss=Math.random()<bc(s);
 const n=boss?1+(Math.random()*Math.min(3,P.length)|0):1+(Math.random()*Math.min(4,P.length+1)|0);
 const lvl=topLv();
 const mp=pw(s)*Math.pow(P.length/n,EXP);   /* puissance liée à la série et au nombre d'adversaires */
 const m=mp*lvm(lvl);                       /* … × coefficient du niveau de ta meilleure carte */
 const E=[],pool=POOL.filter(c=>c.n!="Spiegel"),fin=u=>{delete u.twm;return u};
 if(boss){
  const off=Math.min(2,Math.floor(s/BOSSSTEP)),r=BOSSR[off+(Math.random()*2|0)],l=POOL.filter(x=>x.r==r&&x.n!="Spiegel");
  const u=fin(scU(mkU(l.length?rnd(l):rnd(POOL),"e",0),m*BOSSM));u.boss=1;E.push(u)}
 while(E.length<n){const card=pool.splice(Math.random()*pool.length|0,1)[0];E.push(fin(scU(mkU(card,"e",Math.random()<.001),m)))}
 E.forEach(u=>{u.lv=lvl});
 b.E=E;
 b.frs={s,boss,n,m,lvl,rw:rw(s,boss)};
 b.log=[boss?`👑 Un boss apparaît : ${E[0].e} ${E[0].n} !`:"Le combat commence !",
  `⚔️ ${plural(n,"adversaire")} · niveau ${lvl} · puissance ×${mp.toFixed(2)}`];
 if(s>0)b.log.push(`🔥 Série de ${plural(s,"victoire")} : 💎 ${b.frs.rw} à gagner`);
 S.fpend=1;save();
 btRun().catch(e=>console.error(e));render()};

/* ---------- Récompense de victoire ---------- */
const _frWprev=frWin;
frWin=function(){
 if(B&&B.rd)return _frWprev.apply(this,arguments);   /* raid : jetons gérés par raid.js */
 if(!B||B.paid||B.tw)return;
 B.paid=1;
 const f=B.frs;
 if(!f){const a=ARCV();S.d+=a;B.gain=a;B.log.push(`🎁 +${a} 💎`);save();return}
 S.d+=f.rw;B.gain=f.rw;S.fw=f.s+1;S.fb=Math.max(+S.fb||0,S.fw);S.fpend=0;
 B.log.push(`🎁 +${f.rw} 💎${f.boss?" (boss vaincu !)":""} · 🔥 série : ${S.fw}`);save()};

/* ---------- Affichage : menu du combat libre + écran de fin ---------- */
const menu=h=>{
 const s=streak(),T=S.team.filter(Boolean).length,mx=Math.min(4,T+1),L=topLv();
 const info=`<p class="hint">Tes ${plural(T,"carte")} affrontent de 1 à ${plural(mx,"adversaire")} aléatoires : moins ils sont nombreux, plus ils sont puissants.<br>⭐ Les adversaires ont le niveau de la carte la plus haute niveau de ton équipe : <b>Niv. ${L}</b><br>🔥 Série de victoires : <b>${s}</b> · record : ${+S.fb||0}<br>Prochaine victoire : 💎 ${rw(s,0)} (boss : 💎 ${rw(s,1)}) · adversaires ×${pw(s).toFixed(2)} · 👑 chance de boss : ${Math.round(bc(s)*100)} %<br>Une défaite remet la série à 0.</p>`;
 return h.replace(/<p class="hint">Tes \d+ carte[^<]*<\/p>/,()=>info)};
const result=(h,b)=>{
 const f=b.frs;let t="";
 if(b.over=="p")t=`<div class="hint">🔥 Série : <b>${S.fw}</b> victoire${S.fw>1?"s":""} d’affilée${f.boss?" · 👑 boss vaincu !":""} · prochaine : 💎 ${rw(S.fw,0)}</div>`;
 else if(f.lost>0)t=`<div class="hint">💔 Série perdue (${plural(f.lost,"victoire")})</div>`;
 return t?h.replace(/(<div class="bres">[\s\S]*?)(<div class="row1">)/,(m,a,c)=>a+t+c):h};

const _btHTML=btHTML;
btHTML=function(){
 const b=B;
 try{   /* défaite ou abandon : la série retombe à 0 (une seule fois par combat) */
  if(b&&b.frs&&b.over=="e"&&!b.frl){b.frl=1;b.frs.lost=streak();S.fw=0;S.fpend=0;save()}
 }catch(e){console.error("[combat libre]",e)}
 let h=_btHTML.apply(this,arguments);
 try{
  if(typeof h=="string"){
   if(!b){if(BT=="free"&&h.indexOf('onclick="btStart()"')>=0)h=menu(h)}
   else if(b.frs&&b.over)h=result(h,b)}
 }catch(e){console.error("[combat libre]",e)}
 return h};
/* données du combat libre, lues par combatmenu.js (menu du combat libre) */
window.FREEC={streak,pw,rw,bc,topLv,PW};
})();
