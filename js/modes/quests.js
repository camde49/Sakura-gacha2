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

/* Succès ajoutés : récompenses volontairement modestes */
const C9="🛡️ Équipement";
const skinsN=()=>Object.keys(S.sk||{}).filter(k=>S.sk[k]).length;
const eqL=()=>{try{return window.EQ?EQ.pieces():[]}catch(e){return[]}};
const setN=()=>{const n={};eqL().forEach(p=>{const w=EQ.wearer(p.id);if(w){const k=w+"|"+p.set;n[k]=(n[k]||0)+1}});return Math.max(0,...Object.values(n))};
A("a_s500",C1,"🎴","Invocateur acharné","Fais 500 invocations",500,()=>st("summon"),300);
A("a_col75",C3,"📚","Archiviste","Possède 75 cartes différentes",75,owned,300);
A("a_shiny5",C3,"🌈","Collection irisée","Possède 5 cartes shiny différentes",5,shinies,300,50);
A("a_w100",C4,"🎖️","Gladiateur","Gagne 100 combats",100,()=>st("win"),300);
A("a_fl10",C4,"🛡️","Défense parfaite","Gagne 10 combats sans perdre d’allié",10,()=>st("flawless"),200);
A("a_t50",C5,"🏔️","Sommet","Franchis 50 étages de la Tour (au total)",50,floors,400);
A("a_sk5",C6,"👘","Garde-robe","Possède 5 skins",5,skinsN,150);
A("a_sk15",C6,"💃","Défilé","Possède 15 skins",15,skinsN,300);
A("a_dq50",C7,"🗓️","Habitué","Termine 50 quêtes quotidiennes",50,()=>st("dqdone"),300);
A("a_eq1",C9,"🔧","Premier équipement","Possède une pièce d’équipement",1,()=>eqL().length,50);
A("a_eq25",C9,"🧰","Arsenal","Possède 25 pièces d’équipement",25,()=>eqL().length,150);
A("a_eqset",C9,"🧩","Panoplie","Équipe 4 pièces d’un même set sur une carte",4,setN,200);
A("a_eqmax",C9,"⚒️","Maître forgeron","Monte une pièce au niveau 15",15,()=>Math.max(0,...eqL().map(p=>p.lv)),300,50);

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
let QC="all";                                     /* catégorie de succès affichée */
window.qCat=c=>{QC=c;try{sfx("click")}catch(e){}render()};
const chips=r=>[r.d?`<span class="qx d">💎 ${r.d}</span>`:"",r.e?`<span class="qx e">💚 ${r.e}</span>`:"",...skList(r).map(id=>`<span class="qx s">🎨 ${skName(id)}</span>`),...cuList(r).map(id=>`<span class="qx s">${/^pf-/.test(id)?"👤":"🖼️"} ${cuName(id)}</span>`)].join("");
function item(o){   /* o : {ic,title,desc,p,g,rw,ok,got,claim,cls} */
 const pc=o.g?Math.min(100,o.p/o.g*100):0,ok=o.ok&&!o.got;
 return `<div class="qc${ok?" ok":""}${o.got?" cl":""}${o.cls||""}"><div class="qi">${o.ic}</div>
  <div class="qm"><b>${o.title}</b>${o.desc?`<span class="qd">${o.desc}</span>`:""}
   <div class="qb"><i style="width:${pc}%"></i><small>${Math.min(o.p,o.g)} / ${o.g}</small></div><div class="qr">${chips(o.rw)}</div></div>
  ${o.got?`<span class="qstamp" aria-label="Réclamé">✓</span>`:ok?`<button class="qget" onclick="${o.claim}">Réclamer</button>`:""}</div>`}
function hero(tone,title,sub,done,tot,extra,n,k){
 return `<div class="qhero ${tone}"><div class="qring" style="--p:${tot?done/tot*100:0}"><span><b>${done}</b>/${tot}</span></div>
  <div class="qht"><h4>${title}</h4><small>${sub}</small>${extra||""}</div>
  <button class="qall" ${n?"":"disabled"} onclick="qAll('${k}')">🎁 Tout réclamer${n?" ("+n+")":""}</button></div>`}
function listQ(k){
 const rows=rowsOf(k),nd=rows.filter(x=>x.e.p>=x.df.g).length,all=allDone(k),bc=bonusClaimed(k),B=bonusOf(k),day=k=="d";
 const left=(day?nextDay():nextWeek())-Date.now();
 const rank=x=>x.e.c?2:x.e.p>=x.df.g?0:1;
 return hero(day?"day":"week",day?"Quêtes du jour":"Quêtes de la semaine",`⏱ Nouvelles quêtes dans <b id="qcd" data-k="${k}">${cd(left)}</b>`,nd,rows.length,`<em>🎖️ Tout terminer : +${day?"1 niveau":"3 niveaux"} de Battle Pass</em>`,cntK(k),k)
 +[...rows].sort((a,b)=>rank(a)-rank(b)).map(({e,df})=>item({ic:ICON[df.ev]||"📜",title:df.t,p:e.p,g:df.g,rw:df,ok:e.p>=df.g,got:e.c,claim:`qClaim('${k}','${df.id}')`})).join("")
 +item({ic:"🎁",title:"Coffre bonus",desc:`Termine toutes les quêtes ${day?"du jour":"de la semaine"}`,p:nd,g:rows.length,rw:B,ok:all,got:bc,claim:`qBonus('${k}')`,cls:" qbon"})}
function listA(){
 const q=Qs(),cl=AC.filter(a=>q.ach[a.id]).length,n=cntA(),cats=[];AC.forEach(a=>{if(!cats.includes(a.c))cats.push(a.c)});
 const ready=a=>!q.ach[a.id]&&val(a)>=goal(a),ratio=a=>Math.min(1,val(a)/(goal(a)||1));
 const rank=a=>q.ach[a.id]?2:ready(a)?0:1;
 if(QC!="all"&&!cats.includes(QC))QC="all";
 const chip=(c,label,i)=>{const l=c=="all"?AC:AC.filter(a=>a.c===c),r=l.filter(ready).length;
  return `<button class="${QC==c?"on":""}" onclick="qCat(${i<0?"'all'":`window.SGQ.cats[${i}]`})">${label}<small>${l.filter(a=>q.ach[a.id]).length}/${l.length}</small>${r?`<i>${r}</i>`:""}</button>`};
 window.SGQ.cats=cats;
 const admin=typeof ADM=="function"&&ADM()?`<button class="qadm" onclick="qAdmin()">🧪 Admin : tout réclamer</button>`:"";
 let h=hero("ach","Succès",`Chacun ne se réalise qu’<b>une seule fois</b>`,cl,AC.length,"",n,"a")+admin
  +`<div class="qcats">${chip("all","🏅 Tous",-1)}${cats.map((c,i)=>chip(c,c,i)).join("")}</div>`;
 for(const c of QC=="all"?cats:[QC]){
  h+=`<h4 class="qh"><span>${c}</span></h4>`;
  for(const a of AC.filter(a=>a.c===c).sort((x,y)=>rank(x)-rank(y)||ratio(y)-ratio(x))){
   const v=val(a),g=goal(a),ok=v>=g,hide=a.secret&&!ok;
   h+=item({ic:hide?"❔":a.ic,title:hide?"???":a.n,desc:hide?"Succès secret : à toi de le découvrir…":a.t,p:v,g,rw:a,ok,got:q.ach[a.id],claim:`qClaim('a','${a.id}')`})}}
 return h}
function questHTML(){
 const sb=(k,i,t,n)=>`<button class="${QT==k?"on":""}" onclick="qSub('${k}')"><span>${i}</span>${t}${n?`<b class="qbd">${n}</b>`:""}</button>`;
 return `<div class="qtabs">${sb("d","☀️","Quotidiennes",cntK("d"))}${sb("w","📆","Hebdo",cntK("w"))}${sb("a","🏆","Succès",cntA())}</div>`
  +(QMSG?`<p class="qmsg">${QMSG}</p>`:"")+`<div class="qlist">${QT=="d"?listQ("d"):QT=="w"?listQ("w"):listA()}</div>`}

/* ---------- Branchement sur le jeu ---------- */
const rt=renderTab;
renderTab=function(){if(TAB!="qu")return rt.apply(this,arguments);ensure();checkAch();document.getElementById("w").innerHTML=hdr()+questHTML()};
const oh=hdr;
hdr=function(){let h=oh.apply(this,arguments);try{ensure();const n=claimable(),mark='</span></div><nav';
 /* Quêtes : bouton en haut de l'écran (la barre du bas garde 5 onglets) */
 const b=`<button class="nq${TAB=="qu"?" on":""}"${typeof lk=="function"&&lk()?" disabled":""} onclick="tab('qu')">Quêtes<b class="qbd" id="qbd"${n?"":' style="display:none"'}>${n}</b></button>`;
 h=h.replace(mark,b+mark)}catch(e){console.error("[quêtes]",e)}return h};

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
.qtabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:5px;margin:10px 0;border-radius:18px;background:#171033}
.qtabs button{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 2px;border-radius:14px;font-size:12px;font-weight:800;background:transparent;color:#ffffffaa}
.qtabs button span{font-size:20px}.qtabs button.on{background:linear-gradient(135deg,#ff6fa8,#7b5cff);color:#fff;box-shadow:0 4px 12px #0005}
.qlist{display:flex;flex-direction:column;gap:9px}
.qhero{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;padding:14px;border-radius:20px;color:#fff;text-align:left;box-shadow:0 8px 20px #0004}
.qhero.day{background:linear-gradient(130deg,#ff8a3d,#d9467f 60%,#5b2d8e)}.qhero.week{background:linear-gradient(130deg,#2fb6e8,#4a5fe0 60%,#3a2a7a)}.qhero.ach{background:linear-gradient(130deg,#e8a91f,#a8482f 60%,#4a2158)}
.qhero h4{margin:0;font-size:18px}.qhero small,.qhero em{display:block;font-size:12px;font-style:normal;margin-top:3px}.qhero em{font-weight:800;color:#fff3b0}
.qhero .qall{grid-column:1/-1}
.qring{width:68px;height:68px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:conic-gradient(#ffe27a calc(var(--p)*1%),#0005 0)}
.qring span{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1d1240;font-size:11px}.qring b{font-size:19px}
.qall{padding:11px;border-radius:13px;background:#fff!important;color:#2a1b4a!important;font-weight:800}.qall:disabled{opacity:.35}
.qadm{padding:9px;border-radius:12px;background:#7b5cff;color:#fff}
.qcats{display:flex;gap:6px;overflow-x:auto;padding:6px 2px}
.qcats button{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;padding:8px 12px;border-radius:13px;font-size:12px;font-weight:800;background:#2a1b4f;color:#fff;border:1.5px solid transparent}
.qcats button.on{border-color:#ffd54a;background:#452a6e}.qcats small{font-size:10px;opacity:.7}
.qcats i{position:absolute;top:-4px;right:-3px;min-width:16px;border-radius:8px;background:#ff3b5c;font-size:10px;font-style:normal;line-height:16px}
.qh{display:flex;align-items:center;gap:8px;margin:10px 2px 0;font-size:13px}.qh::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,#8a7bd088,transparent)}
.qc{display:flex;align-items:center;gap:10px;padding:11px;border-radius:17px;color:#fff;text-align:left;background:linear-gradient(160deg,#2e1b58,#171033);border:1.5px solid #ffffff1c;box-shadow:0 5px 12px #0004}
.qc .qi{flex:none;width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;background:radial-gradient(circle,#7b5cff66,#0006);border:1px solid #ffffff26}
.qc .qm{flex:1;min-width:0}.qc .qm>b{display:block;font-size:13.5px;line-height:1.25}.qc .qd{display:block;font-size:11.5px;opacity:.75;margin-top:2px}
.qb{position:relative;height:15px;margin:6px 0;border-radius:8px;background:#0008;overflow:hidden}
.qb i{display:block;height:100%;background:linear-gradient(90deg,#4bc3ff,#b36bff);transition:width .4s}
.qb small{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;text-shadow:0 1px 2px #000}
.qr{display:flex;flex-wrap:wrap;gap:4px}.qx{font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:#ffffff1c}
.qx.d{background:#2f8fd055}.qx.e{background:#1faa6b66}.qx.s{background:#d9467f66}
.qc.ok{border-color:#ffcf4a;background:linear-gradient(160deg,#5a3a20,#24123f);box-shadow:0 0 14px -3px #ffcf4a}.qc.ok .qb i{background:linear-gradient(90deg,#ffcf4a,#ff9a2f)}
.qc.cl{opacity:.55}
.qget{flex:none;padding:10px 11px;border-radius:12px;font-size:12px;font-weight:800;background:linear-gradient(135deg,#ffbd45,#ff6a2f);color:#fff}
.qstamp{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;background:#1faa6b}
.qc.qbon{border:1.5px dashed #ffcf4a99}
.qmsg{text-align:center;font-size:14px;font-weight:700;color:#1f9a62;margin:6px 0}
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
