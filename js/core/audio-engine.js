/* Audio engine partagé — dépend de AC et mute déclarés dans game-foundation.js. */
/* Volume des gros sons « vidéo » (attaque jointe, animations de Megumin / Frieren) : 0.4 = 40 % de leur volume d’origine, multiplié par le curseur Vidéos. Pour les baisser/monter : change VOLV. */
const VOLV=.4;

/* ===== Mixage : 4 curseurs indépendants (menu 🔊 → vm()) =====
   🎵 Musique → MUV() / setMUV() de music.js            (clé localStorage « sg-mu »)
   🔔 Effets  → FXG : sons synthétisés (AC.mg) + mp3 « effet » (clé « sg-fx »)
   🗣️ Voix    → VCV : mp3 de voix, voir VOICE_RX        (clé « sg-voice »)
   🎬 Vidéos  → VDV : tous les <video>                   (clé « sg-video »)
   FXV est conservé pour les anciens scripts qui font `FXV*…` : il vaut maintenant toujours 1, ce qui
   les rend indépendants du curseur Effets. Le curseur réel de chaque catégorie est appliqué ensuite par SGMIX
   (voir plus bas), sans qu’il faille modifier chaque script qui règle `.volume`. */
let FXV=1;
const _sgNum=k=>{try{const x=parseFloat(localStorage.getItem(k));return x>=0&&x<=1?x:null}catch(e){return null}};
let FXG=_sgNum("sg-fx");if(FXG==null)FXG=1;
/* migration : avant, le curseur Effets réglait aussi les voix et les vidéos → on garde leur niveau actuel au premier lancement */
let VCV=_sgNum("sg-voice");if(VCV==null)VCV=FXG;
let VDV=_sgNum("sg-video");if(VDV==null)VDV=FXG;
try{if(localStorage.getItem("sg-voice")==null)localStorage.setItem("sg-voice",VCV);if(localStorage.getItem("sg-video")==null)localStorage.setItem("sg-video",VDV)}catch(e){}

function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();AC.mg=AC.createGain();AC.mg.gain.value=FXG;AC.mg.connect(AC.destination)}catch(e){}}if(AC&&AC.state=="suspended")AC.resume();return AC}
const SRC=new Set();function reg(n){SRC.add(n);n.onended=()=>SRC.delete(n)}
function stopSnd(){SRC.forEach(n=>{try{n.onended=null;n.stop()}catch(e){}});SRC.clear()}
function tone(f,t0,d,ty,v,f2){const a=ac();if(!a||mute)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=ty||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect((a.mg||a.destination));o.start(t);o.stop(t+d);reg(o)}
function noise(t0,d,v){const a=ac();if(!a||mute)return;const n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type="highpass";f.frequency.value=1500;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+t0);reg(s)}

/* ===== SGMIX : applique le bon curseur à chaque <audio> / <video> =====
   Le navigateur fournit `HTMLMediaElement.volume` : on l’enveloppe pour que le volume demandé par un script
   (toujours « brut ») soit multiplié par le curseur de la catégorie de l’élément. La lecture `el.volume` renvoie
   toujours la valeur brute demandée, donc les fondus des scripts (music.js, clip() de sfx-combat.js…) restent corrects.
   Catégorie d’un élément (première règle qui correspond) :
     1. el.sgCat = "music" | "voice" | "fx" | "video"  (étiquette explicite, la plus fiable)
     2. <video>                                          → vidéos
     3. src qui correspond à MUSIC_RX                    → musique (déjà réglée par MUV : aucun facteur ajouté)
     4. src qui correspond à VOICE_RX                    → voix
     5. tout le reste                                    → effets
   Pour classer un nouveau fichier : ajoute son nom à MUSIC_RX ou VOICE_RX ci-dessous. */
const SGMIX=(function(){
 const MUSIC_RX=/assets\/music\/|assets\/audio\/(?:one|two|three|beam|world-is-mine|mesmerizer|ochame|tak-pppp|retry-now|birdbrain|freezer-final|goku-ssj|GinyuForce|byakuya-bankai|ichigo-bankai)\.mp3/i;
 const VOICE_RX=/assets\/audio\/(?:leiheng\/|ichigo-hollow-laugh|megumin\.mp3)/i;
 const gain=c=>c=="video"?VDV:c=="voice"?VCV:c=="fx"?FXG:1;
 function cat(el){
  if(el.sgCat)return el.sgCat;
  if(typeof HTMLVideoElement!="undefined"&&el instanceof HTMLVideoElement)return"video";
  const s=String(el.currentSrc||el.src||"");
  if(MUSIC_RX.test(s))return"music";
  if(VOICE_RX.test(s))return"voice";
  return"fx"}
 /* sources Web Audio (voix / vidéos décodées en mémoire) : SGMIX.node("voice") renvoie un GainNode déjà relié à la sortie */
 const nodes={};
 function node(c){const a=ac();if(!a)return null;
  if(!nodes[c]||nodes[c].ctx!==a){const g=a.createGain();g.gain.value=gain(c);g.connect(c=="fx"?(a.mg||a.destination):a.destination);g.ctx=a;nodes[c]=g}
  return nodes[c]}
 let refs=[];
 const P=typeof HTMLMediaElement!="undefined"?HTMLMediaElement.prototype:null,D=P&&Object.getOwnPropertyDescriptor(P,"volume");
 function put(el){const r=el.__sgRaw;if(r==null)return;try{D.set.call(el,Math.max(0,Math.min(1,r*gain(cat(el)))))}catch(e){}}
 function track(el){if(el.__sgT)return;el.__sgT=1;refs.push(typeof WeakRef=="function"?new WeakRef(el):{deref:()=>el});if(refs.length>300)refs=refs.filter(r=>r.deref())}
 function refresh(){
  refs=refs.filter(r=>{const e=r.deref();if(!e)return false;put(e);return true});
  try{document.querySelectorAll("video,audio").forEach(e=>{if(e.__sgRaw==null)e.__sgRaw=D.get.call(e);track(e);put(e)})}catch(e){}
  Object.keys(nodes).forEach(c=>{try{nodes[c].gain.value=gain(c)}catch(e){}})}
 if(D&&D.set&&D.get&&!P.__sgmix){
  P.__sgmix=1;
  Object.defineProperty(P,"volume",{configurable:true,enumerable:D.enumerable,
   get(){return this.__sgRaw!=null?this.__sgRaw:D.get.call(this)},
   set(v){const n=+v;if(!(n>=0&&n<=1))return D.set.call(this,v); /* hors limites : le navigateur lève son erreur habituelle */
    this.__sgRaw=n;track(this);put(this)}});
  const pl=P.play;
  P.play=function(){if(this.__sgRaw==null)this.__sgRaw=D.get.call(this);track(this);put(this);return pl.apply(this,arguments)}}
 return{cat,gain,node,refresh,MUSIC_RX,VOICE_RX}})();

/* ===== Menu Son (remplace vm() / vs() de game-foundation.js, chargé avant ce fichier) ===== */
function vm(){sfx("click");const p=x=>Math.round(x*100),mu=p(window.MUV?MUV():.5);
 const row=(k,ic,lb,v,ex)=>`<label class="vr"><span>${ic} ${lb} <b id="v-${k}">${v}%</b></span><input type="range" min="0" max="100" value="${v}" oninput="vs('${k}',this.value)"${ex||""}></label>`;
 box().innerHTML=`<div class="mb pm"><h2>🔊 Son</h2>${row("mu","🎵","Musique",mu)}${row("fx","🔔","Effets",p(FXG)," onchange=\"sfx('click')\"")}${row("vo","🗣️","Voix",p(VCV))}${row("vd","🎬","Vidéos",p(VDV))}<div class="fl"><button onclick="mt();vm()">${mute?"🔇 Réactiver le son":"🔊 Tout couper"}</button><button onclick="cm2()">Fermer</button></div></div>`}
function vs(k,v){v=Math.max(0,Math.min(1,(+v||0)/100));const e=document.getElementById("v-"+k);if(e)e.textContent=Math.round(v*100)+"%";
 const sv=(n,x)=>{try{localStorage.setItem(n,x)}catch(e){}};
 if(k=="fx"){FXG=v;sv("sg-fx",v);if(AC&&AC.mg)AC.mg.gain.value=v;SGMIX.refresh()}
 else if(k=="vo"){VCV=v;sv("sg-voice",v);SGMIX.refresh()}
 else if(k=="vd"){VDV=v;sv("sg-video",v);SGMIX.refresh()}
 else if(window.setMUV)setMUV(v)}
