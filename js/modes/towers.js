const TOWERS=[
 {id:"defi",name:"Tour du Défi",e:"🗼",floors:10,rw:50,base:.6,step:.11,
  rar:["N","N","R","R","SR","SR","SR","SR","SSR","UR"],
  cnt:[1,1,2,2,2,3,3,3,3,3],
  over:{10:{boss:1,rw:450,rar:"LR",n:2,bm:1.4}}}
];
let BT="free",TWI=0;
const twDone=t=>+(S.tw[t.id]||0);
function twFloor(t,f){const o=(t.over&&t.over[f])||{},L=t.rar.length,
  r=o.rar||t.rar[Math.min(f,L)-1],
  n=o.n||(t.cnt?t.cnt[Math.min(f,t.cnt.length)-1]:Math.min(4,1+((f-1)/3|0))),
  m=(t.base!=null?t.base:.55)+(t.step!=null?t.step:.13)*(f-1);
 return{f,boss:!!o.boss,rw:o.rw!=null?o.rw:t.rw,rar:r,n,m:m*(o.mult||1),bm:o.bm||1.4,card:o.card,addRar:o.addRar||t.rar[Math.max(0,Math.min(f-1,L)-1)]||r}}
function scU(u,m){const d=1+(m-1)/2;
 u.mh=Math.round(u.mh*m);u.atk=Math.round(u.atk*m);u.spa=Math.round(u.spa*m);u.def=Math.round(u.def*d);u.sdf=Math.round(u.sdf*d);
 u.hp=u.mh;u.need=Math.round(u.mh*(u.ndr||.8));u.twm=m;return u}
function btSub(){const b=(k,l)=>`<button class="${BT==k?"on":""}" onclick="btTab('${k}')">${l}</button>`;
 return `<div class="fl">${b("free","🥊 Combat libre")}${b("tower","🗼 Tours")}</div>`}
function btTab(k){sfx("click");BT=k;rb()}
function twSel(i){sfx("click");TWI=i;rb()}
function towerHTML(){const tw=TOWERS[TWI]||TOWERS[0],dn=twDone(tw);
 const sel=TOWERS.length>1?`<div class="fl">${TOWERS.map((t,i)=>`<button class="${t==tw?"on":""}" onclick="twSel(${i})">${t.e} ${t.name}</button>`).join("")}</div>`:"";
 let rows="";
 for(let f=tw.floors;f>=1;f--){const c=twFloor(tw,f),st=f<=dn?"done":f==dn+1?"next":"lock";
  rows+=`<div class="tf ${st}${c.boss?" bs":""}"><span class="tn">${c.boss?"👑":f}</span><div class="ti"><b>${c.boss?"Boss · ":""}Étage ${f}</b><small>${c.n} adversaire${c.n>1?"s":""} · Niv. ${c.lv||1} · ${c.rar} · puissance ×${c.m.toFixed(2)}</small></div><span class="tr">${st=="done"?"✅":"💎 "+c.rw}</span>${st=="lock"?`<button disabled>🔒</button>`:`<button onclick="btStartTw('${tw.id}',${f})">${st=="done"?"Rejouer":"Combattre"}</button>`}</div>`}
 return `${sel}<h3>${tw.e} ${tw.name} · ${dn}/${tw.floors} étages</h3><p class="hint">Récompense à la première victoire de chaque étage. Étage ${tw.floors} : 💎 ${twFloor(tw,tw.floors).rw}</p>${rows}`}
function btStartTw(id,f){const tw=TOWERS.find(t=>t.id==id),T=S.team.filter(Boolean);
 if(!tw||!T.length||f<1||f>tw.floors||f>twDone(tw)+1)return;sfx("click");
 const c=twFloor(tw,f),P=T.map(t=>applyIt(mkU(POOL.find(x=>x.n==t.n),"p",t.sh),ciOf(t.n))),E=[],
  pick=r=>{const l=POOL.filter(x=>x.r==r);return l[Math.random()*l.length|0]};
 for(let i=0;i<c.n;i++){const isB=c.boss&&i==0,
   card=isB?(c.card?POOL.find(x=>x.n==c.card):pick(c.rar)):pick(c.boss?c.addRar:c.rar),
   u=scU(mkU(card,"e",0),isB?c.m*c.bm:c.m);if(isB)u.boss=1;E.push(u)}
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,log:[c.boss?`👑 Boss de l’étage ${f} !`:`Étage ${f} : le combat commence !`],over:null,res:null,tw:{id,f,rw:c.rw,boss:c.boss}};
 btRun().catch(e=>console.error(e));render()}
/* Récompense à chaque victoire (en plus de la prime de première victoire d’un étage) */
const ARC=100;
function frWin(){if(!B||B.paid||B.tw)return;B.paid=1;S.d+=ARC;B.gain=ARC;B.log.push(`🎁 +${ARC} 💎`);save()}
function twWin(){const w=B.tw,tw=TOWERS.find(t=>t.id==w.id);if(!tw||B.paid)return;B.paid=1;
 if(w.f>twDone(tw)){S.tw[w.id]=w.f;S.d+=w.rw;B.gain=w.rw;B.first=1;B.log.push(`🎁 +${w.rw} 💎`)}else{S.d+=ARC;B.gain=ARC;B.log.push(`🎁 +${ARC} 💎`)}save()}
function btNext(){const w=B&&B.tw;if(!w)return;btStartTw(w.id,w.f+1)}
function btHTML(){
 const T=S.team.filter(Boolean);
 if(!B){
  if(!T.length)return `<p class="hint">Compose d’abord ton équipe dans l’onglet Team.</p><div class="row1"><button onclick="tab('team')">⚔️ Aller à Team</button></div>`;
  if(BT=="tower")return btSub()+towerHTML();
  const s=T.length>1?"s":"";
  return btSub()+`<h3>Combat contre un bot</h3><p class="hint">Tes ${T.length} carte${s} affrontent ${T.length} carte${s} aléatoire${s}.</p><div class="brow">${T.map(t=>{const c=POOL.find(x=>x.n==t.n);return `<div class="u">${acl(c.n,t.sh)?`<i class="ca ${acl(c.n,t.sh)}"></i>`:`<i>${t.sh?(ALT[c.n]||c.s):c.e}</i>`}<span>${c.n}</span>${(t.it||[]).filter(Boolean).length?`<span>${t.it.filter(Boolean).map(x=>itOf(x)?itOf(x).e:"").join("")}</span>`:""}</div>`}).join("")}</div><div class="row1"><button onclick="btStart()">🥊 Lancer le combat</button></div>`}
 const b=B,cur=b.cur,f=b.info||cur,
 chip=(x,i)=>`<div class="u${x.vs&&!["staff","fire","bolt","saber","bomb",...Object.keys(NV)].includes(x.vs)?" atk"+(x.side=="e"?" e":""):""}${x.va?" va-"+x.va:""}${x.duoAn?" duo"+x.duoAn:""}${x.boss?" boss":""}${x.hp<=0?" dead":""}${x.hp>0&&(x.tnt>0||x.ut>0||x.adv>0)?" dkaura":""}${cur==x&&!b.over?" cur":""}${b.mv!=null&&b.res&&(b.cur.mv[b.mv].rez?x.hp<=0:x.hp>0)&&(x.side=="p")==!!b.cur.mv[b.mv].sup?" tg":""}${x.fx?" hit":""}"${x.vs?` style="--vc:${VC[x.vs]}"`:""} data-u="${x.side}${i}" onclick="btU('${x.side}',${i})"><b class="inf" onclick="event.stopPropagation();btI('${x.side}',${i})">ⓘ</b>${x.fx?`<b class="fx">${x.fx}</b>`:""}${x.duoAn==1?`<var class="duofx"></var>`:""}${x.va?`<var class="vfx v-${x.va}"></var>`:""}${x.hp>0?stfx(x):""}${bacl(x)?`<i class="ca ${bacl(x)}"></i>`:`<i>${x.e}</i>`}<span>${x.n}</span>${hb(x)}<div class="bar ch"><div style="width:${Math.min(100,x.ch/x.need*100)}%"></div></div><small>${x.hp}/${x.mh}${x.shd>0?" 🛡️"+Math.round(x.shd):""}</small></div>`;
 let ap="";
 if(b.over){const w=b.tw,tw=w&&TOWERS.find(t=>t.id==w.id),nx=!!(w&&tw&&b.over=="p"&&w.f<tw.floors);
   ap=`<div class="bres">${b.over=="p"?"🏆 Victoire !":"💀 Défaite…"}${!w&&b.over=="p"&&b.gain?`<div class="hint">🎁 +${b.gain} 💎</div>`:""}${w&&b.over=="p"?`<div class="hint">${b.gain?"🎁 +"+b.gain+" 💎"+(b.first?" (première victoire)":" (victoire)"):""}</div>`:""}<div class="row1">${nx?`<button onclick="btNext()">▶ Étage ${w.f+1}</button>`:""}<button onclick="btReset()">${w?"🗼 Retour à la tour":"Rejouer"}</button></div></div>`}
 else if(cur&&cur.side=="p"&&b.res){const a=av(cur);
  ap=`<div class="actp"><p class="hint">${cur.e} ${cur.n} : ${b.mv!=null?"choisis une cible (re-clique l’attaque pour annuler)":"choisis une action"}</p><div class="acts">${cur.mv.map((m,k)=>`<button ${a.includes(k)?"":"disabled"} class="${b.mv==k?"on":""}" onclick="btMove(${k})">${mi(m,k)} ${m.nm}<small>${k==0?(cur.bcd>0?"pause":"∞"):k==1?(cur.cd>0?"⏳"+cur.cd:"prête"):k>2?(m.sm||""):Math.floor(cur.ch)+"/"+cur.need}</small></button>`).join("")}</div>${duoOK(cur)?`<button class="duob" onclick="btDuo()">💞 Attaque jointe<small>${duoPair(cur).y.n} + ${duoPair(cur).m.n} · 800 % att. spé de Megumin sur tous les ennemis</small></button>`:""}<div class="fl"><button onclick="btPass()">Passer</button></div></div>`}
 const inf=f?`<div class="binf"><b>${f.e} ${f.n}</b> (${f.side=="p"?"toi":"bot"})<br>❤️ ${f.hp}/${f.mh} · 🗡️ ${f.atk} · ✨ ${f.spa} · 🛡️ ${f.def} · 🔰 ${f.sdf} · ⚡ ${f.spd}${f.shd>0?" · 🛡️ "+Math.round(f.shd):""}${f.sdb>0?" · 🔰+20 % ("+f.sdb+" t)":""}${f.imm>0?(f.frz?" · ❄️ gelé":" · ⛓️ immobilisé"):""}${f.rev>0?" · 👁️ révélé":""}${f.brn>0?" · 🔥 brûlé":""}${f.sdd>0?" · 🔰 −20 %":""}${f.slt>0?" · 🐌 −"+f.slw+" %":""}${f.dfd?" · 🛡️ −"+5*f.dfd+" déf":""}${f.ak?" · 🗡️ +"+5*f.ak+" %":""}${f.cur&&f.cur.t>0?" · ☠️ maudit":""}${f.dft>0?" · 🛡️ −10 %":""}${f.jd>0?" · 💞 déf −50 %":""}${icoRow(f,"b")}<p class="hint">Touche une icône pour voir le détail</p></div>`:"";
 return `${[...b.P,...b.E].some(x=>x.vs=="boom")?`<div class="scrfx"></div>`:""}${b.over?"":`<p class="hint">🔒 Onglets verrouillés pendant le combat</p>`}<div class="ord">Tour ${b.round} · ${b.order.map(u=>u.hp>0?`<span class="os ${u.side} ${u==cur?"co":""}">${u.e}</span>`:"").join(" ")}</div><div class="brow">${b.E.map(chip).join("")}</div>${[...b.P,...b.E].some(x=>x.hp>0&&x.ut>0)?`<div class="dkslot"></div>`:""}<div class="blog">${b.log.slice(-4).join("<br>")}</div><div class="brow">${b.P.map(chip).join("")}</div>${ap}${inf}${b.over?"":`<div class="fl"><button onclick="btAb()">🏳️ Abandonner</button></div>`}`}

