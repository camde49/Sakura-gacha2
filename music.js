/* Musiques de fond.
   - Gacha / Team : musique du menu principal (continue sans redémarrer d'un onglet à l'autre)
   - Collection   : musique de la collection
   - Shop         : musique du shop
   - Combat       : « Combat libre » → combat-libre.mp3 ; « Tours » → tour.mp3 ;
                    aucune musique pendant un combat (ni sur l'écran de victoire / défaite)
   Respecte le bouton 🔊/🔇 (variable globale `mute`). */
(function(){
 const SRC={menu:"assets/music/menu.mp3",col:"assets/music/collection.mp3",shop:"assets/music/shop.mp3",
  free:"assets/music/combat-libre.mp3",tower:"assets/music/tour.mp3"};
 const FADE=600; // durée du fondu (ms)
 let MV=.5;try{const x=parseFloat(localStorage.getItem("sg-mu"));if(x>=0&&x<=1)MV=x}catch(e){} // curseur Musique (0 à 1), 50 % par défaut
 const vol=()=>(duck?MV*.1:MV*.3); // volume réel ; réduit pendant une invocation
 const A={};let cur=null,duck=false;
 function el(k){if(!A[k]){const a=new Audio(SRC[k]);a.loop=true;a.preload="auto";a.volume=0;A[k]=a}return A[k]}
 function want(){try{if(mute)return null}catch(e){}
  const t=(typeof TAB!="undefined")?TAB:"gacha";
  if(t=="bt"){ // onglet Combat : B = combat en cours (ou écran de résultat), BT = sous-menu « free » / « tower »
   let fight=false,tw=false;try{fight=!!B;tw=BT=="tower"}catch(e){}
   return fight?null:tw?"tower":"free"}
  return t=="col"?"col":t=="shop"?"shop":"menu"}
 function fade(a,to,stop){clearInterval(a._f);const from=a.volume,n=Math.max(1,FADE/40);let i=0;
  a._f=setInterval(()=>{i++;a.volume=Math.max(0,Math.min(1,from+(to-from)*i/n));
   if(i>=n){clearInterval(a._f);if(stop)a.pause()}},40)}
 function start(k){const a=el(k);a.volume=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});fade(a,vol())}
 function sync(){const k=want();
  if(k!==cur){if(cur&&A[cur])fade(A[cur],0,true);cur=k;if(k)start(k);return}
  if(k){const a=el(k);if(a.paused){const p=a.play();if(p&&p.catch)p.catch(()=>{})}fade(a,vol())}}
 window.MUV=()=>MV;
 window.setMUV=v=>{MV=v;try{localStorage.setItem("sg-mu",v)}catch(e){}try{sync()}catch(e){}};
 // Les navigateurs bloquent l'audio avant le premier clic : on réessaie dès qu'il y en a un.
 ["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,()=>{if(cur&&A[cur]&&A[cur].paused)sync()},{passive:true}));
 // Se branche sur render() : chaque changement d'onglet / bouton son relance la synchro.
 const r0=window.render;
 if(typeof r0=="function")window.render=function(res){const o=r0.apply(this,arguments);duck=!!res;try{sync()}catch(e){}return o};
 try{sync()}catch(e){}
})();
