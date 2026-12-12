/* =====================================================================
   MENU COMBAT (avant le lancement d'un combat) — refonte visuelle du Combat libre et des Tours
   Chargé en dernier (voir FILES dans accounts.js), après freecombat.js et tower100.js.
   · Ne change aucune règle : on réorganise le HTML produit par btHTML() quand aucun combat n'est en cours.
   · Barre d'onglets (Combat libre / Tours / Raid / Donjon…) en « pilules », valable pour tous les onglets.
   · Combat libre : carte de série (série, record, niveau des adversaires, chance de boss, récompenses),
     équipe avec niveau / étoiles / objets, gros bouton « Lancer le combat ».
   · Tours : carte de progression avec bouton « Continuer » (va directement à ton prochain étage),
     sélecteurs et liste d'étages restylés (étage fait / en cours / verrouillé / boss).
   Tout le CSS est dans la constante CSS ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof btHTML!="function"){console.error("[menu combat] btHTML introuvable : refonte non activée");return}

/* ---------- CSS ---------- */
const CSS=`
@keyframes cbxPulse{0%,100%{box-shadow:0 6px 20px rgba(255,111,100,.4),inset 0 1px 0 #fff5}50%{box-shadow:0 6px 28px rgba(255,111,100,.7),inset 0 1px 0 #fff5}}
.cb-tabs{display:flex;gap:4px;padding:4px;margin:4px 0 12px;border-radius:16px;background:rgba(0,0,0,.32);overflow-x:auto;scrollbar-width:none;justify-content:flex-start}
.cb-tabs::-webkit-scrollbar{display:none}
.cb-tabs button{flex:1 0 auto;padding:10px 13px;font-size:13.5px;border-radius:12px;background:transparent;color:#ffffffbb;white-space:nowrap}
.cb-tabs button.on{background:linear-gradient(135deg,#ff6fa8,#c64fd8);color:#fff;box-shadow:0 3px 12px #0006}
.cbx .tpq{margin:0 0 12px;padding:9px 10px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09)}
.cbx .tpqh{font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;opacity:.75}
.cbx .tpqs button{border-radius:13px;background:rgba(0,0,0,.27)}
.cbx .tpqs button.on{border-color:var(--ac);background:rgba(255,111,168,.28)}
.cbx .tpq .tpn{width:100%;border-radius:12px;background:rgba(255,255,255,.12);font-size:13.5px;padding:10px}
.cbx-card{padding:14px;margin-bottom:12px;border-radius:20px;background:linear-gradient(165deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.12);box-shadow:0 8px 28px rgba(0,0,0,.28)}
.cbx-ht{display:flex;gap:12px;align-items:center}
.cbx-ht>div{flex:1;min-width:0}
.cbx-ic{flex:none;width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:25px;background:linear-gradient(135deg,#ff6fa8,#c64fd8);box-shadow:0 4px 14px #0006,inset 0 1px 0 #fff5}
.cbx-ic.tw{background:linear-gradient(135deg,#6fd3ff,#6f6bff)}
.cbx-ht b{display:block;font-size:18px;line-height:1.15}
.cbx-ht small{display:block;font-size:12px;opacity:.75;margin-top:2px}
.cbx-pc{flex:none;font-size:15px;font-weight:800;color:#6fd3ff}
.cbx-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:13px 0 10px}
.cbx-kpis div{padding:9px 2px 8px;border-radius:14px;text-align:center;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.07);min-width:0}
.cbx-kpis b{display:block;font-size:15.5px;line-height:1.2;white-space:nowrap}
.cbx-kpis small{display:block;font-size:10.5px;opacity:.7;margin-top:2px}
.cbx-rw{display:flex;gap:7px}
.cbx-rw span{flex:1;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:9px 11px;border-radius:13px;font-size:12px;background:rgba(80,220,150,.14);border:1px solid rgba(80,220,150,.45)}
.cbx-rw span.b{background:rgba(255,205,70,.14);border-color:rgba(255,205,70,.55)}
.cbx-rw b{font-size:14.5px;white-space:nowrap}
.cbx-info{margin:11px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px;font-size:12px;opacity:.85}
.cbx-sh{display:flex;justify-content:space-between;align-items:center;margin:2px 2px 8px}
.cbx-sh h4{margin:0;font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;opacity:.75}
.cbx-sh button{padding:6px 12px;font-size:12px;border-radius:99px;background:rgba(255,255,255,.14)}
.cbx-tm{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.cbx-mc{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:5px 4px 7px;border-radius:14px;background:rgba(0,0,0,.27);border:2px solid var(--rc,#ff6fa8);box-shadow:0 0 10px -2px var(--rc,#ff6fa8)}
.cbx-av{position:relative;width:100%;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:30px}
.cbx-av .ca{position:absolute;inset:0;background-position:center 8%}
.cbx-av em{position:absolute;left:3px;bottom:3px;font-style:normal;font-size:9px;font-weight:800;line-height:1.4;padding:0 4px;border-radius:6px;background:#000b}
.cbx-mc b{max-width:100%;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cbx-mc .s{font-size:9.5px;line-height:1;color:#ffd34a;letter-spacing:-1px;min-height:10px}
.cbx-mc .it{font-size:11px;min-height:14px;line-height:14px}
.cbx-mc .it img{height:14px;width:auto;vertical-align:middle}
.cbx-go{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;margin-top:12px;padding:16px;font-size:18px;border-radius:18px;letter-spacing:.02em;background:linear-gradient(135deg,#ff6fa8,#ff7a2f);box-shadow:0 6px 20px rgba(255,111,100,.4),inset 0 1px 0 #fff5;animation:cbxPulse 2.4s ease-in-out infinite}
.cbx-go.sm{margin-top:12px;padding:12px;font-size:15.5px;border-radius:15px}
.cbx-go small{font-size:11.5px;font-weight:500;opacity:.9}
.cbx-go:disabled{animation:none;background:rgba(255,255,255,.15);box-shadow:none}
.cbx-empty{text-align:center;padding:30px 18px;border-radius:20px;background:linear-gradient(165deg,rgba(255,255,255,.1),rgba(255,255,255,.04));border:1px dashed rgba(255,255,255,.25)}
.cbx-empty .e{font-size:44px;line-height:1.1}
.cbx-empty b{display:block;font-size:17px;margin:8px 0 4px}
.cbx-empty p{margin:0 0 14px;font-size:13px;opacity:.75}
.cbx-pbar{height:10px;margin-top:12px;border-radius:7px;background:rgba(0,0,0,.45);overflow:hidden}
.cbx-pbar i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#6fd3ff,#b05aff);transition:width .4s}
/* Tours */
.cbx-tower>.hint{margin:0 0 6px;padding:9px 11px;text-align:left;font-size:12px;border-radius:13px;background:rgba(255,255,255,.06);opacity:.85}
.cbx-tower .twn{margin:0 0 9px}
.cbx-tower .twn button{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1)}
.cbx-tower .twn .twm.open{outline:2px solid var(--ac)}
.cbx-tower .twn .twa:disabled{opacity:.3}
.cbx-tower .twpn{background:rgba(0,0,0,.25);border-radius:16px}
.cbx-tower .twg button{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1)}
.cbx-tower .twg button.on{outline:2px solid var(--ac)}
.cbx-tower .tf{display:grid;grid-template-columns:40px 1fr auto;grid-template-areas:"n i r" "n i b";gap:2px 11px;align-items:center;margin:8px 0;padding:11px;border-radius:17px;
 background:linear-gradient(165deg,rgba(255,255,255,.11),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.1)}
.cbx-tower .tf .tn{grid-area:n;width:40px;height:40px;font-size:15px;color:#fff;background:linear-gradient(135deg,#6fd3ff,#6f8bff);box-shadow:0 3px 10px #0006}
.cbx-tower .tf .ti{grid-area:i;gap:2px}
.cbx-tower .tf .ti b{font-size:14px}
.cbx-tower .tf .ti small{font-size:11.5px;opacity:.75;line-height:1.3}
.cbx-tower .tf .tr{grid-area:r;justify-self:end;padding:3px 10px;border-radius:99px;font-size:12px;background:rgba(0,0,0,.32)}
.cbx-tower .tf>button{grid-area:b;justify-self:end;padding:9px 14px;font-size:13px;border-radius:12px;white-space:nowrap}
.cbx-tower .tf.done .tn{background:linear-gradient(135deg,#3ec97a,#1f9d63)}
.cbx-tower .tf.done>button{background:rgba(255,255,255,.16)}
.cbx-tower .tf.next{border-color:var(--ac);box-shadow:0 0 16px -2px var(--ac)}
.cbx-tower .tf.next .tn{background:linear-gradient(135deg,#ff6fa8,#ff7a2f)}
.cbx-tower .tf.bs{border-color:rgba(255,207,74,.55);background:linear-gradient(165deg,rgba(255,207,74,.18),rgba(255,255,255,.04))}
.cbx-tower .tf.bs .tn{background:linear-gradient(135deg,#ffd45a,#ff9f2f);color:#2a1840}
.cbx-tower .tf.lock{opacity:.45}
@media(max-width:340px){.cbx-kpis{grid-template-columns:repeat(2,1fr)}}
`;
const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

/* ---------- Outils ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const colOf=c=>{try{return (R[c.r]&&R[c.r].c)||"#ff6fa8"}catch(e){return"#ff6fa8"}};

/* ---------- Carte de l'équipe ---------- */
function mini(t){
 const c=POOL.find(x=>x.n==t.n);if(!c)return"";
 const X=window.LEVELS,T=window.STARS;
 let art="";try{const a=acl(c.n,t.sh);art=a?`<i class="ca ${a}"></i>`:`<span>${t.sh?(ALT[c.n]||c.s):c.e}</span>`}catch(e){art=`<span>${c.e}</span>`}
 const lv=X?X.lvOf(c.n):0,sr=T?T.starsOf(c.n):0;
 const its=(t.it||[]).filter(Boolean).map(x=>{const it=itOf(x);return it?it.e:""}).join("");
 return `<div class="cbx-mc" style="--rc:${colOf(c)}"><div class="cbx-av">${art}${lv?`<em>Niv.${lv}</em>`:""}</div><b>${esc(c.n)}</b><div class="s">${sr?"★".repeat(sr):""}</div><div class="it">${its}</div></div>`}

/* ---------- Combat libre ---------- */
function freeHTML(tabs,tpq,T){
 const F=window.FREEC,s=F.streak(),mx=Math.min(4,T.length+1),L=F.topLv();
 const boss=Math.round(F.bc(s)*100),nw=F.rw(s,0),nb=F.rw(s,1),pw=F.pw(s),pp=Math.round(F.PW*100);
 return `<div class="cbx cbx-free">${tabs}${tpq}
 <section class="cbx-card"><div class="cbx-ht"><span class="cbx-ic">🥊</span><div><b>Combat libre</b><small>Adversaires aléatoires · de plus en plus forts à chaque victoire</small></div></div>
  <div class="cbx-kpis"><div><b>🔥 ${s}</b><small>Série</small></div><div><b>🏆 ${+S.fb||0}</b><small>Record</small></div><div><b>Niv. ${L}</b><small>Adversaires</small></div><div><b>👑 ${boss} %</b><small>Chance de boss</small></div></div>
  <div class="cbx-rw"><span>Victoire <b>💎 ${nw}</b></span><span class="b">Boss <b>💎 ${nb}</b></span></div>
  <ul class="cbx-info"><li>⚔️ 1 à ${mx} adversaire${mx>1?"s":""} : moins ils sont nombreux, plus ils sont puissants</li><li>📈 Puissance ×${pw.toFixed(2)} (+${pp} % par victoire d’affilée)</li><li>⭐ Les adversaires ont le niveau de ta carte la plus haute (Niv. ${L})</li><li>💔 Une défaite remet la série à 0</li></ul></section>
 <div class="cbx-sh"><h4>Ton équipe · ${T.length} carte${T.length>1?"s":""}</h4><button onclick="tab('team')">✏️ Modifier</button></div>
 <div class="cbx-tm">${T.map(mini).join("")}</div>
 <button class="cbx-go" onclick="btStart()">⚔️ Lancer le combat</button></div>`}

/* ---------- Tours ---------- */
function towerHero(){
 const tw=TOWERS[TWI]||TOWERS[0];if(!tw)return"";
 const dn=twDone(tw),all=dn>=tw.floors,nx=all?tw.floors:dn+1,pct=Math.round(Math.min(100,dn/tw.floors*100));
 let c=null;try{c=twFloor(tw,nx)}catch(e){}
 return `<section class="cbx-card"><div class="cbx-ht"><span class="cbx-ic tw">${tw.e||"🗼"}</span><div><b>${esc(tw.name)}</b><small>${dn} / ${tw.floors} étages terminés</small></div><span class="cbx-pc">${pct} %</span></div>
  <div class="cbx-pbar"><i style="width:${pct}%"></i></div>
  <button class="cbx-go sm" onclick="btStartTw('${tw.id}',${nx})">${all?"🏆 Tour terminée · rejouer l’étage "+nx:"▶ Continuer · étage "+nx+(c&&c.boss?" 👑":"")}${c&&c.rw&&!all?`<small>💎 ${c.rw} à la première victoire</small>`:""}</button></section>`}

/* ---------- Réorganisation ---------- */
function skin(h){
 /* équipe vide */
 if(h.indexOf("Compose d’abord ton équipe")>=0&&h.indexOf("btTab(")<0)
  return `<div class="cbx"><div class="cbx-empty"><div class="e">⚔️</div><b>Aucune équipe</b><p>Compose ton équipe dans l’onglet Team pour pouvoir combattre.</p><button onclick="tab('team')">⚔️ Aller à Team</button></div></div>`;
 const root=document.createElement("div");root.innerHTML=h;
 const tabsEl=[...root.children].find(e=>e.querySelector&&e.querySelector('button[onclick^="btTab("]'));
 if(!tabsEl)return h;
 tabsEl.className="cb-tabs";
 const tabs=tabsEl.outerHTML,T=S.team.filter(Boolean);
 const tpqEl=root.querySelector(":scope > .tpq"),tpq=tpqEl?tpqEl.outerHTML:"";
 if(BT=="free"&&window.FREEC&&T.length&&root.querySelector('button[onclick="btStart()"]'))return freeHTML(tabs,tpq,T);
 if(BT=="tower"&&typeof TOWERS!="undefined"&&typeof twDone=="function"){
  tabsEl.remove();if(tpqEl)tpqEl.remove();
  return `<div class="cbx cbx-tower">${tabs}${tpq}${towerHero()}${root.innerHTML}</div>`}
 return root.innerHTML}

const _bt=btHTML;
btHTML=function(){
 const h=_bt.apply(this,arguments);
 if(B||typeof h!="string")return h;
 try{return skin(h)}catch(e){console.error("[menu combat]",e);return h}};
})();
