/* Probabilités, pity et invocations — extrait sans réécriture de game.js. */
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
  const c=roll(need);res.push({...c,sh:fsh||(typeof bmPull=="function"&&bmPull(c))||Math.random()<.001,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
 res.forEach(c=>{S.col[c.n]=(S.col[c.n]||0)+1;if(c.sh)S.sh[c.n]=(S.sh[c.n]||0)+1});
 save();msg="";const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&!isW(res)&&!isM(res)&&(FAKEF||Math.random()<.1),sh=res.some(c=>c.sh);FAKEF=0;isW(res)?wsfx(sh):isM(res)?msfx(sh):sfx(b,fk,sh);LASTR=[res,fk];render(res,fk)}
