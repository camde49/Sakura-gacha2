/* Kit, passifs et mécaniques de Wolbach — extrait sans réécriture de game.js. */
/* ===== Wolbach : passifs, compétences, animations (violet sombre) ===== */
PS.wlu=["Lune écarlate","Régénère automatiquement 10 % de son ultime à chaque tour"];
PS.wsa=["Deuil lunaire","Chaque fois qu’un allié meurt, elle se soigne de 20 % de ses PV max"];
PS.wso=["Dernière lune","Quand elle est seule sur le terrain, elle utilise automatiquement son attaque avancée (une seule fois), puis toutes ses stats augmentent de 15 %"];
const WOLU=p=>`Inflige ${p} % de l’attaque spéciale à 1 ennemi${p==500?"":" (500 % à la 1re utilisation)"}. Perd 100 % de dégâts à chaque utilisation (minimum 100 %). Si l’ennemi meurt, elle récupère 85 % de son ultime au tour suivant`;
KITS["Wolbach"]={mh:100,atk:70,spa:120,def:65,sdf:110,spd:85,ps:["wlu","wsa","wso"],mv:[
 {k:0,t:"p",nm:"Freeze gust",pw:66,sl:10,fz:.3,vfx:"wfrz",pre:1,ds:"Inflige 110 % de l’attaque, réduit la vitesse de la cible de 10 % et a 30 % de chances de la geler"},
 {k:1,t:"s",nm:"Inferno",pw:114,cd:2,aoe:9,wall:1,kheal:20,vfx:"winf",pre:1,ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis. Chaque ennemi tué la soigne de 20 % de ses PV actuels (pas de ses PV max)"},
 {k:2,t:"s",nm:"Explosion divine",pw:300,wdec:60,wmin:60,kult:85,vfx:"wdiv",pre:1,ds:WOLU(500)}]};
function wolDs(u){const m=u.mv[2];if(!m||!m.wdec)return;m.ds=WOLU(Math.round(Math.max(m.wmin||60,m.pw-m.wdec*(u.wuse||0))/.6))}
function wolKill(u,mv,KL){
 if(mv.wdec){u.wuse=(u.wuse||0)+1;wolDs(u)}
 if(!KL||u.hp<=0)return;
 if(mv.kheal){let t=0;for(let i=0;i<KL;i++){const h=Math.min(u.mh-u.hp,Math.round(u.hp*mv.kheal/100));u.hp+=h;t+=h}
  if(t>0){u.fx="💚+"+t;B.log.push(`${u.e} ${u.n} dévore ${KL>1?KL+" ennemis":"un ennemi"} et se soigne de ${t} PV`)}}
 if(mv.kult){u.krc=1;B.log.push(`💥 ${u.e} ${u.n} anéantit sa cible : elle récupérera ${mv.kult} % de son ultime au prochain tour`)}}
function wolTick(u){
 if(u.krc){u.krc=0;u.ch=Math.min(u.need,u.ch+Math.round(u.need*.85));B.log.push(`${u.e} ${u.n} récupère 85 % de son ultime`)}
 if(has(u,"wlu"))u.ch=Math.min(u.need,u.ch+Math.round(u.need*.1))}
function wolGrief(v,u){const h=Math.min(v.mh-v.hp,Math.round(v.mh*.2));if(h>0){v.hp+=h;v.fx="💚+"+h;B.log.push(`${v.e} ${v.n} (${PS.wsa[0]}) : ${u.n} est tombé, elle se soigne de ${h} PV`)}}
async function wolSolo(u){const b=B,E=(u.side=="p"?b.E:b.P).filter(x=>x.hp>0);
 b.log.push(`${u.e} ${u.n} est seule sur le terrain : ${PS.wso[0]} !`);rb();
 if(E.length){u.cd=0;doAct(u,1,E[0]);const po=await castAnim();if(B!==b)return;rb();po&&po()}
 if(u.hp>0){const oh=u.mh;["mh","atk","spa","def","sdf","spd"].forEach(q=>{u[q]=Math.round(u[q]*1.15)});u.hp=Math.min(u.mh,u.hp+(u.mh-oh));u.need=Math.round(u.mh*(u.ndr||.8));u.ch=Math.min(u.ch,u.need);
  if(u.o)["atk","spa","def","sdf","spd"].forEach(q=>{u.o[q]=u[q]});(u.pb=u.pb||[]).push("🌑 Dernière lune : toutes les stats +15 %");
  u.fx="⬆️ +15 %";b.log.push(`${u.e} ${u.n} : toutes ses stats augmentent de 15 %`)}
 rb()}
