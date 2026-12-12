/* =====================================================================
   ULTIME CHARGÉ PAR LES ATTAQUES SANS DÉGÂTS — chargé après tous les autres scripts
   Les attaques de base / avancées qui n'infligent pas de dégâts (buff, soin, bouclier,
   malus, ralentissement, aveuglement, provocation, confusion, immobilisation…)
   chargent maintenant la jauge d'ultime de leur utilisateur.
   Pour équilibrer : change UCH ci-dessous (en % de la jauge d'ultime).
   ===================================================================== */
(function(){
window.UCH={0:15,1:30};   /* 0 = attaque de base · 1 = attaque avancée */

/* Une attaque « sans dégâts » : pas de puissance (pw) — hors Mage polyvalente (qui relance une vraie attaque)
   et High mana output (qui charge déjà l'ultime elle-même) */
const noDmg=mv=>!!mv&&!(mv.pw>0)&&mv.fid!="poly"&&mv.fid!="hmo";

const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv?u.mv[k]:null;
 const r=_doAct.apply(this,arguments);
 try{
  /* Darkness : pendant « Croisé indestructible » (u.ut>0) sa jauge d’ultime ne se charge pas */
  if(mv&&(k==0||k==1)&&noDmg(mv)&&u.hp>0&&u.need>0&&u.need<1e8&&!u.dead&&!(u.ut>0)){
   const pc=UCH[k]*(has(u,"cha")?1.5:1),g=Math.round(u.need*pc/100),b4=u.ch;
   u.ch=Math.min(u.need,u.ch+g);
   if(u.ch>b4)B.log.push(`⚡ ${u.e} ${u.n} : ultime +${Math.round(pc)} % (attaque de soutien)`)}
 }catch(e){console.error("[ultcharge]",e)}
 return r};

/* Fiche d'une attaque : indique le gain d'ultime (attaque de base / avancée sans dégâts) */
const _dt=dt,_dbx=dbx;let cur=null;
dt=function(s,k){
 try{const u=s=="c"?window.CU:s=="f"?window.FU:B&&B.info;cur=u&&u.mv&&(k==0||k==1)&&noDmg(u.mv[k])?k:null}catch(e){cur=null}
 try{return _dt.apply(this,arguments)}finally{cur=null}};
dbx=function(h){
 if(cur!=null){const i=h.lastIndexOf('<div class="fl">'),n=`<p>⚡ Charge ${UCH[cur]} % de l’ultime de son utilisateur (attaque sans dégâts)</p>`;
  if(i>=0)h=h.slice(0,i)+n+h.slice(i)}
 return _dbx.call(this,h)};
})();
