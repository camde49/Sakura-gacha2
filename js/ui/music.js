/* Musiques de fond.
   - Gacha / Team : musique du menu principal (continue sans redémarrer d'un onglet à l'autre)
   - Collection   : musique de la collection
   - Shop         : musique du shop
   - Combat       : « Combat libre » → combat-libre.mp3 ; « Tours » → tour.mp3 (menus de l'onglet Combat) ;
                    « Raid » → raid.mp3 (menu du raid) ;
                    quand un combat se lance : une musique tirée au hasard dans BATTLE (jamais deux fois la
                    même d'affilée) pendant tout le combat ; plus de musique sur l'écran de victoire / défaite.
                    Exception : le boss Lei Heng joue battle-leiheng.mp3, qui passe avant toutes les autres musiques de combat ; un combat de RAID joue la musique propre à son raid (voir RAIDM : Spiegel → raid-spiegel.mp3).
                    Autre exception : si le BOSS du combat (l'ennemi marqué 👑 boss : tours, donjon…) est Frieren, Fern,
                    Sung Jin Woo ou Megumin, sa musique de boss joue à la place du tirage au hasard (voir BOSSM).
                    Sasuke : « Avenger » (boss-avenger.mp3) quand il est le boss ennemi, et dès qu'un Sasuke (allié ou ennemi)
                    passe en CM2, jusqu'à la fin du combat (passe alors avant les autres musiques de combat, sauf Lei Heng).
                    Vegeta (Saiyan Saga) qui tue Nappa avec le Tag : battle-vegeta-nappa.mp3 remplace la musique du combat jusqu'à sa fin (B.nvMusic, posé par nappa-fx.js ; passe après Lei Heng et Avenger).
                    Les musiques « propres » (Lei Heng, raid) passent avant celles de BOSSM.
                    Pour AJOUTER une musique de combat : copie le mp3 dans assets/music/ et ajoute-le à BATTLE.
                    Pour AJOUTER une musique de boss : copie le mp3 dans assets/music/, ajoute-le à SRC et au nom de la carte dans BOSSM.
   Respecte le bouton 🔊/🔇 (variable globale `mute`). */
(function(){
  const SRC={menu:"assets/music/menu.mp3",col:"assets/music/collection.mp3",shop:"assets/music/shop.mp3",online:"assets/music/OnlineMenuSong.mp3",battlepass:"assets/music/battlepass.mp3",draft:"assets/music/draft.mp3",
  "black-market":"assets/music/BlackMarketSong.mp3",
  free:"assets/music/combat-libre.mp3",tower:"assets/music/tour.mp3",dungeon:"assets/music/donjon.mp3",raid:"assets/music/raid.mp3",
  "raid-spiegel":"assets/music/raid-spiegel.mp3","battle-leiheng":"assets/music/battle-leiheng.mp3",
  "boss-zoltraak":"assets/music/boss-zoltraak.mp3","boss-dark-aria":"assets/music/boss-dark-aria.mp3","boss-explosion":"assets/music/boss-explosion.mp3",
  "boss-avenger":"assets/music/boss-avenger.mp3","battle-vegeta-nappa":"assets/music/battle-vegeta-nappa.mp3"};
 const BATTLE=["battle-omori","battle-sonic-flying-battery","battle-sonic-metallic-madness","battle-sonic-studiopolis",
  "battle-onepiece","battle-dbz-frieza","battle-naruto","battle-jujutsu",
  "battle-naruto-take-a-stand","battle-naruto-mob-battles","battle-naruto-rin","battle-dbz-fast-furious-flight","battle-onepiece-first-fellow"];
 BATTLE.forEach(n=>{SRC[n]="assets/music/"+n+".mp3"});
 /* musique du combat selon le raid (id du raid → clé de SRC). Un raid absent d'ici utilise la musique de combat aléatoire. */
 const RAIDM={spiegel:"raid-spiegel"};
 /* musique de boss selon le nom de la carte qui est le BOSS du combat (nom de carte → clé de SRC).
    Frieren et Fern : Zoltraak · Sung Jin Woo : Dark Aria · Megumin : Explosion · Sasuke : Avenger (joue aussi dès qu'un Sasuke passe en marque maudite niv. 2) */
 const BOSSM={"Frieren":"boss-zoltraak","Fern":"boss-zoltraak","Sung Jin Woo":"boss-dark-aria","Megumin":"boss-explosion","Sasuke Uchiha":"boss-avenger"};
 let fB=null,fK=null; // combat en cours (objet B) et musique tirée pour lui
 const FADE=600; // durée du fondu (ms)
 let MV=.5;try{const x=parseFloat(localStorage.getItem("sg-mu"));if(x>=0&&x<=1)MV=x}catch(e){} // curseur Musique (0 à 1), 50 % par défaut
 const vol=()=>(duck?MV*.1:MV*.3); // volume réel ; réduit pendant une invocation
 const A={};let cur=null,duck=false;
 function el(k){if(!A[k]){const a=new Audio(SRC[k]);a.loop=true;a.preload="auto";a.volume=0;A[k]=a}return A[k]}
 function want(){try{if(mute)return null}catch(e){}
  if(window.SG_DRAFTMUSIC)return "draft"; // écran du Draft ouvert (js/modes/draft.js)
  if(window.SG_BPMUSIC)return "battlepass"; // menu Battle Pass ouvert (js/modes/battlepass.js)
  const t=(typeof TAB!="undefined")?TAB:"gacha";
  if(t=="bt"){ // onglet Combat : B = combat en cours (ou écran de résultat), BT = sous-menu « free » / « tower » / « raid »
   let fight=false,tw=false,rd=false,dj=false;try{fight=!!B;tw=BT=="tower";rd=BT=="raid";dj=BT=="dungeon"}catch(e){}
   if(fight){let over=true,rk=null;try{over=!!B.over;rk=B.rd&&RAIDM[B.rd.id]}catch(e){}
    if(over)return null;                       // écran de victoire / défaite : silence
    if(B.lhMusic)return "battle-leiheng";      // boss Lei Heng : sa musique passe avant toutes les autres musiques de combat
    let av=false;try{if([].concat(B.P||[],B.E||[]).some(u=>u&&u.n=="Sasuke Uchiha"&&u.cm2))B.avg=1;av=!!B.avg}catch(e){}
    if(av)return "boss-avenger";               // Sasuke en CM2 : « Avenger » jusqu'à la fin du combat
    if(B.nvMusic)return "battle-vegeta-nappa"; // Vegeta vient de tuer Nappa (Tag) : sa musique remplace celle du combat jusqu'à la fin
    if(rk)return rk;                           // combat de raid : musique du raid
    if(B.lhSel||window.LHPRE)return "free";                  // boss Lei Heng : écran de choix d'équipe → musique du menu
    if(B!==fB){fB=B;let bk=null;                // nouveau combat : nouveau choix (fixé une fois pour tout le combat)
     try{const bu=(B.E||[]).find(u=>u&&u.boss&&BOSSM[u.n]);if(bu)bk=BOSSM[bu.n]}catch(e){}  // le boss est Frieren / Fern / Sung Jin Woo / Megumin ?
     if(bk)fK=bk;
     else{const l=BATTLE.filter(n=>n!==fK);fK=l[Math.floor(Math.random()*l.length)]}}
    return fK}
   return tw?"tower":rd?"raid":dj?"dungeon":BT=="online"?"online":"free"}
  return t=="col"?"col":t=="shop"?(typeof SHT!="undefined"&&SHT=="bm"?"black-market":"shop"):"menu"}
 function fade(a,to,stop){clearInterval(a._f);const from=a.volume,n=Math.max(1,FADE/40);let i=0;
  a._f=setInterval(()=>{i++;a.volume=Math.max(0,Math.min(1,from+(to-from)*i/n));
   if(i>=n){clearInterval(a._f);if(stop)a.pause()}},40)}
 function start(k){const a=el(k);a.volume=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});fade(a,vol())}
 function sync(){const k=want();
  if(k!==cur){if(cur&&A[cur])fade(A[cur],0,true);cur=k;if(k)start(k);return}
  if(k){const a=el(k);if(a.paused){const p=a.play();if(p&&p.catch)p.catch(()=>{})}fade(a,vol())}}
 window.MUSYNC=()=>{try{sync()}catch(e){}}; // pour les écrans qui ne passent pas par render()
 window.MUV=()=>MV;
 window.setMUV=v=>{MV=v;try{localStorage.setItem("sg-mu",v)}catch(e){}try{sync()}catch(e){}};
 // Les navigateurs bloquent l'audio avant le premier clic : on réessaie dès qu'il y en a un.
 ["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,()=>{if(cur&&A[cur]&&A[cur].paused)sync()},{passive:true}));
 // Se branche sur render() : chaque changement d'onglet / bouton son relance la synchro.
 const r0=window.render;
 if(typeof r0=="function")window.render=function(res){const o=r0.apply(this,arguments);duck=!!res;try{sync()}catch(e){}return o};
 try{sync()}catch(e){}
})();
