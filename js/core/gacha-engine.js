/* Probabilités, pity et invocations — extrait sans réécriture de game.js. */
function pickR(min){
 
 if(FORCE){const f=FORCE;FORCE=null;return f}if((S.ur[BST]||0)>=199)return"UR";if((S.pity[BST]||0)>=49)return Math.random()<.1?"UR":"SSR";const ks=min?["SR","SSR","UR","LR","SEC"]:Object.keys(R);
 let t=ks.reduce((s,k)=>s+R[k].w,0)*Math.random();
 for(const k of ks){t-=R[k].w;if(t<=0)return k}return ks[0]}
let FCARD=null;
function roll(min){if(FCARD){const c=POOL.find(x=>x.n==FCARD);FCARD=null;if(c){FORCE=null;return c}}const fo=FORCE,r=pickR(min);if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1};
 const l=POOL.filter(c=>c.r==r&&(c.b||0)==BST);return l[Math.random()*l.length|0]}
/* Compte ☁️ : le tirage est exécuté par le serveur (sg_summon : coût, taux, pity, garanties). Les tirages de test admin restent locaux. */
let SUMB=0;
async function summonSrv(n){
 if(SUMB)return;const cost=n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 SUMB=1;
 try{const r=await SGE.summon(n,BST,S.tp&&S.tp[BST]);
  if(!r||!r.ok){sfx("no");msg=r&&r.e=="poor"?"Pas assez de diamants 💎":"Invocation refusée par le serveur";return render()}
  if(S.tp&&typeof S.tp=="object"){if(r.tp&&Object.keys(r.tp).length)S.tp[BST]=r.tp;else delete S.tp[BST]}
  const res=[],seen={};
  for(const o of r.cards){const c=POOL.find(x=>x.n==o.n&&(x.b||0)==BST)||POOL.find(x=>x.n==o.n);if(!c)continue;
   res.push({...c,sh:!!o.sh,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
  summonFinish(res)}
 catch(e){console.warn("[gacha] serveur injoignable",e);sfx("no");msg="Serveur injoignable : réessaie dans un instant.";render()}
 finally{SUMB=0}}
function summon(n,c0){
 if(window.SGE&&SGE.on&&!(typeof ADM=="function"&&ADM()&&(c0!=null||FORCE||FCARD||FSH)))return summonSrv(n);
 const cost=c0!=null?c0:n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 S.d-=cost;const res=[],seen={},fsh=FSH;FSH=0;
 for(let i=0;i<n;i++){
  const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");
  const c=roll(need);res.push({...c,sh:fsh||(typeof bmPull=="function"&&bmPull(c))||Math.random()<.001,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
 summonFinish(res)}
function summonFinish(res){
 res.forEach(c=>{S.col[c.n]=(S.col[c.n]||0)+1;if(c.sh)S.sh[c.n]=(S.sh[c.n]||0)+1});
 save();msg="";const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&!isW(res)&&!isM(res)&&(FAKEF||Math.random()<.1),sh=res.some(c=>c.sh);FAKEF=0;isW(res)?wsfx(sh):isM(res)?msfx(sh):sfx(b,fk,sh);LASTR=[res,fk];render(res,fk)}
