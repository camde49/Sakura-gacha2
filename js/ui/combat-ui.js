/* =====================================================================
   INTERFACE DE COMBAT — refonte (chargé après tous les autres scripts, avant accounts-ui.js)
   · cartes en grand : l'illustration occupe toute la carte, PV / ultime / nom en bandeau
   · niveau de chaque unité affiché devant son nom (Niv.X) — niveau 100 par défaut si l'unité n'a pas de niveau précisé
   · ordre des tours en portraits, action en cours mise en avant, panneau d'actions avec portrait
   · historique des tours en couleurs (dégâts, soins, boucliers, buffs, malus, ultimes, K.O.…)
   Le moteur du jeu et les animations ne sont pas modifiés : on retouche seulement le HTML produit
   par btHTML() (les attributs data-u / onclick restent identiques) et le CSS (combat.css).
   ===================================================================== */
(function(){
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

/* ---------- badge de niveau (Niv.X) devant le nom ---------- */
const lvStyle=document.createElement("style");
lvStyle.textContent=`.un .ulv{display:inline-block;font-style:normal;font-weight:800;font-size:.78em;line-height:1.3;padding:0 5px;margin-right:4px;border-radius:6px;background:#000b;color:#fff;vertical-align:middle}.un .ulv.max{background:#ffd34aee;color:#3a2600}`;
document.head.appendChild(lvStyle);

/* ---------- historique coloré ---------- */
const sideOf=name=>{const p=B.P.some(u=>u.n==name),e=B.E.some(u=>u.n==name);return p&&!e?"sp":e&&!p?"se":""};
const unitOf=name=>[...B.P,...B.E].find(u=>u.n==name);
function kind(s,mvName,actor){
 if(/^— /.test(s))return"tour";
 if(/⌛|Épuisement/.test(s))return"warn";
 if(/K\.O\.|💀|est tombé|s’éteint|anéantit|effacé|est exécuté/.test(s))return"ko";
 if(/jauge d’ultime|ultime \+|de son ultime|ultime chargé|ultime de/.test(s)&&!/\(−\d/.test(s))return"chg";
 if(/\(−\d|subit \d|renvoie \d+ dégâts|brûlure/.test(s))return"dmg";
 if(/ratent|aveugl|🐌|⛓️|😵|⚡ paralys|💤|☠️|🌫️|immobilis|confus|gelé|❄️|🔰 −|malus|annule le statut|🚫/.test(s))return"deb";
 if(/💚|soigne|récupère \d+ PV|revient à la vie|ressuscit|✨|Miracle/.test(s))return"heal";
 if(/🛡️ ?\+|bouclier/.test(s))return"shd";
 if(/⬆️|⚔️ ?\+|stats augmentent|gagne \+|\+\d+ %|📣|🟡|🔰/.test(s))return"buf";
 if(/esquive|🪽|💨/.test(s))return"dod";
 return"inf"}
function hl(t){ /* t = texte déjà échappé : met en valeur les nombres et pastilles */
 return t.replace(/(💥 critique)|(💨 esquive)|(🛡️ −\d+)|(⬆️ \+\d+ %)|(−\d+)|(\+\d+(?: PV| %)?)|(🥷[^·)]*)/g,(m,cr,dg,ab,up,dm,pl,st)=>
  cr?`<i class="lt c">${m}</i>`:dg?`<i class="lt d">${m}</i>`:ab?`<i class="lt a">${m}</i>`:up?`<i class="lt u">${m}</i>`:dm?`<b class="ld">${m}</b>`:pl?`<b class="lp">${m}</b>`:`<i class="lt s">${m}</i>`)}
function lineHTML(s){
 if(/^— /.test(s))return`<div class="lg tour"><span>${esc(s.replace(/—/g,"").trim())}</span></div>`;
 const m=/^(\S+)\s+(.+?)\s+→\s+(.+?)(?:\s+sur\s+(.+?))?(?:\s+\((.*)\))?$/.exec(s);
 if(m&&unitOf(m[2])){
  const u=unitOf(m[2]),sd=sideOf(m[2]),ult=!!(u.mv&&u.mv[2]&&u.mv[2].nm==m[3]);
  let k=kind(s);if(m[5]&&/^\(?−\d/.test("("+m[5])&&k=="inf")k="dmg";
  return`<div class="lg ${k} ${sd}${ult?" ult":""}"><span class="la"><b class="an ${sd}">${esc(m[1])} ${esc(m[2])}</b> <em>→</em> <b class="mv">${esc(m[3])}</b>${ult?` <i class="ub">ULTIME</i>`:""}${m[4]?` <em>sur</em> <span class="tg">${esc(m[4])}</span>`:""}</span>${m[5]!=null?`<span class="ld2">${hl(esc(m[5]))}</span>`:""}</div>`}
 return`<div class="lg ${kind(s)}"><span class="la">${hl(esc(s))}</span></div>`}

/* ---------- avatar (portrait) d'une unité ---------- */
const av=u=>{const c=bacl(u);return c?`<i class="ca ${c}"></i>`:`<i class="em">${u.e}</i>`};

/* ---------- transformation du HTML de combat ---------- */
const _bt=btHTML;
btHTML=function(){
 const h=_bt.apply(this,arguments);
 if(!B||!h)return h;
 try{return rebuild(h)}catch(e){console.error("[combat-ui]",e);return h}};

function rebuild(h){
 const b=B,R=document.createElement("div");R.innerHTML=h;
 const rows=[...R.querySelectorAll(":scope > .brow")];if(rows.length<2)return h;
 const [rowE,rowP]=rows,q=s=>R.querySelector(":scope > "+s);
 const scr=q(".scrfx"),dk=q(".dkslot"),act=q(".actp"),res=q(".bres"),inf=q(".binf"),abort=[...R.querySelectorAll(":scope > .fl")].pop();

 /* cartes */
 const chips=row=>{[...row.querySelectorAll(".u[data-u]")].forEach(el=>{
   const d=el.getAttribute("data-u"),u=(d[0]=="p"?b.P:b.E)[+d.slice(1)];if(!u)return;
   const r=u.hp/u.mh;el.classList.add(r<=.25?"hp-lo":r<=.5?"hp-mid":"hp-ok");
   if(u.hp>0&&u.ch>=u.need)el.classList.add("rdy");
   if(!el.querySelector(":scope > i.ca")){const i=[...el.children].find(c=>c.tagName=="I"&&!c.classList.contains("ca")&&!c.classList.contains("sf")&&!c.classList.contains("lt"));if(i)i.classList.add("emo0")}
   const fx=el.querySelector(":scope > .fx");if(fx){const t=fx.textContent;if(t.includes("\n"))fx.classList.add("mh");fx.classList.add(/^(💥)?−|^⌛|^🔥/.test(t)?"bad":/💚|✨|🌟|\+\d+ PV/.test(t)?"good":/⬆️|⚔️|⚡|🛡️|🔰|🎯/.test(t)?"buff":"oth")}
   const nm=el.querySelector(":scope > span"),hb=el.querySelector(":scope > .bar.hb"),ch=el.querySelector(":scope > .bar.ch"),sm=el.querySelector(":scope > small");
   if(nm&&hb&&ch&&sm){
    const f=document.createElement("div");f.className="uf";
    const hw=document.createElement("div");hw.className="hpw";const hn=document.createElement("em");hn.className="hpn";hn.textContent=sm.textContent;hw.append(hb,hn);
    const cw=document.createElement("div");cw.className="chw";const ci=document.createElement("b");ci.className="chi";ci.textContent="⚡";cw.append(ci,ch);
    nm.className="un";
    const lv=Math.max(1,Math.round(+u.lv||100));   /* niveau de l'unité — 100 par défaut s'il n'est pas précisé */
    nm.insertAdjacentHTML("afterbegin",`<em class="ulv${lv>=100?" max":""}">Niv.${lv}</em>`);
    f.append(nm,hw,cw);sm.remove();el.append(f)}
  })};
 chips(rowE);chips(rowP);
 const side=(cls,lab,row)=>{row.className="cb-row";return`<div class="cb-side ${cls}"><div class="cb-lab">${lab}</div>${row.outerHTML}</div>`};

 /* ordre des tours */
 const cur=b.cur,ord=(b.order||[]).filter(u=>u.hp>0).map(u=>`<span class="os ${u.side}${u==cur&&!b.over?" co":""}" title="${esc(u.n)}">${av(u)}</span>`).join("");
 const head=`<div class="cb-hd"><div class="cb-turn"><small>TOUR</small><b>${b.round}</b></div><div class="cb-ord">${ord}</div></div>`;

 /* dernières lignes (bandeau central) + historique complet */
 const L=b.log.filter(s=>!/^— /.test(s)),tick=L.slice(-2).map(lineHTML).join("");
 const hist=b.log.slice(-70).map(lineHTML).join("");

 /* panneau d'action avec portrait */
 let ap="";
 if(res)ap=res.outerHTML;
 else if(act){
  const ult=act.querySelectorAll(".acts button")[2];
  if(ult&&cur){ult.classList.add("ult");ult.style.setProperty("--p",Math.min(100,cur.ch/cur.need*100).toFixed(0)+"%")}
  [...act.querySelectorAll(".acts button")].forEach((x,i)=>x.classList.add("mv"+i));
  const hint=act.querySelector(":scope > .hint");if(hint&&cur){hint.classList.add("ap-h");hint.innerHTML=`<b>${esc(cur.n)}</b> · ${b.mv!=null?"choisis une cible":"choisis une action"}`}
  const art=cur&&bacl(cur)?`<div class="ap-art"><i class="ca ${bacl(cur)}"></i></div>`:"";
  ap=`<div class="actp cb-act${art?" has-art":""}">${art}<div class="ap-main">${act.innerHTML}</div></div>`}

 return`<div class="cbt">${scr?scr.outerHTML:""}${head}<div class="cb-main">${side("e","Adversaires",rowE)}${dk?dk.outerHTML:""}<div class="cb-tick">${tick}</div>${side("p","Ton équipe",rowP)}</div><div class="cb-aside">${ap}<div class="cb-hist"><div class="cb-ht">📜 Historique du combat</div><div class="cb-log" id="cblog">${hist}</div></div>${inf?inf.outerHTML:""}${abort?abort.outerHTML:""}</div></div>`}

/* ---------- rendu : largeur du combat + défilement de l'historique conservé ---------- */
const _r=render;
render=function(){
 const old=document.getElementById("cblog"),st=old?{t:old.scrollTop,b:old.scrollHeight-old.scrollTop-old.clientHeight<28}:null;
 const r=_r.apply(this,arguments);
 try{
  const w=document.getElementById("w"),on=!!(B&&TAB=="bt");if(w)w.classList.toggle("cbw",on);if(w)w.dataset.tab=TAB;  /* permet à css/desktop.css de cibler chaque onglet */
  const n=document.getElementById("cblog");if(n)n.scrollTop=(!st||st.b)?n.scrollHeight:st.t;
 }catch(e){}
 return r};
})();
