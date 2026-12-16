/* Audio engine partagé — dépend de AC et mute déclarés dans game-foundation.js. */
/* Volume des gros sons « vidéo » (attaque jointe, animations de Megumin / Frieren) : 0.4 = 40 % de leur volume d’origine, multiplié par le curseur Effets. Pour les baisser/monter : change VOLV. */
const VOLV=.4;
let FXV=1;try{const x=parseFloat(localStorage.getItem("sg-fx"));if(x>=0&&x<=1)FXV=x}catch(e){}
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();AC.mg=AC.createGain();AC.mg.gain.value=FXV;AC.mg.connect(AC.destination)}catch(e){}}if(AC&&AC.state=="suspended")AC.resume();return AC}
const SRC=new Set();function reg(n){SRC.add(n);n.onended=()=>SRC.delete(n)}
function stopSnd(){SRC.forEach(n=>{try{n.onended=null;n.stop()}catch(e){}});SRC.clear()}
function tone(f,t0,d,ty,v,f2){const a=ac();if(!a||mute)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=ty||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect((a.mg||a.destination));o.start(t);o.stop(t+d);reg(o)}
function noise(t0,d,v){const a=ac();if(!a||mute)return;const n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type="highpass";f.frequency.value=1500;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+t0);reg(s)}
