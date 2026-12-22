/* Presets d'équipe — chargé après game.js (et filters.js).
   Stockés dans S.presets (donc sauvegardés avec le jeu et inclus dans le code de sauvegarde 💾).
   Ajoute : section « Presets d'équipe » dans Team, barre « Équipe rapide » dans Combat. */
const TP_MAX=10;
let tpM="";
const tpE=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const tpL=()=>{tpMigrate();if(!Array.isArray(S.presets))S.presets=[];return S.presets};
const tpIt=t=>[null,null];   /* les objets sont équipés par carte (Collection) : ils ne font plus partie des presets */
const tpSlots=T=>{const a=T.slice(0,4).map(t=>t?{n:t.n,sh:t.sh?1:0,it:tpIt(t)}:null);while(a.length<4)a.push(null);return a};
const tpFind=id=>tpL().find(p=>p.id==id);
const tpOk=t=>!!(t&&POOL.some(c=>c.n==t.n)&&cnt(t.n,!!t.sh)>0);
const tpEm=t=>{const c=POOL.find(x=>x.n==t.n);return c?(t.sh?(ALT[c.n]||c.s||c.e):c.e):"❔"};
const tpEq=(a,b)=>{if(!a||!b)return!a&&!b;const x=tpIt(a),y=tpIt(b);return a.n==b.n&&!!a.sh==!!b.sh&&x[0]==y[0]&&x[1]==y[1]};
const tpSame=(P,T)=>{for(let i=0;i<4;i++)if(!tpEq(P[i],T[i]))return false;return true};
const tpId=()=>"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const tpDef=()=>{const u=tpL().map(p=>p.n);let i=1;while(u.includes("Équipe "+i))i++;return"Équipe "+i};
const tpClick=()=>{try{sfx("click")}catch(e){}};
const tpBox=h=>{box().innerHTML=`<div class="mb pm tpm">${h}</div>`};
const tpBusy=()=>!!(typeof B!="undefined"&&B&&!B.over);

function tpHTML(){
 const L=tpL(),T=S.team;
 const rows=L.map(p=>{
  const on=tpSame(p.t,T),av=p.t.filter(Boolean),ok=av.filter(tpOk).length;
  const ems=p.t.map(t=>t?`<i class="${tpOk(t)?"":"off"}">${tpEm(t)}</i>`:`<i class="no">·</i>`).join("");
  return `<div class="tpr${on?" on":""}"><div class="tpi"><b>${tpE(p.n)}</b><span class="tpe">${ems}</span>${ok<av.length?`<small class="tpw">⚠️ ${av.length-ok} carte${av.length-ok>1?"s":""} indisponible${av.length-ok>1?"s":""}</small>`:""}</div><div class="tpb"><button class="tpl" onclick="tpLd('${p.id}')"${on?" disabled":""}>${on?"✓ Équipée":"Charger"}</button><button onclick="tpRn('${p.id}')" aria-label="Renommer">✏️</button><button onclick="tpOv('${p.id}')" aria-label="Mettre à jour avec l’équipe actuelle">💾</button><button onclick="tpDl('${p.id}')" aria-label="Supprimer">🗑️</button></div></div>`}).join("");
 return `<div class="tps"><h3>Presets d’équipe (${L.length}/${TP_MAX})</h3><button class="tpn" onclick="tpNew()">＋ Sauvegarder l’équipe actuelle</button>${tpM?`<p class="sellmsg">${tpM}</p>`:""}${rows||`<p class="hint">Aucun preset pour l’instant. Compose ton équipe puis sauvegarde-la ici.</p>`}<p class="hint">✏️ renommer · 💾 remplacer par l’équipe actuelle · 🗑️ supprimer</p></div>`}

function tpBar(){
 const L=tpL(),T=S.team;
 if(L.length)return `<div class="tpq"><div class="tpqh">⚡ Équipe rapide</div><div class="tpqs">${L.map(p=>{const on=tpSame(p.t,T),bad=p.t.some(t=>t&&!tpOk(t));return `<button class="${on?"on":""}" onclick="tpLd('${p.id}')">${tpE(p.n)}${bad?" ⚠️":""}<small>${p.t.map(t=>t?tpEm(t):"").join("")}</small></button>`}).join("")}</div>${tpM?`<p class="sellmsg">${tpM}</p>`:""}</div>`;
 return T.some(Boolean)?`<div class="tpq"><button class="tpn" onclick="tpNew()">💾 Sauvegarder cette équipe en preset</button>${tpM?`<p class="sellmsg">${tpM}</p>`:""}</div>`:"";
}

function tpAsk(title,val,ok){tpClick();
 tpBox(`<h2>${title}</h2><input id="tpin" class="tpin" maxlength="20" autocomplete="off" value="${tpE(val)}" onkeydown="if(event.key=='Enter')${ok}"><div class="fl"><button onclick="${ok}">Valider</button><button onclick="cm2()">Annuler</button></div>`);
 const i=document.getElementById("tpin");if(i){i.focus();i.select()}}
const tpName=()=>((document.getElementById("tpin")||{}).value||"").trim().slice(0,20);

function tpNew(){
 if(!S.team.some(Boolean)){tpM="Ajoute au moins une carte à ton équipe avant de la sauvegarder.";return render()}
 if(tpL().length>=TP_MAX){tpM="Limite de "+TP_MAX+" presets atteinte : supprime-en un d’abord.";return render()}
 tpAsk("Nouveau preset",tpDef(),"tpSv('new')")}
function tpRn(id){const p=tpFind(id);if(p)tpAsk("Renommer le preset",p.n,"tpSv('rn','"+id+"')")}
function tpSv(mode,id){
 const L=tpL();let n=tpName();
 if(mode=="new"){
  if(L.length>=TP_MAX||!S.team.some(Boolean))return cm2();
  if(!n)n=tpDef();
  L.push({id:tpId(),n,t:tpSlots(S.team)});tpM="Preset « "+tpE(n)+" » sauvegardé."}
 else{const p=tpFind(id);if(!p)return cm2();if(n)p.n=n;tpM="Preset renommé en « "+tpE(p.n)+" »."}
 save();cm2();render()}
function tpOv(id){const p=tpFind(id);if(!p)return;
 if(!S.team.some(Boolean)){tpM="Ton équipe est vide : rien à enregistrer dans ce preset.";return render()}
 tpClick();tpBox(`<h2>Mettre à jour ?</h2><p>Remplacer le contenu de « ${tpE(p.n)} » par ton équipe actuelle ?</p><div class="fl"><button onclick="tpOvOk('${id}')">Remplacer</button><button onclick="cm2()">Annuler</button></div>`)}
function tpOvOk(id){const p=tpFind(id);if(p){p.t=tpSlots(S.team);tpM="Preset « "+tpE(p.n)+" » mis à jour.";save()}cm2();render()}
function tpDl(id){const p=tpFind(id);if(!p)return;
 tpClick();tpBox(`<h2>Supprimer ?</h2><p>Supprimer le preset « ${tpE(p.n)} » ? Tes cartes ne sont pas touchées.</p><div class="fl"><button style="background:#d6383f" onclick="tpDlOk('${id}')">Supprimer</button><button onclick="cm2()">Annuler</button></div>`)}
function tpDlOk(id){const p=tpFind(id);if(p){S.presets=tpL().filter(x=>x.id!=id);tpM="Preset « "+tpE(p.n)+" » supprimé.";save()}cm2();render()}

function tpLd(id){
 if(tpBusy())return;
 const p=tpFind(id);if(!p)return;
 let skip=0,want=0;
 const T=p.t.map(t=>{if(!t)return null;if(!tpOk(t)){skip++;return null}want+=tpIt(t).filter(Boolean).length;return{n:t.n,sh:t.sh?1:0,it:tpIt(t)}});
 if(!T.some(Boolean)){tpM="Aucune carte de « "+tpE(p.n)+" » n’est disponible.";return render()}
 S.team=T;fixIt();save();tpClick();
 const got=S.team.reduce((a,t)=>a+(t?tpIt(t).filter(Boolean).length:0),0);
 tpM="Équipe « "+tpE(p.n)+" » chargée"+(skip?" · "+skip+" carte"+(skip>1?"s":"")+" indisponible"+(skip>1?"s":"")+" ignorée"+(skip>1?"s":""):"")+(got<want?" · objets manquants retirés":"")+".";
 render()}

const tpTm=teamHTML;teamHTML=function(){return tpTm()+tpHTML()};
const tpBt=btHTML;
btHTML=function(){const h=tpBt();if(B)return h;const s=btSub(),bar=tpBar();return h.startsWith(s)?s+bar+h.slice(s.length):bar+h};
const tpTab=tab;tab=function(t){tpM="";return tpTab(t)};
