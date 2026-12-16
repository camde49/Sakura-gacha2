
const VC={fire:"#ff7a2f",bolt:"#ffe84a",saber:"#ffd34a",staff:"#ffffff",bomb:"#ff9a3c",boom:"#ff4a1c"};
function bacl(x){return x.duoArt?(x.n=="Yunyun"?"carYd":"carRd"):acl(x.n,x.sh)}
function hb(x){const s=Math.max(0,Math.round(x.shd||0)),t=Math.max(x.mh,x.hp+s);return `<div class="bar hb"><div style="width:${x.hp/t*100}%"></div>${s?`<div class="sd" style="width:${s/t*100}%"></div>`:""}</div>`}

function rb(){if(TAB=="bt"){render();dkPos();if(window.FIO&&document.getElementById("dt"))fiche()}}
