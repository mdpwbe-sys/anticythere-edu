// node essais/matieres.mjs avant|apres. Captures fixes et cadence pendant l'animation.
import {ouvrir,servir,dors} from './nav.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const root=process.argv[3]||new URL('../docs',import.meta.url).pathname,dir=new URL('./sortie/',import.meta.url).pathname+process.argv[2]
mkdirSync(dir,{recursive:true})
const S=await servir(root),b=await ouvrir(),mesures=[]
try{
 for(const [nom,l,h,dpr] of [['bureau',1440,900,1],['iphone',393,852,3]]){
  const p=await b.page({l,h,dpr,mobile:dpr>1})
  await p.aller(S.url+'/fr/');await p.attendre("document.readyState==='complete'")
  const debut=Date.now();await p.js("location.hash='explorer'")
  await p.attendre("window.images>3&&window.essai?.vueC")
  const pret=Date.now()-debut
  for(const mode of ['auto','eco','haute','auto']){
   await p.js(`profiler('${mode}');viser(true);essai.pauser(true);lumiere="jour";sale=true`)
   await dors(2000)
   const m=await p.js(`new Promise(resolve=>{const a=images,t=performance.now();setTimeout(()=>resolve({fps:+((images-a)*1000/(performance.now()-t)).toFixed(1),textures:R.info.memory.textures,octets:performance.getEntriesByType("resource").filter(e=>e.name.includes("/matieres/")).reduce((s,e)=>s+e.encodedBodySize,0),largeur:R.domElement.width,econome}),3000)})`)
   mesures.push({nom,mode,pret,...m});console.log(mesures.at(-1))
   if(mode==='haute'){
    await p.js("essai.pauser(false);essai.t=0;SON.basculer(false)")
    for(const [vue,params] of Object.entries({face:[0,.015,895,0,-12,15],table:[-.27,.58,735,360,-125,100],baie:[-.18,.02,1220,605,685,-1960],bronze:[.15,.22,455,0,-14,24]})){
     if(vue==='bronze')await p.js("document.querySelector('[data-v=mecanisme]').click()")
     await p.js(`Object.assign(cible,{az:${params[0]},el:${params[1]},d:${params[2]},x:${params[3]},y:${params[4]},z:${params[5]},f:32});Object.assign(C,cible);sale=true`)
     await dors(600);await p.photo(dir+'/'+nom+'-'+vue+'.png')
    }
    await p.js("document.querySelector('[data-v=complete]').click()")
   }
  }
  console.log(p.echecs,p.erreurs.slice(0,2));if(p.echecs.length||p.erreurs.length)process.exitCode=1
  await p.fermer();await dors(4000)
 }
}finally{writeFileSync(dir+'/mesures.json',JSON.stringify(mesures,null,2));await b.fermer();S.fermer()}
