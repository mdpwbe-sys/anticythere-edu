// Exécute les fonctions livrées, les vrais témoins mécaniques et les matrices Three, sans WebGL.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const lire=f=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
const moteur=lire("src/moteur.js");
const bloc=(a,b)=>moteur.slice(moteur.indexOf(a),moteur.indexOf(b,moteur.indexOf(a)));
const commandes={},ctx={URL,console,TextDecoder,TextEncoder,AbortController,document:{currentScript:{src:'http://localhost/app/atelier.js'}},$:k=>commandes[k]??={}};
ctx.window=ctx;
const d=lire("docs/modeles/r5.js");
ctx.D=JSON.parse(d.slice(d.indexOf(',')+1,d.lastIndexOf(',"')));
const code=[
 lire("src/three.min.js"),lire("src/saisons.js"),
 'const TAU=2*Math.PI,DEG=180/Math.PI,mod=(a,n)=>((a%n)+n)%n,borne=(v,a,b)=>Math.max(a,Math.min(v,b)),lisse=(a,z,x)=>{const k=borne((x-a)/(z-a),0,1);return k*k*(3-2*k)};',
 bloc("const AN=365.2422","// ---- visibilité").split("const CACHE=")[0],
 bloc("function local(t)","const ecartLois="),bloc("const lon=a=>","const LATIN="),
 'let onglet=null,visite=null;const ACT=[],X={cosmos:{avant:"BCE"}};',
 lire("src/cosmos.js"),lire("cosmos/horizons.js"),
 '({Cosmos,JOURS,local,pos,ciel,phase,placerTemps,avancerTemps,get t(){return t},v(x){logV=Math.log10(x)},get v0(){return vitesse()}})'
].join("\n");
const a=runInNewContext(code,ctx,{filename:'cosmos-source.js',displayErrors:false}),c=a.Cosmos;
const proche=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
assert.equal(c.instant(a.t).jd,1646679,"Ouverture H205, midi TT");
const jour=365.2422*86400, angle=x=>((x+540)%360+360)%360-180;
let max=0;
for(const debut of [0,.5,41.23,75.99]){
 a.placerTemps(debut);
 // Durées et vitesses binaires, douze accélérations distinctes, 3 600 000 pas au total.
 let ticks=0;
 for(let k=0;k<36;k++){
   const facteur=2**(k%12);
   a.v(facteur/16384);
   for(let j=0;j<25000;j++)a.avancerTemps(1/64);
   ticks+=25000*facteur;
   const attendu=(debut+ticks/1048576)%76;
   max=Math.max(max,Math.abs(a.t-attendu)*jour);
   proche(a.t,attendu,1e-12)
 }
}
console.log("Erreur maximale aux points de contrôle (s simulées)",max);
const lireEtat=()=>JSON.stringify([a.t,a.pos(a.t),a.local(a.t),c.instant(a.t),c.projeter({}),a.phase(a.t)]);
for(const t of [0,1.7,18.4,41.23,75.9]){
 a.placerTemps(t);const initial=lireEtat();
 for(let k=0;k<200;k++){a.placerTemps(75-k%73);a.avancerTemps(.125);a.placerTemps(t);assert.equal(lireEtat(),initial)}
 const mouvement=JSON.stringify([a.t,a.pos(t),a.local(t)]);
 const avant=c.instant(t),direction=JSON.stringify(c.projeter({}));
 for(const index of [1,2,0]){
   commandes["#cos-site"].onchange({target:{selectedIndex:index}});
   const apres=c.instant(a.t);
   proche(angle(apres.theta-avant.theta),apres.lon-avant.lon,1e-8);
   proche(angle((apres.local-avant.local)*360),apres.lon-avant.lon,1e-8);
   assert.equal(mouvement,JSON.stringify([a.t,a.pos(a.t),a.local(a.t)]));
   assert.equal(JSON.stringify(c.projeter({}))===direction,index===0);
   assert.equal(a.ciel(0).p,apres.local)
 }
 assert.equal(lireEtat(),initial)
}
let sid=0;
for(const d of a.JOURS){
 const i=c.instant((d.j+.5-1646664.5)/365.2422);
 sid=Math.max(sid,Math.abs(angle(i.theta-d.ts)))
}
console.log("Temps sidéral moyen vs apparent Horizons, max (°)",sid);
assert.ok(sid<.08);
console.log("OK · 1 000 retours et 15 changements de lieu");

// Parcours aller-retour du vrai tampon d'étoiles employé par le vertex shader.
const b=readFileSync(new URL('../src/etoiles.bin',import.meta.url));
assert.equal(b.length,2865*22);
Object.assign(ctx,{fetch:async()=>({ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}),sale:false,econome:false,lune:.5,R:{getPixelRatio:()=>1}});
const ciel=c.catalogue(ctx.THREE,false);
await new Promise(r=>setImmediate(r));
function astres(t){
 a.placerTemps(t);
 c.orienter(ciel,{planetes:c.projeter({}),nuit:1,astre:1,p:a.phase(t)});
 const {position,fin}=ciel.geometry.attributes,u=ciel.material.uniforms;
 return [5,6,25,102,1005,2869].map(k=>new ctx.THREE.Vector3().fromBufferAttribute(position,k)
  .lerp(new ctx.THREE.Vector3().fromBufferAttribute(fin,k),u.pas.value).normalize().applyMatrix3(u.cadre.value))
}
const origine=astres(0);
const sirius=ciel.geometry.attributes.position;
[.21604913,.93602184,-.27782347].forEach((v,i)=>proche(sirius.array[15+i],v,5.4e-5));
for(const n of [19,38,57]){
 const avant=astres(n-1e-12),apres=astres(n+1e-12);
 avant.forEach((v,i)=>assert.ok(v.distanceTo(apres[i])<1e-7))
}
assert.deepEqual(origine,astres(0));
for(const x of [0,.5,20,50,75]){
 const fixe=astres(x);
 for(const index of [1,2,0]){
   commandes["#cos-site"].onchange({target:{selectedIndex:index}});
   const local=astres(x);
   assert.equal(local[0].distanceTo(fixe[0])<1e-12,index===0)
 }
}
a.placerTemps(76-.1/365.2422);a.v(1/365.2422);a.avancerTemps(.2);
proche(a.t*365.2422,.1,1e-10);
const etat=lireEtat();a.placerTemps(.1/365.2422);
proche(c.instant(a.t).local,JSON.parse(etat)[3].local,1e-10);
for(const pas of [4,30,60,120]){
 a.placerTemps(0);a.v(1/365.2422);
 for(let i=0;i<365*pas;i++)a.avancerTemps(1/pas);
 proche(a.t,365/365.2422,1e-13)
}
console.log("OK · Sirius, tampons, transitions, retour 76 → 0, cadences 4–120 Hz");

// Une reprise rapide peut franchir un second événement distinct le même jour.
ctx.ANTI={};const historique={cosmos:{JOURS:a.JOURS,Ciel:{ecart:angle}}};
ctx.document.createElement=()=>({});
ctx.document.head={append:s=>{ctx.ANTI.cosmos=historique.cosmos;s.onload()}};
ctx.Option=class {};
commandes['#cos-date']={replaceChildren(){}};
ctx.pauser=x=>ctx.play=x;
ctx.AST={t_mercury:['mercury']};
runInNewContext('onglet="cosmos"; ACT.push({cle:"r5"}); X.astres={trueSun:"Soleil",mercury:"Mercure"}; X.cosmos.maximum="Maximum";X.cosmos.conjonction="Conjonction"',ctx);
commandes['#cos-details'].open=true;
commandes['#cos-details'].ontoggle({target:{open:true}});
commandes['#cos-phenomenes']={checked:true};
const jourTest=a.JOURS[8],e=(jourTest.j-1646664.5+jourTest.eclipse.heure/24)/365.2422;
a.v(1/365.2422);
function avancer(temps){
 const t=a.t;ctx.play=true;a.avancerTemps(temps);c.arreter(t,a.t);
}
a.placerTemps(e-.001/365.2422);
avancer(.02);assert.equal(a.t,e);assert.equal(ctx.play,false);
const v=a.v0;
avancer(.25);assert.ok(ctx.play&&a.t>e&&a.v0===v);
avancer(.5);assert.equal(ctx.play,false);assert.ok(a.t>e+.5/365.2422);
assert.equal(commandes['#cos-alerte'].textContent,'Conjonction · Mercure');
console.log('Deuxième pause distincte après',((a.t-e)*365.2422*24).toFixed(3),'heures TT');
avancer(.5);assert.ok(ctx.play&&a.v0===v);

// R1 : marqueur DE441 facultatif strictement sur les dix jours, sans déplacer les repères mécaniques.
const labo=runInNewContext('const R5={pos,get ecl(){return D.ecl}};\n'+lire('cosmos/labo.js')+'({Ciel})',ctx);
ctx.ANTI.cosmos={Ciel:labo.Ciel,JOURS:a.JOURS};
const lexTous=JSON.parse(lire('src/cosmos.json')),lex=lexTous.fr;
for(const lang of Object.keys(lexTous)){
 assert.deepEqual(Object.keys(lexTous[lang]).sort(),Object.keys(lex).sort(),'Clés cosmos.json manquantes pour '+lang);
}
Object.assign(ctx,{lex,nf:x=>Number(x).toFixed(1),wrap:angle});
runInNewContext(`Object.assign(X.cosmos,lex);
X.cadrans={saros:'Saros',eclipse:'Éclipse',phase:'Phase',L:'L',S:'S',LS:'LS',aucune:'aucune',retro:'rétro',signes:Array(12).fill('Bélier')};
Object.assign(AST,{t_venus:['venus'],t_mars:['mars'],t_jupiter:['jupiter'],t_saturn:['saturn']});
Object.assign(X.astres,{venus:'Vénus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturne',moon:'Lune'});`,ctx);
commandes['#cos-minute'].setAttribute=()=>{};
const ref=ciel.userData.ref;
assert.ok(ref&&ref.isPoints&&ref.visible===false);
// 12 mai 205 av. J.-C., Rhodes, Vénus : 19 h 15 TT (jour local -> masqué de jour) puis 21 h 20 TT (nuit -> visible à l'Ouest).
const tJour=(a.JOURS[0].j-1646664.5+19.25/24)/365.2422;
a.placerTemps(tJour);
commandes['#cos-site'].onchange({target:{selectedIndex:0}}); // Rhodes
commandes['#cos-axe'].onchange({target:{selectedIndex:2}}); // Ouest (270°)
commandes['#cos-corps'].onchange({target:{selectedIndex:1}}); // Vénus
commandes['#cos-repere'].checked=true;
c.lire();
assert.equal(commandes['#cos-champ'].textContent,lex.champ_jour);

const tMai=(a.JOURS[0].j-1646664.5+(21+20/60)/24)/365.2422;
a.placerTemps(tMai);
commandes['#cos-repere'].checked=false;
const mecSans=c.projeter({}).map(p=>p.toArray());
c.orienter(ciel,{planetes:c.projeter({}),nuit:1,astre:1,p:a.phase(tMai)});
assert.equal(ref.visible,false);
// Activer le marqueur DE441 sur un jour de référence : visible, distinct, mécanique inchangée.
commandes['#cos-repere'].checked=true;
c.orienter(ciel,{planetes:c.projeter({}),nuit:1,astre:1,p:a.phase(tMai)});
const mecAvec=c.projeter({}).map(p=>p.toArray());
assert.deepEqual(mecAvec,mecSans);
assert.equal(ref.visible,true);
const etatMai=labo.Ciel.etat(a.JOURS[0],21+20/60,'Rhodes',270).objets[3];
assert.ok(etatMai.alt>0);
const pRef=new ctx.THREE.Vector3().fromBufferAttribute(ref.geometry.attributes.position,0);
const al=etatMai.alt*Math.PI/180,da=(etatMai.az-270)*Math.PI/180;
proche(pRef.x,Math.cos(al)*Math.sin(da),1e-6);
proche(pRef.y,Math.sin(al),1e-6);
proche(pRef.z,-Math.cos(al)*Math.cos(da),1e-6);
// Vérifier le statut explicite dans le champ (Ouest) vs hors champ (Est).
c.lire();
assert.equal(commandes['#cos-legende'].hidden,false);
assert.equal(commandes['#cos-champ'].textContent,lex.champ_vu);
commandes['#cos-axe'].onchange({target:{selectedIndex:0}}); // Est (90°) -> Vénus à l'ouest est hors champ
c.lire();
assert.equal(commandes['#cos-champ'].textContent,lex.champ_hors);
// Sous l'horizon : marqueur caché et statut hors champ explicite (12 mai 205 à 2 h TT, Vénus couchée).
a.placerTemps((a.JOURS[0].j-1646664.5+2/24)/365.2422);
c.orienter(ciel,{planetes:c.projeter({}),nuit:1,astre:1,p:a.phase(a.t)});
assert.equal(ref.visible,false);
c.lire();
assert.equal(commandes['#cos-champ'].textContent,lex.champ_horizon);
// Hors des dix jours de référence : aucune position moderne inventée, marqueur et légende masqués.
a.placerTemps(10/365.2422);
c.orienter(ciel,{planetes:c.projeter({}),nuit:1,astre:1,p:0});
assert.equal(ref.visible,false);
c.lire();
assert.equal(commandes['#cos-legende'].hidden,true);
assert.equal(commandes['#cos-ecart'].textContent,lex.hors);
console.log('OK · R1 marqueur DE441 facultatif, 10 jours, repère baie, hors champ explicite');

// Le moteur ne doit jamais intégrer le climat à partir du nombre d’images.
a.placerTemps(52/365.2422);
const cibleSaison=JSON.stringify(a.ciel(0).saison);
for(const cadence of [4,30,60,120]){
 a.placerTemps(0);a.v(26/365.2422);
 for(let i=0;i<2*cadence;i++){a.avancerTemps(1/cadence);a.ciel(1/cadence)}
 proche(a.t,52/365.2422,1e-12);
 const s=a.ciel(0).saison;
 for(const [k,v] of Object.entries(JSON.parse(cibleSaison)))proche(s[k],v,1e-9);
 a.placerTemps(72);a.placerTemps(52/365.2422);
 assert.equal(JSON.stringify(a.ciel(0).saison),cibleSaison)
}
console.log("OK · saisons à 26 jours/s, 4–120 Hz et retours");

// Comparaison du moteur livré aux deux séries archivées. Aucun accès réseau.
ctx.reglages=()=>{};
const bilanSaros=JSON.parse(lire("etude-saros/resultats.json"));
for(const [index,an] of [205,178].entries()){
 commandes["#cos-epoque"].onchange({target:{selectedIndex:index}});
 const j0=[1646664.5,1656763.5][index];
 assert.equal(c.instant(a.t).jd,index?j0:1646679);
 const [soleil,lune]=[10,301].map(id=>lire("etude-saros/"+an+"-"+id+".txt").trim().split("\n").map(Number));
 const equinoxes=[];
 let somme=0,proches=0;
 a.placerTemps(0);a.v(1/365.2422);
 for(let d=0;d<=6585;d++){
   const i=c.instant(a.t),q=a.pos(a.t);
   proche(i.jd,j0+d,1e-8);
   const residu=angle(q.moon-q.b-lune[d]+soleil[d]);
   somme+=residu**2;
   if(Math.abs(residu)<=5)proches++;
   if(soleil[d]>soleil[d+1])equinoxes.push(d+(360-soleil[d])/(360+soleil[d+1]-soleil[d]));
   if(d<6585)a.avancerTemps(1)
 }
 assert.equal(equinoxes.length,18);
 const periode=(equinoxes.at(-1)-equinoxes[0])/17;
 proche(periode,365.2422,.0002);
 const attendu=bilanSaros[an+"-365.2422"];
 const rms=Math.sqrt(somme/6586);
 proche(rms,attendu.bilan.phase.rms,1e-5);
 proche(100*proches/6586,attendu.bilan.phase.pct5,1e-5);
 a.avancerTemps(.32);
 const fin=x=>x[6585]+.32*angle(x[6586]-x[6585]),q=a.pos(a.t);
 proche(angle(q.moon-q.b-fin(lune)+fin(soleil)),attendu.arrivee.phase,1e-5);
 console.log("OK · H"+an,{periode,rms,proches});
}
