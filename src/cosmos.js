// Un seul temps : t du moteur. Jour julien TT depuis le 28 avril -204 (hypothèse H205).
const Cosmos=(()=>{
 const sites=Object.fromEntries(Object.entries(Saisons.profils).map(([k,p])=>[k,[p.lat,p.lon]]));
 const cles=["t_mercury","t_venus","t_mars","t_jupiter","t_saturn"];
 const base=1646664.5,origines=[base,1656763.5];
 let hypothese=0,origine=base;
 const app=new URL(".",document.currentScript.src),version=new URL(document.currentScript.src).search;
 const ressource=f=>new URL(f+version,app).href;
 let lieu="Rhodes",axe=180,selection=1,chargement,jourBilan=null,bilan=null;
 // Interpolation séculaire locale de TDB−UT des échantillons Horizons, incertitude historique bien supérieure.
 function instant(x){
   const jours=(origine-base)+x*AN,[lat,lon]=sites[lieu],delta=12868.3-.03455*jours;
   const ut=jours-delta/86400,local=mod(ut+lon/360,1);
   // Temps sidéral moyen Greenwich à l'origine TT (ERFA gmst06), puis rotation sidérale.
   const theta=mod(158.53965421+360.98564736629*(ut+12868.3/86400)+lon,360);
   return {lieu,jours,jd:base+jours,local,lat,lon,theta,delta}
 }
 const mat=new THREE.Matrix3,vecteurs=cles.map(()=>new THREE.Vector3);
 function cadre(i){
   const s=Math.sin(i.theta/DEG),c=Math.cos(i.theta/DEG),u=Math.sin(i.lat/DEG),v=Math.cos(i.lat/DEG);
   const a=Math.sin(axe/DEG),b=Math.cos(axe/DEG);
   return mat.set(-b*s+a*u*c,b*c+a*u*s,-a*v, v*c,v*s,u, a*s+b*u*c,-a*c+b*u*s,-b*v)
 }
 function projeter(){
   const q=pos(t),i=instant(t),ob=(23.716-.013*i.jours/36525)/DEG;
   cadre(i);
   for(let n=0;n<5;n++){
     const l=q[cles[n]]/DEG,s=Math.sin(l);
     // Graduation de l'écliptique, aucune latitude ni distance planétaire postulée.
     vecteurs[n].set(Math.cos(l),s*Math.cos(ob),s*Math.sin(ob)).applyMatrix3(mat)
   }
   return vecteurs
 }
 function catalogue(T){
   const g=new T.BufferGeometry,uni={cadre:{value:new T.Matrix3},pas:{value:0},eclat:{value:0},pixel:{value:1},choix:{value:-1},lune:{value:new T.Vector2},luneEclat:{value:0}};
   const m=new T.ShaderMaterial({uniforms:uni,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    attribute vec3 fin,donnee;
    uniform mat3 cadre;
    uniform float pas,eclat,pixel,choix,luneEclat;
    uniform vec2 lune;
    varying vec3 couleur;
    varying float anneau,vHalo;
    void main(){
      bool planete=donnee.z>=0.;
      vec3 d=planete?position:normalize(cadre*mix(position,fin,pas));
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
      gl_Position=vec4(p.xy,p.w*.9999985,p.w);
      float mag=donnee.x;
      float v=clamp((5.9-mag)/6.5,0.,1.);
      // Extinction atmosphérique naturelle à l'horizon + occultation par le disque lunaire
      float hor=smoothstep(.005,.09,d.y);
      float air=1./(max(d.y,.015)+.065);
      float lisse=hor*exp(-.11*air);
      if(d.z<-.1)lisse*=smoothstep(.028,.033,length(d.xy/-d.z-lune));
      // Voile lunaire : la pleine Lune efface les magnitudes faibles tout en laissant les constellations nettes
      float voile=planete?1.:(1.-smoothstep(3.5-1.3*luneEclat,6.1-1.7*luneEclat,mag)*luneEclat*.78);
      // Indice de couleur B-V (catalogue HYG 4.1) : bleu O/B -> blanc A -> crème G -> ambre K/M
      float bv=clamp((donnee.y+.35)/2.15,0.,1.);
      vec3 cFroid=mix(vec3(.66,.80,1.),vec3(.96,.98,1.),smoothstep(0.,.22,bv));
      vec3 cChaud=mix(vec3(1.,.94,.82),vec3(1.,.66,.38),smoothstep(.45,1.,bv));
      vec3 teinte=mix(cFroid,cChaud,smoothstep(.18,.58,bv));
      // Loi perceptuelle calibrée sur les magnitudes HYG (dynamique de Sirius à mag 5,8 sans gonfler les faibles)
      float flux=planete?1.45:exp2(-.72*(mag-.5));
      couleur=teinte*lisse*voile*eclat*(planete?4.2:min(8.5,flux*6.8));
      vHalo=planete?.26:smoothstep(2.8,-.8,mag)*.28;
      anneau=planete&&abs(donnee.z-choix)<.1?lisse*eclat:0.;
      gl_PointSize=pixel*(anneau>0.?24.:planete?9.:2.15+4.8*pow(v,1.35));
    }`,
    fragmentShader:`
    varying vec3 couleur;
    varying float anneau,vHalo;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      float d=anneau>0.?3.*r:r;
      float core=exp(-4.8*d*d);
      float halo=vHalo*exp(-1.55*d*d);
      vec3 pic=mix(couleur,vec3(max(couleur.r,max(couleur.g,couleur.b))),core*.42);
      gl_FragColor=vec4(pic*core+couleur*halo+anneau*vec3(1.,.74,.35)*(1.-smoothstep(.025,.11,abs(r-.76))),1.);
    }`});
   const ciel=new T.Points(g,m);ciel.frustumCulled=false;ciel.renderOrder=5;ciel.visible=false;
   const rg=new T.BufferGeometry;rg.setAttribute("position",new T.BufferAttribute(new Float32Array(3),3));
   const rm=new T.ShaderMaterial({uniforms:{eclat:{value:0},pixel:{value:1}},transparent:true,depthTest:true,depthWrite:false,
    vertexShader:`
    uniform float pixel;
    void main(){
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=vec4(p.xy,p.w*.9999984,p.w);
      gl_PointSize=pixel*28.;
    }`,
    fragmentShader:`
    uniform float eclat;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float d=abs(q.x)+abs(q.y);
      float losange=1.-smoothstep(.045,.13,abs(d-.76));
      float croix=(1.-smoothstep(.03,.085,min(abs(q.x),abs(q.y))))*step(.24,max(abs(q.x),abs(q.y)))*step(max(abs(q.x),abs(q.y)),.52);
      float centre=1.-smoothstep(.07,.15,length(q));
      float a=clamp(max(max(losange,croix),centre*.85),0.,1.)*eclat;
      if(a<.01)discard;
      gl_FragColor=vec4(.34,.92,1.,a);
    }`});
   const ref=new T.Points(rg,rm);ref.frustumCulled=false;ref.renderOrder=5;ref.visible=false;
   ciel.add(ref);ciel.userData.ref=ref;
   const nb=2865,taille=nb+5;
   for(const k of ["position","fin","donnee"])g.setAttribute(k,new T.BufferAttribute(new Float32Array(taille*3),3));
   const a=g.attributes;
   for(let k=0;k<5;k++)a.donnee.setXYZ(k,0,[.8,.65,1.9,.85,1.1][k],k);
   g.setDrawRange(0,5);
   fetch(ressource("etoiles.bin")).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status))).then(b=>{
     if(b.byteLength!==22*nb)throw Error("HYG");
     const d=new DataView(b);
     for(let k=0;k<nb;k++)a.donnee.setXYZ(k+5,d.getUint8(22*k+20)*8/255-2,d.getUint8(22*k+21)*3/255-.5,-1);
     a.donnee.needsUpdate=true;ciel.userData.table=d;sale=true
   }).catch(()=>{ciel.userData.erreur=true;console.warn("HYG · "+ui("reessayer"))});
   return ciel
 }
 function orienter(ciel,j){
   const u=ciel.material.uniforms,g=ciel.geometry,a=g.attributes,d=ciel.userData.table;
   // Les cinq échantillons HYG sont espacés de 19 × 365 jours TT.
   // Prolongement linéaire du dernier segment pour la fin de H178.
   const pas=instant(t).jours/(19*365),segment=Math.min(3,Math.floor(pas));
   const nouveau=d&&ciel.userData.segment!==segment;
   if(nouveau){
     ciel.userData.segment=segment;
     for(let k=0;k<2865;k++)for(let n=0;n<2;n++){
       const i=22*k+4*(segment+n),ra=d.getUint16(i,true)*TAU/65535,dec=(d.getUint16(i+2,true)/65535-.5)*Math.PI;
       (n?a.fin:a.position).setXYZ(k+5,Math.cos(ra)*Math.cos(dec),Math.sin(ra)*Math.cos(dec),Math.sin(dec))
     }
     a.fin.needsUpdate=true
   }
   g.setDrawRange(0,d?(econome?1105:2870):5);
   for(let k=0;k<5;k++){const v=j.planetes[k];a.position.setXYZ(k,v.x,v.y,v.z)}
   a.position.clearUpdateRanges();
   if(!nouveau)a.position.addUpdateRange(0,15);
   a.position.needsUpdate=true;
   u.cadre.value.copy(mat);u.pas.value=pas-segment;u.pixel.value=Math.min(2,R.getPixelRatio());
   u.eclat.value=j.nuit*j.astre;u.choix.value=ouvert()?selection:-1;
   const am=(j.p-.25-lune)*TAU;
   u.lune.value.set(-1.5*Math.cos(am)/4.4,(-.12+.56*Math.sin(am))/4.4);
   const ref=ciel.userData.ref;
   if(ref){
     const r=$("#cos-repere").checked?reference(instant(t)):null;
     const ok=!!(r&&r.d&&r.o.alt>0);
     ref.visible=ok;
     if(ok){
       ref.geometry.attributes.position.setXYZ(0,r.dir.x,r.dir.y,r.dir.z);
       ref.geometry.attributes.position.needsUpdate=true;
       ref.material.uniforms.pixel.value=u.pixel.value;
       ref.material.uniforms.eclat.value=Math.max(.65,j.nuit)*j.astre*Math.max(.55,lisse(0,.04,r.dir.y))
     }
   }
 }
 const ouvert=()=>onglet==="cosmos"&&!visite&&ACT.length===1;
 const suivi=k=>ouvert()&&k===cles[selection];
 // Direction moderne DE441 dans le repère de la baie, strictement sur les dix jours de référence.
 function reference(i){
   const cosmos=window.ANTI?.cosmos;
   if(!ouvert()||ACT[0]?.cle!=="r5"||!$("#cos-details").open||!cosmos)return null;
   const {Ciel,JOURS}=cosmos,d=JOURS.find(d=>i.jd>=d.j&&i.jd<d.j+1);
   if(!d)return {d:null};
   const e=Ciel.etat(d,(i.jd-d.j)*24,lieu,axe,hypothese,0,AN),o=e.objets[selection+2];
   const al=o.alt/DEG,da=(o.az-axe)/DEG,ca=Math.cos(al);
   return {d,e,o,dir:new THREE.Vector3(ca*Math.sin(da),Math.sin(al),-ca*Math.cos(da))}
 }
 function visibleDansBaie(dir){
   if(dir.y<=0||dir.z>=0)return false;
   if(typeof cam==="undefined"||typeof ant==="undefined"||!ant?.racine)return null;
   const v=new THREE.Vector3(),orig=cam.position;
   if(dir.dot(cam.getWorldDirection(v))<=0)return false;
   v.copy(orig).addScaledVector(dir,4000).project(cam);
   const z=typeof LIBRE!=="undefined"?LIBRE:{x:0,y:0,w:innerWidth,h:innerHeight};
   const px=(1+v.x)*innerWidth/2,py=(1-v.y)*innerHeight/2;
   if(px<z.x||px>z.x+z.w||py<z.y||py>z.y+z.h)return false;
   const r=new THREE.Raycaster(orig,dir);
   const obstacles=ACT[0]?ACT[0].M.filter(m=>m.visible):[];
   ant.racine.traverseVisible(o=>{if(o.isMesh&&(!o.userData.dehors||o.renderOrder===2||o.renderOrder===3))obstacles.push(o)});
   return !r.intersectObjects(obstacles,false).length
 }
 const signal=n=>X.cadrans[({Lune:"L",Soleil:"S","Lune et Soleil":"LS"})[D.ecl[n]]||"aucune"];
 const caseDe=x=>Math.floor(mod(x*235/19,223))+1;
 const hh=p=>[Math.floor(Math.round(p*1440)/60)%24,Math.round(p*1440)%60].map(n=>String(n).padStart(2,"0")).join(":");
 function date(jd){
   const z=Math.floor(jd+.5)+32082,c=Math.floor((4*z+3)/1461),e=z-Math.floor(1461*c/4),m=Math.floor((5*e+2)/153);
   return [e-Math.floor((153*m+2)/5)+1,m+3-12*Math.floor(m/10),1-(c-4800+Math.floor(m/10))].join("/")+" "+X.cosmos.avant
 }
 const dateLocale=i=>date(i.jd-i.delta/86400+i.lon/360+.5/1440);
 function prochain(x){
   const n=Math.floor(x*235/19);
   for(let k=n+1;k<=n+223;k++)if(D.ecl[k%223+1])return (k+1e-8)*19/235;
   return Infinity
 }
 const effacer=()=>{$("#cos-alerte").textContent=""};
 function placer(x){
   if(!(x>=0&&x<CYCLE))return;
   placerTemps(x);glisse=0;pauser(false);effacer();reglages();lire()
 }
 // Congeler uniquement les événements géocentriques, indépendants du site et de la caméra.
 let evenements=[];
 function preparer(){
   const {Ciel,JOURS}=ANTI.cosmos;
   evenements=JOURS.flatMap(d=>{
     const h=d.eclipse?.heure;
     const liste=h==null?[]:[{t:(d.j-origine+h/24)/AN,astre:d.eclipse.astre}];
     for(let i=0;i<12;i++)for(let k=2;k<7;k++){
       const ecart=l=>Ciel.ecart(l[1][0]-l[k][0]);
       const a=ecart(d.lignes[i]),b=ecart(d.lignes[i+1]);
       if(a<0&&b>=0&&b-a<10)liste.push({t:(d.j-origine+(i-a/(b-a))/12)/AN,planete:k-2})
     }
     return liste
   }).sort((a,b)=>a.t-b.t)
 }
 function arreter(a,b){
   if(!ouvert()||b<=a)return;
   const n=$("#cos-pause").checked?prochain(a):Infinity;
   if(ACT[0].cle==="r5"&&$("#cos-details").open&&$("#cos-phenomenes").checked){
     const e=evenements.find(e=>e.t>a&&e.t<=b&&e.t<=n);
     if(e){
       placerTemps(e.t);pauser(false);
       if(e.planete!=null){selection=e.planete;$("#cos-corps").selectedIndex=selection}
       $("#cos-alerte").textContent=e.planete!=null?X.cosmos.conjonction+" · "+X.astres[AST[cles[selection]][0]]:X.cosmos.maximum+" · "+X.astres[e.astre?"moon":"trueSun"];
       return
     }
   }
   if(n<=b&&n>a){placerTemps(n);pauser(false);$("#cos-alerte").textContent=X.cadrans.eclipse+" · "+signal(caseDe(n))}
 }
 const options=(s,items,k)=>{s.replaceChildren(...items.map((n,i)=>new Option(n,i)));s.selectedIndex=k};
 function traduire(){
   const w=X.cosmos;
   $("#cos-mode").textContent=w.mode;
   $("#cos-epoque").setAttribute("aria-label",w.hypothese);
   options($("#cos-epoque"),[w.hypothese+" H205 · "+date(base+14.5)+" · 12:00 TT",w.hypothese+" H178 · "+date(origines[1])+" · 00:00 TT"],hypothese);
   $("#cos-baie").textContent=w.baie;
   $("#cos-corps").setAttribute("aria-label",w.planete);
   options($("#cos-corps"),cles.map(k=>X.astres[AST[k][0]]),selection);
   $("#cos-minute").setAttribute("aria-label",w.local);
   $("#cos-suivant").textContent=w.prochain;
   $("#cos-pause + span").textContent=w.pause;
   $("#cos-details summary").textContent=w.ref;
   $("#cos-origine").textContent=w.origine;
   $("#cos-stat").textContent="H205 · "+w.stat;
   $("#cos-repere + span").textContent=w.repere;
   $("#cos-phenomenes + span").textContent=w.phenomenes;
   $("#cos-legende").innerHTML=`<li><i class="cos-mec" aria-hidden="true"></i>${w.leg_r5}</li><li><i class="cos-ref" aria-hidden="true"></i>${w.leg_ref}</li>`;
   $("#cos-site").setAttribute("aria-label",w.site);
   options($("#cos-site"),w.lieux,Object.keys(sites).indexOf(lieu));
   $("#cos-axe").setAttribute("aria-label",w.axe);
   options($("#cos-axe"),w.axes,axe/90-1);
   $("#cos-date").setAttribute("aria-label",w.ref);
   dates();effacer()
 }
 function dates(){
   const j=ANTI.cosmos?.JOURS||[];
   options($("#cos-date"),[X.cosmos.dates,...j.map(d=>date(d.j)+(d.eclipse?" ◐":""))],0);
   j.forEach((d,k)=>{if($("#cos-date").options)$("#cos-date").options[k+1].disabled=d.j<origine})
 }
 function charger(){
   if(chargement||ANTI.cosmos)return;
   const s=document.createElement("script");chargement=true;s.src=ressource("cosmos.js");
   s.onload=()=>{preparer();dates();sale=true};
   s.onerror=()=>{chargement=false;$("#cos-ecart").textContent=ui("reessayer")};
   document.head.append(s)
 }
 function panneau(){
   effacer();sale=true;
   if(onglet!=="cosmos"){$("#cos-pause").checked=$("#cos-phenomenes").checked=$("#cos-repere").checked=false;$("#cos-legende").hidden=true;$("#cos-champ").textContent=""}
   else if(ACT.length)lire()
 }
 function lire(){
   const w=X.cosmos,i=instant(t),n=caseDe(t),q=pos(t),k=cles[selection];
   const angle=v=>nf(v)+"°";
   $("#cos-position").textContent=X.astres[AST[k][0]]+" · "+angle(q[k])+" · "+X.cadrans.signes[Math.floor(q[k]/30)]+(wrap(pos(t+.002)[k]-q[k])<0?" · "+X.cadrans.retro:"");
   $("#cos-jour span").textContent=dateLocale(i)+" · "+hh(i.local)+" "+w.local;
   const annee=Saisons.calcul(i);
   $("#cos-climat").textContent=w.duree+" "+nf(annee.duree)+" h · "+w.climat+" ≈ "+Math.round(annee.temperature)+" °C";
   $("#cos-minute").value=Math.min(1439,Math.round(i.local*1440));
   $("#cos-minute").setAttribute("aria-valuetext",hh(i.local));
   $("#cos-saros").textContent=X.cadrans.saros+" · "+n+"/223 · "+X.cadrans.eclipse+" · "+signal(n);
   $("#cos-baie").disabled=ACT.length!==1;
   $("#cos-suivant").disabled=prochain(t)>=CYCLE||ACT.length!==1;
   $("#cos-pause").disabled=ACT.length!==1;
   $("#cos-details").hidden=ACT.length!==1||ACT[0].cle!=="r5";
   const r=reference(i);
   if(!r){$("#cos-legende").hidden=true;$("#cos-champ").textContent="";return}
   const {Ciel,JOURS}=window.ANTI.cosmos,{d}=r;
   $("#cos-date").selectedIndex=JOURS.indexOf(d)+1;
   $("#cos-local").textContent="";
   if(!d){$("#cos-ecart").textContent=w.hors;$("#cos-legende").hidden=true;$("#cos-champ").textContent="";return}
   const {e,o,dir}=r;
   const signe=v=>(v>0?"+":"")+angle(v);
   $("#cos-ecart").innerHTML=`<dl class="cos-fiche"><dt>${w.heure_tt}</dt><dd>${hh(i.jd-d.j)}</dd><dt>${w.pos_ref}</dt><dd>${angle(e.lignes[selection+2][0])}</dd><dt>${w.ecart_r5}</dt><dd>${signe(o.residu)}</dd><dt>${w.hauteur}</dt><dd>${angle(o.alt)}</dd><dt>${w.azimut}</dt><dd>${angle(o.az)}</dd><dt>${w.phase_comp}</dt><dd>${angle(e.r.phase)} / ${angle(e.phase)}</dd></dl>`;
   const actif=$("#cos-repere").checked;
   $("#cos-legende").hidden=!actif;
   if(!actif)$("#cos-champ").textContent="";
   else if(o.alt<=0)$("#cos-champ").textContent=w.champ_horizon;
   else if(typeof deco!=="undefined"&&!deco)$("#cos-champ").textContent=w.champ_decor;
   else{
     const c=typeof ciel==="function"?ciel(0):{nuit:1,astre:1};
     if(c.nuit<=.002||c.astre<=.01)$("#cos-champ").textContent=w.champ_jour;
     else{const v=visibleDansBaie(dir);$("#cos-champ").textContent=(v===null?!!o.xy:v)?w.champ_vu:w.champ_hors}
   }
   if(!d.eclipse)return;
   if(jourBilan!==d){bilan=Ciel.bilan(d,lieu);jourBilan=d}
   const a=d.eclipse;
   const verdict=bilan.incertain?w.incertain:a.astre?w.hauteur+" "+angle(bilan.alt):bilan.visible?w.oui:w.non;
   $("#cos-local").innerHTML=`<dl class="cos-fiche"><dt>${w.maximum}</dt><dd>${X.astres[a.astre?"moon":"trueSun"]} · ${hh(a.heure/24)} TT</dd><dt>${w.scenarios}</dt><dd class="${verdict.length>22?"cos-plein":""}">${verdict}</dd>${a.cellule?`<dt>${X.cadrans.saros}</dt><dd>${a.cellule} · ${signal(a.cellule)}</dd>`:""}</dl>`
 }
 function pointer(ev){
   if(!deco||visite||ACT.length!==1||lumiere==="jour"||moyenne>.9||ciel(0).nuit<.15)return false;
   const v=new THREE.Vector3(),orig=cam.position;
   let distance=15,index=-1;
   for(const [k,d] of vecteurs.entries()){
     if(d.y<=0||d.z>=0||d.dot(cam.getWorldDirection(v))<0)continue;
     v.copy(orig).addScaledVector(d,4000).project(cam);
     const r=Math.hypot((1+v.x)*innerWidth/2-ev.clientX,(1-v.y)*innerHeight/2-ev.clientY);
     if(r<distance){index=k;distance=r}
   }
   if(index<0)return false;
   const r=new THREE.Raycaster(orig,vecteurs[index]);
   const obstacles=ACT[0].M.filter(m=>m.visible);
   ant.racine.traverseVisible(o=>{if(o.isMesh&&(!o.userData.dehors||o.renderOrder===2||o.renderOrder===3))obstacles.push(o)});
   if(r.intersectObjects(obstacles,false).length)return false;
   selection=index;$("#cos-corps").selectedIndex=index;
   if(!ouvert())tiroir("cosmos");
   sale=true;return true
 }
 // Deux raccourcis de cadrage dans la scène courante. Aucun déplacement lors des événements.
 $("#cos-baie").onclick=()=>{
   if(!ouvert())return;
   if(!deco)$("#antique").click();
   if(!deco)return;
   const e=ACT[0].e;
   avantFiltre=null;
   const f=2*DEG*Math.atan(Math.max(.50*innerHeight/LIBRE.h,.51*innerHeight/LIBRE.w));
   Object.assign(cible,{az:0,el:-.36,x:0,y:ant.racine.position.y+800*e,z:-2100*e,d:1010*e,f:Math.min(115,f)});
   if(calme)Object.assign(C,cible);sale=true
 };
 $("#cos-face").onclick=()=>vue("avant");
 $("#cos-corps").onchange=e=>{selection=e.target.selectedIndex;sale=true};
 $("#cos-epoque").onchange=e=>{
   hypothese=e.target.selectedIndex;origine=origines[hypothese];
   jourBilan=null;
   if(ANTI.cosmos){preparer();dates()}
   placer(hypothese?0:DEPART)
 };
 $("#cos-site").onchange=e=>{lieu=Object.keys(sites)[e.target.selectedIndex];jourBilan=null;sale=true};
 $("#cos-axe").onchange=e=>{axe=90*(e.target.selectedIndex+1);sale=true};
 $("#cos-minute").oninput=e=>{const i=instant(t);placer(borne(t+(+e.target.value/1440-i.local)/(AN*(1+.03455/86400)),0,CYCLE-1e-9))};
 $("#cos-suivant").onclick=()=>placer(prochain(t));
 $("#cos-details").ontoggle=e=>{if(e.target.open)charger();sale=true};
 $("#cos-repere").onchange=()=>{sale=true;if(typeof nf==="function"&&ACT.length)lire()};
 $("#cos-date").onchange=e=>{
   const d=ANTI.cosmos?.JOURS[e.target.selectedIndex-1];
   if(d)placer((d.j-origine+(d.eclipse?.heure??12)/24)/AN)
 };
 return {sites,dateLocale,instant,projeter,catalogue,orienter,arreter,effacer,suivi,pointer,traduire,panneau,lire}
})();
