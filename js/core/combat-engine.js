/* Mécaniques et orchestration du combat — extrait sans réécriture de game.js. */
function hs(s){let h=7;for(const q of s)h=(h*31+q.charCodeAt(0))%100003;return h}
function has(u,p){return u.ps.includes(p)}
function spd(u){return u.spd*(has(u,"cel")?1.3:1)*(u.slt>0?1-(u.slw||0)/100:1)*cm(u,"spd")*(u.spt>0?1+(u.spb||0)/100:1)*(1+.05*(u.sps||0))}
function av(u){return[0,1,2].filter(k=>k==0?u.bcd<=0:k==1?u.cd<=0:u.ch>=u.need&&(!u.mv[2].rez||canRez(u))&&!(u.mv[2].dkult&&u.ut>0)&&(!u.mv[2].ex||(u.side=="p"?B.P:B.E).some(z=>z!==u&&z.hp>0)))}
const sl=ms=>new Promise(r=>setTimeout(r,ms));
function lk(){return !!(B&&!B.over)}
/* Équilibrage booster Konosuba : cd = recharge de l’attaque avancée (tours) · nd = dégâts infligés + reçus nécessaires à l’ultime (pour les PV de base) */
const BAL={
 "Luna":{cd:2,nd:60},
 "Sena":{cd:2,nd:80},
 "Keith":{cd:2,nd:85},
 "Grenouille géante":{cd:2,nd:64},
 "Yunyun":{cd:2,nd:145},
 "Mitsurugi":{cd:3,nd:135},
 "Beldia":{cd:2,nd:90},
 "Dust":{cd:2,nd:100},
 "Chris":{cd:2,nd:65},
 "Eris":{cd:3,nd:90},
 "Vanir":{cd:2,nd:155},
 "Darkness":{cd:3,nd:130},
 "Wiz":{cd:3,nd:195},
 "Aqua":{cd:2,nd:70},
 "Satou Kazuma":{cd:2,nd:65},
 "Megumin":{cd:3,nd:365},
 "Wolbach":{cd:4,nd:295}};
/* Durée des combats : multiplicateur de PV de toutes les unités (les jauges d’ultime augmentent d’un facteur NDM, moins vite que les PV pour garder des ultimes atteignables) */
let HPM=2.5,NDM=1.5;const EPUI=12;
function mkU(c,side,sh){const u=mkU0(c,side,sh),K=c.kit&&KITS[c.n];
 if(K){u.mh=u.hp=K.mh;u.atk=K.atk;u.spa=K.spa;u.def=K.def;u.sdf=K.sdf;u.spd=K.spd;u.ps=[...K.ps];u.mv=K.mv.map(m=>({...m}));u.need=Math.round(u.mh*(u.ndr||.8))}
 const Bl=BAL[c.n];if(Bl&&!(c.b>0)){u.ndr=Bl.nd/u.mh;u.need=Bl.nd;if(u.mv[1])u.mv[1].cd=Bl.cd}
 if(HPM!=1){u.mh=u.hp=Math.round(u.mh*HPM);u.need=Math.round(u.need*NDM);u.ndr=u.need/u.mh}
 u.bk=c.b||0;return u}
function mal(u){return u.blk>0||u.slt>0||u.imm>0||u.dfd>0||u.dft>0||u.rev>0||u.sdd>0||u.brn>0||(u.cur&&u.cur.t>0)}
function cm(u,k){return u.cur&&u.cur.t>0&&u.cur.k==k?.8:1}
function eatk(u){return u.atk*(1+(u.dkb||0)/100)*(1+.05*(u.ak||0)+(has(u,"gbo")?.25*(1-u.hp/u.mh):0))*cm(u,"atk")}
function edef(u){return Math.max(0,u.def-5*(u.dfd||0))*(u.dft>0?.9:1)*(u.jd>0?.5:1)*cm(u,"def")}
function esdf(u){const A=u.side=="p"?B.P:B.E;return cm(u,"sdf")*(u.sdd>0?.8:1)*(u.jd>0?.5:1)*u.sdf*(1+(A.some(a=>a.hp>0&&has(a,"emp"))?.05:0)+(u.sdb>0?.2:0))}
function mkU0(c,side,sh){const H=hs(c.k||c.n),ri=RK.indexOf(c.r),pw=1+ri*.08,ph=H%2==0,th=["Pétale","Flamme","Vague"][c.b||0],
 mh=c.h*12+40,ma=c.a*8+14,sb=c.a*4+10,df=c.h*3+14,T=ph?"p":"s",t2=H%3==0?(ph?"s":"p"):T,nm=(t,l)=>VB[t][l][H%3]+" "+th,ps=[],np=[H%2,1,1,2,2,3,3][ri];
 for(let k=0;ps.length<np;k++){const p=PK[(H+k*5)%PK.length];if(!ps.includes(p))ps.push(p)}
 return{n:c.n,r:c.r,sh:sh?1:0,e:sh?(ALT[c.n]||c.s):c.e,side,mh,hp:mh,atk:ph?ma:sb,spa:ph?sb:ma,def:df+(ph?6:-4),sdf:df+(ph?-4:6),spd:35+(H*7)%45+ri*3,
  mv:[{k:0,t:T,nm:nm(T,0),pw:Math.round(40*pw)},{k:1,t:t2,nm:nm(t2,1),pw:Math.round(70*pw),cd:ri>=2?3:2},{k:2,t:T,nm:nm(T,2),pw:Math.round(120*pw)}],
  ps,cd:0,bcd:0,ch:0,need:Math.round(mh*.8),fx:""}}
function ko(u){if(u.hp<=0&&!u.dead&&has(u,"kzr")&&!u.kzu&&(u.side=="p"?B.P:B.E).filter(z=>z!==u&&z.bk===0).length>=2){u.kzu=1;u.hp=Math.round(u.mh*.3);u.imm=0;u.frz=0;u.brn=0;u.fx="✨ "+u.hp;B.log.push(`✨ ${u.e} ${u.n} revient à la vie avec 30 % de ses PV (${u.hp}) !`);return}if(u.hp<=0&&!u.dead){u.hp=0;u.dead=1;B.log.push(`💀 ${u.n} est K.O.`);(u.side=="p"?B.P:B.E).forEach(v=>{if(v.hp>0&&has(v,"ven")&&!(v.ut>0))v.ch+=30;if(v.hp>0&&v!==u&&has(v,"wsa"))wolGrief(v,u)})}}
/* Affichage des dégâts au-dessus d’un personnage : cumule TOUS les coups reçus pendant la même action (attaques multi-coups, critique bonus…)
   et indique aussi le bouclier absorbé (avant : seul le dernier coup, après absorption du bouclier, était affiché).
   Le cumul repart de zéro dès que le texte affiché a été effacé ou remplacé (début de chaque action). */
function dfx(d,n,ab,cr){const k=d.dfk,s=k&&d.fx===k.t?k:{n:0,ab:0,cr:0,h:[]};s.n+=n;s.ab+=ab;if(cr)s.cr=1;
 /* chaque coup est listé séparément (attaques multi-coups : « −12 −13 −15 » puis le total), au lieu d’un seul chiffre */
 (s.h=s.h||[]).push({n,ab,cr:cr?1:0});
 const one=h=>(h.cr?"💥":"")+(h.n>0?"−"+h.n+(h.ab>0?" 🛡️−"+h.ab:""):h.ab>0?"🛡️−"+h.ab:"🛡️");
 if(s.h.length<2)s.t=(s.cr?"💥":"")+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 else s.t=s.h.map(one).join(" ")+"\n= "+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 d.fx=s.t;d.dfk=s}
function hit(a,d,mv){
 hit.ab=0;hit.crit=0;hit.dg=0;if(dgc(d)>0&&!(d.rev>0)&&Math.random()<dgc(d)){d.fx="💨";hit.dg=1;return 0}
 let x=mv.pw*(mv.t=="p"?eatk(a):a.spa*cm(a,"spa"))/((mv.t=="p"?edef(d):esdf(d))*(1-(mv.pen||0))+60);
 if(has(a,"rag")&&a.hp<a.mh/2)x*=1.3;
 if(has(a,"aut")&&mal(d))x*=1.1;
 if(has(a,"mit")&&d.boss)x*=1.1;
 if(has(a,"meg")&&mv.t=="s")x*=1+.1*(a.sdm||0);
 x*=hit.bm||1;if(a.blk)x*=.5;if(a.dgt>0)x*=1+(a.dgb||0)/100;
 hit.crit=0;const cc=(mv.crit||0)+((a.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"mit"))?.1:0);if(cc>0&&Math.random()<cc){x*=2;hit.crit=1}
 if(mv.k==0&&has(a,"bru"))x*=1.4;
 if(mv.t=="p"&&has(d,"arm")||mv.t=="s"&&has(d,"voi"))x*=.85;
 if(has(d,"dkp"))x*=1-dkRed(d);
 let n=Math.max(1,Math.round(x*(.9+Math.random()*.2))),ab=0;
 if(d.shd>0){ab=Math.min(Math.round(d.shd),n);d.shd=Math.max(0,d.shd-ab);n-=ab}
 hit.ab=ab;
 if(n>=d.hp&&has(d,"ten")&&!d.tu){d.tu=1;n=Math.max(0,d.hp-1);B.log.push(`${d.e} ${d.n} résiste (Ténacité) !`)}
 d.hp-=n;dfx(d,n,ab,hit.crit);
 /* Darkness : sa jauge d’ultime ne se charge pas pendant « Croisé indestructible » (u.ut>0) */
 if(!(a.ut>0))a.ch+=(n+ab)*(has(a,"cha")?1.5:1);if(!(d.ut>0))d.ch+=(n+ab)*(has(d,"cha")?1.5:1);
 if(has(a,"lic")&&mv.t=="s")a.hp=Math.min(a.mh,a.hp+Math.round(n*.12));
 if(has(a,"vam"))a.hp=Math.min(a.mh,a.hp+Math.round(n*.2));
 if(mv.k==2&&has(d,"mas")){const r=Math.round(n*.2);a.hp-=r;a.fx="−"+r;B.log.push(`🎭 Masque de Vanir renvoie ${r} dégâts à ${a.e} ${a.n}`)}
 if(mv.t=="p"&&has(d,"eps")){const r=Math.round(n*.1);a.hp-=r;a.fx="−"+r}
 if(d.hp>0&&d.hp<d.mh*.2&&!d.fz&&(d.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"for"))){d.fz=1;const hh=Math.round(d.mh*.15);d.hp=Math.min(d.mh,d.hp+hh);B.log.push(`🍀 Déesse de la fortune : ${d.e} ${d.n} est soigné (+${hh})`)}
 if(has(a,"gre"))d.dfd=Math.min(5,(d.dfd||0)+1);
 ko(d);ko(a);return n}
function doAct(u,k,t){const mv=u.mv[k];B.la=null;if(has(u,"meg")&&k!=2&&u.ch>=u.need)u.ovc=1;if(k==1)u.cd=mv.cd;if(k==0&&has(u,"bru"))u.bcd=2;
 if(mv.self)t=u;if(!mv.sup&&!mv.all){const tk=tauntOf(u);if(tk)t=tk}kzQ(u,k,mv.sup||mv.all?null:t);
 if(mv.blind){t.blk=1;t.fx="🌫️";u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv};B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${t.e} ${t.n} : tous ses coups ratent… mais ${t.n} est aveuglé (dégâts de sa prochaine attaque −50 %)`);if(!mv.pre)sfx("click");return}
 if(mv.sup){const p=[];if(mv.dkadv||mv.dkult){dkSelf(u,k,mv);return}
  if(mv.dgb){const AL=(u.side=="p"?B.P:B.E).filter(x=>x.hp>0);AL.forEach(x=>{x.dgb=mv.dgb;x.dgt=2;x.fx="⚔️+"+mv.dgb+" %";if(mv.vfx)x.va=mv.vfx});p.push("⚔️ dégâts et dégâts spé +"+mv.dgb+" % pendant 2 tours")}
  if(mv.rez){t.hp=Math.round(t.mh*mv.rez/100);t.dead=0;t.shd=0;t.ch=0;t.slt=0;t.imm=0;t.frz=0;t.brn=0;t.rev=0;t.sdd=0;t.dfd=0;t.dft=0;t.jd=0;t.cur=null;t.sdb=0;t.spt=0;u.rzu=1;p.push("✨ ressuscité ("+t.hp+" PV)")}
  if(mv.sh){const g=Math.round(t.mh*mv.sh/100);t.shd=Math.min(t.mh,Math.round((t.shd||0)+g));p.push("🛡️ +"+g)}
  if(mv.sb){t.sdb=2;p.push("🔰 +"+mv.sb+" %")}
  if(mv.heal){const h=Math.min(t.mh-t.hp,Math.round(t.mh*mv.heal/100));t.hp+=h;p.push("💚 +"+h+" PV")}
  if(mv.spb){t.spb=mv.spb;t.spt=2;p.push("⚡ +"+mv.spb+" %")}
  if(mv.ug){const pc=(mv.ugs||[]).includes(t.n)?mv.ugb:mv.ug;if(t.ut>0)p.push("⚡ jauge bloquée (ultime en cours)");else{t.ch=Math.min(t.need,t.ch+Math.round(t.need*pc/100));p.push("⚡ jauge d’ultime +"+pc+" %")}}
   if(k==2)u.ch=0;t.fx=p[0];if(mv.vfx){u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv}}
  B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${mv.dgb?"toute l’équipe":t.e+" "+t.n} (${p.join(" · ")})`);if(!mv.pre)sfx(k==2?"ult":"click");return}
 if(mv.all){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);F.forEach(x=>{x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2;x.fx="🐌"});if(mv.vfx){u.vs=mv.vfx;F.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}B.log.push(`${u.e} ${u.n} → ${mv.nm} (🐌 vitesse −${mv.sl} % sur tous les ennemis)`);sfx("hit");return}
 hit.bm=1+((B.nx&&B.nx[u.side])||0);const bmv=hit.bm;if(B.nx)B.nx[u.side]=0;
 const L=B.log.length,tg=[t];
 if(mv.kn){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);tg.push(F[Math.random()*F.length|0])}
 if(mv.aoe)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&x!=t).sort(()=>Math.random()-.5).slice(0,mv.aoe-1).forEach(x=>tg.push(x));
 let n=0,ab=0,cr=0,dg=0;const sx=[];
 const adj=new Set(),FE=(u.side=="p"?B.E:B.P),mp=mv.adj&&u.ovc?1.5:1;
 if(mv.adj){if(u.ovc)FE.forEach(x=>{if(x.hp>0&&x!=t){tg.push(x);adj.add(x)}});else{const i=FE.indexOf(t);[i-1,i+1].forEach(j=>{const x=FE[j];if(x&&x.hp>0){tg.push(x);adj.add(x)}})}}
 {const tk=tauntOf(u);if(tk){tg.length=0;tg.push(tk);adj.clear()}}
 {const kz=(u.side=="p"?B.E:B.P).find(z=>z.hp>0&&z.pull>0&&has(z,"kzm")),i=kz?tg.findIndex(x=>x.n=="Megumin"):-1;if(i>=0){const m=tg[i];kz.pull=0;kz.atr=1;if(adj.has(m)){adj.delete(m);adj.add(kz)}if(tg.includes(kz))tg.splice(i,1);else tg[i]=kz;B.log.push(`${kz.e} ${kz.n} attire l’attaque visant ${m.n} !`)}}
 const W0=tg.filter(x=>x.hp>0),pwv=mv.wdec?Math.max(mv.wmin||60,mv.pw-mv.wdec*(u.wuse||0)):mv.pw;for(const x of tg){const mm=adj.has(x)?{...mv,pw:pwv*mp/2}:{...mv,pw:pwv*mp};if(mv.dm)mm.pw=isDM(x)?mv.dm[0]:mv.dm[1];if(mv.ib&&x.imm>0)mm.pw*=1+mv.ib;if(mv.rv)x.rev=2;if(mv.st==1)sx.push(stealB(u,x));for(let j=0,H=(u.lh=mv.h2&&Math.random()<mv.h2?2:(mv.hits||1));j<H&&x.hp>0;j++){n+=hit(u,x,mm);ab+=hit.ab||0;cr+=hit.crit||0;dg+=hit.dg||0}
  if(x.hp>0){if(mv.stl)sx.push(kzSteal(u,x,mv.stl));if(mv.sl){x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2}if(mv.imm!=null&&Math.random()<mv.imm)x.imm=Math.max(x.imm||0,1);if(mv.fz!=null&&Math.random()<mv.fz){x.imm=Math.max(x.imm||0,Math.random()<.5?1:2);x.frz=1}if(mv.sdd)x.sdd=2;if(mv.brn!=null&&Math.random()<mv.brn)x.brn=2;if(mv.cu){const K=["atk","spa","def","sdf","spd"];let bk=K[0];K.forEach(q=>{if(x[q]>x[bk])bk=q});x.cur={k:bk,t:2}}}}
 if(mv.st==2)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0).forEach(x=>sx.push(stealL(u,x)));
 if(mv.sd)u.dft=1;if(mv.wdec||mv.kheal)wolKill(u,mv,W0.filter(x=>x.hp<=0).length);
 for(const x of tg){if(x.hp>0&&has(x,"dkp")){const h=Math.min(x.mh-x.hp,Math.round(x.mh*.05));if(h>0){x.hp+=h;B.log.push(`💚 ${x.e} ${x.n} (Endurance de croisée) récupère ${h} PV`)}}if(x.ut>0)x.uhc=(x.uhc||0)+1}
 if(u.blk)u.blk=0;B.P.forEach(z=>z.atr=0);B.E.forEach(z=>z.atr=0);
 if(mv.vfx){u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}
  if(mv.selfimm)u.imm=Math.max(u.imm||0,mv.selfimm);
 if(mv.selfimm&&has(u,"meg")){const kz=(u.side=="p"?B.P:B.E).find(z=>z.hp>0&&has(z,"kzm"));if(kz){u.imm=Math.ceil(u.imm/2);kz.pull=1;B.log.push(`${kz.e} ${kz.n} aide ${u.n} : immobilisation divisée par 2 (${u.imm} tours) et il attirera la prochaine attaque qui la vise`)}}
 if(has(u,"meg")){u.sdm=(u.sdm||0)+1;if(k==2)u.ovc=0}
 if(mv.nxb||(has(u,"tal")&&k==1)){B.nx=B.nx||{p:0,e:0};B.nx[u.side]+=(mv.nxb||0)+(has(u,"tal")&&k==1?.1:0)}
 if(has(u,"exp"))u.ak=Math.min(3,(u.ak||0)+1);
 if(k==2)u.ch=0;B.log.splice(L,0,`${u.e} ${u.n} → ${mv.nm} sur ${tg.map(x=>x.e+" "+x.n).join(", ")} (−${n}${ab?" · 🛡️ −"+ab:""}${cr?" · 💥 critique":""}${dg?" · 💨 esquive":""}${sx.length?" · 🥷 "+sx.join(", "):""}${bmv>1?" · ⬆️ +"+Math.round((bmv-1)*100)+" %":""}${mv.dm?(isDM(t)?" · 😈 démon / mort-vivant : 350 %":" · cible normale : 150 %"):""})`);
 if(!mv.pre)sfx(k==2?"ult":"hit");
 if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
 if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
function btAI(u){const dA=(x,k,t)=>k==2?(B.pend=()=>doAct(x,k,t)):doAct(x,k,t);const a=av(u),tg=B.P.filter(x=>x.hp>0);
 const k=a.includes(2)?2:a.includes(1)&&Math.random()<.8?1:a.includes(0)?0:a.includes(1)?1:-1;
 if(k<0){B.log.push(`${u.e} ${u.n} se repose.`);return}
 if(u.mv[k].ug){const m=u.mv[k],al=B.E.filter(x=>x!==u&&x.hp>0),pr=x=>(m.ugs||[]).includes(x.n)?1:0;return dA(u,k,al.sort((p,q)=>pr(q)-pr(p)||q.ch/q.need-p.ch/p.need)[0])}if(u.mv[k].sup){const al=B.E.filter(x=>u.mv[k].rez?x.hp<=0:x.hp>0);return dA(u,k,al.reduce((m,x)=>x.hp/x.mh<m.hp/m.mh?x:m))}
 dA(u,k,Math.random()<.6?tg.reduce((m,x)=>x.hp<m.hp?x:m):tg[Math.random()*tg.length|0])}
function btStart(){const T=S.team.filter(Boolean);if(!T.length)return;sfx("click");
 const P=T.map(t=>applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),ciOf(t.n))),pl=[...POOL],E=[];
 while(E.length<P.length)E.push(mkU(pl.splice(Math.random()*pl.length|0,1)[0],"e",Math.random()<.001));
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,log:["Le combat commence !"],over:null,res:null};btRun().catch(e=>console.error(e));render()}
/* Garde-fou : une étape du tour (animation, vidéo, enchaînement) qui plante ou ne se termine jamais ne doit pas figer le combat. */
function sgSafe(fn,ms,label){let t=0;return Promise.race([new Promise(r=>r(fn())),new Promise(r=>{t=setTimeout(()=>{console.warn("[combat] étape trop longue, on continue :",label);r(null)},ms)})]).catch(e=>{console.error("[combat] "+label,e);return null}).finally(()=>clearTimeout(t))}
async function btRun(){const b=B;if(!b)return;const g=b.gen=(b.gen||0)+1,dead=()=>B!==b||b.gen!==g;b.crash=0;
 try{
 if(!b.rvd){b.rvd=1;kzInit(b);[...b.P,...b.E].forEach(u=>{if(has(u,"dkp")){u.tnt=1;b.log.push(`📣 ${u.e} ${u.n} attire toutes les attaques ce tour-ci !`)}});const A=[...b.P,...b.E];if(A.some(z=>z.n=="Megumin"))A.forEach(u=>{if(has(u,"riv")){u.mh=Math.round(u.mh*1.2);u.hp=u.mh;for(const q of["atk","spa","def","sdf","spd"])u[q]=Math.round(u[q]*1.2);u.need=Math.round(u.mh*(u.ndr||.8));u.rvb=1;b.log.push(`🔥 Rival : ${u.n} gagne +20 % dans chaque stat !`)}})}
 if(!b.o0){b.o0=1;[...b.P,...b.E].forEach(u=>{u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}})}
  while(!b.over&&!dead()){
  if(!b.resume){b.order=[...b.P,...b.E].filter(u=>u.hp>0).sort((x,y)=>spd(y)-spd(x)||Math.random()-.5);b.oi=-1}b.resume=0;
  while(++b.oi<b.order.length){const u=b.order[b.oi];
   if(dead()||b.over)return;if(u.hp<=0)continue;
   [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});b.cur=u;b.mv=null;b.info=u;u.dft=0;rb();await sgSafe(()=>duoCheck(b),90000,"début de tour");if(dead()||b.over)return;rb();
   if(u.imm>0){u.imm--;if(u.jd>0)u.jd--;b.log.push(`${u.frz?"❄️":"⛓️"} ${u.e} ${u.n} est ${u.frz?"gelé":"immobilisé"} et passe son tour.`);if(!u.imm&&u.frz){u.frz=0;u.slw=25;u.slt=2}rb();await sl(900);continue}
   if(has(u,"wso")&&!u.wsd&&(u.side=="p"?b.P:b.E).filter(z=>z.hp>0).length==1){u.wsd=1;await wolSolo(u);if(dead())return;await sl(900);continue}
    if(u.side=="e"){await sl(800);if(dead()||b.over)return;
     try{if(duoOK(u)){await sgSafe(()=>duoSeq(u),90000,"duo");if(dead())return}else{btAI(u);if(b.pend){const f=b.pend;b.pend=null;await sgSafe(()=>ultIntro(u,u.mv[2]),60000,"intro ultime");if(dead())return;f()}const po=await sgSafe(()=>castAnim(),110000,"animation d’attaque");if(dead())return;rb();typeof po=="function"&&po();await sgSafe(()=>kzChain(),110000,"enchaînement")}}
     catch(e){console.error("[combat] tour adverse",e);if(dead())return;b.pend=null;b.la=null;chkOver();rb()}}
   else if(av(u).length)await new Promise(r=>{b.res=r;try{rb()}catch(e){console.error("[combat] affichage",e)}});
   else{b.log.push(`${u.e} ${u.n} ne peut pas agir.`);rb()}
   if(dead())return;await sl(900)}
  if(b.over)return;b.ending=1;
  for(const u of [...b.P,...b.E]){if(u.hp<=0)continue;wolTick(u);if(u.cd>0)u.cd--;if(u.tnt>0)u.tnt--;dkTick(u);if(u.bcd>0)u.bcd--;if(u.sdb>0)u.sdb--;if(u.dgt>0)u.dgt--;if(u.slt>0)u.slt--;if(u.spt>0)u.spt--;if(u.rev>0)u.rev--;if(u.sdd>0)u.sdd--;if(u.cur&&u.cur.t>0)u.cur.t--;if(has(u,"reg"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.06));if(has(u,"cim"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.05));if(has(u,"aqp"))aquaPas(u);if(u.brn>0){u.brn--;const bd=Math.max(1,Math.round(u.mh*.1));u.hp-=bd;u.fx="🔥−"+bd;b.log.push(`🔥 ${u.e} ${u.n} subit la brûlure (−${bd})`);ko(u)}}
  if(b.round>=EPUI){const pc=Math.min(50,5*(b.round-EPUI+1));for(const u of[...b.P,...b.E])if(u.hp>0){const d=Math.max(1,Math.round(u.mh*pc/100));u.hp-=d;u.fx="⌛−"+d;ko(u)}b.log.push(`⌛ Épuisement : toutes les unités perdent ${pc} % de leurs PV max`)}
   kzTick();chkOver();if(b.over){rb();return}
  b.ending=0;b.round++;b.log.push(`— Tour ${b.round} —`)}
 }catch(e){console.error("[combat] boucle de tour",e);if(!dead())b.crash=1}}
/* Reprise automatique : quelle que soit la cause, un combat ne reste jamais figé. La boucle relancée passe au combattant suivant. */
function sgUnstick(){const b=B;if(!b||b.over||!b.gen)return;console.warn("[combat] tour bloqué : reprise automatique",b.cur&&b.cur.n);
 if(b.ending){b.ending=0;b.resume=0;b.round++}else b.resume=1;
 b.res=b.mv=b.la=b.pend=null;b.busy=0;b.fr=[];b.fq=[];b.log.push("⚠️ Tour bloqué : reprise automatique");
 try{chkOver();rb()}catch(e){console.error("[combat] reprise",e)}
 if(!b.over)btRun().catch(e=>console.error(e))}
{let sig="",idle=0;setInterval(()=>{try{const b=typeof B!="undefined"&&B;
 /* b.gen : seulement l'appareil qui fait tourner le combat (pas l'invité en ligne) */
 if(!b||b.over||!b.gen||document.hidden){idle=0;return}
 const s=[b.gen,b.round,b.oi,b.log.length,b.cur&&b.cur.n,!!b.res,!!b.busy].join();
 if(s!==sig){sig=s;idle=0;return}idle++;
 if(b.crash){if(idle>=2){idle=0;sgUnstick()}return}
 if(b.res){if(b.busy&&idle>=60){idle=0;b.busy=0;rb()}return} /* le jeu attend le joueur */
 if(idle>=(b.pvp?130:60)){idle=0;sgUnstick()}}catch(e){console.error("[combat] surveillance",e)}},1000)}
function btDo(i){const b=B;if(!b||!b.res||b.mv==null)return;const t=(b.cur.mv[b.mv].sup?b.P:b.E)[i];if(!t||(b.cur.mv[b.mv].ex&&t===b.cur)||(b.cur.mv[b.mv].rez?t.hp>0:t.hp<=0))return;
 const u=b.cur,k=b.mv,r=b.res;b.mv=null;b.res=null;
 const go=async()=>{if(B!==b)return;
  try{
   doAct(u,k,t);
   if(b.la){
    let po=null;
    try{po=await Promise.race([castAnim(),new Promise(resolve=>setTimeout(()=>resolve(null),12000))])}
    catch(e){console.error("[combat] animation d’attaque",e)}
    if(B!==b)return;rb();if(typeof po==="function")po();
   }else rb();
   try{await Promise.race([kzChain(),new Promise(resolve=>setTimeout(resolve,15000))])}
   catch(e){console.error("[combat] chaîne d’actions",e)}
  }catch(e){console.error("[combat] action",e)}
  finally{if(B===b){try{rb()}catch(e){console.error("[combat] affichage",e)}r()}}
 };
 if(k==2)sgSafe(()=>ultIntro(u,u.mv[2]),60000,"intro ultime").then(go);else go()}
function btMove(k){const b=B;if(!b||!b.res||b.over)return;if(b.mv===k){sfx("click");b.mv=null;rb();return}/* re-cliquer sur l’attaque choisie = la désélectionner */
 if(!av(b.cur).includes(k))return;sfx("click");b.mv=k;
 const mm=b.cur.mv[k];if(mm.self){btDo(b.P.indexOf(b.cur));return}if(!mm.sup&&!mm.all){const tk=tauntOf(b.cur);if(tk){btDo(b.E.indexOf(tk));return}}
 const al=(mm.sup?b.P:b.E).map((u,i)=>(mm.rez?u.hp<=0:u.hp>0)&&!(mm.ex&&u===b.cur)?i:-1).filter(i=>i>=0);if(al.length==1||b.cur.mv[k].all||b.cur.mv[k].wall)btDo(al[0]);else rb()}

/* ===== Duo explosif (Yunyun + Megumin) ===== */
function duoPair(u){const A=u.side=="p"?B.P:B.E,y=A.find(z=>z.n=="Yunyun"&&has(z,"duo")),m=A.find(z=>z.n=="Megumin"&&has(z,"meg"));return y&&m?{y,m}:null}
async function duoCheck(b){for(const side of["p","e"]){const A=side=="p"?b.P:b.E;if(!A.length)continue;b.duo=b.duo||{};if(b.duo[side])continue;
  const pr=duoPair(A[0]);if(!pr)continue;const{y,m}=pr;if(y.hp<=0||m.hp<=0||y.ch<y.need||m.ch<m.need)continue;
  b.duo[side]={rd:b.round,used:0};b.log.push(`💞 ${y.n} et ${m.n} sont à leur apogée : le Duo explosif s’éveille !`);
  duoPre();y.duoAn=m.duoAn=1;rb();sfx("ult");await sl(1000);if(B!==b)return;
  y.duoArt=m.duoArt=1;y.duoAn=m.duoAn=2;rb();await sl(900);
  y.duoAn=m.duoAn=0;if(B===b)rb()}}
function duoOK(u){if(!B||B.over||!u||(!has(u,"duo")&&!has(u,"meg")))return false;const pr=duoPair(u),d=B.duo&&B.duo[u.side];
  return !!(pr&&d&&!d.used&&B.round>d.rd&&pr.y.hp>0&&pr.m.hp>0&&!(pr.y.imm>0)&&!(pr.m.imm>0)&&(u==pr.y||u==pr.m))}
function duoVideo(){return new Promise(res=>{let o=document.getElementById("duov");if(o)o.remove();
  if(!window.DUOURL){window.DUOURL="assets/video/duo_hd.mp4"}
  o=document.createElement("div");o.id="duov";o.innerHTML=`<video src="${window.DUOURL}" playsinline autoplay preload="auto"></video><button>Passer ⏭</button>`;document.body.appendChild(o);
  fsOn();try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})}catch(e){}
  const v=o.querySelector("video");try{v.volume=FXV*VOLV}catch(e){}let done=0;const end=()=>{if(done)return;done=1;try{v.pause()}catch(e){}o.remove();res()};
  v.onended=end;v.onerror=end;o.querySelector("button").onclick=end;
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end)})})}
function duoAct(u){const{y,m}=duoPair(u),F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);B.duo[u.side].used=1;m.vs="boom";y.vs="saber";F.forEach(x=>x.va="boom");
  hit.bm=1;let n=0,ab=0;const mv={k:3,t:"s",nm:"Attaque jointe",pw:480};
  for(const x of F){n+=hit(m,x,mv);ab+=hit.ab||0;if(x.hp>0)x.ch=Math.max(0,x.ch-.15*x.need)}
  m.sdm=(m.sdm||0)+1;
  for(const z of[y,m]){if(z.hp>0){z.imm=Math.max(z.imm||0,2);z.jd=2}}
  B.log.push(`💞 ${y.n} et ${m.n} → Attaque jointe sur tous les ennemis (−${n}${ab?" · 🛡️ −"+ab:""} · ⚡ jauge d’ultime −15 %)`);
  B.log.push(`⛓️ ${y.n} et ${m.n} sont immobilisées 2 tours (défense et déf. spé −50 %)`);
  sfx("ult");
  if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
  if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
async function btDuo(){const b=B;if(!b||!b.res||b.over||!duoOK(b.cur))return;fsOn();sfx("click");
  const u=b.cur,r=b.res;b.res=null;b.mv=null;rb();
  await duoSeq(u);if(B!==b)return;
  r()}

/* ===== Animations d'attaque de Megumin ===== */

function btPass(){const b=B;if(!b||!b.res)return;if(has(b.cur,"meg")&&b.cur.ch>=b.cur.need)b.cur.ovc=1;b.log.push(`${b.cur.e} ${b.cur.n} passe son tour.`);const r=b.res;b.res=null;b.mv=null;rb();r()}
function btU(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];if(b.mv!=null&&b.res&&(b.cur.mv[b.mv].rez?u.hp<=0:u.hp>0)&&(s=="p")==!!b.cur.mv[b.mv].sup)return btDo(i);b.info=u;rb();fiche(u)}
function btI(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];b.info=u;rb();fiche(u)}
function btAb(){const b=B;if(!b||b.over)return;b.over="e";b.log.push("🏳️ Tu abandonnes.");sfx("lose");rb()}
function btReset(){sfx("click");B=null;rb()}
/* ===================== TOURS DE COMBAT =====================
 Pour AJOUTER une tour : ajoute un objet dans TOWERS.
 Pour AJOUTER des étages : augmente "floors" (et ajoute éventuellement un boss dans "over").
 - rar : rareté des adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - cnt : nombre d'adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - base/step : puissance des adversaires = base + step × (étage-1)
 - rw : diamants par étage (première victoire uniquement)
 - over : réglages spéciaux d'un étage précis (boss, récompense, nb d'adversaires, carte imposée…) */

/* ===== Darkness : passif, provocation, tour de croisée ===== */
PS.dkp=["Endurance de croisée","Réduit de 25 % chaque attaque subie (non cumulable avec ses propres réductions de dégâts). Chaque attaque subie la soigne de 5 % de ses PV max. Au premier tour, attire toutes les attaques ennemies sur elle"];
KITS["Darkness"]={mh:100,atk:45,spa:15,def:100,sdf:85,spd:15,ps:["dkp"],mv:[
 {k:0,t:"p",nm:"Attaque aveugle",blind:1,pw:0,vfx:"dkblind",pre:1,ds:"Inflige 0 dégât, mais réduit de 50 % les dégâts de la prochaine attaque de la cible"},
 {k:1,t:"p",nm:"Je dois encaisser les attaques !",cd:3,sup:1,self:1,dkadv:1,vfx:"dkadv",pre:1,ds:"Pendant 2 tours : réduit de 80 % les dégâts subis et gagne un bouclier de 10 % de ses PV max à la fin de chaque tour"},
 {k:2,t:"p",nm:"Croisé indestructible",sup:1,self:1,dkult:1,vfx:"dkult",pre:1,ds:"Pendant 2 tours, attire toutes les attaques ennemies sur elle. 1er tour : réduit de 80 % les dégâts subis. 2e tour : réduit de seulement 30 % les dégâts subis mais gagne un bouclier de 50 % de ses PV max. À la fin de l’ultime, le bouclier de l’ultime disparaît et, si elle est encore en vie, l’allié ayant la plus haute attaque gagne +10 % d’attaque pendant 2 tours pour chaque attaque reçue pendant l’ultime"}]};


/* Ciblage prioritaire : helper partagé par la sélection de cible et l'IA. */
function tauntOf(u){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&(x.tnt>0||x.ut>0));return F[0]||null}
