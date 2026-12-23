/* =====================================================================
   COMBAT EN LIGNE — onglet « 🌐 Combat en ligne » dans Combat
   Chargé juste AVANT js/ui/combatmenu.js (voir js/loader-manifest.js) : il enveloppe btSub / btHTML (comme dungeon-ui.js)
   et le menu des onglets est ensuite mis en « pilules » par combatmenu.js.

   · Ranked : carte principale, affiche « In progress » (pas encore disponible).
   · Partie privée : un joueur crée un salon (code à 6 caractères), l'autre le rejoint avec le code.
     Dans le salon : choix du mode de jeu (hôte) + choix des personnages de chaque joueur (nombre libre), puis l'hôte lance la partie.
   · Mode « Classique » : chaque joueur choisit le nombre de personnages qu'il veut (1 à MAXT), les deux équipes s'affrontent.

   ARCHITECTURE RÉSEAU (Supabase Realtime, canal « broadcast » ; aucune table nécessaire)
   · L'HÔTE exécute le vrai moteur de combat (btRun, doAct, animations…). L'invité n'exécute aucune règle :
     il reçoit des « instantanés » de l'état du combat (snap), les affiche avec le même rendu que le jeu
     (ses équipes sont inversées : SON équipe est « Ton équipe »), et renvoie seulement ses choix (cmd).
   · Les unités de l'invité sont construites sur SON appareil (niveaux, étoiles, objets…) puis envoyées à l'hôte.
   · Tour de l'invité : l'hôte attend son choix (duoCheck enveloppé), puis l'exécute via btAI enveloppé.
     Pas de réponse en 45 s → l'IA du jeu joue à sa place.
   · Aucune récompense, aucune EXP, aucune série n'est modifiée par ces combats (B.paid=1, unités adverses xpd=1).
   ===================================================================== */
(function(){
"use strict";
if(typeof btHTML!="function"||typeof btSub!="function"||typeof btRun!="function"||typeof mkU!="function"||typeof applyIt!="function"||typeof doAct!="function"||typeof duoCheck!="function"||typeof btAI!="function"){
 console.error("[combat en ligne] fonctions du jeu introuvables : module non activé");return}

/* ---------- Réglages ---------- */
const SB_URL="https://gbqrsuvshcpnmfenuovy.supabase.co",SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdicXJzdXZzaGNwbm1mZW51b3Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MDQ5NTcsImV4cCI6MjExMzI4MDk1N30.H_hcNQPj5OgMbmBoRaiAF3jJEPFgqgYsLXqNQKjwQl8";   /* clé « anon » (JWT, publique par conception) : plus compatible avec Realtime que la clé sb_publishable */
const LIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
const TEAM=4,MAXT=10,BIG=70000,WAIT_MS=60000,TURN_MS=45000,GRACE_MS=20000,ALPHA="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",LSK="sg-online-team";
const MODES=[{id:"classic",n:"Classique",e:"⚔️",d:"Chaque joueur choisit autant de personnages qu’il veut (1 à 10), puis les deux équipes s’affrontent."},
 {id:"draft",n:"Draft",e:"🛡️",d:"Preban, sélection (5 emplacements dont un ANTI-BAN) puis ban : combat 4 contre 4. Sans récompense."}];
const RO=["Special","SEC","LR","UR","SSR","SR","R","N"];

/* ---------- Outils ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const guard=(f,d)=>{try{return f()}catch(e){return d}};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const rcol=r=>{const x=guard(()=>R[r],null)||{c:"#9aa3b2"};return x.p||x.c};
const cardOf=n=>guard(()=>POOL.find(c=>c.n==n),null);
const por=(n,sh)=>{const a=guard(()=>acl(n,sh),"");if(a)return`<i class="ca ${a}"></i>`;const c=cardOf(n)||{};return`<i class="em">${sh?(guard(()=>ALT[n],"")||c.s||c.e||"❔"):(c.e||"❔")}</i>`};
const myName=()=>(window.SG_ACCOUNT&&SG_ACCOUNT.name)||"Joueur";
const genCode=()=>{let s="";for(let i=0;i<6;i++)s+=ALPHA[Math.random()*ALPHA.length|0];return s};
/* JSON sans fonctions ni références circulaires / répétées */
/* Attaques et listes simples : jamais dédoublonnées. Deux cartes identiques partagent les mêmes objets, qui disparaissaient chez l'autre joueur. */
const isMv=v=>!!v&&typeof v=="object"&&typeof v.nm=="string"&&!("hp" in v);
const isLeaf=v=>isMv(v)||(Array.isArray(v)&&v.every(x=>x==null||typeof x!="object"||isMv(x)));
function ser(o){const seen=new WeakSet();return JSON.stringify(o,(k,v)=>{if(typeof v=="function")return undefined;if(v&&typeof v=="object"&&!isLeaf(v)){if(seen.has(v))return undefined;seen.add(v)}return v})}
/* JSON transforme les cases vides d'un tableau d'attaques en « null », ce qui plantait l'affichage : on les revide */
const fixU=u=>{if(u&&Array.isArray(u.mv))u.mv.forEach((m,i)=>{if(m===null)delete u.mv[i]});if(u&&!Array.isArray(u.ps))u.ps=[];return u};
const inTab=()=>guard(()=>TAB=="bt"&&BT=="online"&&!B,false);
const redraw=()=>{try{render()}catch(e){console.error("[combat en ligne]",e)}};

/* ---------- État de l'interface ---------- */
const OV={view:"home",msg:"",code:"",role:"",name:"",mode:"classic",team:null,ready:false,opp:null,picking:null,q:"",rf:"all",join:"",busy:false,ranked:false};
let NET=null;   /* {client,ch,pid,role,code,guest,jt} */
/* Synchronisation hôte ↔ invité : l'invité envoie un « ack » (dernier message traité + occupé ou non) toutes les 600 ms ;
   l'hôte attend (60 s max) que l'invité ait fini ses animations / vidéos avant de reprendre. */
let gstAck=0,gstBusy=false,gstHb=0,gstLoaded=false,gstT=0,hbT=0,GL=false,PS=null;
const pendV=new Map();   /* hôte : vidéos relayées dont l'invité n'a pas encore signalé la fin */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const ownedOk=x=>guard(()=>(S.col[x.n]>0)&&!!cardOf(x.n)&&(!x.sh||(S.sh&&S.sh[x.n]>0)),false);
function initTeam(){
 if(OV.team)return;
 const a=guard(()=>JSON.parse(localStorage.getItem(LSK)||"[]"),[]);OV.team=[];
 const n=Math.max(TEAM,Math.min(MAXT,Array.isArray(a)?a.length:0));
 for(let i=0;i<n;i++){const x=a&&a[i];OV.team.push(x&&x.n&&ownedOk(x)?{n:x.n,sh:x.sh?1:0}:null)}}
const saveTeam=()=>guard(()=>localStorage.setItem(LSK,JSON.stringify(OV.team)));
const names=()=>OV.team.filter(Boolean).map(t=>t.n+(t.sh?" ✨":""));
/* Construction d'une équipe : exactement comme btStart() du jeu (niveaux, étoiles, objets appliqués par les modules du jeu) */
function buildTeam(team){
 const T=(team||[]).filter(Boolean);
 if(!T.length||T.length>MAXT)return null;
 try{
  const u=T.map(t=>{if(!ownedOk(t))throw new Error("carte absente");return applyIt(mkU(cardOf(t.n),"p",t.sh),ciOf(t.n))});
  return u.every(Boolean)?u:null}
 catch(e){console.error("[combat en ligne] équipe",e);return null}}

/* ---------- Réseau (Supabase Realtime) ---------- */
const send=(ev,payload)=>{
 if(!(NET&&NET.ch))return;
 try{
  const pl=payload||{};
  if(ev!="chunk"){const j=JSON.stringify(pl);if(j.length>BIG)return sendBig(ev,j)}   /* message trop gros pour Supabase Realtime : découpé en morceaux */
  const p=NET.ch.send({type:"broadcast",event:ev,payload:pl});if(p&&p.catch)p.catch(()=>{})}
 catch(e){}};
function sendBig(ev,j){const id=Math.random().toString(36).slice(2,9),n=Math.ceil(j.length/BIG);for(let i=0;i<n;i++)send("chunk",{id,i,n,ev,d:j.slice(i*BIG,(i+1)*BIG)})}
const CHK={};
function onChunk(p){
 if(!p||!p.id||!(p.n>0))return;
 const now=Date.now(),c=CHK[p.id]||(CHK[p.id]={n:p.n,ev:p.ev,a:[],k:0,t:now});
 if(c.a[p.i]==null){c.a[p.i]=p.d;c.k++}
 for(const k in CHK)if(now-CHK[k].t>60000)delete CHK[k];
 if(c.k>=c.n){delete CHK[p.id];let o=null;try{o=JSON.parse(c.a.join(""))}catch(e){console.error("[combat en ligne] morceau illisible",e);return}onMsg(c.ev,o)}}
function loadLib(){
 if(window.supabase&&window.supabase.createClient)return Promise.resolve();
 return new Promise((ok,ko)=>{const s=document.createElement("script");s.src=LIB;s.onload=ok;s.onerror=()=>ko(new Error("Impossible de charger la bibliothèque réseau."));document.head.appendChild(s)})}
async function connect(code,role){
 await loadLib();
 const pid=Math.random().toString(36).slice(2,10);
 const client=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:30}}});
 const ch=client.channel("sgroom:"+code,{config:{broadcast:{self:false,ack:false},presence:{key:pid}}});
 NET={client,ch,pid,role,code,guest:null,jt:0};
 ["chunk","ack","vdone","loaded","join","joined","full","mode","hteam","team","draftgo","draftfail","start","resync","snap","stream","vid","vend","aud","mu","cmd","forfeit","closed"].forEach(ev=>ch.on("broadcast",{event:ev},m=>{try{onMsg(ev,(m&&m.payload)||{})}catch(e){console.error("[combat en ligne]",ev,e)}}));
 ch.on("presence",{event:"leave"},p=>{try{onLeave(p||{})}catch(e){console.error(e)}});
 await new Promise((ok,ko)=>{let d=0;ch.subscribe((st,err)=>{if(d)return;if(st=="SUBSCRIBED"){d=1;ok()}else if(st=="CHANNEL_ERROR"||st=="TIMED_OUT"||st=="CLOSED"){d=1;ko(new Error(st+((err&&err.message)?" : "+err.message:"")))}})});
 try{ch.track({name:OV.name,role})}catch(e){}}
function closeNet(note){
 if(NET){const {client,ch}=NET,host=NET.role=="host";clearInterval(NET.jt);NET=null;
  const rm=()=>setTimeout(()=>{try{client.removeChannel(ch)}catch(e){}},300);
  if(host){try{const p=ch.send({type:"broadcast",event:"closed",payload:{}});(p&&p.then?p:Promise.resolve()).then(rm,rm)}catch(e){rm()}}else rm()}
 if(B&&B.pvp){if(B.pvp.wait)finishWait(null);B=null}
 guestMuOff();vidClear();Object.keys(CHK).forEach(k=>delete CHK[k]);clearInterval(gstT);clearInterval(hbT);pendV.clear();gstAck=0;gstBusy=false;GL=false;PS=null;
 OV.draft=null;OV.view="home";OV.role="";OV.code="";OV.opp=null;OV.ready=false;OV.busy=false;OV.picking=null;if(note)OV.msg=note}

function onLeave(p){
 if(!NET)return;
 const left=p.leftPresences||[];
 if(NET.role=="host"){
  if(p.key&&p.key==NET.guest){
   const nm=OV.opp?OV.opp.name:"L’adversaire";NET.guest=null;pendV.clear();OV.opp=null;
   if(B&&B.pvp&&B.pvp.role=="host"&&!B.over){
    B.log.push("⚠️ "+nm+" s’est déconnecté…");guard(()=>rb());
    setTimeout(()=>{if(B&&B.pvp&&B.pvp.role=="host"&&!B.over&&NET&&!NET.guest){B.over="p";B.log.push("🏆 Victoire par forfait : l’adversaire ne s’est pas reconnecté.");if(B.pvp.wait)finishWait(null);guard(()=>rb());snapNow()}},GRACE_MS)}
   else if(inTab())redraw()}}
 else if(left.some(x=>x&&x.role=="host")){
  if(B&&B.pvp&&B.pvp.role=="guest"&&!B.over){B.over="p";B.log.push("🏆 L’hôte s’est déconnecté : victoire.");guard(()=>rb())}
  else if(!B){closeNet("Le salon a été fermé par l’hôte.");if(inTab())redraw()}}}

function onMsg(ev,p){
 if(!NET)return;
 if(ev=="chunk")return onChunk(p);
 const host=NET.role=="host";
 if(host){
  if(ev=="join"){
   if(!NET.guest||NET.guest==p.pid){
    NET.guest=p.pid;if(!OV.opp||OV.opp.pid!=p.pid)OV.opp={pid:p.pid,name:String(p.name||"Joueur").slice(0,20),ready:false,units:null,names:[]};
    send("joined",{to:p.pid,host:OV.name,mode:OV.mode,hostTeam:names()});
    if(inTab())redraw()}
   else send("full",{to:p.pid})}
  else if(ev=="team"&&p.pid==NET.guest&&OV.opp){
   OV.opp.ready=!!p.ready&&Array.isArray(p.units)&&p.units.length>=1&&p.units.length<=MAXT;OV.opp.units=OV.opp.ready?p.units:null;OV.opp.names=Array.isArray(p.names)?p.names.slice(0,MAXT).map(x=>String(x).slice(0,40)):[];
   if(inTab())redraw()}
  else if(ev=="resync"&&p.pid==NET.guest){snapNow()}
  else if(ev=="draftfail"&&p.pid==NET.guest&&OV.mode=="draft"){   /* l'invité n'a pas pu rejoindre le Draft : on annule celui de l'hôte */
   OV.msg="Draft annulé : "+(OV.opp?OV.opp.name:"l’adversaire")+" ne peut pas le rejoindre ("+String(p.msg||"erreur").slice(0,120)+").";
   OV.draft=null;guard(()=>SGDRAFT.leave());if(inTab())redraw()}
  else if(ev=="cmd"){
   const b=B;if(b&&b.pvp&&b.pvp.role=="host"&&b.pvp.wait&&p.seq==b.pvp.wait.seq)finishWait({k:+p.k,ti:+p.ti,pass:!!p.pass})}
  else if(ev=="ack"&&p.pid==NET.guest){gstAck=+p.q||0;gstBusy=!!p.busy;gstHb=Date.now()}
  else if(ev=="vdone"){pendV.delete(p.id)}
  else if(ev=="loaded"&&p.pid==NET.guest){gstLoaded=true}
  else if(ev=="forfeit"){
   const b=B;if(b&&b.pvp&&b.pvp.role=="host"&&!b.over){b.over="p";b.log.push("🏳️ "+(OV.opp?OV.opp.name:"L’adversaire")+" abandonne.");if(b.pvp.wait)finishWait(null);guard(()=>sfx("win"));guard(()=>rb());snapNow()}}}
 else{
  if(ev=="joined"&&p.to==NET.pid){
   clearInterval(NET.jt);OV.view="lobby";OV.code=NET.code;OV.busy=false;OV.mode=p.mode||"classic";OV.ready=false;OV.msg="";
   OV.opp={name:String(p.host||"Hôte"),ready:true,names:Array.isArray(p.hostTeam)?p.hostTeam:[]};if(inTab())redraw()}
  else if(ev=="full"&&p.to==NET.pid){closeNet("Ce salon est déjà complet.");if(inTab())redraw()}
  else if(ev=="mode"){OV.mode=p.mode||"classic";if(inTab())redraw()}
  else if(ev=="draftgo"&&OV.view=="lobby"&&!B){guestDraft(String(p.code||""))}
  else if(ev=="hteam"&&OV.opp){OV.opp.names=Array.isArray(p.names)?p.names:[];if(inTab())redraw()}
  else if(ev=="start"){OV.picking=null;gq=[];gnext=1;vidClear();pendingMu=null;OV.view="starting";GL=true;PS=null;startGuestHb();
   guard(()=>{if(TAB!="bt")tab("bt");else redraw()});send("resync",{pid:NET.pid});
   Promise.race([preloadFor(p.n||[]),sleep(WAIT_MS)]).catch(()=>{}).then(()=>{if(NET&&GL)guestLoaded()})}
  else if(ev=="stream"){gpush(p)}
  else if(ev=="vid"){onVid(p)}
  else if(ev=="vend"){onVend(p)}
  else if(ev=="aud"){onAud(p)}
  else if(ev=="mu"){onMu(p)}
  else if(ev=="closed"){if(B&&B.pvp&&B.pvp.role=="guest"&&!B.over){B.over="p";B.log.push("🏆 L’hôte a fermé le salon : victoire.");guard(()=>rb())}else if(!B){closeNet("Le salon a été fermé par l’hôte.");if(inTab())redraw()}}}}

/* ---------- Combat : côté HÔTE (moteur réel) ---------- */
let snapTimer=0,lastSnap="";
const ixOf=(b,u)=>{if(!u)return null;let i=b.P.indexOf(u);if(i>=0)return{s:"p",i};i=b.E.indexOf(u);return i>=0?{s:"e",i}:null};
function snapObj(b){
 const ix=u=>ixOf(b,u);
 return{P:b.P,E:b.E,round:b.round,over:b.over,log:(b.log||[]).slice(-40),cur:ix(b.cur),info:ix(b.info),order:(b.order||[]).map(ix).filter(Boolean),turn:b.pvp&&b.pvp.wait?{seq:b.pvp.wait.seq}:null}}
/* Flux ordonné hôte → invité : chaque message porte un numéro q ; l'invité les rejoue dans l'ordre (voir gpush) */
function streamSend(o){const b=B;if(!b||!b.pvp)return;o.q=++b.pvp.q;send("stream",o)}
const takeSf=()=>{const b=B,a=(b&&b.pvp&&b.pvp.sfq)||[];if(b&&b.pvp)b.pvp.sfq=[];return a};
function snapNow(){
 clearTimeout(snapTimer);snapTimer=0;
 const b=B;if(!b||!b.pvp||b.pvp.role!="host"||!NET||!NET.guest)return;
 try{const j=ser(snapObj(b)),sf=takeSf();if(j===lastSnap&&!sf.length)return;lastSnap=j;streamSend({t:"snap",j,sf,mu:muNow()})}catch(e){console.error("[combat en ligne] snapshot",e)}}
function snapSoon(){if(!snapTimer)snapTimer=setTimeout(snapNow,150)}

/* Animations : l'hôte signale à l'invité chaque animation jouée par le jeu, l'invité la rejoue avec le même code.
   · castAnim (animation d'attaque) : l'état « après coup » est joint au message ; l'invité le charge SANS réafficher,
     joue l'animation sur l'affichage d'avant (comme l'hôte), puis réaffiche.
   · ultIntro (intro d'ultime) : jouée telle quelle. Les VIDÉOS (toutes, y compris celles du Duo explosif) sont relayées par le mécanisme « Médias » plus bas.
   · Sons : les noms de sons joués par l'hôte (sfx) sont joints aux messages et rejoués chez l'invité. */
const hostLive=()=>{const b=B;return !!(b&&b.pvp&&b.pvp.role=="host"&&NET&&NET.guest)};
/* L'hôte ne reprend le combat que lorsque l'invité a terminé : messages joués, animations et vidéos terminées (60 s max) */
async function gate(){
 const b=B;if(!hostLive())return;
 const t0=Date.now();let idle=0;
 while(hostLive()&&B===b&&!b.over){
  const now=Date.now();
  pendV.forEach((t,id)=>{if(now-t>WAIT_MS+5000)pendV.delete(id)});
  const lag=b.pvp.q>gstAck,vid=pendV.size>0;
  if(!gstBusy&&!lag&&!vid)return;
  if(now-t0>WAIT_MS)return;
  if(now-gstHb>6000&&!vid)return;                       /* invité silencieux : sa déconnexion est gérée ailleurs */
  if(!gstBusy&&lag&&!vid){if(!idle)idle=now;if(now-idle>2500)return}else idle=0;   /* message perdu par le réseau : on n'attend pas indéfiniment */
  await sleep(80)}}
async function loadGate(b){
 while(b.pvp.loading&&B===b&&NET&&NET.guest){
  if(gstLoaded||Date.now()-b.pvp.lt0>WAIT_MS+5000){b.pvp.loading=false;break}
  await sleep(100)}
 if(B===b&&b.pvp)b.pvp.loading=false}
if(typeof castAnim=="function"){const _ca=castAnim;
 castAnim=function(){
  let sent=0;try{const b=B;
   if(hostLive()&&b.la&&b.la.u){const i=ixOf(b,b.la.u),k=b.la.u.mv.indexOf(b.la.mv);
    if(i&&k>=0){const j=ser(snapObj(b));lastSnap=j;clearTimeout(snapTimer);snapTimer=0;streamSend({t:"cast",j,u:i,k,sf:takeSf(),mu:muNow()});sent=1}}
  }catch(e){console.error("[combat en ligne] animation",e)}
  const r=_ca.apply(this,arguments);
  return sent?sgSafe(()=>r,45000,"animation en ligne").then(async v=>{await gate();return v}):r}}
if(typeof ultIntro=="function"){const _ui=ultIntro;
 ultIntro=function(u,mv){
  let sent=0;try{if(hostLive()){const i=ixOf(B,u),k=u&&u.mv?u.mv.indexOf(mv):-1;if(i&&k>=0){snapNow();streamSend({t:"ult",u:i,k});sent=1}}}
  catch(e){console.error("[combat en ligne] intro ultime",e)}
  const r=_ui.apply(this,arguments);
  return sent?sgSafe(()=>r,45000,"intro ultime en ligne").then(async v=>{await gate();return v}):r}}
try{if(typeof sfx=="function"){const _sx=sfx;
 sfx=function(n){try{const b=B;if(hostLive()&&b.pvp.sfq&&b.pvp.sfq.length<12)b.pvp.sfq.push(n)}catch(e){}return _sx.apply(this,arguments)}}}
catch(e){console.error("[combat en ligne] sfx",e)}

function waitCmd(b){
 return new Promise(res=>{
  const P=b.pvp;P.seq++;P.cmd=null;
  const w=P.wait={seq:P.seq,res,t:0};
  w.t=setTimeout(()=>finishWait(null),TURN_MS);
  snapNow()})}
function finishWait(c){
 const b=B;if(!b||!b.pvp||!b.pvp.wait)return;
 const w=b.pvp.wait;b.pvp.wait=null;clearTimeout(w.t);b.pvp.cmd=c;w.res();snapNow()}

/* Tour d'une unité de l'invité : on attend son choix avant que btRun ne passe à la suite */
const _duoCheck=duoCheck;
duoCheck=async function(b){
 const r=await _duoCheck.apply(this,arguments);
 try{if(b&&b===B&&b.pvp&&b.pvp.role=="host"){await loadGate(b);await gate()}}catch(e){console.error("[combat en ligne] attente invité",e)}
 try{
  if(b&&b===B&&b.pvp&&b.pvp.role=="host"&&!b.over&&NET&&NET.guest){
   const u=b.cur;
   if(u&&u.side=="e"&&u.hp>0&&!(u.imm>0)&&!(has(u,"wso")&&!u.wsd&&b.E.filter(z=>z.hp>0).length==1)&&!duoOK(u)&&av(u).length)await waitCmd(b)}
 }catch(e){console.error("[combat en ligne] attente",e)}
 return r};
/* Exécution du choix de l'invité (même logique que btAI du moteur) ; sans choix valable → IA du jeu */
const _btAI=btAI;
btAI=function(u){
 const b=B;
 if(b&&b.pvp&&b.pvp.role=="host"&&u&&u.side=="e"){
  const c=b.pvp.cmd;b.pvp.cmd=null;
  if(c){
   if(c.pass){b.log.push(`${u.e} ${u.n} passe son tour.`);return}
   const mv=u.mv[c.k];
   if(mv&&av(u).includes(c.k)){
    let t=mv.self?u:(mv.sup?b.E:b.P)[c.ti];
    if(!t&&mv.all)t=b.P.find(x=>x.hp>0);
    const ok=mv.self||mv.all||(t&&!(mv.ex&&t===u)&&(mv.rez?t.hp<=0:t.hp>0));
    if(ok){if(c.k==2)b.pend=()=>doAct(u,c.k,t);else doAct(u,c.k,t);return}}}}
 return _btAI.apply(this,arguments)};

/* Les effets visuels des personnages sont déclenchés par le rendu à partir des champs vs/va des unités, puis effacés :
   on envoie donc un instantané AVANT le rendu (sinon l'invité ne verrait jamais ces champs). */
const fxPending=b=>{try{return b.P.some(u=>u&&(u.vs||u.va))||b.E.some(u=>u&&(u.vs||u.va))}catch(e){return false}};
const preSnap=()=>{try{if(hostLive()&&fxPending(B))snapNow()}catch(e){console.error(e)}};
const _render=render;
render=function(){preSnap();const r=_render.apply(this,arguments);try{if(hostLive())snapSoon()}catch(e){}return r};
try{if(typeof rb=="function"){const _rb=rb;rb=function(){preSnap();const r=_rb.apply(this,arguments);try{if(hostLive())snapSoon()}catch(e){}return r}}}catch(e){console.error("[combat en ligne] rb",e)}

/* ---------- Médias : vidéos, voix et MUSIQUE synchronisées ----------
   · Vidéos : toute vidéo jouée par le jeu chez l'hôte pendant le combat est relayée (adresse du fichier) ; l'invité la joue
     en plein écran. Si le jeu de l'invité joue déjà lui-même cette vidéo (animation rejouée), la sienne est conservée.
   · Voix / sons de fichier : relayés de la même façon (hors musique).
   · Musique : l'hôte indique la musique de combat qu'il joue (tirée par music.js) ; l'invité joue la même avec son propre lecteur,
     et la musique de son jeu est coupée pendant le combat (volume Musique mis à 0 puis restauré à la fin, même après une fermeture
     de page grâce à la clé sg-pvp-mv). */
const MUSRE=/assets\/music\/([^\/?#]+)\.mp3/i;
const mAbs=el=>{try{const s=el.currentSrc||el.getAttribute("src")||el.src||"";if(!s||/^(data|blob):/i.test(s))return"";return new URL(s,location.href).href}catch(e){return""}};
const isCombatMu=n=>/^(battle|boss|raid)/i.test(n||"");
let curMu=null,vidSeq=0,vidTimer=0,pendingMu=null,own=null,ownName=null,muSaved=null;
const actVid=new Map(),nativeVid=new Set(),nativeAud={},ovl=new Map(),endedIds=new Set(),thEls=new Set(),ownTh=new Map(),nvWait={},nativeEnd={};
function thList(){const o=[];thEls.forEach(el=>{if(el.paused||el.ended){thEls.delete(el);return}const s=mAbs(el);if(s)o.push({s,v:el.volume,m:!!el.muted})});return o}
/* état musical de l'hôte : musique de fond du combat + thèmes de personnage en boucle (transformations, Miku, Freezer…) */
function muNow(){let mv=.5;try{if(typeof MUV=="function")mv=MUV()}catch(e){}return{k:isCombatMu(curMu)?curMu:null,th:thList(),mv}}
const brd=()=>{try{if(typeof rb=="function")rb();else render()}catch(e){console.error("[combat en ligne]",e)}};
const fade=(a,to,stop)=>{clearInterval(a.__f);const from=a.volume,n=15;let i=0;a.__f=setInterval(()=>{i++;a.volume=Math.max(0,Math.min(1,from+(to-from)*i/n));if(i>=n){clearInterval(a.__f);if(stop){try{a.pause()}catch(e){}}}},40)};

function mediaPlay(el){
 try{
  if(!el||el.__sgown)return;
  const now=Date.now();if(el.__sgt&&now-el.__sgt<250)return;el.__sgt=now;   /* play() + évènement « play » = un seul signalement */
  const a=mAbs(el);if(!a)return;
  const m=MUSRE.exec(a);
  if(m){if(m[1]!==curMu){curMu=m[1];if(hostLive())send("mu",muNow())}return}
  const vid=el instanceof HTMLVideoElement;
  if(isGuest()){
   if(vid){nativeVid.add(a);ovl.forEach(o=>{if(o.src===a)o.fin()})}else if(!el.loop)nativeAud[a]=now;
   return}
  if(!hostLive())return;
  if(vid){
   if(!el.isConnected||el.__sgv)return;
   const id=++vidSeq;el.__sgv=id;actVid.set(id,el);
   pendV.set(id,Date.now());
   send("vid",{id,src:a,fit:guard(()=>getComputedStyle(el).objectFit,"contain"),muted:!!el.muted,vol:el.volume,dur:isFinite(el.duration)?el.duration:0});
   if(!vidTimer)vidTimer=setInterval(watchVid,400)}
  else if(el.loop){thEls.add(el);send("mu",muNow())}
  else send("aud",{src:a,vol:el.volume})
 }catch(e){console.error("[combat en ligne] média",e)}}
function mediaStop(el){
 try{
  if(!el||el.__sgown)return;
  if(thEls.has(el)){thEls.delete(el);if(hostLive())send("mu",muNow())}
  const a=mAbs(el);if(!a)return;
  const m=MUSRE.exec(a);
  if(m){if(m[1]===curMu){curMu=null;if(hostLive())send("mu",muNow())}return}
  if(el instanceof HTMLVideoElement){
   if(isGuest()){nativeVid.delete(a);nativeEnd[a]=Date.now();const w=nvWait[a];if(w!=null){delete nvWait[a];send("vdone",{id:w})}}
   if(el.__sgv){const id=el.__sgv;el.__sgv=0;actVid.delete(id);if(hostLive())send("vend",{id})}}
 }catch(e){}}
function watchVid(){
 actVid.forEach((el,id)=>{if(!el.isConnected||el.ended||!hostLive()){actVid.delete(id);el.__sgv=0;if(hostLive())send("vend",{id})}});
 if(!actVid.size){clearInterval(vidTimer);vidTimer=0}}
try{
 const MP=HTMLMediaElement.prototype,_pl=MP.play,_pa=MP.pause;
 MP.play=function(){try{if(isGuest()&&this.loop&&!this.__sgown&&/assets\/audio\//.test(this.currentSrc||this.src||""))return Promise.resolve()}catch(e){}mediaPlay(this);return _pl.apply(this,arguments)};
 MP.pause=function(){const r=_pa.apply(this,arguments);mediaStop(this);return r};
 document.addEventListener("play",e=>{if(e.target instanceof HTMLMediaElement)mediaPlay(e.target)},true);
 document.addEventListener("ended",e=>{if(e.target instanceof HTMLMediaElement)mediaStop(e.target)},true);
}catch(e){console.error("[combat en ligne] hooks médias",e)}

/* -- invité : vidéo relayée -- */
function onVid(p){
 if(!isGuest()||!p||!p.src||ovl.has(p.id))return;
 if(nativeVid.has(p.src)){   /* le jeu de l'invité la joue déjà lui-même : on signale sa fin à l'hôte */
  nvWait[p.src]=p.id;setTimeout(()=>{if(nvWait[p.src]===p.id){delete nvWait[p.src];send("vdone",{id:p.id})}},WAIT_MS);return}
 if(Date.now()-(nativeEnd[p.src]||0)<4000){send("vdone",{id:p.id});return}   /* déjà jouée et terminée chez l'invité */
 let done=0;const t0=Date.now();
 const root=document.createElement("div");root.className="ol-vid";
 root.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:2147483646;background:#000;display:flex;align-items:center;justify-content:center";
 const v=document.createElement("video");v.__sgown=1;v.src=p.src;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");
 v.style.cssText="width:100%;height:100%;object-fit:"+(/^(cover|contain|fill)$/.test(p.fit)?p.fit:"contain");
 v.muted=!!p.muted;if(typeof p.vol=="number")v.volume=Math.max(0,Math.min(1,p.vol));
 root.appendChild(v);document.body.appendChild(root);
 const fin=()=>{if(done)return;done=1;ovl.delete(p.id);try{v.pause()}catch(e){}try{root.remove()}catch(e){}send("vdone",{id:p.id})};
 ovl.set(p.id,{src:p.src,fin});
 v.onended=fin;v.onerror=fin;
 root.addEventListener("click",()=>{if(Date.now()-t0>1500)fin()});
 const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch)q.catch(fin)});
 setTimeout(fin,Math.max(WAIT_MS,(+p.dur||0)*1000+10000))}
/* la vidéo de l'invité n'est JAMAIS coupée parce que celle de l'hôte est finie : l'hôte attend l'invité (« vdone ») */
function onVend(p){}
function vidClear(){ovl.forEach(o=>{try{o.fin()}catch(e){}});ovl.clear();endedIds.clear();nativeVid.clear();Object.keys(nvWait).forEach(k=>delete nvWait[k])}
function onAud(p){
 if(!isGuest()||!p||!p.src)return;
 if(Date.now()-(nativeAud[p.src]||0)<1500)return;   /* déjà joué par le jeu de l'invité */
 try{const a=new Audio(p.src);a.__sgown=1;if(typeof p.vol=="number")a.volume=Math.max(0,Math.min(1,p.vol));const q=a.play();if(q&&q.catch)q.catch(()=>{})}catch(e){}}

/* -- invité : musique -- */
function guestMuOn(){
 if(muSaved!=null||typeof MUV!="function"||typeof setMUV!="function")return;
 muSaved=MUV();guard(()=>localStorage.setItem("sg-pvp-mv",String(muSaved)));guard(()=>setMUV(0))}
function guestMuStop(){if(own){const a=own;own=null;ownName=null;fade(a,0,true)}}
function guestMuOff(){
 guestMuStop();stopThemes();pendingMu=null;
 if(muSaved==null)return;
 const v=muSaved;muSaved=null;guard(()=>localStorage.removeItem("sg-pvp-mv"));guard(()=>setMUV(v))}
function guestMu(o){
 if(muSaved==null)return;
 o=o||{};const n=isCombatMu(o.k)?o.k:null,th=Array.isArray(o.th)?o.th:[];
 const hv=+o.mv>0?+o.mv:muSaved,ratio=hv>0?muSaved/hv:1,base=Math.min(1,muSaved*.3);
 /* musique de fond du combat */
 if(n!==ownName){guestMuStop();
  if(n){try{const a=new Audio("assets/music/"+n+".mp3");a.__sgown=1;a.loop=true;a.volume=0;own=a;ownName=n;const q=a.play();if(q&&q.catch)q.catch(()=>{})}catch(e){console.error(e)}}}
 if(own){const t=th.length?0:base;if(own.__tv!==t){own.__tv=t;fade(own,t)}}
 /* thèmes de personnage (transformations, Miku, Freezer…) : les mêmes que chez l'hôte */
 const want=new Map(th.map(x=>[x.s,x]));
 ownTh.forEach((a,s)=>{if(!want.has(s)){ownTh.delete(s);fade(a,0,true)}});
 want.forEach((x,s)=>{let a=ownTh.get(s);
  if(!a){try{a=new Audio(s);a.__sgown=1;a.loop=true;a.volume=0;ownTh.set(s,a);const q=a.play();if(q&&q.catch)q.catch(()=>{})}catch(e){console.error(e);return}}
  const t=x.m?0:Math.max(0,Math.min(1,(+x.v||0)*ratio));
  if(a.__tv!==t){a.__tv=t;fade(a,t)}})}
function stopThemes(){ownTh.forEach(a=>fade(a,0,true));ownTh.clear()}
function onMu(o){pendingMu=o;if(isGuest()&&muSaved!=null)guestMu(o)}
/* volume Musique restauré si la page a été fermée en plein combat */
guard(()=>{const f=localStorage.getItem("sg-pvp-mv");if(f!=null){localStorage.removeItem("sg-pvp-mv");const v=parseFloat(f);if(v>=0&&v<=1&&typeof setMUV=="function")setMUV(v)}});
addEventListener("pagehide",()=>guestMuOff());

/* ---------- Préchargement : attaques, animations, vidéos et musiques des personnages du combat ----------
   Pour chaque personnage, on lit ses scripts (js/characters/…, déjà en cache), on en extrait les fichiers assets/… cités
   (vidéos, sons, musiques, images) puis on les télécharge d'avance pour qu'ils soient en cache au moment où ils servent. */
const ASSET_RE=/["'`(]((?:\.\/)?assets\/[^"'`)\s?#\\]+\.(?:mp3|mp4|webm|ogg|wav|png|jpe?g|webp|gif|svg))/gi;
const BARE_RE=/["'`]([A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:mp3|mp4|webm|ogg|wav))["'`]/g;
const ALIAS={freezer:["miku"],goku:["miku","piccolo"],ichigo:["miku"],ginyu:["miku"],teto:["miku"],miku:["teto"],vegeta:["nappa"],nappa:["vegeta"]};
const MUSX={sasuke:["assets/music/boss-avenger.mp3"],vegeta:["assets/music/battle-vegeta-nappa.mp3"],nappa:["assets/music/battle-vegeta-nappa.mp3"]};
const PRE=new Set(),TXT={};
async function preloadFor(names){
 const man=window.SG_LOAD_MANIFEST;if(!man)return;
 const ver=encodeURIComponent(man.cacheVersion||"1"),slugs=new Set();
 (names||[]).forEach(n=>norm(String(n).replace(/ ✨$/,"")).split(/[^a-z0-9]+/).filter(w=>w.length>=3).forEach(w=>{slugs.add(w);(ALIAS[w]||[]).forEach(a=>slugs.add(a))}));
 const files=man.game.concat(man.postLogin).filter(f=>f.startsWith("js/characters/")&&[...slugs].some(w=>f.slice(14).includes(w)));
 const urls=new Set();
 for(const f of files){
  let t=TXT[f];
  if(t==null){try{const r=await fetch(f+"?v="+ver);t=r.ok?await r.text():""}catch(e){t=""}TXT[f]=t}
  let m;ASSET_RE.lastIndex=0;while((m=ASSET_RE.exec(t)))urls.add(m[1].replace(/^\.\//,""));
  const d=/DIR\s*=\s*["'`]([^"'`]+)["'`]/.exec(t);   /* ex. miku.js : DIR+"ochame.mp3" */
  if(d){BARE_RE.lastIndex=0;while((m=BARE_RE.exec(t)))urls.add(d[1]+m[1])}}
 slugs.forEach(w=>(MUSX[w]||[]).forEach(u=>urls.add(u)));
 const list=[...urls].filter(u=>!PRE.has(u));let i=0;
 const worker=async()=>{while(i<list.length){const u=list[i++];PRE.add(u);try{const r=await fetch(u,{cache:"force-cache"});await r.blob()}catch(e){PRE.delete(u)}}};
 await Promise.all([worker(),worker(),worker(),worker()])}

async function launchDraft(){
 if(OV.role!="host"||!NET||!NET.guest||!OV.opp||OV.busy)return;
 if(!window.SGDRAFT){OV.msg="Le module Draft est indisponible.";return redraw()}
 OV.busy=true;OV.msg="";redraw();
 try{const d=await SGDRAFT.host();send("draftgo",{code:d.code});guard(()=>sfx("click"))}
 catch(e){OV.msg="Draft impossible : "+SGDRAFT.msg(e)}
 OV.busy=false;redraw()}
async function guestDraft(code){
 try{OV.ready=false;await SGDRAFT.guest(code)}
 catch(e){const m=SGDRAFT.msg(e);send("draftfail",{pid:NET&&NET.pid,msg:m});OV.msg="Draft impossible : "+m;if(inTab())redraw()}}
function launch(){
 if(OV.mode=="draft"&&!OV.draft)return launchDraft();
 if(OV.role!="host"||!NET||!NET.guest||!OV.opp||!OV.opp.ready||!OV.opp.units)return;
 const mine=buildTeam(OV.team);if(!mine){OV.msg="Ton équipe est vide ou contient une carte que tu ne possèdes plus.";return redraw()}
 if(OV.draft){   /* Draft : seules les équipes validées par le serveur peuvent combattre (ni banni ni prébanni) */
  const key=a=>a.slice().sort().join("|");
  if(key(OV.opp.units.map(u=>u.n))!==key(OV.draft.foe)||key(mine.map(u=>u.n))!==key(OV.draft.mine)){OV.msg="Les équipes ne correspondent pas au Draft : combat refusé.";return redraw()}}
 const foe=OV.opp.units.map(u=>{fixU(u);u.side="e";u.xpd=1;u.pvpFoe=1;return u});
 OV.msg="";lastSnap="";gstLoaded=false;gstAck=0;gstBusy=false;gstHb=Date.now();pendV.clear();
 const all=mine.map(u=>u.n).concat(foe.map(u=>u.n));
 send("start",{n:all});
 preloadFor(all).catch(()=>{});
 clearInterval(hbT);hbT=setInterval(()=>{if(hostLive())send("mu",muNow())},1500);   /* resynchronise la musique toutes les 1,5 s */
 guard(()=>sfx("click"));
 B={P:mine,E:foe,round:1,order:[],cur:null,mv:null,info:null,log:[`⚔️ Combat en ligne : ${OV.name} contre ${OV.opp.name}`],over:null,res:null,paid:1,pvp:{role:"host",seq:0,wait:null,cmd:null,q:0,sfq:[],loading:true,lt0:Date.now()}};
 btRun().catch(e=>console.error(e));
 redraw()}

/* ---------- Combat : côté INVITÉ (affichage + envoi des choix) ---------- */
let gq=[],gnext=1,gbusy=false,gtimer=0;
const tmo=(p,ms)=>Promise.race([Promise.resolve(p),new Promise(r=>setTimeout(()=>r(null),ms))]);
function gpush(m){gq.push(m);gq.sort((a,b)=>a.q-b.q);gpump()}
async function gpump(){
 if(gbusy)return;gbusy=true;
 try{while(gq.length&&gq[0].q<=gnext){const m=gq.shift();if(m.q<gnext)continue;gnext=m.q+1;
   try{await ghandle(m)}catch(e){console.error("[combat en ligne] lecture",e)}}}
 finally{gbusy=false}
 ackNow();
 /* message manquant (perdu par le réseau) : on ne bloque pas, on saute au suivant après 1,5 s */
 clearTimeout(gtimer);
 if(gq.length&&gq[0].q>gnext)gtimer=setTimeout(()=>{if(gq.length&&gq[0].q>gnext){gnext=gq[0].q;gpump()}},1500)}
const playSf=a=>{(a||[]).forEach(n=>guard(()=>sfx(n=="win"?"lose":n=="lose"?"win":n)))};
async function ghandle(m){
 if(m.mu!==undefined)onMu(m.mu);
 if(m.t=="snap"){if(GL){PS=m;return}applySnap(JSON.parse(m.j));playSf(m.sf);return}
 if(!isGuest()&&m.t!="cast")return;
 if(m.t=="cast"){
  applySnap(JSON.parse(m.j),true);playSf(m.sf);
  const b=B;if(!isGuest())return;
  const u=b.P&&(m.u.s=="p"?b.E:b.P)[m.u.i],mv=u&&u.mv&&u.mv[m.k];
  if(!mv){brd();return}
  b.la={u,mv};let po=null;
  try{po=await tmo(castAnim(),WAIT_MS)}catch(e){console.error("[combat en ligne] animation d’attaque",e)}
  b.la=null;
  if(B===b){brd();if(typeof po=="function")guard(po)}
  return}
 if(m.t=="ult"){
  const b=B,u=(m.u.s=="p"?b.E:b.P)[m.u.i],mv=u&&u.mv&&u.mv[m.k];
  if(mv&&typeof ultIntro=="function")await tmo(ultIntro(u,mv),WAIT_MS);
  return}
 if(m.t=="duov"){if(typeof duoVideo=="function")await tmo(duoVideo(),WAIT_MS)}}
function applySnap(s,silent){
 let b=B;
 if(!(b&&b.pvp&&b.pvp.role=="guest")){b=B={P:[],E:[],round:1,order:[],cur:null,mv:null,info:null,log:[],over:null,res:null,paid:1,pvp:{role:"guest",tseq:0}};guestMuOn();if(pendingMu)guestMu(pendingMu)}
 const fl=x=>x=="p"?"e":x=="e"?"p":x;
 b.P=s.E.map(u=>Object.assign(fixU(u),{side:"p"}));b.E=s.P.map(u=>Object.assign(fixU(u),{side:"e"}));
 const ref=r=>r?(r.s=="p"?b.E:b.P)[r.i]||null:null;   /* « p » de l'hôte = « e » ici, et inversement */
 b.cur=ref(s.cur);b.order=(s.order||[]).map(ref).filter(Boolean);b.info=ref(s.info)||b.cur||b.P[0]||null;
 b.round=s.round;b.log=s.log||[];b.over=fl(s.over);
 const turn=!!(s.turn&&b.cur&&b.cur.side=="p"&&!b.over);
 if(turn){if(s.turn.seq!==b.pvp.tseq){b.pvp.tseq=s.turn.seq;b.mv=null}b.pvp.seq=s.turn.seq;b.res=b.res||function(){}}
 else{b.res=null;b.mv=null}
 if(silent)return;
 guard(()=>{if(TAB!="bt")tab("bt")});
 brd()}
const isGuest=()=>!!(B&&B.pvp&&B.pvp.role=="guest");
const guestIdle=()=>!(gbusy||gq.length||ovl.size||Object.keys(nvWait).length||GL);
function ackNow(){if(NET&&NET.role=="guest")send("ack",{pid:NET.pid,q:gnext-1,busy:!guestIdle()})}
function startGuestHb(){clearInterval(gstT);gstT=setInterval(ackNow,600)}
function guestLoaded(){
 GL=false;send("loaded",{pid:NET&&NET.pid});
 if(PS){const m=PS;PS=null;try{applySnap(JSON.parse(m.j));playSf(m.sf)}catch(e){console.error(e)}}
 ackNow()}
const _btDo=btDo;
btDo=function(i){
 if(!isGuest())return _btDo.apply(this,arguments);
 const b=B;if(!b.res||b.mv==null||!b.cur)return;
 const mv=b.cur.mv[b.mv];if(!mv)return;
 /* attaque sur soi ou sur tout le monde : pas de cible à vérifier (l'hôte la choisit lui-même) */
 const free=mv.self||mv.all,t=(mv.sup?b.P:b.E)[i];
 if(!free&&(!t||(mv.ex&&t===b.cur)||(mv.rez?t.hp>0:t.hp<=0)))return;
 const k=b.mv;b.mv=null;b.res=null;
 send("cmd",{seq:b.pvp.seq,k,ti:Math.max(0,i|0)});guard(()=>sfx("click"));redraw()};
const _btPass=btPass;
btPass=function(){
 if(!isGuest())return _btPass.apply(this,arguments);
 const b=B;if(!b.res)return;
 b.res=null;b.mv=null;send("cmd",{seq:b.pvp.seq,pass:1});redraw()};
const _btAb=btAb;
btAb=function(){
 if(!isGuest())return _btAb.apply(this,arguments);
 const b=B;if(b.over)return;
 send("forfeit",{});b.over="e";b.res=null;b.log.push("🏳️ Tu abandonnes.");guard(()=>sfx("lose"));redraw()};
const _btReset=btReset;
btReset=function(){
 const was=!!(B&&B.pvp);
 const r=_btReset.apply(this,arguments);
 if(was){
  guestMuOff();vidClear();
  if(OV.draft){OV.draft=null;OV.team=null;initTeam()}   /* Draft terminé : retour au salon, équipes libres pour la suite */
  if(NET){OV.view="lobby";OV.ready=false;if(OV.opp&&OV.role=="host"){OV.opp.ready=false;OV.opp.units=null}if(OV.role=="guest")send("team",{pid:NET.pid,ready:false})}
  guard(()=>{BT="online"});redraw()}
 return r};

/* ---------- Onglet : bouton mis en valeur ---------- */
const CSS=`
@keyframes olGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,211,74,.55),0 4px 16px #0007}50%{box-shadow:0 0 0 6px rgba(255,211,74,0),0 4px 22px rgba(255,170,40,.65)}}
@keyframes olShine{to{background-position:-200% 0}}
@keyframes olShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.cb-tabs button.cb-online,.fl button.cb-online{position:relative;flex:1.5 0 auto;display:flex;align-items:center;justify-content:center;gap:7px;padding:13px 20px;font-size:16px;font-weight:900;letter-spacing:.02em;color:#2a1840;border-radius:14px;
 background:linear-gradient(110deg,#ffd34a,#ff9f2f,#ffd34a);background-size:200% 100%;animation:olGlow 2.2s ease-in-out infinite,olShine 3.5s linear infinite;border:2px solid #fff8}
.cb-tabs button.cb-online i,.fl button.cb-online i{font-style:normal;font-size:20px}
.cb-tabs button.cb-online em,.fl button.cb-online em{position:absolute;top:-7px;right:-4px;font-style:normal;font-size:9px;font-weight:900;padding:1px 6px;border-radius:99px;background:#e23a5a;color:#fff;letter-spacing:.05em}
.cb-tabs button.cb-online.on,.fl button.cb-online.on{color:#2a1840;background:linear-gradient(110deg,#fff1a8,#ffc94a,#fff1a8);background-size:200% 100%;outline:3px solid #ffffffcc;animation:olShine 3.5s linear infinite}
.ol{padding-bottom:10px}
.ol-rk{position:relative;overflow:hidden;cursor:pointer;margin:0 0 14px;padding:26px 16px 22px;border-radius:24px;text-align:center;color:#2a1840;
 background:radial-gradient(circle at 50% 0,#fff3b0,#ffc94a 45%,#ff8f2f);border:2px solid #fff9;box-shadow:0 10px 34px rgba(255,160,40,.45),inset 0 2px 0 #fff9}
.ol-rk.shake{animation:olShake .35s}
.ol-rki{font-size:62px;line-height:1;filter:drop-shadow(0 4px 6px #0005)}
.ol-rk b{display:block;font-size:32px;letter-spacing:.14em;margin-top:4px}
.ol-rk small{display:block;margin-top:4px;font-size:13px;font-weight:600;opacity:.85}
.ol-bd{position:absolute;top:10px;right:10px;padding:3px 10px;border-radius:99px;background:#2a1840;color:#ffd34a;font-size:11px;font-weight:900;letter-spacing:.06em}
.ol-ip{margin:14px auto 0;max-width:320px;padding:10px 12px;border-radius:12px;background:#2a1840;color:#ffd34a;font-size:14px;font-weight:800}
.ol-card{margin:0 0 12px;padding:14px;border-radius:20px;background:linear-gradient(165deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.12);box-shadow:0 8px 28px rgba(0,0,0,.28)}
.ol-ht{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.ol-ht>div{flex:1;min-width:0}.ol-ht b{display:block;font-size:18px}.ol-ht small{display:block;font-size:12px;opacity:.75;margin-top:2px}
.ol-ic{flex:none;width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:25px;background:linear-gradient(135deg,#6fd3ff,#6f6bff);box-shadow:0 4px 14px #0006,inset 0 1px 0 #fff5}
.ol-go{display:block;width:100%;padding:14px;font-size:16px;font-weight:800;border-radius:15px;background:linear-gradient(135deg,#ff6fa8,#ff7a2f);color:#fff;box-shadow:0 6px 20px rgba(255,111,100,.4)}
.ol-go:disabled{background:rgba(255,255,255,.15);box-shadow:none;color:#fff8}
.ol-go.alt{background:rgba(255,255,255,.14);box-shadow:none;margin-top:8px}
.ol-or{text-align:center;margin:12px 0 8px;font-size:12px;opacity:.65;letter-spacing:.08em;text-transform:uppercase}
.ol-jn{display:flex;gap:8px}
.ol-jn input{flex:1;min-width:0;padding:12px;font-size:20px;font-weight:800;letter-spacing:.3em;text-align:center;text-transform:uppercase;border-radius:12px;border:1px solid #ffffff40;background:#00000055;color:#fff}
.ol-jn button{padding:0 16px;border-radius:12px;font-weight:800;background:rgba(111,211,255,.9);color:#10243a}
.ol-msg{margin:0 0 10px;padding:9px 11px;border-radius:12px;font-size:13px;background:rgba(255,90,110,.18);border:1px solid rgba(255,90,110,.5)}
.ol-code{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 12px}
.ol-code b{font-size:34px;letter-spacing:.28em;padding:6px 14px 6px 22px;border-radius:14px;background:rgba(0,0,0,.35);border:1px dashed #ffffff66}
.ol-code button{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.16)}
.ol-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch;margin-bottom:12px}
.ol-vs>span{align-self:center;font-weight:900;opacity:.7}
.ol-pl{display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);min-width:0;text-align:center}
.ol-pl b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ol-pl small{font-size:11px;opacity:.7}
.ol-pl em{font-style:normal;font-size:12px;margin-top:3px;opacity:.85}.ol-pl em.ok{color:#7dffb0;opacity:1}
.ol-pl.wait{border-style:dashed;opacity:.8}
.ol-md{display:flex;gap:8px;flex-wrap:wrap}
.ol-md button{flex:1 1 140px;text-align:left;padding:10px 12px;border-radius:13px;background:rgba(0,0,0,.27);border:2px solid transparent}
.ol-md button.on{border-color:var(--ac,#ff6fa8);background:rgba(255,111,168,.25)}
.ol-md b{display:block;font-size:14px}.ol-md small{display:block;font-size:11.5px;opacity:.75;margin-top:2px}
.ol-sh{display:flex;justify-content:space-between;align-items:center;margin:14px 2px 8px}
.ol-sh h4{margin:0;font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;opacity:.75}
.ol-sls{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.ol-opp button{flex:1}
.ol-sl{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;min-height:96px;padding:5px 4px 7px;border-radius:14px;background:rgba(0,0,0,.27);border:2px dashed #ffffff44;cursor:pointer;text-align:center}
.ol-sl.on{border:2px solid var(--rc,#ff6fa8);box-shadow:0 0 10px -2px var(--rc,#ff6fa8)}
.ol-sl span{font-size:28px;opacity:.7}.ol-sl small{font-size:10px;opacity:.7}
.ol-sl .ca,.ol-pc .ca{position:absolute;inset:0;background-position:center 8%;border-radius:11px}
.ol-av{position:relative;width:100%;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:30px}
.ol-av .ca{border-radius:10px}.ol-av .em{font-style:normal}
.ol-sl b,.ol-pc b{max-width:100%;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ol-x{position:absolute;top:2px;right:2px;width:22px;height:22px;padding:0;border-radius:50%;background:#000b;color:#fff;font-size:11px;z-index:2}
.ol-opp{display:flex;gap:6px;flex-wrap:wrap}.ol-opp span{padding:4px 9px;border-radius:99px;font-size:12px;background:rgba(255,255,255,.12)}
.ol-hint{margin:10px 0 0;font-size:12px;opacity:.7;text-align:center}
.ol-pk{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:10px 0}
.ol-pc{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 4px 6px;border-radius:13px;background:rgba(0,0,0,.27);border:2px solid var(--rc,#ff6fa8);cursor:pointer;min-width:0}
.ol-pc small{font-size:10px;opacity:.75}.ol-pc em{font-style:normal;font-size:9.5px;opacity:.85}
.ol-chips{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}
.ol-chips button{padding:5px 11px;font-size:12px;border-radius:99px;background:rgba(255,255,255,.12)}.ol-chips button.on{background:var(--ac,#ff6fa8)}
.ol-q{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #ffffff40;background:#00000055;color:#fff;font-size:15px}
@media(max-width:340px){.ol-sls{grid-template-columns:repeat(2,1fr)}}`;
const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

const _btSub=btSub;
btSub=function(){
 const h=_btSub.apply(this,arguments);
 if(typeof h!="string")return h;
 const b=`<button class="${BT=="online"?"on ":""}cb-online" onclick="btTab('online')"><i>🌐</i><span>Combat en ligne</span><em>NEW</em></button>`;
 return /^\s*<div[^>]*>/.test(h)?h.replace(/^(\s*<div[^>]*>)/,"$1"+b):b+h};
const _btHTML=btHTML;
btHTML=function(){
 if(!B&&BT=="online"){try{return btSub()+onlineHTML()}catch(e){console.error("[combat en ligne] vue",e);return btSub()+`<div class="ol"><div class="ol-msg">Erreur d’affichage du combat en ligne.</div></div>`}}
 return _btHTML.apply(this,arguments)};

/* ---------- Vues ---------- */
function homeHTML(){
 return `<div class="ol">
 <section class="ol-rk" id="olrk" onclick="OL.ranked()"><span class="ol-bd">🚧 IN PROGRESS</span><div class="ol-rki">🏆</div><b>RANKED</b><small>Affronte des joueurs du monde entier et grimpe dans le classement.</small>${OV.ranked?`<div class="ol-ip">🚧 In progress — ce mode arrive bientôt !</div>`:""}</section>
 <button class="ol-bp" onclick="BP.open()" aria-label="Battle Pass"><div><b>Battle Pass</b><small>50 niveaux · Saison 1</small></div><svg class="bpa" viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <section class="ol-card"><div class="ol-ht"><span class="ol-ic">🔒</span><div><b>Partie privée</b><small>Crée un salon et invite un ami avec le code</small></div></div>
  ${OV.msg?`<div class="ol-msg">${esc(OV.msg)}</div>`:""}
  <button class="ol-go" ${OV.busy?"disabled":""} onclick="OL.create()">${OV.busy?"Connexion…":"➕ Créer un salon"}</button>
  <div class="ol-or">ou rejoindre un salon</div>
  <div class="ol-jn"><input id="olj" maxlength="6" placeholder="CODE" autocomplete="off" value="${esc(OV.join)}" oninput="OL.code(this.value)" onkeydown="if(event.key=='Enter')OL.join()"><button ${OV.busy?"disabled":""} onclick="OL.join()">Rejoindre ▶</button></div></section></div>`}

function slotsHTML(){
 return `<div class="ol-sls">${OV.team.map((t,i)=>{
  if(!t)return `<div class="ol-sl" onclick="OL.pick(${i})"><span>＋</span><small>Emplacement ${i+1}</small></div>`;
  const c=cardOf(t.n)||{};
  return `<div class="ol-sl on" style="--rc:${rcol(c.r)}" onclick="OL.pick(${i})"><div class="ol-av">${por(t.n,t.sh)}</div><b>${esc(t.n)}${t.sh?" ✨":""}</b><button class="ol-x" onclick="event.stopPropagation();OL.clr(${i})">✕</button></div>`}).join("")}</div>`}

const slotCtl=()=>`<div class="ol-opp" style="margin-top:8px">${OV.team.length<MAXT?`<button class="ol-go alt" style="flex:1;margin:0;padding:9px" onclick="OL.addSlot()">＋ Emplacement</button>`:""}${OV.team.length>1?`<button class="ol-go alt" style="flex:1;margin:0;padding:9px" onclick="OL.delSlot()">－ Emplacement</button>`:""}</div>`;
function lobbyHTML(){
 const host=OV.role=="host",n=OV.team.filter(Boolean).length,full=n>=1,opp=OV.opp;
 const dr=OV.mode=="draft",meOk=dr||(host?full:OV.ready);
 const me=`<div class="ol-pl"><b>${esc(OV.name)}</b><small>${host?"👑 Hôte":"Invité"} · toi</small><em class="${meOk?"ok":""}">${dr?"✅ Connecté":host?(full?"✅ Équipe prête":"⏳ Aucun personnage"):(OV.ready?"✅ Prêt":"⏳ Pas prêt")}</em></div>`;
 const foe=opp?`<div class="ol-pl"><b>${esc(opp.name)}</b><small>${host?"Invité":"👑 Hôte"}</small><em class="${dr||opp.ready?"ok":""}">${dr?"✅ Connecté":opp.ready?"✅ Prêt":"⏳ Pas prêt"}</em></div>`:`<div class="ol-pl wait"><b>En attente d’un joueur…</b><small>Donne-lui le code</small><em>⏳</em></div>`;
 const modes=MODES.map(m=>`<button class="${OV.mode==m.id?"on":""}" ${host?`onclick="OL.mode('${m.id}')"`:"disabled"}><b>${m.e} ${m.n}</b><small>${m.d}</small></button>`).join("");
 const canGo=dr?(host&&!!opp&&!OV.busy):host&&full&&opp&&opp.ready&&opp.units;
 const act=dr
  ?(host?`<button class="ol-go" ${canGo?"":"disabled"} onclick="OL.launch()">${OV.busy?"Création du Draft…":canGo?"🛡️ Lancer le Draft":"En attente d’un joueur…"}</button>`:`<p class="ol-hint" style="text-align:center">L’hôte lance le Draft quand vous êtes prêts.</p>`)
  :host
  ?`<button class="ol-go" ${canGo?"":"disabled"} onclick="OL.launch()">${canGo?"⚔️ Lancer la partie":!opp?"En attente d’un joueur…":!full?"Choisis au moins 1 personnage":"En attente de l’adversaire…"}</button>`
  :`<button class="ol-go" onclick="OL.ready()">${OV.ready?"✋ Annuler (pas prêt)":"✅ Je suis prêt"}</button>`;
 const pv=!dr&&opp&&opp.names&&opp.names.length?`<div class="ol-sh"><h4>Équipe de ${esc(opp.name)}</h4></div><div class="ol-opp">${opp.names.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:"";
 return `<div class="ol"><section class="ol-card">
  <div class="ol-code"><b>${esc(OV.code)}</b><button onclick="OL.copy()" title="Copier le code">📋</button></div>
  <div class="ol-vs">${me}<span>VS</span>${foe}</div>
  ${OV.msg?`<div class="ol-msg">${esc(OV.msg)}</div>`:""}
  <div class="ol-sh" style="margin-top:0"><h4>Mode de jeu${host?"":" (choisi par l’hôte)"}</h4></div><div class="ol-md">${modes}</div>
  ${dr?`<p class="ol-hint">Les équipes se composent pendant le Draft, à partir de ta collection (11 personnages différents minimum). Un compte en ligne est nécessaire.</p>`:`<div class="ol-sh"><h4>Ton équipe · ${n} personnage${n>1?"s":""}</h4></div>${slotsHTML()}${slotCtl()}
  ${pv}`}
  <div style="margin-top:14px">${act}<button class="ol-go alt" onclick="OL.leave()">🚪 Quitter le salon</button></div>
  <p class="ol-hint">${host?"Tu lances la partie quand ton adversaire est prêt.":"L’hôte lance la partie quand tu es prêt."} Les combats en ligne ne donnent ni récompense ni EXP.</p></section></div>`}

function pickList(){
 const used=new Set(OV.team.map((t,i)=>t&&i!=OV.picking?t.n:null).filter(Boolean)),q=norm(OV.q),out=[];
 guard(()=>POOL).forEach(c=>{if(!(S.col[c.n]>0)||used.has(c.n))return;
  if(OV.rf!="all"&&c.r!=OV.rf)return;if(q&&!norm(c.n).includes(q))return;
  out.push({n:c.n,sh:0,c});if(S.sh&&S.sh[c.n]>0)out.push({n:c.n,sh:1,c})});
 out.sort((a,b)=>RO.indexOf(a.c.r)-RO.indexOf(b.c.r)||a.n.localeCompare(b.n,"fr")||a.sh-b.sh);
 return out}
function pickerHTML(){
 const L=pickList(),chips=["all","N","R","SR","SSR","UR","LR","SEC"].map(x=>`<button class="${OV.rf==x?"on":""}" onclick="OL.rar('${x}')">${x=="all"?"Toutes":x}</button>`).join("");
 const tiles=L.map(x=>{const st=guard(()=>pkSt({n:x.n,sh:x.sh}),null);
  return `<div class="ol-pc" style="--rc:${rcol(x.c.r)}" onclick="OL.set('${encodeURIComponent(x.n)}',${x.sh})"><div class="ol-av">${por(x.n,x.sh)}</div><b>${esc(x.n)}${x.sh?" ✨":""}</b><small>${x.c.r}</small>${st?`<em>❤️${st.hp} 🗡️${st.atk} 💨${st.spd}</em>`:""}</div>`}).join("");
 return `<div class="ol"><section class="ol-card"><div class="ol-ht"><span class="ol-ic">🃏</span><div><b>Choisis un personnage</b><small>Emplacement ${OV.picking+1} sur ${OV.team.length}</small></div></div>
  <input class="ol-q" id="olq" placeholder="Rechercher…" value="${esc(OV.q)}" oninput="OL.search(this.value)"><div class="ol-chips">${chips}</div>
  <div class="ol-pk">${tiles||`<p class="ol-hint">Aucun personnage ne correspond.</p>`}</div>
  <button class="ol-go alt" onclick="OL.pick(null)">Annuler</button></section></div>`}

function onlineHTML(){
 OV.name=myName();initTeam();
 if(OV.view=="starting"&&!B)return `<div class="ol"><section class="ol-card"><div class="ol-ht"><span class="ol-ic">⚔️</span><div><b>Combat en cours</b><small>Chargement des attaques et animations…</small></div></div><p class="ol-hint">Le combat commence quand les deux joueurs ont tout chargé.</p></section></div>`;
 if(OV.view=="lobby"&&NET){return OV.picking!=null?pickerHTML():lobbyHTML()}
 if(OV.view=="lobby"&&!NET)OV.view="home";
 return homeHTML()}

/* ---------- Actions (appelées par les boutons) ---------- */
function afterTeamChange(){
 saveTeam();
 if(!NET)return;
 if(OV.role=="guest"&&OV.ready){OV.ready=false;send("team",{pid:NET.pid,ready:false})}
 if(OV.role=="host")send("hteam",{names:names()})}
window.OL={
 ranked(){
  guard(()=>sfx("click"));OV.ranked=true;redraw();
  const el=document.getElementById("olrk");if(el){el.classList.remove("shake");void el.offsetWidth;el.classList.add("shake")}
  clearTimeout(OL._rt);OL._rt=setTimeout(()=>{OV.ranked=false;if(inTab())redraw()},4000)},
 code(v){OV.join=String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);const i=document.getElementById("olj");if(i&&i.value!==OV.join)i.value=OV.join},
 async create(){
  if(OV.busy||NET)return;OV.busy=true;OV.msg="";OV.name=myName();initTeam();redraw();
  try{const code=genCode();OV.role="host";await connect(code,"host");OV.code=code;OV.view="lobby";OV.opp=null;OV.ready=true;OV.mode="classic"}
  catch(e){console.error(e);closeNet("Connexion au serveur impossible ("+((e&&e.message)||e)+").")}
  OV.busy=false;redraw()},
 async join(){
  if(OV.busy||NET)return;
  const code=(OV.join||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(code.length!=6){OV.msg="Entre un code de 6 caractères.";return redraw()}
  OV.busy=true;OV.msg="";OV.name=myName();initTeam();OV.role="guest";redraw();
  try{
   await connect(code,"guest");
   let n=0;const hello=()=>send("join",{pid:NET&&NET.pid,name:OV.name});
   NET.jt=setInterval(()=>{if(!NET)return;if(++n>6){clearInterval(NET.jt);if(OV.view!="lobby"){closeNet("Salon introuvable : vérifie le code.");if(inTab())redraw()}return}hello()},1200);
   hello()}
  catch(e){console.error(e);closeNet("Connexion au serveur impossible ("+((e&&e.message)||e)+").");OV.busy=false;redraw()}},
 leave(){guard(()=>sfx("click"));closeNet();redraw()},
 copy(){const c=OV.code;guard(()=>navigator.clipboard.writeText(c));OV.msg="";guard(()=>sfx("click"))},
 mode(id){if(OV.role!="host"||!MODES.some(m=>m.id==id))return;OV.mode=id;send("mode",{mode:id});redraw()},
 pick(i){OV.picking=i;OV.q="";OV.rf="all";redraw()},
 clr(i){OV.team[i]=null;afterTeamChange();redraw()},
 addSlot(){if(OV.team.length>=MAXT)return;OV.team.push(null);afterTeamChange();redraw()},
 delSlot(){if(OV.team.length<=1)return;OV.team.pop();afterTeamChange();redraw()},
 set(enc,sh){const n=decodeURIComponent(enc);if(OV.picking==null||!ownedOk({n,sh:+sh}))return;OV.team[OV.picking]={n,sh:+sh?1:0};OV.picking=null;afterTeamChange();redraw()},
 rar(x){OV.rf=x;redraw()},
 search(v){OV.q=v;redraw();setTimeout(()=>{const q=document.getElementById("olq");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}},0)},
 ready(){
  if(OV.role!="guest"||!NET)return;
  if(OV.ready){OV.ready=false;send("team",{pid:NET.pid,ready:false});return redraw()}
  const u=buildTeam(OV.team);if(!u){OV.msg="Choisis au moins 1 personnage d’abord.";return redraw()}
  OV.msg="";OV.ready=true;
  try{send("team",{pid:NET.pid,ready:true,units:JSON.parse(ser(u)),names:names()})}catch(e){OV.ready=false;OV.msg="Impossible d’envoyer ton équipe."}
  redraw()},
 launch,
 /* Passerelle utilisée par js/modes/draft.js : ouvre le salon technique (code « D<code du draft> »), les deux équipes validées sont
    construites comme pour un combat en ligne normal ; l'hôte (joueur 1) vérifie qu'elles sont conformes puis lance. */
 draftState(){return{view:OV.view,hasB:!!B,draft:!!OV.draft,room:!!NET}},
 async draftStart(c){
  if(!NET||B)throw new Error("Le salon n’est plus disponible.");
  if(!c||!Array.isArray(c.mine)||!Array.isArray(c.foe)||c.mine.length!=4||c.foe.length!=4||OV.role!=c.role)throw new Error("Équipes du Draft invalides.");
  OV.name=myName();OV.team=c.mine.map(n=>({n,sh:0}));
  if(!OV.team.every(ownedOk)){OV.team=null;initTeam();throw new Error("Un personnage du Draft n’est plus dans ta collection.")}
  OV.draft={mine:c.mine.slice(),foe:c.foe.slice()};OV.msg="";OV.view="lobby";OV.mode="draft";
  const key=a=>a.slice().sort().join("|"),fail=e=>{OV.draft=null;OV.team=null;initTeam();throw e instanceof Error?e:new Error(String(e))};
  try{
   guard(()=>{BT="online";if(TAB!="bt")tab("bt");else redraw()});
   const t0=Date.now();let sent=0;
   await new Promise((ok,ko)=>{const iv=setInterval(()=>{
    if(!NET||!OV.draft){clearInterval(iv);return ko(new Error("Connexion au combat perdue."))}
    if(B||OV.view=="starting"){clearInterval(iv);return ok()}
    if(c.role=="host"){   /* attend l'équipe de l'invité, identique à celle du Draft (une équipe périmée est ignorée) */
     if(OV.opp&&OV.opp.ready&&OV.opp.units&&key(OV.opp.units.map(u=>u.n))===key(OV.draft.foe)){clearInterval(iv);launch();return B?ok():ko(new Error(OV.msg||"Lancement impossible."))}}
    else if(OV.view=="lobby"&&OV.opp&&!sent){sent=1;OV.ready=false;OL.ready()}
    if(Date.now()-t0>60000){clearInterval(iv);ko(new Error("L’adversaire n’a pas rejoint le combat."))}},250)})}
  catch(e){fail(e)}}
};
})();
