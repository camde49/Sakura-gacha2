/* ===== Effets sonores de combat (refonte) =====
   Sons 100 % synthétisés (Web Audio, aucun fichier) : couches de bruit filtré + oscillateurs + sub-basses, passés dans un compresseur
   pour que les gros coups claquent sans saturer. Respecte « mute » et le curseur Effets (AC.mg).
   Chargé EN DERNIER (après tous les wrappers de hit/ko) pour s’appliquer à tous les personnages et boosters.
   - Chaque attaque / soutien est classé (tranchant, contondant, perçant, feu, glace, foudre, vent, eau, terre, ombre, lumière, poison, rayon,
     magie, soin, bouclier, buff, malus, résurrection…) d’après le nom de la capacité, son vfx et son type.
   - Chaque personnage a un timbre propre (hauteur légèrement différente, déterminée par son nom).
   - Son de lancement au début de l’animation, son d’impact (puissance selon les dégâts, critique, esquive) quand les dégâts s’affichent,
     son de K.O., de résurrection, d’ultime. Les anciens sons des animations (sfxSwing / sfxThwack / sfx("hit")) sont aussi remplacés.
   Pour régler le volume global des effets de combat : change VOL ci-dessous. */
(function(){
"use strict";
const VOL=1;
let bus=null,busA=null;
function A(){const a=ac();if(!a||mute)return null;
 if(!bus||busA!==a){busA=a;const c=a.createDynamicsCompressor();c.threshold.value=-16;c.knee.value=12;c.ratio.value=6;c.attack.value=.002;c.release.value=.18;
  const g=a.createGain();g.gain.value=VOL;g.connect(c);c.connect(a.mg||a.destination);bus=g}
 return a}
/* oscillateur avec enveloppe (attaque courte), glissando, filtre optionnel */
function T(f,t0,d,ty,v,f2,o){const a=A();if(!a)return;o=o||{};const t=a.currentTime+t0,os=a.createOscillator(),g=a.createGain();
 os.type=ty||"sine";os.frequency.setValueAtTime(Math.max(20,f),t);if(f2)os.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
 const at=o.a||.004;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);
 let out=g;if(o.lp||o.hp){const fl=a.createBiquadFilter();fl.type=o.hp?"highpass":"lowpass";fl.frequency.value=o.lp||o.hp;g.connect(fl);out=fl}
 if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.vib;lg.gain.value=f*.03;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d);reg(l)}
 os.connect(g);out.connect(bus);os.start(t);os.stop(t+d+.02);reg(os)}
/* bruit filtré (bandpass / lowpass / highpass), balayage de fréquence possible, enveloppe attaque+décroissance */
function N(t0,d,v,ty,f,f2,q,o){const a=A();if(!a)return;o=o||{};const n=Math.max(1,a.sampleRate*(d+.05)|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);
 for(let i=0;i<n;i++)x[i]=Math.random()*2-1;
 const s=a.createBufferSource(),g=a.createGain(),fl=a.createBiquadFilter(),t=a.currentTime+t0;
 fl.type=ty||"bandpass";fl.frequency.setValueAtTime(f||2000,t);if(f2)fl.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);fl.Q.value=q||1;
 const at=o.a||.003;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);
 s.buffer=b;s.connect(fl);fl.connect(g);g.connect(bus);s.start(t);s.stop(t+d+.05);reg(s)}

/* ---------- briques sonores (p = facteur de hauteur du personnage, w = puissance 0.5…1.6) ---------- */
const S={
 slash(p,w){N(0,.2,.22*w,"bandpass",5200*p,1200*p,1.2,{a:.012});N(.0,.12,.12*w,"highpass",6000,3000,.7,{a:.01});T(1500*p,0,.16,"sawtooth",.025,380*p,{lp:4000,a:.01})},
 slashHit(p,w){N(0,.13,.3*w,"bandpass",3800*p,900,1.4);N(0,.05,.25*w,"highpass",7000,5000,.8);T(900*p,0,.16,"triangle",.07*w,300*p);T(2400*p,.01,.28,"sine",.035*w,2100*p)},
 blunt(p,w){T(150*p,0,.18,"sine",.5*w,42,{lp:700});N(0,.09,.3*w,"lowpass",1800,300,.8);N(.01,.05,.18*w,"bandpass",2500,1500,1)},
 bluntSw(p){N(0,.24,.14,"bandpass",600*p,1500*p,.9,{a:.1});T(180*p,0,.22,"sine",.05,420*p,{a:.1})},
 pierce(p,w){N(0,.12,.2*w,"highpass",5000,9000,.8,{a:.02});T(2200*p,0,.14,"triangle",.04,5200*p,{a:.02})},
 pierceHit(p,w){N(0,.07,.28*w,"bandpass",2600,1200,2);T(520*p,0,.12,"square",.1*w,180*p,{lp:2200});T(3200*p,.0,.1,"sine",.04*w,1400)},
 fire(p,w){N(0,.55,.2*w,"bandpass",700*p,300*p,.7,{a:.12});N(0,.4,.12*w,"highpass",3000,1500,.6,{a:.08});T(110*p,0,.5,"sawtooth",.07*w,70,{lp:600,a:.1})},
 fireHit(p,w){N(0,.5,.34*w,"lowpass",1800,120,.8);T(120*p,0,.4,"sine",.4*w,32);T(320*p,.0,.25,"sawtooth",.06*w,90,{lp:1200});for(let i=0;i<4;i++)N(.05+i*.07,.05,.1*w,"highpass",5000+i*400,3000,.7)},
 ice(p,w){for(let i=0;i<5;i++)T((2600+i*430)*p,i*.045,.35,"sine",.06*w,(2900+i*300)*p);N(0,.25,.1*w,"highpass",7000,9000,.8,{a:.03})},
 iceHit(p,w){N(0,.1,.28*w,"highpass",3500,6000,.9);for(let i=0;i<6;i++)T((1800+i*620)*p,i*.025,.18,"triangle",.07*w,(1500+i*400)*p);T(300*p,0,.16,"sine",.22*w,70)},
 bolt(p,w){N(0,.22,.28*w,"highpass",2500,8000,.5,{a:.002});T(90*p,0,.3,"sawtooth",.1*w,55,{lp:500});for(let i=0;i<5;i++){T((700+Math.random()*1800)*p,i*.03,.04,"square",.07*w,200,{lp:3000})}},
 boltHit(p,w){N(0,.5,.4*w,"bandpass",1500,200,.6,{a:.001});T(65*p,0,.6,"sine",.45*w,28);N(.0,.12,.3*w,"highpass",6000,3000,.5);for(let i=0;i<4;i++)T((500+Math.random()*2500)*p,i*.04,.05,"sawtooth",.08*w,150,{lp:3500})},
 wind(p,w){N(0,.5,.2*w,"bandpass",500*p,2200*p,2.5,{a:.18});N(.05,.4,.1*w,"bandpass",1400*p,700*p,3,{a:.15})},
 water(p,w){N(0,.4,.18*w,"bandpass",900*p,2200*p,3,{a:.1});for(let i=0;i<4;i++)T((500+i*180)*p,i*.06,.14,"sine",.07*w,(900+i*240)*p)},
 waterHit(p,w){N(0,.3,.3*w,"lowpass",2600,400,.9);T(220*p,0,.2,"sine",.3*w,70);for(let i=0;i<3;i++)T((800+i*300)*p,.04+i*.05,.12,"sine",.05*w,(1300+i*200)*p)},
 earth(p,w){T(80*p,0,.5,"sine",.6*w,30);N(0,.45,.3*w,"lowpass",700,120,.9);for(let i=0;i<5;i++)N(.1+i*.06,.06,.12*w,"bandpass",600+Math.random()*900,300,2)},
 dark(p,w){T(70*p,0,.9,"sawtooth",.08*w,38,{lp:420,a:.15,vib:6});T(104*p,0,.8,"sawtooth",.06*w,52,{lp:380,a:.15});N(0,.7,.1*w,"bandpass",350,150,1.5,{a:.2})},
 darkHit(p,w){T(90*p,0,.55,"sine",.5*w,32);N(0,.35,.26*w,"lowpass",1100,160,.8);T(190*p,0,.4,"sawtooth",.07*w,60,{lp:700,vib:9})},
 holy(p,w){[1,1.25,1.5,2].forEach((r,i)=>T(660*p*r,i*.07,.8,"sine",.07*w,undefined,{a:.03,vib:5}));T(2640*p,.2,.7,"sine",.03*w)},
 holyHit(p,w){T(1320*p,0,.5,"sine",.1*w,undefined,{a:.003});T(1980*p,.02,.5,"sine",.07*w);N(0,.1,.18*w,"highpass",5000,8000,.8);T(160*p,0,.2,"sine",.25*w,60)},
 poison(p,w){N(0,.5,.16*w,"bandpass",900*p,350*p,4,{a:.1});for(let i=0;i<4;i++)T((300+i*90)*p,.05+i*.08,.1,"sine",.07*w,(600+i*60)*p)},
 beam(p,w){T(180*p,0,.9,"sawtooth",.09*w,720*p,{lp:2600,a:.35,vib:11});T(360*p,0,.9,"square",.04*w,1440*p,{lp:2200,a:.35});N(.2,.7,.1*w,"highpass",3500,6000,.7,{a:.3})},
 beamHit(p,w){T(70*p,0,.9,"sine",.6*w,26);N(0,.8,.34*w,"lowpass",2200,100,.7);T(900*p,0,.5,"sawtooth",.07*w,120,{lp:2500})},
 magic(p,w){for(let i=0;i<5;i++)T((700+i*260)*p,i*.055,.32,"triangle",.07*w,(960+i*300)*p,{a:.01});N(0,.35,.07*w,"highpass",6500,9500,.7,{a:.06})},
 magicHit(p,w){T(880*p,0,.3,"triangle",.1*w,300*p);T(1760*p,0,.22,"sine",.06*w);N(0,.18,.24*w,"bandpass",3000,900,1.2);T(140*p,0,.22,"sine",.3*w,50)},
 heal(p,w){[523,659,784,1047,1319].forEach((f,i)=>T(f*p,i*.075,.55,"sine",.08*w,undefined,{a:.02}));N(0,.5,.04*w,"highpass",7000,9000,.7,{a:.1})},
 shield(p,w){T(330*p,0,.22,"triangle",.14*w,660*p);T(990*p,.05,.5,"sine",.07*w,undefined,{vib:7});N(0,.12,.15*w,"bandpass",2600,5000,2);T(140*p,0,.2,"sine",.22*w,80)},
 buff(p,w){[392,523,659,784].forEach((f,i)=>T(f*p,i*.06,.22,"square",.04*w,f*1.5*p,{lp:2600}));T(1568*p,.25,.4,"sine",.06*w)},
 debuff(p,w){T(520*p,0,.4,"sawtooth",.07*w,130*p,{lp:1400});T(390*p,.12,.4,"sawtooth",.05*w,97*p,{lp:1100});N(.0,.3,.07*w,"bandpass",600,250,2)},
 revive(p,w){S.heal(p,w);T(55*p,0,.7,"sine",.4*w,110*p,{a:.05});[1047,1319,1568,2093].forEach((f,i)=>T(f*p,.45+i*.08,.7,"triangle",.07*w))},
 summon(p,w){T(90*p,0,.9,"sawtooth",.07*w,360*p,{lp:900,a:.4});S.magic(p*.8,w);N(.5,.35,.2*w,"lowpass",2500,200,.8)},
 crit(p,w){N(0,.06,.35*w,"highpass",6000,9000,.7);T(2200*p,0,.35,"sine",.1*w,2800*p);T(3300*p,.03,.3,"sine",.06*w);T(70*p,0,.3,"sine",.4*w,30)},
 dodge(p){N(0,.22,.16,"bandpass",1800*p,5200*p,1.3,{a:.06});T(900*p,0,.2,"sine",.04,1700*p,{a:.05})},
 ko(p){T(260*p,0,.6,"sawtooth",.1,60,{lp:1500});T(70*p,0,.5,"sine",.4,28);N(0,.35,.22,"lowpass",1400,150,.8);N(.3,.2,.1,"bandpass",400,200,1.5)},
 ult(p,w){T(65*p,0,1.1,"sawtooth",.1,330*p,{lp:1200,a:.5});T(130*p,0,1.1,"square",.04,660*p,{lp:1800,a:.5});N(0,.9,.2,"bandpass",400,5500,.8,{a:.5});[1,1.5,2].forEach((r,i)=>T(440*p*r,.8+i*.04,.6,"triangle",.07,undefined,{a:.02}))},
 ultHit(p,w){T(48*p,0,1.4,"sine",.7,24);N(0,.9,.4,"lowpass",2600,90,.7);N(0,.15,.3,"highpass",5000,9000,.6);[392,523,659,784,1047].forEach((f,i)=>T(f*p,.02+i*.05,.9,"triangle",.07))},
 explode(p,w){T(90*p,0,.9,"sine",.7*w,24);N(0,.8,.42*w,"lowpass",3000,80,.7);N(0,.12,.3*w,"highpass",5500,8000,.6);for(let i=0;i<5;i++)N(.15+i*.09,.12,.12*w,"bandpass",700+Math.random()*1400,300,2)}
};

/* ---------- classification ---------- */
const RX=[
 ["explode",/explo|bomb|détonation|boom|kamikaz|suicide|saibaman|supernova|météor|megumin|nova/i],
 ["bolt",/foudre|éclair|tonnerre|orage|électr|thunder|bolt|zeus|zap|plasma|raiton|chidori/i],
 ["fire",/feu|flamme|brûl|inferno|magma|ignis|lave|incend|fireball|katon|phénix|dragon de feu|solaire/i],
 ["ice",/glace|gel[ée]?\b|givre|froid|neige|blizzard|ice|cryst|frimas/i],
 ["water",/\beau\b|vague|aqua|marée|tsunami|cascade|water|suiton|pluie|bulle/i],
 ["wind",/vent|tornade|bourrasque|souffle|cyclone|tempête|wind|fûton|aérien|zéphyr/i],
 ["earth",/terre|roc\b|rocher|séisme|pierre|stalag|seisme|earth|golem|montagne|tremblement/i],
 ["poison",/poison|venin|toxi|acide|spore|miasme|peste|contagion/i],
 ["dark",/ombre|ténèbre|dark|maudit|malédiction|mort\b|démon|sang|vampir|nécro|abysse|néant|chaos|éclipse|void|voile noir|ruine|fantôme|âme/i],
 ["holy",/lumière|saint|sacré|divin|ange|holy|prière|purif|aube|éclat sacré|halo|céleste|déesse|exorc|miracle/i],
 ["beam",/kamehameha|rayon|laser|faisceau|beam|canon|énergie|ki\b|boule|onde|spirit|zan|souffle de mort|disque|éclat d.énergie|burst|pulsar|final|galick|masenko/i],
 ["pierce",/flèche|trait\b|tir\b|perce|lance\b|kunai|shuriken|aiguille|épine|dard|pointe|javelot|harpon|fléchette|balle|canif|corde|arc\b/i],
 ["slash",/lame|tranch|slash|épée|sabre|coupe|entaille|katana|couteau|dague|griffe|croc|faux\b|hache|fendre|estoc|rune|dos|décapit|taillad|fil\b/i],
 ["blunt",/poing|coup\b|frappe|punch|kick|pied|choc|marteau|massue|écras|bouclier|charge|claque|bâton|talon|tête|tacle|uppercut|coup de|poigne|force/i]
];
function cat(u,mv){
 if(mv.rez)return"revive";
 if(mv.sup){if(mv.heal)return"heal";if(mv.sh)return"shield";if(mv.dgb||mv.sb||mv.spb||mv.ug)return"buff";return"buff"}
 if(mv.all&&mv.sl)return"debuff";
 const s=(mv.nm||"")+" "+(mv.vfx||"");
 for(const[k,r]of RX)if(r.test(s))return k;
 if(mv.vfx&&/slash|saber|sword|blade/i.test(mv.vfx))return"slash";
 if(mv.vfx&&/fire|flam|burn/i.test(mv.vfx))return"fire";
 if(mv.vfx&&/bolt|thun|elec/i.test(mv.vfx))return"bolt";
 return mv.t=="p"?"blunt":"magic"}
const hash=s=>{let h=0;s=String(s||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)};
/* timbre du personnage : 0.82 … 1.22 (cohérent pour un même nom) */
const pf=u=>.82+(hash(u&&u.n)%41)/100;
let lastTw=0;
function cast(c,p,w,ult){
 if(c=="slash")S.slash(p,w);else if(c=="blunt")S.bluntSw(p);else if(c=="pierce")S.pierce(p,w);
 else if(S[c])S[c](p,w);
 if(ult)S.ult(p,1)}
function impact(c,p,w,ult){
 if(ult){S.ultHit(p,1);return}
 const m={slash:"slashHit",blunt:"blunt",pierce:"pierceHit",fire:"fireHit",ice:"iceHit",bolt:"boltHit",water:"waterHit",earth:"earth",dark:"darkHit",holy:"holyHit",beam:"beamHit",magic:"magicHit",explode:"explode",poison:"magicHit",wind:"slashHit"}[c];
 if(m)S[m](p,w)}

/* ---------- accumulation des coups d’une action ---------- */
let acc=null,tmr=0;
const W=(n,mh)=>{const r=n/Math.max(1,mh||1);return Math.max(.6,Math.min(1.5,.6+r*2.2))};
function flush(){tmr=0;const q=acc;if(!q)return;
 if(B&&B.la)return;/* une animation est en attente : castAnim jouera l’impact */
 acc=null;play(q)}
function play(q){try{
 const p=q.p;
 if(q.all&&q.n==0&&q.dg){S.dodge(p);return}
 if(q.n>0||q.ab>0){if(!(Date.now()-lastTw<700&&/^(slash|blunt|pierce)$/.test(q.c)&&!q.ult))impact(q.c,p,q.w*.9,q.ult&&q.big);if(q.cr)S.crit(p,1)}
 if(q.dg&&q.n>0)S.dodge(p)}catch(e){}}

const _hit=hit;
hit=function(a,d,mv){
 const n=_hit.apply(this,arguments);
 try{
  if(!acc)acc={p:pf(a),c:cat(a,mv||{}),w:1,n:0,ab:0,cr:0,dg:0,all:0,ult:(mv&&mv.k==2),big:0,mh:d&&d.mh,hits:0};
  acc.hits++;acc.n+=n||0;acc.ab+=hit.ab||0;if(hit.crit)acc.cr=1;if(hit.dg)acc.dg=1;acc.all=acc.n==0&&acc.ab==0;
  acc.w=Math.max(acc.w,W((n||0)+(hit.ab||0),d&&d.mh));acc.big=acc.w>1.2||(mv&&mv.k==2);
  if(!tmr)tmr=setTimeout(flush,0)}catch(e){}
 return n};

const _ca=castAnim;
castAnim=async function(){
 const la=B&&B.la;if(!la)return _ca.apply(this,arguments);
 const u=la.u,mv=la.mv||{},c=cat(u,mv),p=pf(u),ult=mv.k==2||!!mv.ult;
 const q=acc;acc=null;if(tmr){clearTimeout(tmr);tmr=0}
 try{cast(c,p,1,ult)}catch(e){}
 const r=await _ca.apply(this,arguments);
 try{if(q){q.c=c;q.p=p;q.ult=ult;q.big=q.big||ult;play(q)}
}catch(e){}
 return r};

/* soutiens SANS animation (mv.pre absent) : le moteur joue sfx("click"/"ult") → on remplace par un son adapté via sfx() ci-dessous */
let lastSup=null;
const _doAct=doAct;
doAct=function(u,k,t){acc=null;lastSup=null;setTimeout(()=>{lastSup=null},0);try{const mv=u&&u.mv&&u.mv[k];if(mv)lastSup={u,mv,k}}catch(e){}return _doAct.apply(this,arguments)};

/* K.O. */
const _ko=ko;
ko=function(u){const was=u&&u.dead,hp=u&&u.hp;const r=_ko.apply(this,arguments);
 try{if(u&&!was&&u.dead)setTimeout(()=>{try{S.ko(pf(u))}catch(e){}},260);else if(u&&hp<=0&&u.hp>0&&!u.dead)setTimeout(()=>{try{S.revive(pf(u),.8)}catch(e){}},200)}catch(e){}
 return r};

/* anciens sons génériques des animations */
sfxSwing=function(){const p=.9+Math.random()*.25;S.slash(p,.8)};
sfxThwack=function(){lastTw=Date.now();const p=.9+Math.random()*.25;S.blunt(p,.9);S.slashHit(p,.5)};

/* sfx("hit") (AoE lente…), sfx("ult"), sfx("click") utilisé par les soutiens sans anim */
const _sfx=sfx;
sfx=function(k,fk,sh){
 try{
  if(k=="hit"){const p=.95+Math.random()*.1;S.magicHit(p,.9);S.blunt(p,.6);return}
  if(k=="ult"){S.ult(1,1);return}
  if(k=="no"){T(200,0,.12,"square",.07,130,{lp:900});T(150,.11,.18,"square",.07,90,{lp:800});return}
  if(k=="click"&&lastSup&&B&&!B.over){const s=lastSup;lastSup=null;const c=cat(s.u,s.mv);if(c=="heal"||c=="shield"||c=="buff"||c=="revive"||c=="debuff"){S[c](pf(s.u),.9);return}}
  if(k=="win"){[523,659,784,1047,1319].forEach((f,i)=>T(f,i*.11,.5,"triangle",.09,undefined,{a:.01}));T(262,0,.9,"sawtooth",.04,undefined,{lp:900});return}
  if(k=="lose"){[392,349,311,262].forEach((f,i)=>T(f,i*.22,.5,"sawtooth",.07,f*.97,{lp:900}));return}
 }catch(e){}
 return _sfx.apply(this,arguments)};

/* extrait audio (fichier mp3) joué pendant la charge d’un ultime puis coupé en fondu : clip(src, durée en s avant la coupure, fondu en s, volume) */
const CL={};
function clip(src,dur,fade,vol){try{if(mute)return;
 if(!CL[src]){const x=new Audio(src);x.preload="auto";CL[src]=x}
 const a=CL[src].cloneNode(true),v0=Math.min(1,(vol==null?.9:vol)*FXV);a.volume=v0;a.currentTime=0;
 const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});
 const f=Math.max(.05,fade||.25);let on=1;
 const stop=()=>{if(!on)return;on=0;try{a.pause();a.src=""}catch(e){}};
 setTimeout(()=>{const t0=performance.now(),st=()=>{if(!on)return;const p=(performance.now()-t0)/(f*1000);if(p>=1)return stop();a.volume=Math.max(0,v0*(1-p));requestAnimationFrame(st)};st()},Math.max(0,(dur-f))*1000);
 setTimeout(stop,dur*1000+200);return stop}catch(e){}}
window.SFXC={clip,S,cat,pf,play:(u,mv)=>{const c=cat(u,mv||{});cast(c,pf(u),1,false);setTimeout(()=>impact(c,pf(u),1,false),350)}};
})();
