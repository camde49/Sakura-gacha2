const _combatDetailStyle=document.createElement("style");
_combatDetailStyle.textContent=`
.sg{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.sg span{min-width:0;padding:8px 6px;font-size:12px}
.sg b{font-size:16px}
.fxl{display:flex;flex-direction:column;gap:3px;margin-top:8px}
.fxl h4{margin:8px 0 3px;padding:7px 9px;border-radius:8px;background:var(--pn);font-size:12px;letter-spacing:.03em}
.fxl p{margin:0;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,.045);font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.fxl p.hint{opacity:.65}
`;
document.head.appendChild(_combatDetailStyle);
const ICO={p:["🗡️","⚔️","💥"],s:["✨","🔮","🌠"]},PI="💠";
function mi(m,k){return m&&ICO[m.t]&&ICO[m.t][k]||"✨"}
function icoRow(u,s){return `<div class="ico">${u.mv.map((m,k)=>m&&m.nm?`<button onclick="dt('${s}',${k})"><i>${mi(m,k)}</i><small>${m.nm}</small></button>`:"").join("")}<button class="pa${u.ps.length?"":" none"}" onclick="dt('${s}','p')"><i>${PI}</i><small>Passif${u.ps.length>1?"s":""}</small></button></div>`}
function dbx(h){let d=document.getElementById("dt");if(!d){d=document.createElement("div");d.id="dt";d.onclick=e=>{if(e.target==d)dc()};document.body.appendChild(d)}d.innerHTML=`<div class="dp">${h}</div>`}
function stH(u,live){const L=live&&B,v=(b,e)=>e>b?`${e} ▲`:e<b?`${e} ▼`:b,
 a=L?v(u.atk,Math.round(eatk(u))):u.atk,d=L?v(u.def,Math.round(edef(u))):u.def,
 sd=L?v(u.sdf,Math.round(esdf(u))):u.sdf,sp=L?v(u.spd,Math.round(spd(u))):u.spd;
 return `<div class="sg"><span>❤️ PV<b>${live?u.hp+"/":""}${u.mh}</b></span><span>🗡️ Attaque<b>${a}</b></span><span>✨ Att. spé<b>${L?v(u.spa,Math.round(u.spa*cm(u,"spa"))):u.spa}</b></span><span>🛡️ Défense<b>${d}</b></span><span>🔰 Déf. spé<b>${sd}</b></span><span>⚡ Vitesse<b>${sp}</b></span></div>`}
function stx(u){
 const b=[],m=[],A=B?(u.side=="p"?B.P:B.E):[],t=n=>n+" tour"+(n>1?"s":"");
 /* Une seule ligne par statistique : on compare la valeur réellement utilisée en combat
    à la valeur de départ, donc les bonus successifs et les vols sont fusionnés. */
 const base=u.o||{atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};
 const cur={
  atk:typeof eatk=="function"?eatk(u):u.atk,
  spa:u.spa*(typeof cm=="function"?cm(u,"spa"):1),
  def:typeof edef=="function"?edef(u):u.def,
  sdf:typeof esdf=="function"?esdf(u):u.sdf,
  spd:typeof spd=="function"?spd(u):u.spd
 };
 const names={atk:"Attaque",spa:"Attaque spéciale",def:"Défense",sdf:"Défense spéciale",spd:"Vitesse"};
 const icons={atk:"🗡️",spa:"✨",def:"🛡️",sdf:"🔰",spd:"⚡"};
 const timers={atk:[],spa:[],def:[],sdf:[],spd:[]};
 if(u.cur&&u.cur.t>0&&timers[u.cur.k])timers[u.cur.k].push(u.cur.t);
 if(u.dft>0)timers.def.push(u.dft);
 if(u.jd>0){timers.def.push(u.jd);timers.sdf.push(u.jd)}
 if(u.slt>0)timers.spd.push(u.slt);
 if(u.sdd>0)timers.sdf.push(u.sdd);
 if(u.spt>0)timers.spd.push(u.spt);
 if(u.dkb>0&&u.dkbt>0)timers.atk.push(u.dkbt);
 const up=[],down=[];
 for(const k of Object.keys(names)){
  const ref=Math.max(1,Number(base[k])||1),now=Number(cur[k])||0,pc=Math.round((now/ref-1)*100);
  if(Math.abs(pc)<1)continue;
  const left=timers[k].length?Math.max(...timers[k]):0;
  const line=`${icons[k]} ${names[k]} ${pc>0?"+":"−"}${Math.abs(pc)} %${left?" · "+t(left):""}`;
  (pc>0?up:down).push(line);
 }
 if(up.length)b.push("📊 "+up.join("  ·  "));
 if(down.length)m.push("📊 "+down.join("  ·  "));
 if(u.shd>0)b.push(`🛡️ Bouclier : ${Math.round(u.shd)} PV`);
 if(has(u,"dkp"))b.push(`🛡️ Dégâts subis −${Math.round(dkRed(u)*100)} % (Endurance de croisée)`);
 if(u.tnt>0)b.push("📣 Provocation : attire toutes les attaques (1er tour)");
 if(u.adv>0)b.push(`🟡 Je dois encaisser les attaques ! : dégâts subis −80 % et +10 % de bouclier par tour (${t(u.adv)})`);
 if(u.ut>0)b.push(`📣 Croisé indestructible : attire toutes les attaques, dégâts subis −${u.ut>=2?80:30} % (${t(u.ut)})`);
 if(u.blk)m.push("🌫️ Attaque aveuglée : dégâts de la prochaine attaque −50 %");
 if(A.some(a=>a.hp>0&&has(a,"mit")))b.push("🎯 Coup critique +10 % (Aura du héros)");
 if(has(u,"meg")&&u.sdm)b.push(`💥 Dégâts spéciaux +${10*u.sdm} % (Passion de l’explosion ×${u.sdm})`);
 if(u.ovc)b.push("💥 Explosion retenue : ultime +50 % et touche tous les ennemis");
 if(u.rvb)b.push("🔥 Rival : +20 % dans toutes les stats");
 if(B&&B.nx&&B.nx[u.side]>0)b.push(`⬆️ Prochaine attaque de l’équipe : +${Math.round(B.nx[u.side]*100)} % de dégâts`);
 if(u.dgt>0)b.push(`⚔️ Dégâts physiques et spéciaux +${u.dgb||0} % (Sacred water, ${t(u.dgt)})`);
 if(has(u,"rag")&&u.hp<u.mh/2)b.push("🔥 Dégâts +30 % (Rage : PV sous 50 %)");
 (u.pb||[]).forEach(x=>b.push(x));
 if(u.pull>0)b.push("🏹 Attirera la prochaine attaque visant Megumin (tant qu’elle est immobilisée)");
 if(u.twm&&u.twm!=1)(u.twm>1?b:m).push(`🗼 Puissance de l’étage ×${u.twm.toFixed(2)} : PV et attaques ×${u.twm.toFixed(2)}, défenses ×${(1+(u.twm-1)/2).toFixed(2)}`);
 if(u.bcd>0)m.push("💪 Force brute : attaque de base indisponible à son prochain tour");
 if(u.imm>0)m.push(u.frz?`❄️ Gelé : passe ${u.imm} tour${u.imm>1?"s":""} (puis vitesse −25 %)`:"⛓️ Immobilisé : passe "+(u.imm>1?u.imm+" tours":"son prochain tour"));
 if(u.brn>0)m.push(`🔥 Brûlure : −10 % PV max par tour (${t(u.brn)})`);
 if(u.rev>0)m.push(`👁️ Révélé : ne peut plus esquiver (${t(u.rev)})`);
 const l=(a,empty)=>a.length?a.map(x=>`<p>${x}</p>`).join(""):`<p class="hint" style="text-align:left">${empty}</p>`;
 return `<div class="fxl"><h4>✅ Bonus actifs</h4>${l(b,"Aucun bonus")}<h4>⚠️ Malus actifs</h4>${l(m,"Aucun malus")}</div>`
}
function fiche(u){if(u)window.FU=u;u=window.FU;if(!u)return;window.FIO=1;
 dbx(`${bacl(u)?`<div class="ca pic ${bacl(u)}"></div>`:`<div class="di">${u.e}</div>`}<h3>${u.n}</h3><p>${u.r} · ${u.side=="p"?"ton équipe":"adversaire"}</p>${u.itn?`<p>🎒 ${u.itn}</p>`:""}${stH(u,1)}${stx(u)}${icoRow(u,"f")}<p class="hint">Touche une icône pour le détail</p><div class="fl"><button onclick="dc()">Fermer</button></div>`)}
function dt(s,k){sfx("click");window.FIO=0;const u=s=="c"?window.CU:s=="f"?window.FU:B&&B.info;if(!u)return;let h;
 if(k=="p")h=`<div class="di">${PI}</div><h3>Passifs</h3>${u.ps.length?u.ps.map(p=>`<p><b>${PS[p][0]}</b><br>${PS[p][1]}</p>`).join(""):"<p>Aucun passif</p>"}`;
 else{const m=u.mv[k],ph=m.t=="p";
  h=`<div class="di">${mi(m,k)}</div><h3>${m.nm}</h3><p>${["Attaque de base","Attaque avancée","Attaque ultime"][k]} · ${m.sup||m.all?"Soutien":ph?"Physique":"Spécial"}</p>${m.ds?`<p>${m.ds}</p>`:`<p>💥 Puissance : ${m.pw}</p><p>${ph?"Utilise 🗡️ "+u.atk+" contre 🛡️ de la cible":"Utilise ✨ "+u.spa+" contre 🔰 de la cible"}</p>`}<p>${k==0?"Utilisable à volonté"+(has(u,"bru")?" · Force brute : +40 % de dégâts, mais 1 tour de pause après usage":""):k==1?"⏳ Recharge : "+m.cd+" tours":"⚡ Se charge en infligeant ou en subissant des dégâts : "+u.need+" requis, remis à zéro après usage"}</p>`}
 dbx(h+`<div class="fl">${s=="f"?'<button onclick="fiche()">← Retour</button>':""}<button onclick="dc()">Fermer</button></div>`)}
function dc(){window.FIO=0;const d=document.getElementById("dt");if(d)d.remove()}
