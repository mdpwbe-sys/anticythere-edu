// Exécution hors ligne. Aucun état de l'atelier n'est modifié.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const lire = nom => readFileSync(new URL(nom,import.meta.url),'utf8')
const {R5,Ciel,JOURS}=runInNewContext(['r5','labo','horizons'].map(n=>lire('../cosmos/'+n+'.js')).join('\n')+'\n;({R5,Ciel,JOURS})')
const wrap=x=>((x+180)%360+360)%360-180
const moyenne=a=>a.reduce((s,x)=>s+x,0)/a.length
const rms=a=>Math.sqrt(moyenne(a.map(x=>x*x)))
function stats(a){
  // Pas de franchissement de la coupure dans les séries analysées
  assert.ok(Math.max(...a)-Math.min(...a)<180)
  return {min:Math.min(...a),max:Math.max(...a),moyenne:moyenne(a),rms:rms(a),
    debut:moyenne(a.slice(0,365)),fin:moyenne(a.slice(-365)),
    pct5:100*moyenne(a.map(x=>Number(Math.abs(x)<=5)))}
}
const resultats={}
for(const [i,an] of [205,178].entries()){
  const origine=Ciel.origines[i]
  assert.equal(origine,[1646664.5,1656763.5][i])
  const [soleil,lune]=[10,301].map(id=>lire(an+'-'+id+'.txt').trim().split('\n').map(Number))
  for(const a of [soleil,lune])assert.ok(a.length===6587&&a.every(x=>x>=0&&x<360))
  const temoins=JOURS.filter(j=>j.j>=origine&&j.j<=origine+6586)
  assert.ok(temoins.length)
  for(const j of temoins)for(const [k,a] of [soleil,lune].entries())
    assert.ok(Math.abs(wrap(a[j.j-origine]-j.lignes[0][k][0]))<0.00001)
  for(const [annee,origineR5] of [[365,origine],[365.2422,origine],...(i?[[365,Ciel.origines[0]]]:[])]){
    function mesure(d){
      const k=Math.floor(d)
      const lon=a=>a[k]+(d-k)*wrap(a[k+1]-a[k])
      const s=lon(soleil),m=lon(lune),q=R5.pos((origine-origineR5+d)/annee)
      const vrai=wrap(q.t_trueSun-s),moyen=wrap(q.b-s),lunaire=wrap(q.moon-m)
      const phase=wrap(q.moon-q.b-(m-s))
      assert.ok(Math.abs(wrap(phase-lunaire+moyen))<1e-8)
      assert.ok(Math.abs(wrap(phase-(q.moon+30-(q.b+30)-(m-s))))<1e-8)
      return {vrai,moyen,lunaire,phase,phaseVraie:wrap(lunaire-vrai),secteur:wrap(vrai+30)}
    }
    const jours=Array.from({length:6586},(_,d)=>mesure(d))
    const bilan=Object.fromEntries(Object.keys(jours[0]).map(k=>[k,stats(jours.map(j=>j[k]))]))
    resultats[an+"-"+annee+(origineR5===origine?"":"-continu")]={temoins:temoins.length,sarosR5:223*19*annee/235,
      depart:jours[0],arrivee:mesure(6585.32),bilan}
  }
}
console.log(JSON.stringify(resultats,(_,x)=>typeof x==='number'?+x.toFixed(5):x,2))
