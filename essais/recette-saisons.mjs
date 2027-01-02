// Exécuter uniquement sur le poste GPU avec garde thermique externe.
import assert from "node:assert/strict";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {runInNewContext} from "node:vm";
import {dors,ouvrir,servir,verifierConfinement} from "./nav.mjs";
const racine=fileURLToPath(new URL("../",import.meta.url));
const climat=runInNewContext(readFileSync(racine+"src/saisons.js","utf8")+";Saisons");
const sortie=process.argv[2]||racine+"essais/sortie/saisons";
mkdirSync(sortie,{recursive:true});
const b=await ouvrir({gpu:true,mem:"2G",cpu:"175%",duree:"8min"});
const S=await servir(racine+"docs"),mesures=[];
try{
 const p=await b.page({l:1280,h:800,dpr:1});
 await p.aller(S.url+"/fr/#explorer-r5");
 await p.attendre("window.essai?.ACT?.length&&essai.vueC&&!document.querySelector('.voile')",45000);
 const cg=verifierConfinement(b.profil,b.unite,b.pidLanceur);
 assert(cg.dedans.length&&!cg.evades.length);
 await p.js(`(()=>{essai.pauser(false);if(!document.querySelector('#antique').checked)document.querySelector('#antique').click();
 const e=essai.ACT[0].e,y=essai.decor.racine.position.y;
 Object.assign(essai.cible,{az:.93,el:.10,x:0,y:y+790*e,z:-2900*e,d:12*e,f:50});Object.assign(essai.C,essai.cible)})()`);
 for(const a of [0,90,180,270]){
   let jour=(a+314)%360;
   for(let i=0;i<8;i++)jour+=(a-climat.soleil(1646664.5+jour,36.44,0).longitude+540)%360-180;
   // Même heure moyenne locale de Rhodes, jour le plus proche.
   jour=Math.round(jour-.57)+.57;
   await p.js("essai.t="+jour/365.2422);
   await dors(2000);
   const v=await p.js("ENV_V2.info().saison");
   assert(Math.abs((v.longitude-a+540)%360-180)<.6);
   mesures.push(v);await p.photo(sortie+"/"+a+".png");
 }
 const lieux=await p.js(`(()=>{const s=document.querySelector('#cos-site'),r=[];
 const etat=()=>JSON.stringify([essai.t,essai.pos(essai.t),essai.local(essai.t)]);
 const ref=etat();for(let i=0;i<s.options.length;i++){
 s.selectedIndex=i;s.dispatchEvent(new Event('change'));
 r.push([s.value,essai.ciel(0).saison.duree,ref===etat()])}return r})()`);
 assert.equal(lieux.length,5);assert(lieux.every(a=>a[2]));assert.equal(new Set(lieux.map(a=>a[1])).size,5);
 assert.equal(p.erreurs.length+p.echecs.length,0);
 writeFileSync(sortie+"/mesures.json",JSON.stringify({mesures,lieux},null,2));
 await p.fermer();console.log("OK · quatre saisons et cinq lieux, R5 identique")
}finally{S.fermer();await b.fermer()}
