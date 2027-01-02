import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
const lire=f=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
const {Saisons:S,JOURS}=runInNewContext(lire("src/saisons.js")+lire("cosmos/horizons.js")+";({Saisons,JOURS})");
const diff=(a,b)=>((a-b+540)%360)-180;
let max=0;
for(const d of JOURS)for(const [k,l] of d.lignes.entries()){
 const s=S.soleil(d.j+k/12,36.44,d.ts);
 max=Math.max(max,Math.abs(diff(s.longitude,l[0][0])))
}
console.log("130 longitudes solaires, écart maximal DE441 (°)",max);
assert(max<.08);
const base=1646664.5;
for(const [site,p] of Object.entries(S.profils)){
 const dates=[];
 for(const a of [0,90,180,270]){
   let jd=base+(a+314)%360;
   for(let j=0;j<9;j++)jd+=diff(a,S.soleil(jd,p.lat,0).longitude);
   const v=S.soleil(jd,p.lat,0);
   assert(Math.abs(diff(v.longitude,a))<1e-6);
   if(a%180===0)assert(Math.abs(v.duree-12)<1e-5);
   else assert(Math.abs(v.declinaison-(a===90?23.72:-23.72))<.02);
   dates.push(v.duree)
 }
 assert(dates[1]>dates[0]&&dates[3]<dates[0]);
 console.log(site,dates.map(n=>n.toFixed(2)).join(" / "));
 const hiver=S.climat(p,270),ete=S.climat(p,90);
 assert(ete.temperature>hiver.temperature&&ete.humidite<hiver.humidite&&ete.secheresse>hiver.secheresse&&ete.nuages<hiver.nuages);
 assert(S.climat(p,24).floraison>ete.floraison);
 let prev=S.climat(p,360);
 for(let k=0;k<=3600;k++){
  const c=S.climat(p,k/10);
  for(const [nom,v] of Object.entries(c)){
   assert(Math.abs(v-prev[nom])<.025);
   if(!["temperature","vent"].includes(nom))assert(v>=0&&v<=1)
  }
  prev=c
 }
}
