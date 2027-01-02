import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
const lire=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const {Ciel:C,JOURS:J,R5:R}=runInNewContext(['r5.js','horizons.js','labo.js'].map(lire).join('\n')+'\n;({Ciel,JOURS,R5})');
const ref=JSON.parse(lire('verification.json')),cat=JSON.parse(lire('catalogue.json'));
import {createHash} from 'node:crypto';
for(const entree of lire('../src/modeles.sha256').trim().split('\n')){
 const [sha,f]=entree.split(/\s+/);
 assert.equal(createHash('sha256').update(lire('../docs/modeles/'+f)).digest('hex'),sha)
}
const s=lire('../docs/modeles/r5.js'),D=JSON.parse(s.slice(s.indexOf(',')+1,s.lastIndexOf(',"')));
const loi=Math.max(...D.temoin.flatMap(([t,A])=>Object.keys(A).map(k=>2*Math.abs(Math.sin((R.local(t)[k]-A[k])/2)))));
assert.ok(loi<1e-12);
assert.equal(JSON.stringify([0,.5,1.7,18.4,41.23,75.9].map(R.pos)),JSON.stringify(JSON.parse(lire('../essais/reference-cinematique.json')).r5.pos));
console.log('6 SHA, 6 positions, écart local',loi);
assert.equal(C.jj(0,1,1)-C.jj(-1,12,31),1);
assert.equal(C.jj(-204,5,12),1646678.5);
assert.equal(C.machine(C.origines[0]+365*76),null);
assert.equal(C.machine(J[0].j,1),null);
assert.equal(C.interpoler(J[0],24.01),null);
assert.equal(C.ecart(1-359),2);
assert.ok(C.fenetre({az:270,alt:20},270));
for(const [az,alt] of [[90,20],[270,0],[270,1],[270,60],[304,20]])assert.equal(C.fenetre({az,alt},270),null);
let max=[0,0,0,0,0],maxTopo=0;
for(const [i,d] of J.entries()){
 const m=C.horizon(d,12,'Rhodes',d.lignes[6][1]);
 maxTopo=Math.max(maxTopo,C.separation(m,ref[i]));
 for(let u=0;u<12;u++)for(const [k,L] of C.interpoler(d,2*u+1).entries())for(let v=0;v<5;v++)
   max[v]=Math.max(max[v],Math.abs(C.ecart(L[v]-ref[i].lignes[u][k][v])));
 const h=d.eclipse?.heure??12;
 for(const origine of (i>=8?[0,1]:[0])){
   const a=C.etat(d,h,'Rhodes',270,origine);
   assert.ok(Math.abs(a.r.phase-R.elongation(a.r.t)*360)<1e-10);
   console.log(d.date,origine,h.toFixed(3),'case',a.r.cellule,'R5, JPL, Δmoyen−vrai, résidus',
     [a.r.phase,a.phase,C.ecart(a.r.q.b-a.r.q.t_trueSun),...a.objets.map(o=>o.residu)].map(n=>n.toFixed(2)).join(' '))
 }
}
console.log('Interpolation et contrôle topo',max,maxTopo);
assert.ok(max.every((n,i)=>n<[.00026,.00025,.00068,.0016,.000001][i])&&maxTopo<.0001);
for(const i of [0,1]){
 const pred=Array.from({length:223},(_,j)=>j+1).filter(n=>R.ecl[n]?.includes(i?'Lune':'Soleil'));
 const reel=cat.filter(e=>e.cellule!==null&&e.astre===i).map(e=>e.cellule);
 const commun=pred.filter(n=>reel.includes(n));
 assert.deepEqual([pred.length,reel.length,commun.length],i?[38,42,37]:[28,41,28]);
 console.log(i,'R5 seule',pred.filter(n=>!reel.includes(n)),'NASA seule',reel.filter(n=>!pred.includes(n)))
}
assert.ok(!C.eclipse(J[2],'Rhodes').visible&&C.eclipse(J[7],'Rhodes').visible);
assert.ok(C.bilan(J[8],'Rhodes').incertain&&!C.bilan(J[8],'Athènes').visible);
assert.equal(C.machine(J[5].j+J[5].eclipse.heure/24).cellule,9);
assert.equal(J[5].eclipse.cellule,8);
const a=C.agenda(J[0],'Rhodes',270),t=C.horloge();
assert.equal(a[0].k,3);
assert.equal(C.agenda(J[3],'Rhodes',90).filter(x=>x.type.startsWith('Même')).length,2);
t.vitesse=2;t.actif=true;t.placer(21);t.jouer();t.avancer(1,a);
assert.ok(!t.lecture&&t.alerte===a[0]);t.jouer();t.avancer(.25,a);
assert.ok(t.lecture&&!t.alerte&&t.h===a[0].h+.5);
t.placer(22);assert.ok(!t.lecture&&!t.alerte);t.jouer();
for(let i=0;i<5;i++)t.avancer(.25,a);
assert.ok(t.h===24&&!t.lecture);
// Contre-recette 08. Décalages expérimentaux réservés au test.
for(const i of [0,1]){
 const evenements=cat.filter(e=>e.cellule!==null&&e.astre===i);
 const present=(e,n)=>R.ecl[e.cellule-n]?.includes(i?'Lune':'Soleil');
 const accords=[-2,-1,0,1,2].map(n=>evenements.filter(e=>present(e,n)).length);
 assert.deepEqual(accords,i?[0,0,37,5,0]:[0,1,28,2,0]);
 if(i){
   const penombre=evenements.filter(e=>e.type.startsWith('N'));
   assert.deepEqual([penombre.length,penombre.filter(e=>present(e,0)).length],[15,10]);
   assert.deepEqual(evenements.filter(e=>!present(e,0)).map(e=>e.cellule),[38,91,126,173,179]);
   assert.ok(R.ecl[125].includes('Lune')&&!evenements.some(e=>e.cellule===125))
 }
}
assert.ok(!C.eclipse(J[8],'Rhodes',660).visible);
assert.ok(C.eclipse(J[8],'Athènes',-990).visible);
console.log('OK');
