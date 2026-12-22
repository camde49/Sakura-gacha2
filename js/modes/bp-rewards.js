/* Battle Pass : récompenses autres que 💎/💚. Charger juste après js/modes/battlepass.js.
   La liste des récompenses récupérées vient du serveur ; S.bpDone note celles déjà remises.
   Un type pas encore géré reste en attente (rien n'est perdu). */
(function(){
"use strict";
if(!window.BP||typeof S=="undefined")return;
const BOX={R:"Rare",E:"Épique",L:"Légendaire"},RR={R:"R",E:"SR",L:"SSR"};
const NAME={food:r=>(r.id=="F"?"Festin":"Bento")+" ×"+r.n,box:r=>"Boîte "+BOX[r.id],skin:r=>"Skin "+r.id,icon:r=>"Icône "+r.id,
 banner:r=>"Bannière "+r.id,card:r=>"Carte "+r.id,shiny:r=>"Shiny "+r.id,item:()=>"Objet",ticket:r=>r.id=="level100"?"Ticket Nv 100":"Ticket Boss"};
const P="assets/images/bp/",IMG={"item:oeuf_teyvat":P+"oeuf-teyvat.webp","item:delice_adepte":P+"delice-adepte.webp",
 "icon:bennett":P+"icone-bennett.webp","icon:yelan":P+"icone-yelan.webp","icon:arlecchino":P+"icone-arlecchino.webp",
 "banner:bennett":P+"banniere-bennett.webp","banner:yelan":P+"banniere-yelan.webp","banner:arlecchino":P+"banniere-arlecchino.webp",
 "skin:vegeta":P+"skin-vegeta.gif","skin:goku":P+"skin-goku.gif","skin:zoro":P+"skin-zoro.gif",
 "card:bennett":"assets/images/permBn.webp","shiny:bennett":"assets/images/permBns.webp","card:yelan":"assets/images/permYe.webp",
 "shiny:yelan":"assets/images/permYes.webp","card:arlecchino":"assets/images/permAc.webp","shiny:arlecchino":"assets/images/permAcs.gif"};

function pending(kind){
 const st=BP.state,out=[];if(!st||!st.rewards)return out;const done=S.bpDone||{};
 [["f",st.cf],["p",st.cp]].forEach(([t,a])=>(a||[]).forEach(l=>{const r=st.rewards[l-1]&&st.rewards[l-1][t];
  if(r&&r.k==(kind||"box")&&!done[t+l])out.push({key:t+l,r})}));
 return out}

/* Icônes et bannières : ajoutées au catalogue du profil (p:0 = jamais en vente) */
const WHO={bennett:"Bennett",yelan:"Yelan",arlecchino:"Arlecchino"};
function register(){const C=window.SGCUS;if(!C||!C.icons||!C.banners)return 0;
 [["icons","icon","Icône "],["banners","banner","Bannière "]].forEach(([list,k,label])=>Object.keys(WHO).forEach(w=>{
  const id="bp_"+k+"_"+w;if(!C[list].some(x=>x.id==id))C[list].push({id,n:label+WHO[w],r:"LR",p:0,g:"",bg:"url("+IMG[k+":"+w]+") center/cover"})}));return 1}
const timer=setInterval(()=>{if(register())clearInterval(timer)},1000);

/* Remise automatique : nourriture, tickets, icônes, bannières */
function auto(){let n=0;const done=S.bpDone||(S.bpDone={});
 ["food","ticket","icon","banner"].forEach(kind=>pending(kind).forEach(({key,r})=>{
  if(kind=="food"){const id=r.id=="F"?"festin":"bento";S.fd=S.fd||{};S.fd[id]=(S.fd[id]||0)+r.n}
  else if(kind=="ticket"){const id=r.id=="level100"?"lv100":r.id;S.tk=S.tk||{};S.tk[id]=(S.tk[id]||0)+r.n}
  else{if(!register())return;S.cus=S.cus||{};S.cus["bp_"+kind+"_"+r.id]=1}
  done[key]=1;n++}));
 if(n)save()}

/* Choix d'UNE pièce : set puis emplacement, à la rareté de la boîte */
/* copie des boîtes en attente, pour l'onglet Inventaire → Équipements */
function sync(){if(!BP.state||!BP.state.rewards)return;const l=pending().map(x=>({key:x.key,id:x.r.id}));
 if(JSON.stringify(l)!=JSON.stringify(S.bpBoxes||[])){S.bpBoxes=l;save()}}
function pick(key){
 const x=pending().find(y=>!key||y.key==key),D=window.EQD,root=document.getElementById("bp")||document.body;
 if(!x||!D||!window.EQ||document.getElementById("bpx"))return false;
 const m=document.createElement("div");m.id="bpx";
 m.style.cssText="position:fixed;inset:0;z-index:10000;background:#090204f2;color:#fff;overflow:auto;padding:20px;text-align:center";
 const btn="margin:5px;padding:10px;background:#3a0711;color:#fff;border:1px solid #ff4d63;border-radius:10px;font:inherit";
 const show=(title,list,cb)=>{m.innerHTML="<h3>"+title+"</h3>";
  list.concat([["Plus tard",null,""]]).forEach(([label,val,ic])=>{const b=document.createElement("button");b.style.cssText=btn;
   b.innerHTML=ic+"<div>"+label+"</div>";b.onclick=()=>val===null?m.remove():cb(val);m.appendChild(b)})};
 show("Boîte "+BOX[x.r.id]+" : choisis un set",Object.keys(D.SETS).filter(D.setActive).map(id=>[D.SETS[id].n,id,D.setIcon(id,44)]),set=>
  show("Choisis ta pièce",D.SLOTS.map(s=>[s.n,s.id,D.icon(s.id,set,52)]),slot=>{
   if((S.bpDone||{})[x.key])return m.remove();
   if(EQ.pieces().length>=EQ.CAP){m.remove();alert("Inventaire d'équipement plein : libère une place.");return}
   EQ.grant(EQ.gen(set,RR[x.r.id],slot));(S.bpDone=S.bpDone||{})[x.key]=1;EQ.commit();m.remove();sync();decorate();if(typeof render=="function")render()}));
 document.body.appendChild(m);return true}
window.BPBOX={pick};

function decorate(){
 const root=document.getElementById("bp"),st=BP.state;if(!root)return;
 auto();sync();
 if(st&&st.rewards)root.querySelectorAll("button.bp-s:not([data-x])").forEach(e=>{
  e.dataset.x=1;const l=+(e.getAttribute("aria-label")||"").replace(/\D/g,""),r=st.rewards[l-1]&&st.rewards[l-1][parseInt(e.style.top)<600?"p":"f"];
  if(!r||!NAME[r.k])return;
  const b=e.querySelector("b"),i=e.querySelector(".bp-ic"),src=IMG[r.k+":"+r.id];
  b.textContent=NAME[r.k](r);b.style.fontSize="13px";
  i.innerHTML=src?'<img src="'+src+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px">':r.k=="box"&&window.SGBOXICON?SGBOXICON(r.id,54):'<b style="font-size:34px">'+(r.k=="food"?"🍱":"🎫")+"</b>"});
 const n=pending().length;let o=document.getElementById("bpo");
 if(!n){if(o)o.remove();return}
 if(!o){o=document.createElement("button");o.id="bpo";o.onclick=()=>pick();
  o.style.cssText="position:absolute;left:12px;top:12px;z-index:7;padding:10px 16px;background:#b5122a;color:#fff;border:1px solid #fff;border-radius:20px";root.appendChild(o)}
 const t="Ouvrir mes boîtes ("+n+")";if(o.textContent!=t)o.textContent=t}
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
})();
