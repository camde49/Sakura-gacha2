/* Musiques de fond.
   - Gacha / Team : musique du menu principal (continue sans redémarrer d'un onglet à l'autre)
   - Collection   : musique de la collection
   - Shop         : musique du shop
   - Combat       : aucune musique
   Respecte le bouton 🔊/🔇 (variable globale `mute`). */
(function(){
 const SRC={menu:"assets/music/menu.mp3",col:"assets/music/collection.mp3",shop:"assets/music/shop.mp3"};
 const VOL=.15,DUCK=.05,FADE=600; // volume normal, volume pendant une invocation, durée du fondu (ms)
 const A={};let cur=null,duck=false;
 function el(k){if(!A[k]){const a=new Audio(SRC[k]);a.loop=true;a.preload="auto";a.volume=0;A[k]=a}return A[k]}
 function want(){try{if(mute)return null}catch(e){}
  const t=(typeof TAB!="undefined")?TAB:"gacha";
  return t=="bt"?null:t=="col"?"col":t=="shop"?"shop":"menu"}
 function fade(a,to,stop){clearInterval(a._f);const from=a.volume,n=Math.max(1,FADE/40);let i=0;
  a._f=setInterval(()=>{i++;a.volume=Math.max(0,Math.min(1,from+(to-from)*i/n));
   if(i>=n){clearInterval(a._f);if(stop)a.pause()}},40)}
 function start(k){const a=el(k);a.volume=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});fade(a,duck?DUCK:VOL)}
 function sync(){const k=want();
  if(k!==cur){if(cur&&A[cur])fade(A[cur],0,true);cur=k;if(k)start(k);return}
  if(k){const a=el(k);if(a.paused){const p=a.play();if(p&&p.catch)p.catch(()=>{})}fade(a,duck?DUCK:VOL)}}
 // Les navigateurs bloquent l'audio avant le premier clic : on réessaie dès qu'il y en a un.
 ["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,()=>{if(cur&&A[cur]&&A[cur].paused)sync()},{passive:true}));
 // Se branche sur render() : chaque changement d'onglet / bouton son relance la synchro.
 const r0=window.render;
 if(typeof r0=="function")window.render=function(res){const o=r0.apply(this,arguments);duck=!!res;try{sync()}catch(e){}return o};
 try{sync()}catch(e){}
})();
