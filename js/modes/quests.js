/* =====================================================================
   QUÊTES — quotidiennes, hebdomadaires et succès (à faire une seule fois)
   Chargé après game.js (voir skins.js). Ajoute un onglet « 📜 Quêtes ».
   • Quotidiennes : 4 quêtes tirées au hasard, renouvelées chaque jour à minuit (+ bonus si toutes faites)
   • Hebdomadaires : 5 quêtes renouvelées chaque lundi à minuit (+ bonus si toutes faites)
   • Succès : à débloquer une seule fois, récompense à réclamer
   La progression est enregistrée dans la sauvegarde du compte (S.q).
   Pour équilibrer : modifie les listes DQ / WQ / AC et les récompenses ci-dessous
   (d = 💎 diamants, e = 💚 émeraudes, g = objectif).
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||typeof hdr!="function"||typeof renderTab!="function"||typeof POOL=="undefined"||typeof RK=="undefined")return;

const NB_D=4, NB_W=4;                         /* nombre de quêtes tirées au hasard (+1 fixe en hebdo) */
const BONUS_D={d:180,e:60}, BONUS_W={d:600,e:150};

/* ---------- Quêtes quotidiennes ---------- */
const hasSkin=()=>Object.keys(S.sk||{}).some(k=>S.sk[k]);
const hasItem=()=>Object.keys(S.it||{}).some(k=>S.it[k]>0)||Object.keys(S.ci||{}).length>0;
const DQ=[
 {id:"d_sum",   t:"Fais 3 invocations",                      ev:"summon",   g:3,  d:90},
 {id:"d_sum10", t:"Fais une invocation ×10",                 ev:"summon10", g:1,  d:150},
 {id:"d_cards", t:"Obtiens 12 cartes",                       ev:"cards",    g:12, e:40},
 {id:"d_rare",  t:"Obtiens 3 cartes R ou mieux",             ev:"rplus",    g:3,  e:45},
 {id:"d_bat",   t:"Lance 3 combats",                         ev:"battle",   g:3,  d:90},
 {id:"d_win",   t:"Gagne 2 combats",                         ev:"win",      g:2,  d:135},
 {id:"d_flaw",  t:"Gagne un combat sans perdre d’allié",     ev:"flawless", g:1,  d:150},
 {id:"d_ult",   t:"Utilise 3 attaques ultimes",              ev:"ult",      g:3,  e:40},
 {id:"d_tower", t:"Gagne un combat dans la Tour",            ev:"towin",    g:1,  d:150, ok:()=>typeof TOWERS!="undefined"},
 {id:"d_buy",   t:"Achète 1 article au shop",                ev:"buy",      g:1,  e:30},
 {id:"d_sell",  t:"Vends 5 cartes",                          ev:"sell",     g:5,  d:60},
 {id:"d_skin",  t:"Change le skin d’une carte",              ev:"equipskin",g:1,  d:60,  ok:hasSkin},
 {id:"d_item",  t:"Équipe un objet sur une carte",           ev:"equipitem",g:1,  d:60,  ok:hasItem}
];
/* ---------- Quêtes hebdomadaires ---------- */
const WQ=[
 {id:"w_daily", t:"Termine toutes les quêtes du jour 3 fois",ev:"dailyall", g:3,  d:400, fixed:1},
 {id:"w_sum",   t:"Fais 25 invocations",                     ev:"summon",   g:25, d:350},
 {id:"w_cards", t:"Obtiens 100 cartes",                      ev:"cards",    g:100,d:300},
 {id:"w_srp",   t:"Obtiens 8 cartes SR ou mieux",            ev:"srplus",   g:8,  e:120},
 {id:"w_ssr",   t:"Obtiens 1 carte SSR ou mieux",            ev:"ssrplus",  g:1,  e:150},
 {id:"w_win",   t:"Gagne 15 combats",                        ev:"win",      g:15, d:450},
 {id:"w_bat",   t:"Lance 25 combats",                        ev:"battle",   g:25, d:350},
 {id:"w_flaw",  t:"Gagne 5 combats sans perdre d’allié",     ev:"flawless", g:5,  d:450},
 {id:"w_ult",   t:"Utilise 30 attaques ultimes",             ev:"ult",      g:30, d:300},
 {id:"w_tower", t:"Gagne 6 combats dans la Tour",            ev:"towin",    g:6,  d:500, ok:()=>typeof TOWERS!="undefined"},
 {id:"w_boss",  t:"Bats un boss de la Tour",                 ev:"boss",     g:1,  d:500, ok:()=>typeof TOWERS!="undefined"},
 {id:"w_buy",   t:"Achète 6 articles au shop",               ev:"buy",      g:6,  e:120},
 {id:"w_sell",  t:"Vends 30 cartes",                         ev:"sell",     g:30, d:250}
];

/* ---------- Succès (une seule fois chacun) ---------- */
const st=k=>(S.q&&S.q.st&&S.q.st[k])||0;
const owned=()=>POOL.filter(c=>c.r!=="SEC"&&c.r!=="Special"&&S.col[c.n]).length;
const total=()=>POOL.filter(c=>c.r!=="SEC"&&c.r!=="Special").length;
const shinies=()=>Object.keys(S.sh||{}).filter(n=>S.sh[n]>0).length;
const floors=()=>Object.values(S.tw||{}).reduce((a,b)=>a+(+b||0),0);
const teamN=()=>(S.team||[]).filter(Boolean).length;
const AC=[];
const A=(id,c,ic,n,t,g,v,d,e,secret,sk,cu)=>AC.push({id,c,ic,n,t,g,v,d:d||0,e:e||0,secret:!!secret,sk:sk||"",cu:cu||""});
const C1="🎴 Invocations",C2="💎 Raretés",C3="📚 Collection",C4="⚔️ Combat",C5="🗼 La Tour",C6="🛒 Shop & trésors",C7="📜 Quêtes",C8="🃏 Cartes";
A("a_s1",C1,"🎴","Première invocation","Fais une invocation",1,()=>st("summon"),50);
A("a_x10",C1,"🔟","Tirage ×10","Fais une invocation ×10",1,()=>st("summon10"),80);
A("a_s10",C1,"🎴","Apprenti invocateur","Fais 10 invocations",10,()=>st("summon"),100);
A("a_s50",C1,"🎴","Invocateur confirmé","Fais 50 invocations",50,()=>st("summon"),250);
A("a_s200",C1,"🎴","Maître invocateur","Fais 200 invocations",200,()=>st("summon"),600,100);
A("a_s1000",C1,"🎴","Légende de l’invocation","Fais 1000 invocations",1000,()=>st("summon"),2000,500);
A("a_c500",C1,"🃏","Pluie de cartes","Obtiens 500 cartes en invoquant",500,()=>st("cards"),500,100);
A("a_sr",C2,"💜","Éclat violet","Obtiens une carte SR ou mieux",1,()=>st("srplus"),100);
A("a_ssr",C2,"🌟","Éclat doré","Obtiens une carte SSR ou mieux",1,()=>st("ssrplus"),300);
A("a_ur",C2,"💖","Éclat rose","Obtiens une carte UR ou mieux",1,()=>st("urplus"),800,100);
A("a_lr",C2,"🖤","Ombre légendaire","Obtiens une carte LR ou mieux",1,()=>st("lrplus"),2000,300);
A("a_sec",C2,"❔","???","Un secret bien gardé… (carte Secrète)",1,()=>st("sec"),5000,1000,true);
A("a_shiny",C2,"✨","Reflets d’arc-en-ciel","Possède une carte shiny",1,()=>Math.max(st("shiny"),shinies()),1000,200);
A("a_col10",C3,"📚","Petite collection","Possède 10 cartes différentes",10,owned,100);
A("a_col25",C3,"📚","Belle collection","Possède 25 cartes différentes",25,owned,250);
A("a_col50",C3,"📚","Grande collection","Possède 50 cartes différentes",50,owned,500,100);
A("a_colall",C3,"👑","Complétiste","Possède toutes les cartes (hors Secrètes)",()=>total(),owned,3000,500);
A("a_team",C3,"⚔️","Équipe au complet","Compose une équipe de 4 cartes",4,teamN,100);
/* Succès de cartes : 💎 + un skin exclusif de la carte (skins définis dans skins.js, jamais vendus au shop) */
A("a_megult",C8,"💥","EXPLOSIONNN !!","Tue 100 ennemis avec l’attaque ultime de Megumin",100,()=>st("megkill"),1000,0,false,"megumin-punk");
A("a_frwin",C8,"🧝","Mage millénaire","Gagne 100 combats avec Frieren dans ton équipe",100,()=>st("frwin"),1000,0,false,"frieren-rose");
/* Succès « bannières » : récompense = une bannière de profil (cu = id défini dans profile.js, liste REW) + 💎 / 💚 */
const kono=()=>POOL.filter(c=>!(c.b>0));                    /* cartes du booster Konosuba, Secrète comprise */
A("a_konoall",C8,"🌸","Toute la bande","Obtiens toutes les cartes du booster Konosuba, y compris la Secrète",()=>kono().length,()=>kono().filter(c=>S.col[c.n]>0).length,3000,600,false,"","pb-ac-bande");
const shin=(id,ic,n,card,cu)=>A(id,C8,ic,n,"Obtiens "+card+" en version shiny",1,()=>(S.sh&&S.sh[card]>0)?1:0,1000,200,false,"",cu);
shin("a_shmeg","💥","Megumin brillante","Megumin","pb-ac-megumin");
shin("a_shaqua","💧","Aqua brillante","Aqua","pb-ac-aqua");
shin("a_shdar","🛡️","Darkness brillante","Darkness","pb-ac-darkness");
shin("a_shkaz","🗡️","Kazuma brillant","Satou Kazuma","pb-ac-kazuma");
shin("a_shyun","⚡","Yunyun brillante","Yunyun","pb-ac-yunyun");
shin("a_shchr","🥷","Chris brillante","Chris","pb-ac-chris");
shin("a_shfri","🧝","Frieren brillante","Frieren","pb-ac-frieren");
shin("a_shfer","🔮","Fern brillante","Fern","pb-ac-fern");
shin("a_shsen","📖","Sense brillante","Sense","pb-ac-sense");
A("a_duo50",C8,"💞","Explosion en duo","Réalise 50 fois l’attaque jointe de Megumin et Yunyun",50,()=>st("duo"),1500,300,false,"","pb-ac-duo");
A("a_lkwin",C8,"❄️","Eau et glace","Gagne 50 combats avec Lawine et Kanne dans la même équipe",50,()=>st("lkwin"),1500,300,false,"","pb-ac-lawkan");
A("a_b1",C4,"⚔️","Premier combat","Lance un combat",1,()=>st("battle"),50);
A("a_w1",C4,"🏆","Première victoire","Gagne un combat",1,()=>st("win"),100);
A("a_w10",C4,"🏆","Combattant","Gagne 10 combats",10,()=>st("win"),200);
A("a_w50",C4,"🏆","Vétéran","Gagne 50 combats",50,()=>st("win"),500,100);
A("a_w200",C4,"🏆","Champion","Gagne 200 combats",200,()=>st("win"),1500,300);
A("a_fl1",C4,"🛡️","Sans une égratignure","Gagne un combat sans perdre d’allié",1,()=>st("flawless"),150);
A("a_fl25",C4,"🛡️","Intouchable","Gagne 25 combats sans perdre d’allié",25,()=>st("flawless"),800,150);
A("a_u10",C4,"💥","Finisseur","Utilise 10 attaques ultimes",10,()=>st("ult"),150);
A("a_u100",C4,"💥","Maître des ultimes","Utilise 100 attaques ultimes",100,()=>st("ult"),600,100);
A("a_t1",C5,"🗼","Pied dans la Tour","Franchis ton premier étage de la Tour",1,floors,150);
A("a_t10",C5,"🗼","Grimpeur","Franchis 10 étages de la Tour (au total)",10,floors,500,100);
A("a_t25",C5,"🗼","Alpiniste","Franchis 25 étages de la Tour (au total)",25,floors,1500,300);
A("a_boss",C5,"👑","Tueur de boss","Bats un boss de la Tour",1,()=>st("boss"),400,100);
A("a_buy1",C6,"🛒","Premier achat","Achète un article au shop",1,()=>st("buy"),60);
A("a_buy25",C6,"🛒","Client fidèle","Achète 25 articles au shop",25,()=>st("buy"),300,50);
A("a_sk",C6,"🎨","Fashionista","Achète un skin",1,()=>st("buyskin"),200,50);
A("a_ske",C6,"🎨","Nouveau look","Équipe un skin sur une carte",1,()=>st("equipskin"),100);
A("a_itb",C6,"🎒","Bien outillé","Achète un objet",1,()=>st("buyitem"),100);
A("a_ite",C6,"🎒","Prêt au combat","Équipe un objet sur une carte",1,()=>st("equipitem"),100);
A("a_sell",C6,"♻️","Marchand","Vends 50 cartes",50,()=>st("sell"),300,50);
A("a_rich",C6,"💰","Coffre plein","Possède 5000 💎 en même temps",5000,()=>S.d||0,300);
A("a_dq1",C7,"📅","Quêtes du jour","Termine une quête quotidienne",1,()=>st("dqdone"),50);
A("a_dq25",C7,"📅","Assidu","Termine 25 quêtes quotidiennes",25,()=>st("dqdone"),500);
A("a_dq100",C7,"📅","Routine d’aventurier","Termine 100 quêtes quotidiennes",100,()=>st("dqdone"),1500,300);
A("a_wq1",C7,"📆","Objectifs de la semaine","Termine une quête hebdomadaire",1,()=>st("wqdone"),150);
A("a_wq10",C7,"📆","Hebdo master","Termine 10 quêtes hebdomadaires",10,()=>st("wqdone"),1000,200);
A("a_all",C7,"🏅","Chasseur de succès","Réclame tous les autres succès",()=>AC.length-1,()=>Object.keys(Qs().ach).filter(i=>i!=="a_all").length,3000,1000);

const ICON={summon:"🎴",summon10:"🔟",cards:"🃏",rplus:"⭐",srplus:"💜",ssrplus:"🌟",battle:"⚔️",win:"🏆",flawless:"🛡️",ult:"💥",towin:"🗼",boss:"👑",buy:"🛒",sell:"♻️",equipskin:"🎨",equipitem:"🎒",dailyall:"📅"};
const val=a=>{try{return+a.v()||0}catch(e){return 0}};
const goal=a=>typeof a.g=="function"?a.g():a.g;
const skList=r=>[].concat(r&&r.sk||[]).filter(Boolean);
const skName=id=>{const k=SKINS.find(x=>x.id==id);return k?k.name:id};
const cuList=r=>[].concat(r&&r.cu||[]).filter(Boolean);
const cuName=id=>{try{const b=SGCUS.banners.find(x=>x.id==id)||SGCUS.icons.find(x=>x.id==id);return b?b.n:id}catch(e){return id}};
const rwTxt=r=>[r.d?"💎 "+r.d:"",r.e?"💚 "+r.e:"",...skList(r).map(id=>"🎨 Skin "+skName(id)),...cuList(r).map(id=>(/^pf-/.test(id)?"👤 Icône ":"🖼️ Bannière ")+cuName(id))].filter(Boolean).join(" · ");

/* ---------- Dates & hasard (le même tirage toute la journée / semaine, propre à chaque compte) ---------- */
const pad=n=>String(n).padStart(2,"0");
const dk=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const wk=d=>{const m=new Date(d.getFullYear(),d.getMonth(),d.getDate());m.setDate(m.getDate()-((m.getDay()+6)%7));return dk(m)};
const nextDay=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()+1).getTime()};
const nextWeek=()=>{const n=new Date(),w=(n.getDay()+6)%7;return new Date(n.getFullYear(),n.getMonth(),n.getDate()+(7-w)).getTime()};
const cd=ms=>{ms=Math.max(0,ms);const m=Math.floor(ms/6e4),h=Math.floor(m/60),j=Math.floor(h/24);return j>0?j+" j "+(h%24)+" h":h>0?h+" h "+pad(m%60):m+" min"};
const acc=()=>{try{return String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"")}catch(e){return""}};
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function pick(pool,n,r){const l=pool.filter(q=>!q.fixed&&(!q.ok||q.ok())),out=[],used=new Set();
 while(out.length<n&&l.length){const q=l.splice(Math.floor(r()*l.length),1)[0];if(used.has(q.ev))continue;used.add(q.ev);out.push(q)}return out}

/* ---------- État (dans la sauvegarde : S.q) ---------- */
function Qs(){const q=(S.q&&typeof S.q=="object")?S.q:(S.q={});
 if(!q.st||typeof q.st!="object")q.st={};if(!q.ach||typeof q.ach!="object")q.ach={};if(!q.an||typeof q.an!="object")q.an={};
 if(!Array.isArray(q.dq))q.dq=[];if(!Array.isArray(q.wq))q.wq=[];return q}
function ensure(){const q=Qs(),now=new Date(),d=dk(now),w=wk(now);let ch=false;
 if(q.day!==d){q.day=d;q.dq=pick(DQ,NB_D,rng(hs(d+"|"+acc()+"|d"))).map(x=>({id:x.id,p:0,c:0}));q.dall=0;q.dbc=0;ch=true}
 if(q.week!==w){q.week=w;q.wq=[...WQ.filter(x=>x.fixed),...pick(WQ,NB_W,rng(hs(w+"|"+acc()+"|w")))].map(x=>({id:x.id,p:0,c:0}));q.wbc=0;ch=true}
 if(!q.init){q.init=1;for(const a of AC)if(val(a)>=goal(a))q.an[a.id]=1;ch=true}   /* succès déjà acquis : pas de rafale de notifications */
 if(ch)save();return ch}
const defs=k=>k=="d"?DQ:WQ, arrOf=k=>k=="d"?Qs().dq:Qs().wq;
const rowsOf=k=>arrOf(k).map(e=>({e,df:defs(k).find(x=>x.id===e.id)})).filter(x=>x.df);
const allDone=k=>{const r=rowsOf(k);return r.length>0&&r.every(x=>x.e.p>=x.df.g)};
const bonusOf=k=>k=="d"?BONUS_D:BONUS_W, bonusClaimed=k=>k=="d"?Qs().dbc:Qs().wbc;

/* ---------- Niveaux du Battle Pass : jour complet +1, semaine complète +3 (le serveur n’accorde qu’une fois par période) ---------- */
let BPB=0;
async function bpSync(){
 if(BPB||!window.SGCloud||typeof SGCloud.rpc!="function")return;BPB=1;
 try{for(const[k,per,flag]of[["d","day","bpd"],["w","week","bpw"]]){const q=Qs(),p=q[per];
   if(!allDone(k)||q[flag]===p)continue;
   const r=await SGCloud.rpc("bp_quest_reward",{p_kind:k});q[flag]=p;save();
   if(r&&r.added)toast("🎖️","Battle Pass",k=="d"?"Quêtes du jour terminées":"Quêtes de la semaine terminées","+"+r.added+" niveau"+(r.added>1?"x":""))}}
 catch(e){console.error("[quêtes] pass",e)}   /* hors ligne : nouvel essai dans 15 s */
 BPB=0}

/* ---------- Progression ---------- */
function bump(ev,n,info){const q=Qs();q.st[ev]=(q.st[ev]||0)+n;
 for(const k of["d","w"])for(const e of arrOf(k)){if(e.c)continue;const df=defs(k).find(x=>x.id===e.id);
  if(!df||df.ev!==ev||e.p>=df.g||(df.f&&!df.f(info)))continue;
  e.p=Math.min(df.g,e.p+n);if(e.p>=df.g)fin(k,df)}}
function fin(k,df){const q=Qs(),s=k=="d"?"dqdone":"wqdone";q.st[s]=(q.st[s]||0)+1;toast("✅","Quête terminée",df.t,rwTxt(df));
 if(k=="d"&&!q.dall&&allDone("d")){q.dall=1;toast("🎉","Toutes les quêtes du jour !","Récupère ton bonus dans l’onglet Quêtes",rwTxt(BONUS_D));bump("dailyall",1)}}
function checkAch(){const q=Qs();for(const a of AC){if(q.an[a.id])continue;if(val(a)>=goal(a)){q.an[a.id]=1;toast("🏆","Succès débloqué",a.secret?a.n.replace("???","Secret découvert !"):a.n,rwTxt(a))}}}
function emit(ev,n,info){try{if(n==null)n=1;if(!(n>0))return;ensure();bump(ev,n,info);checkAch();save();badge();bpSync()}catch(e){console.error("[quêtes]",e)}}

/* ---------- Réclamer ---------- */
const give=r=>{S.d=(S.d||0)+(r.d||0);S.em=(S.em||0)+(r.e||0);skList(r).forEach(id=>{S.sk=S.sk||{};S.sk[id]=1});cuList(r).forEach(id=>{S.cus=S.cus||{};S.cus[id]=1})};
function claim(k,id){ensure();const q=Qs();
 if(k=="a"){const a=AC.find(x=>x.id===id);if(!a||q.ach[id]||val(a)<goal(a))return null;q.ach[id]=1;give(a);return a}
 const e=arrOf(k).find(x=>x.id===id),df=defs(k).find(x=>x.id===id);if(!e||!df||e.c||e.p<df.g)return null;e.c=1;give(df);return df}
const sum=l=>l.reduce((s,r)=>({d:s.d+(r.d||0),e:s.e+(r.e||0),sk:s.sk.concat(skList(r)),cu:s.cu.concat(cuList(r))}),{d:0,e:0,sk:[],cu:[]});
const done=(msg,r)=>{QMSG="🎁 "+(msg?msg+" · ":"")+rwTxt(r);save();try{coin()}catch(e){}render()};
let QT="d",QMSG="";
window.qSub=k=>{QT=k;QMSG="";try{sfx("click")}catch(e){}render()};
window.qClaim=(k,id)=>{const r=claim(k,id);if(r)done("",r)};
window.qBonus=k=>{ensure();const q=Qs();if(!allDone(k)||bonusClaimed(k))return;if(k=="d")q.dbc=1;else q.wbc=1;give(bonusOf(k));done("Bonus",bonusOf(k))};
/* Admin (compte camde49) : réclame d’un coup TOUS les succès non réclamés, même non terminés (diamants, émeraudes et skins) */
window.qAdmin=()=>{if(!(window.SG_ADMIN===true||String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"").trim().toLowerCase()==="camde49"))return;ensure();const q=Qs(),got=[];
 for(const a of AC)if(!q.ach[a.id]){q.ach[a.id]=1;q.an[a.id]=1;give(a);got.push(a)}
 if(got.length)done(got.length+" succès",sum(got));else{QMSG="Tous les succès sont déjà réclamés";render()}};
window.qAll=k=>{ensure();const q=Qs(),got=[];
 if(k=="a"){for(const a of AC)if(!q.ach[a.id]&&val(a)>=goal(a)&&a.id!=="a_all"){const r=claim("a",a.id);if(r)got.push(r)}
  const z=AC.find(x=>x.id==="a_all");if(z&&!q.ach.a_all&&val(z)>=goal(z)){const r=claim("a","a_all");if(r)got.push(r)}}
 else{for(const{e,df}of rowsOf(k))if(e.p>=df.g&&!e.c){const r=claim(k,df.id);if(r)got.push(r)}
  if(allDone(k)&&!bonusClaimed(k)){if(k=="d")q.dbc=1;else q.wbc=1;got.push(bonusOf(k))}}
 if(got.length)done(got.length+" récompense"+(got.length>1?"s":""),sum(got))};

/* ---------- Pastille « à réclamer » ---------- */
function cntK(k){let n=0;for(const{e,df}of rowsOf(k))if(e.p>=df.g&&!e.c)n++;if(allDone(k)&&!bonusClaimed(k))n++;return n}
const cntA=()=>{const q=Qs();return AC.filter(a=>!q.ach[a.id]&&val(a)>=goal(a)).length};
const claimable=()=>cntK("d")+cntK("w")+cntA();
function badge(){const e=document.getElementById("qbd");if(!e)return;const n=claimable();e.textContent=n;e.style.display=n?"":"none"}

/* ---------- Notifications ---------- */
let TQ=[],TB=0;
/* Pendant un combat, les notifications sont retenues (elles masquaient la barre de tours et les PV) ;
   à la fin du combat elles s'affichent, regroupées en une seule s'il y en a plusieurs. */
const inBattle=()=>{try{return typeof B!="undefined"&&!!B&&!B.over&&TAB=="bt"}catch(e){return false}};
function toast(ic,ti,tx,rw){TQ.push({ic,ti,tx,rw});if(!TB)nextToast()}
function nextToast(){
 if(inBattle()||!TQ.length){TB=0;return}
 let t;
 if(TQ.length>2){const l=TQ.splice(0,TQ.length),n=l.length,names=l.slice(0,3).map(x=>x.tx).join(" · ")+(n>3?" …":"");
  t={ic:"🏆",ti:n+" notifications",tx:names,rw:"Récompenses à récupérer dans l’onglet Quêtes"}}
 else t=TQ.shift();
 TB=1;
 let e=document.getElementById("qtoast");if(!e){e=document.createElement("div");e.id="qtoast";document.body.appendChild(e)}
 e.innerHTML=`<i>${t.ic}</i><div><b>${t.ti}</b><span>${t.tx}</span>${t.rw?`<em>${t.rw}</em>`:""}</div>`;e.className="show";
 try{tone(880,0,.1,"triangle",.09);tone(1320,.09,.16,"triangle",.09)}catch(x){}
 setTimeout(()=>{e.className="";setTimeout(nextToast,350)},2600)}
/* reprend l'affichage des notifications retenues dès que le combat est fini */
setInterval(()=>{if(!TB&&TQ.length&&!inBattle())nextToast()},500);

/* ---------- Affichage ---------- */
function card(k,df,e){const p=Math.min(e.p,df.g),ok=e.p>=df.g;
 return `<div class="qc${ok?" ok":""}${e.c?" cl":""}"><div class="qi">${ICON[df.ev]||"📜"}</div><div class="qm"><b>${df.t}</b><div class="qb"><i style="width:${p/df.g*100}%"></i></div><small>${p} / ${df.g}</small></div><div class="qr"><span>${rwTxt(df)}</span>${e.c?`<button disabled>Réclamée ✓</button>`:ok?`<button onclick="qClaim('${k}','${df.id}')">Réclamer</button>`:`<button disabled>En cours</button>`}</div></div>`}
function listQ(k){const rows=rowsOf(k),nd=rows.filter(x=>x.e.p>=x.df.g).length,all=allDone(k),bc=bonusClaimed(k),n=cntK(k),B=bonusOf(k);
 const left=(k=="d"?nextDay():nextWeek())-Date.now();
 return `<p class="hint">Toutes les quêtes ${k=="d"?"du jour = +1 niveau":"de la semaine = +3 niveaux"} de Battle Pass</p><p class="hint">Nouvelles quêtes dans <b id="qcd" data-k="${k}">${cd(left)}</b></p>`
 +`<div class="fl"><button class="qall" ${n?"":"disabled"} onclick="qAll('${k}')">🎁 Tout réclamer${n?" ("+n+")":""}</button></div>`
 +rows.map(x=>card(k,x.df,x.e)).join("")
 +`<div class="qc qbon${all?" ok":""}${bc?" cl":""}"><div class="qi">🎁</div><div class="qm"><b>Bonus : toutes les quêtes ${k=="d"?"du jour":"de la semaine"}</b><div class="qb"><i style="width:${rows.length?nd/rows.length*100:0}%"></i></div><small>${nd} / ${rows.length}</small></div><div class="qr"><span>${rwTxt(B)}</span>${bc?`<button disabled>Réclamé ✓</button>`:all?`<button onclick="qBonus('${k}')">Réclamer</button>`:`<button disabled>En cours</button>`}</div></div>`}
function listA(){const q=Qs(),cl=AC.filter(a=>q.ach[a.id]).length,n=cntA(),cats=[];AC.forEach(a=>{if(!cats.includes(a.c))cats.push(a.c)});
 let h=`<p class="hint">Chaque succès ne se réalise qu’<b>une seule fois</b> · ${cl} / ${AC.length} réclamés</p><div class="fl"><button class="qall" ${n?"":"disabled"} onclick="qAll('a')">🎁 Tout réclamer${n?" ("+n+")":""}</button>${typeof ADM=="function"&&ADM()?`<button class="qall" style="background:#7b5cff!important;color:#fff!important" onclick="qAdmin()">🧪 Admin : tout réclamer</button>`:""}</div>`;
 for(const c of cats){const l=AC.filter(a=>a.c===c);h+=`<h4 class="qh">${c} · ${l.filter(a=>q.ach[a.id]).length}/${l.length}</h4>`;
  for(const a of l){const v=val(a),g=goal(a),ok=v>=g,got=q.ach[a.id],hide=a.secret&&!ok,p=Math.min(v,g);
   h+=`<div class="qc${ok?" ok":""}${got?" cl":""}"><div class="qi">${hide?"❔":a.ic}</div><div class="qm"><b>${hide?"???":a.n}</b><span class="qd">${hide?"Succès secret : à toi de le découvrir…":a.t}</span><div class="qb"><i style="width:${g?p/g*100:0}%"></i></div><small>${hide?"?":p.toLocaleString("fr-FR")+" / "+g.toLocaleString("fr-FR")}</small></div><div class="qr"><span>${rwTxt(a)}</span>${got?`<button disabled>Réclamé ✓</button>`:ok?`<button onclick="qClaim('a','${a.id}')">Réclamer</button>`:`<button disabled>🔒</button>`}</div></div>`}}
 return h}
function questHTML(){
 const sb=(k,t,n)=>`<button class="${QT==k?"on":""}" onclick="qSub('${k}')">${t}${n?`<b class="qbd s">${n}</b>`:""}</button>`;
 return `<h3>📜 Quêtes</h3><div class="tabs qtabs">${sb("d","📅 Quotidiennes",cntK("d"))}${sb("w","📆 Hebdo",cntK("w"))}${sb("a","🏆 Succès",cntA())}</div>`
  +(QMSG?`<p class="qmsg">${QMSG}</p>`:"")+(QT=="d"?listQ("d"):QT=="w"?listQ("w"):listA())}

/* ---------- Branchement sur le jeu ---------- */
const rt=renderTab;
renderTab=function(){if(TAB!="qu")return rt.apply(this,arguments);ensure();checkAch();document.getElementById("w").innerHTML=hdr()+questHTML()};
const oh=hdr;
hdr=function(){let h=oh.apply(this,arguments);try{ensure();const n=claimable(),i=h.lastIndexOf("</div>");
 h=h.slice(0,i)+`<button class="${TAB=="qu"?"on":""}"${typeof lk=="function"&&lk()?" disabled":""} onclick="tab('qu')">📜<br>Quêtes<b class="qbd" id="qbd"${n?"":' style="display:none"'}>${n}</b></button>`+h.slice(i)}catch(e){console.error("[quêtes]",e)}return h};

const hook=(name,fn)=>{if(typeof window[name]!="function")return;const o=window[name];window[name]=function(){return fn.call(this,o,arguments)}};
/* invocations */
hook("summon",function(o,a){const prev=LASTR,r=o.apply(this,a);
 try{const res=LASTR&&LASTR!==prev?LASTR[0]:null;if(res&&res.length){const n=(f)=>res.filter(f).length,ix=c=>RK.indexOf(c.r);
  emit("summon");if(res.length>=10)emit("summon10");emit("cards",res.length);
  emit("rplus",n(c=>ix(c)>=1));emit("srplus",n(c=>ix(c)>=2));emit("ssrplus",n(c=>ix(c)>=3));emit("urplus",n(c=>ix(c)>=4));emit("lrplus",n(c=>ix(c)>=5));emit("sec",n(c=>ix(c)>=6));
  emit("shiny",n(c=>c.sh));emit("newcard",n(c=>c.nw))}}catch(e){console.error("[quêtes]",e)}return r});
/* fin de combat (détecté deux fois pour ne rien rater, une seule prise en compte par combat) */
function endBattle(){try{const b=window.B||(typeof B!="undefined"?B:null);if(!b||!b.over||b.qd)return;b.qd=1;
 emit("battle");if(b.over=="p"){emit("win");if((b.P||[]).some(u=>u.n=="Frieren"&&!u.dbl))emit("frwin");if((b.P||[]).some(u=>u.n=="Lawine"&&!u.dbl)&&(b.P||[]).some(u=>u.n=="Kanne"&&!u.dbl))emit("lkwin");const P=(b.P||[]).filter(u=>!u.dbl);if(P.length&&P.every(u=>u.hp>0))emit("flawless");if(b.tw){emit("towin");if(b.tw.boss)emit("boss")}}}catch(e){console.error("[quêtes]",e)}}
hook("chkOver",function(o,a){const r=o.apply(this,a);endBattle();return r});
hook("rb",function(o,a){const r=o.apply(this,a);endBattle();return r});
hook("twWin",function(o,a){const w=typeof B!="undefined"&&B?B.tw:null,b0=w?+((S.tw||{})[w.id]||0):0,r=o.apply(this,a);
 try{if(w){const b1=+((S.tw||{})[w.id]||0);if(b1>b0)emit("tfloor",b1-b0)}}catch(e){}return r});
/* ultimes lancés par le joueur */
hook("doAct",function(o,a){const u=a[0],k=a[1],mv=u&&u.mv?u.mv[k]:null,r=o.apply(this,a);
 try{if(k==2&&u&&u.side=="p"&&mv&&!mv.auto&&typeof B!="undefined"&&B&&!B.over)emit("ult")}catch(e){}return r});
/* ennemis tués par l’ultime de Megumin (le joueur la lance : côté "p") */
/* attaque jointe Megumin + Yunyun réalisée par le joueur */
hook("duoAct",function(o,a){const side=a[0]&&a[0].side,r=o.apply(this,a);try{if(side=="p")emit("duo")}catch(e){}return r});
hook("doAct",function(o,a){const u=a[0],k=a[1],T=typeof B!="undefined"&&B&&u&&u.side=="p"&&u.n=="Megumin"&&k==2?B.E.filter(z=>z.hp>0):null,r=o.apply(this,a);
 try{if(T){const n=T.filter(z=>z.hp<=0).length;if(n>0)emit("megkill",n)}}catch(e){}return r});
/* shop, ventes, skins, objets */
const buy=(name,evs)=>hook(name,function(o,a){const e0=S.em,r=o.apply(this,a);try{if(S.em<e0){emit("buy");evs.forEach(x=>emit(x))}}catch(e){}return r});
buy("buyCard",["buycard"]);buy("buyS",["buyskin"]);buy("buyI",["buyitem"]);
hook("doSell",function(o,a){const g=o.apply(this,a);try{if(g>0)emit("sell",+a[2]||1)}catch(e){}return g});
hook("eqS",function(o,a){const key=a[2]?a[0]+"|sh":a[0],b=S.eq[key],r=o.apply(this,a);try{if(a[1]&&S.eq[key]===a[1]&&b!==a[1])emit("equipskin")}catch(e){}return r});
hook("ie",function(o,a){const c=()=>Object.keys(S.ci||{}).reduce((s,n)=>s+(S.ci[n]||[]).filter(Boolean).length,0),b=c(),r=o.apply(this,a);try{if(c()>b)emit("equipitem")}catch(e){}return r});

/* ---------- Styles ---------- */
const css=document.createElement("style");
css.textContent=`.tabs button{position:relative}
.qbd{position:absolute;top:-5px;right:-1px;min-width:17px;height:17px;border-radius:9px;background:#ff3b5c;color:#fff;font-size:10px;line-height:17px;font-weight:800;padding:0 4px;box-sizing:border-box;text-align:center;box-shadow:0 0 6px rgba(255,59,92,.8)}
.qbd.s{position:static;display:inline-block;margin-left:5px;vertical-align:middle}
.qtabs button{font-size:12.5px;padding:9px 2px}
.qc{display:flex;align-items:center;gap:10px;padding:10px;margin:8px 0;border-radius:14px;background:var(--pn);border:2px solid transparent;color:var(--tx)}
.qc .qi{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:21px;background:rgba(128,128,160,.22)}
.qc .qm{flex:1;min-width:0;text-align:left}
.qc .qm b{display:block;font-size:13px;line-height:1.25}
.qc .qm .qd{display:block;font-size:11px;opacity:.8;line-height:1.3;margin-top:1px}
.qc .qm small{font-size:11px;opacity:.85}
.qb{height:7px;border-radius:5px;background:rgba(128,128,160,.3);overflow:hidden;margin:6px 0 3px}
.qb i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--ac2),var(--ac));transition:width .4s}
.qc.ok{border-color:#ffcf4a;box-shadow:0 0 12px -2px #ffcf4a}
.qc.ok .qb i{background:linear-gradient(90deg,#ffcf4a,#ff9a2f)}
.qc.cl{opacity:.55}.qc.cl.ok{box-shadow:none}
.qc.qbon{background:linear-gradient(160deg,rgba(255,207,74,.16),var(--pn))}
.qr{flex:none;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:84px}
.qr span{font-size:12px;font-weight:700;text-align:center;line-height:1.25;max-width:140px}
.qr button{width:100%;font-size:12px;padding:7px 6px;border-radius:10px;background:#1faa6b;color:#fff}
.qr button:disabled{background:var(--pn);color:var(--tx);opacity:.55}
.qall{background:linear-gradient(135deg,#ffcf4a,#ff9a2f)!important;color:#2a1b4a!important;font-weight:800}
.qall:disabled{opacity:.4}
.qh{margin:16px 2px 2px;font-size:13px;text-align:left;opacity:.95}
.qmsg{text-align:center;font-size:14px;font-weight:700;color:#6dffb4;margin:6px 0}
#qtoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-160%);z-index:90;display:flex;gap:10px;align-items:center;max-width:min(92vw,420px);padding:10px 14px;border-radius:14px;background:var(--cd);color:var(--tx);border:2px solid #ffcf4a;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 16px rgba(255,207,74,.5);pointer-events:none;transition:transform .35s cubic-bezier(.2,1.2,.4,1)}
#qtoast.show{transform:translate(-50%,0)}
#qtoast i{font-style:normal;font-size:26px}
#qtoast b{display:block;font-size:13px}
#qtoast span{display:block;font-size:12px;opacity:.9}
#qtoast em{display:block;font-style:normal;font-size:12px;font-weight:800;color:#ffcf4a;margin-top:2px}`;
document.head.appendChild(css);

/* Changement de jour / de semaine pendant que la page est ouverte, compte à rebours */
setInterval(()=>{try{if(ensure()&&TAB=="qu"){render();return}
 if(TAB=="qu"){const c=document.getElementById("qcd");if(c)c.textContent=cd((c.dataset.k=="d"?nextDay():nextWeek())-Date.now())}
 checkAch();badge();bpSync()}catch(e){}},15000);

ensure();
window.SGQ={emit,ensure,claimable,AC,DQ,WQ};
try{if(typeof TAB!="undefined"&&TAB=="gacha"&&!(typeof B!="undefined"&&B))render()}catch(e){}   /* affiche l'onglet Quêtes dès le chargement */
})();
