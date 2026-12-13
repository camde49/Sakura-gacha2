/* Fond du jeu : crée les calques décoratifs (lueurs, étoiles, pétales). Voir css/background.css. */
(function(){
"use strict";
if(document.getElementById("bg-l"))return;
const L=document.createElement("div");L.id="bg-l";L.className="bg-l";L.setAttribute("aria-hidden","true");
let h='<div class="bg-glow"></div><div class="bg-stars"></div>';
const n=innerWidth<600?10:16;
for(let i=0;i<n;i++){const r=Math.random;
 h+=`<i class="bg-p" style="left:${(r()*100).toFixed(1)}%;--s:${(9+r()*10).toFixed(0)}px;--d:${(14+r()*14).toFixed(1)}s;--dl:${(-r()*26).toFixed(1)}s;--x1:${(r()*90-45).toFixed(0)}px;--x2:${(r()*160-80).toFixed(0)}px"></i>`}
L.innerHTML=h;document.body.insertBefore(L,document.body.firstChild);
})();
