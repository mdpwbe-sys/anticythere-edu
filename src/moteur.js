// Moteur 3D d'Anticythère Edu. Dérivé de versions.html (dépôt de fabrication, révision 2a7f654).
// Inchangés depuis la R5 : lireBloc, fabriquer, local, ecartLois, rho, pos. Aucune géométrie ni loi de mouvement n'est modifiée ici.
"use strict";
let D,N,M,PN,TG,taux;const $=s=>document.querySelector(s),TAU=2*Math.PI,DEG=180/Math.PI,mod=(a,n)=>((a%n)+n)%n,borne=(v,a,z)=>Math.max(a,Math.min(z,v)),lisse=(a,z,x)=>{const k=borne((x-a)/(z-a),0,1);return k*k*(3-2*k)};
const ORDRE=["original","r1","r2","r3","r4","r5"],DEFAUT="r5",CHANGE=window.ANTI.change;
// textes : le catalogue de la langue affichée, lu dans la page
let X;const lireTextes=()=>X=JSON.parse($("#textes").textContent),tx=(s,v)=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k]),ui=(k,v)=>v?tx(X.ui[k],v):X.ui[k],nf=(x,d=1)=>x.toFixed(d).replace(".",X.virgule),nomV=c=>X.versions[c].nom,ech=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";"),grc=s=>`<span lang="grc" dir="ltr">${ech(s)}</span>`,ident=s=>`<bdi dir="ltr">${ech(s)}</bdi>`;lireTextes();
const COUL={boitier:0x6b4a30,couvercles:0x7a5738,avant:0xb08a4c,planetes:0x7f98a0,lune:0xcfcabb,cage:0xc08d3e,chassis:0x8b8f90,train:0xb5653f,manivelle:0x555c5f,arriere:0xb08a4c},GROUPES=Object.keys(COUL);
const STAT={SURVIVING:0xd9a441,RECONSTRUCTED:0x5fa39a,HYPOTHETICAL:0x9a78b8,AJOUT:0x6d7274},ENC=[0xfff3cf,0x9fe0d6,0x9cc4ff,0xe0b8ff],PATINE=0x3f9a84;
const AST={t_mercury:["mercury",0x35b5ad],t_venus:["venus",0x3f62d8],t_trueSun:["trueSun",0xf2b71c],t_mars:["mars",0xd2432a],t_jupiter:["jupiter",0xe9e3cd],t_saturn:["saturn",0x8a66c4]};
const scene=$("#scene"),R=new THREE.WebGLRenderer({antialias:!(matchMedia("(pointer:coarse)").matches&&devicePixelRatio>=2)});R.domElement.tabIndex=0;scene.prepend(R.domElement);
const S=new THREE.Scene;S.background=new THREE.Color(0x191b1a);const cam=new THREE.PerspectiveCamera(32,1,8,9000);cam.up.set(0,0,1);
const hemi=new THREE.HemisphereLight(0xfff4e0,0x3c4248,2.2);S.add(hemi);const l1=new THREE.DirectionalLight(0xffffff,2.1);S.add(l1);S.add(l1.target);

// ---- modèles : une version = une machine ; les fonctions travaillent sur celle choisie par avec()
const MACH=new Map;let ACT=[];const avec=m=>{D=m.D;N=m.N;M=m.M;PN=m.PN;TG=m.TG;taux=m.taux;return m};
async function lireBloc(b64){const s=atob(b64),B=new Uint8Array(s.length);for(let i=0;i<s.length;i++)B[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer())}
function fabriquer(cle,D0,B){D=D0;let o=0;const prendre=n=>B.subarray(o,o+=n);const racine=new THREE.Group;racine.visible=false;S.add(racine);
N={};for(const c of D.corps)N[c.id]=new THREE.Group;for(const c of D.corps){const g=N[c.id];g.position.set(c.xy[0],c.xy[1],D.haut[c.id]||0);(c.parent?N[c.parent]:racine).add(g)}
M=[];PN={};for(const p of D.pieces){const n=p.n,v=new Float32Array(n*3),q0=prendre(n*3),q1=prendre(n*3);for(let k=0;k<3;k++)for(let i=0,c=0,j=k*n;i<n;i++,j++){c=c+(q0[j]|q1[j]<<8)&65535;v[3*i+k]=p.lo[k]+c*p.ec[k]}
 const t=p.m/3,X=new(p.c?Uint16Array:Uint32Array)(p.m),[i0,i1,i2,i3]=[0,1,2,3].map(()=>prendre(p.m)),z=j=>{const u=(i0[j]|i1[j]<<8|i2[j]<<16|i3[j]<<24)>>>0;return u&1?-(u+1)/2:u/2};for(let i=0,c=0;i<t;i++){c+=z(i);X[3*i]=c;X[3*i+1]=c+z(t+i);X[3*i+2]=c+z(2*t+i)}
 const g=new THREE.BufferGeometry;g.setAttribute("position",new THREE.BufferAttribute(v,3));g.setIndex(new THREE.BufferAttribute(X,1));g.computeBoundingBox();g.computeBoundingSphere();
 let k=0;for(const x of p.nom)k=(k*31+x.charCodeAt(0))%97;p.nuance=(k/97-.5)*.1;const ms=p.g.map((a,i)=>{g.addGroup(a[0],a[1],i);const m=new THREE.MeshStandardMaterial({roughness:.62,metalness:.15,flatShading:true,side:THREE.DoubleSide});m.role=a[2];return SURFACE.poser(m,{})});
 const m=new THREE.Mesh(g,ms);m.userData=p;m.castShadow=m.receiveShadow=true;p.zm=g.boundingBox[p.groupe==="arriere"||p.nom==="case_cover_back"?"min":"max"].z+(D.haut[p.corps]||0);N[p.corps].add(m);M.push(m);PN[p.nom]=m}
taux=Object.fromEntries(D.corps.map(c=>[c.id,c.taux]));TG=noms();const m={cle,D,N,M,PN,TG,taux,racine,cotes:cotes(racine),e:1,groupes:new Set(D.pieces.map(p=>p.groupe))};MACH.set(cle,m);return m}
function jeter(m){MACH.delete(m.cle);S.remove(m.racine);for(const q of m.M){q.geometry.dispose();for(const x of q.material)x.dispose()}m.cotes.trait.geometry.dispose();m.cotes.trait.material.dispose();for(const[e]of[...m.TG,...m.cotes.T.map(x=>[x[1]])])e.remove()}
// Chargement. « voulus » : les versions demandées à cet instant. Une version abandonnée en route n'est jamais ajoutée à la scène.
class Annule extends Error{}
const attente={},enCours={};let voulus=new Set;window.recevoir=(cle,d,b)=>attente[cle]?.(d,b);
const charger=cle=>MACH.get(cle)?Promise.resolve(MACH.get(cle)):(enCours[cle]??=new Promise((ok,ko)=>{const x=document.createElement("script"),fin=()=>{delete attente[cle];x.remove()};attente[cle]=(d,b)=>{fin();lireBloc(b).then(B=>{if(!voulus.has(cle))throw new Annule;ok(fabriquer(cle,d,B))}).catch(ko)};x.onerror=()=>{fin();ko(Error("reseau"))};x.onload=()=>{if(attente[cle]){fin();ko(Error("fichier"))}};x.src=window.ANTI.base+"modeles/"+cle+".js";document.head.append(x)}).finally(()=>delete enCours[cle]));

// ---- lois de mouvement, mêmes formules que kinematics.py de taciclei
function local(t){const A={frame:0},lin=r=>{const x=r*t;return -TAU*(x-Math.floor(x))};for(const c of D.corps)if(c.taux!==null)A[c.id]=lin(c.taux);A.a=lin(D.manivelle);
 for(const k in D.ps){const[p,e,r,b]=D.ps[k],h=A[p];A[k]=h+Math.atan2(e*Math.sin(h-b),r-e*Math.cos(h-b))}A.e_inner=A.e_table-A.kp;A.moon=-A.e_inner;for(const o in D.sortie)A[o]=A.b-A[D.sortie[o]];
 for(const f in D.fol){const[p,i,d,g,ph]=D.fol[f],l=A[p]+ph-g;A[f]=A.b+g+Math.atan2(d*Math.sin(l),i+d*Math.cos(l))}A.q=A.b-A.moon;return A}
const ecartLois=()=>Math.max(...D.temoin.flatMap(([t,A])=>{const X=local(t);return Object.keys(A).map(k=>Math.abs(Math.sin((A[k]-X[k])/2)*2))}));
const rho=(psi,r,p)=>{const k=Math.floor(psi/TAU),f=psi-TAU*k,d=p/2,Rk=r+k*p;return f<Math.PI?Rk:d*Math.cos(f)+Math.sqrt((Rk+d)**2-d*d*Math.sin(f)**2)};

// ---- vue éclatée : écarts ajoutés aux positions, en mm. ecart = 0 redonne exactement l'assemblage.
const ECART_MAX=1.8,ECART_VUE=1.35,AXIAL=3.4,RADIAL=.6,COFFRE=55,ETABLI=60,COTE={case_left:[-1,0],case_right:[1,0],case_top:[0,1],case_bottom:[0,-1]};let ecart=0,ecartC=0;
function poser(t){const A=local(t);for(const k in N)if(k!=="frame")N[k].rotation[k==="a"||k==="q"?"x":"z"]=A[k];
 for(const c of D.corps){const f=1+ecart*RADIAL;N[c.id].position.set(c.xy[0]*f,c.xy[1]*f,D.haut[c.id]||0)}
 for(const m of M){const p=m.userData,sp=D.spirales[p.nom],e=ecart*p.zm*AXIAL,h=p.corps;m.position.set(0,0,0);if(p.groupe==="manivelle"){m.position.x=ecart*({crank_bracket:45,a1:75,a_shaft:100,crank_arm:155}[p.nom]??90);continue}const c=COTE[p.nom];if(c){m.position.set(c[0]*ecart*COFFRE,c[1]*ecart*COFFRE,0);continue}
  if(p.nom.startsWith("case_corner")){const b=m.geometry.boundingSphere.center;m.position.set(Math.sign(b.x)*ecart*COFFRE,Math.sign(b.y+10)*ecart*COFFRE,-ecart*75);continue}if(p.nom==="case_cover_back"||p.nom==="case_cover_front"){m.position.z=e*1.3;continue}
  if(sp){const n=sp[2]*TAU;m.position.y=rho(mod(-TAU*taux[h]*t,n),sp[0],sp[1])}
  if(h==="a"||h==="q"){const a=A[h];m.position.y+=e*Math.sin(a);m.position.z+=e*Math.cos(a);if(h==="a")m.position.x+=ecart*90}else m.position.z+=e}return A}

// t compte les tours mécaniques. AN convertit exclusivement les tours en jours TT.
// H205 ouvre à midi TT le 12 mai, 14,5 jours après le début du premier mois.
const AN=365.2422,AN_EGYPTIEN=365,DEPART=14.5/AN,CYCLE=76,VMIN=1/AN,LOGMIN=Math.log10(VMIN),LOGLENT=Math.log10(VMIN/24),LOG_DEFAUT=LOGLENT,SEUIL=1.5;
let t=DEPART,marche=true,logV=LOG_DEFAUT,lumiere="cycle",moyenne=0,glisse=0,manivTour=0,manivFlash=0,manivProche=false,manivCooldown=0;const vitesse=()=>Math.abs(logV-LOGMIN)<1e-9?VMIN:10**logV,phase=x=>Cosmos.instant(x).local;
// Onglet caché ou ordinateur en veille : pas de rattrapage. Image lente : le temps reste juste, jusqu'à une seconde par image.
// Sommation compensée. Toute manipulation de la frise repart du temps demandé.
let resteTemps=0;
function placerTemps(x){resteTemps=0;t=x>=0&&x<CYCLE?x:mod(x,CYCLE)}
const avancerTemps=dt=>{
 const pas=Math.min(dt,1)*vitesse()-resteTemps,apres=t+pas;
 resteTemps=(apres-t)-pas;
 t=apres>=CYCLE?apres-CYCLE:apres
};
const cielDe=(p,saison)=>{const h=saison?.sinAlt??-Math.cos(TAU*p);return{p,saison,jour:lisse(-.15,.4,h),crep:Math.exp(-(((h-.02)/.3)**2)),nuit:1-lisse(-.4,.05,h),astre:1}},FIXE={jour:{p:.43,jour:1,crep:0,nuit:0,astre:1},nuit:{p:0,jour:0,crep:0,nuit:1,astre:1}},MOY={jour:.5,crep:.2,nuit:.12,astre:0};
function ciel(dt){
 const i=Cosmos.instant(t),saison=Saisons.calcul(i);
 // Les modes d’inspection gardent le cadrage lumineux imposé.
 if(FIXE[lumiere])return {...FIXE[lumiere],saison:{...saison,sinAlt:null}};
 const v=(glisse>0||marche&&vitesse()*AN>SEUIL)?1:0;moyenne+=(v-moyenne)*Math.min(1,dt*6);if(Math.abs(v-moyenne)<.002)moyenne=v;const c=cielDe(i.local,saison);for(const k in MOY)c[k]+=(MOY[k]-c[k])*moyenne;return c}

// ---- visibilité : valeur de la vue (préréglage), puis choix explicites de la personne, gardés jusqu'à la réinitialisation
const CACHE={complete:["couvercles"],transparente:[],eclatee:[],mecanisme:["avant","arriere","boitier","couvercles"],avant:["boitier","couvercles"],arriere:["boitier","couvercles"]};
let vueC="",choix={},suivi=null,histo=false,diff=false,choisi=null;const montre=g=>g in choix?choix[g]:!CACHE[vueC||"complete"].includes(g);
const BOIS=new Set(["boitier","couvercles"]),FANTOME=["boitier","couvercles","avant","arriere","chassis"];
function matiere(q,p,I){const a=deco&&!histo,b=BOIS.has(p.groupe);q.metalness=!a?(deco?.1:.15):q.role===5?0:q.role>0?.1:b?0:I?.45:p.groupe==="avant"||p.groupe==="arriere"?.5:.78;q.roughness=!a?.62:q.role===5?.16:b?.55:p.groupe==="chassis"?.5:p.groupe==="avant"||p.groupe==="arriere"?.58:.38;q.envMapIntensity=deco?1.1:0;
 // matière visible seulement dans le décor réaliste ; les vues colorées restent lisibles
 SURFACE.regler(q,q.role===5||p.nom.startsWith("phase_sphere")?{}:!a?{ech:30,relief:.06,teinte:.05}:q.role>0?{ech:20,relief:.04,teinte:.05}:b?{ech:68,relief:.085,brille:.16,teinte:.065,raies:.055,fil:.38,use:.4}:p.groupe==="avant"||p.groupe==="arriere"?{ech:16,relief:.018,brille:.10,teinte:.043,raies:.075,vert:.052,use:.11}:{ech:12,relief:.023,brille:.12,teinte:.05,raies:.085,vert:.07,use:.16})}
function peindre(){for(const m of ACT){avec(m);peindre1(m)}if(ACT[0])avec(ACT[0]);legende();cocher();sale=true}
function peindre1(mac){const I=suivi!==null&&Object.values(D.ind)[suivi],roues=I&&new Set(I.roues.map(r=>r.piece)),autres=I&&new Set(I.pieces),CH=diff&&!I&&new Set(CHANGE[mac.cle]||[]),clair=vueC==="transparente";
 for(const m of M){const p=m.userData,fort=I&&(roues.has(p.nom)||p.nom===I.piece),moyen=I&&!fort&&autres.has(p.nom),fantome=I?!fort&&!moyen:clair&&FANTOME.includes(p.groupe),neuf=CH&&CH.has(p.nom);
  m.visible=I?p.groupe!=="couvercles"&&(montre(p.groupe)||fort||moyen):montre(p.groupe);m.renderOrder=fantome?2:I&&p.nom===I.piece?1:0;
  for(const q of m.material){let c;if(q.role===5)c=new THREE.Color(AST[p.corps][1]);else if(q.role>0)c=new THREE.Color(histo?ENC[q.role-1]:0x1b140a);else if(histo)c=new THREE.Color(STAT[p.statut]);else if(p.nom==="phase_sphere_dark")c=new THREE.Color(0x15161a);else if(p.nom==="phase_sphere_silver")c=new THREE.Color(0xf4f3ee);else if(p.nom.startsWith("ring_"))c=new THREE.Color(["ring_mercury","ring_trueSun","ring_jupiter"].includes(p.nom)?0xa07a3d:0xc6a05e);else if(p.nom.includes("_pointer")&&p.nom!=="moon_pointer"||p.nom==="dragon_hand")c=new THREE.Color(0x24404a);else if(p.nom.includes("slider"))c=new THREE.Color(0xd9d2bd);else{c=new THREE.Color(COUL[p.groupe]).offsetHSL(0,0,p.nuance)}
   if(fort&&!histo&&q.role===0)c.set(p.nom===I.piece?0xffe3a0:0xe59a22);if(moyen&&!histo&&q.role===0)c.set(0x9b8a68);if(neuf&&q.role===0)c.lerp(new THREE.Color(0x1f7a66),.8);
   matiere(q,p,I);if(neuf)q.metalness=.45;q.color.copy(c);q.emissive.setHex(m===choisi?0x7a4a00:fort&&q.role===0?0x3a2100:0);const voile=I&&m!==choisi&&p.nom===I.piece&&p.nom.startsWith("ring_")&&q.role!==5,tr=!!fantome||voile;if(q.transparent!==tr){q.transparent=tr;q.needsUpdate=true}q.opacity=fantome?(I?.05:q.role>0?.5:.13):voile?.3:1;q.depthWrite=!tr}}}
function legende(){const L=histo?[...Object.entries(STAT).map(([k,c])=>[ui(k),c]),...ENC.map((c,i)=>[ui("enc"+(i+1)),c])]:[],c=ACT[0]?.cle;if(diff&&suivi===null)L.push([ACT.length<2&&c==="original"?ui("change_rien"):ACT.length<2&&c==="r1"?ui("change_tout"):ui("change"),PATINE]);const e=$("#legende");e.hidden=!L.length;e.innerHTML=L.map(([n,c])=>`<li><i style="background:#${c.toString(16).padStart(6,"0")}"></i>${n}</li>`).join("")}
// cases : toujours l'état réel des pièces de la version affichée
function cocher(){for(const g of GROUPES){const i=$("#g-"+g),la=ACT.some(m=>m.groupes.has(g));if(!i)return;i.disabled=!la;i.checked=la&&ACT.some(m=>m.M.some(q=>q.visible&&q.userData.groupe===g));i.parentElement.classList.toggle("absent",!la);i.parentElement.lastElementChild.textContent=la?"":ui("absent")}$("#suivi-note").hidden=suivi===null;$("#vue-s").value=vueC;majFiltre();
 $("#certitude").setAttribute("aria-pressed",histo);$("#changements").setAttribute("aria-pressed",diff);document.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===vueC));document.querySelectorAll("#ind button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.k===suivi&&suivi!==null))}

// ---- caméra. Le cadrage se calcule sur ce qui est visible, dans la zone que les panneaux laissent libre.
const C={az:-.42,el:.2,d:1080,x:0,y:0,z:19,f:32},cible={...C};let deco=null,ant=null,comp=null,eMin=1,yHaut=0,calme=matchMedia("(prefers-reduced-motion:reduce)").matches;
const debout=()=>!!deco||sobre;       // machine debout : même prise de vue avec ou sans l'atelier
const axes=(az,el)=>{const k=Math.cos(el),s=Math.sin(el),v=(...a)=>new THREE.Vector3(...a);return debout()?[v(k*Math.sin(az),s,k*Math.cos(az)),v(Math.cos(az),0,-Math.sin(az)),v(-s*Math.sin(az),k,-s*Math.cos(az))]:[v(k*Math.cos(az),k*Math.sin(az),s),v(-Math.sin(az),Math.cos(az),0),v(-s*Math.cos(az),-s*Math.sin(az),k)]};
const limites=()=>{const L=ant.limites,e=eMin;return[[-L.x*e,L.x*e],[yHaut+L.bas*e,yHaut+L.haut*e],[L.zf*e,L.za*e]]};
function bornerSalle(p){
 const L=ant.limites,e=eMin,B=L.balcon;
 p[1]=borne(p[1],yHaut+L.bas*e,yHaut+L.haut*e);
 p[2]=Math.min(p[2],L.za*e);
 if(B&&p[2]<L.zf*e){
  // Passage libre par la baie ouverte vers le balcon (jambages à ±B.x, parapet à B.zf et ±B.bx)
  const horsBaie=p[2]<(B.seuilZ-300)*e;
  const maxX=(horsBaie?B.bx:B.x)*e;
  if(Math.abs(p[0])>maxX){
   if(p[2]>(B.seuilZ-60)*e){p[2]=L.zf*e;p[0]=borne(p[0],-L.x*e,L.x*e)}
   else p[0]=borne(p[0],-maxX,maxX);
  }
  p[2]=Math.max(p[2],B.zf*e);
 }else{
  p[0]=borne(p[0],-L.x*e,L.x*e);
  const k=L.casiers;
  if(Math.abs(p[0])>k.x*e)p[2]=Math.max(p[2],k.zf*e);
  else if(!B||Math.abs(p[0])>B.x*e)p[2]=Math.max(p[2],L.zf*e);
 }
 return p;
}
function caler(){cam.fov=C.f;const c=C,[u]=axes(c.az,c.el),p=[c.x+c.d*u.x,c.y+c.d*u.y,c.z+c.d*u.z];if(deco)bornerSalle(p);cam.up.set(0,debout()?1:0,debout()?0:1);cam.position.set(...p);cam.lookAt(c.x,c.y,c.z);l1.position.copy(cam.position);if(!deco)l1.position.add(debout()?new THREE.Vector3(-150,220,120*Math.sign(Math.cos(c.az))):new THREE.Vector3(-150,120,220*Math.sign(c.el||1)));l1.target.position.set(c.x,c.y,c.z);cam.updateProjectionMatrix()}
// points : les coins de chaque pièce visible
const coins=(b,P=[])=>{for(let i=0;i<8;i++)P.push(new THREE.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z));return P};
function enveloppe(e){const B=[],b=new THREE.Box3,garde=ecart;ecart=e;for(const a of ACT){avec(a);poser(t);a.racine.updateMatrixWorld(true);for(const m of M)if(m.visible)coins(b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld),B)}ecart=garde;if(ACT[0])avec(ACT[0]);return B}
// distance, et ouverture si les murs de l'atelier empêchent de reculer assez
function cadrage(az,el,pts,marge=1.08){if(!pts.length)pts=BOITE();const c=new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3),[u,r,h]=axes(az,el),z=ZONES[0],lib=ACT.length>1?z:LIBRE,H=ACT.length>1?z.h:innerHeight;let P;const centrer=()=>P=pts.map(p=>p.clone().sub(c)).map(p=>[p.dot(u),p.dot(r),p.dot(h)]);centrer();
 const dist=f=>{const k=Math.tan(f/DEG/2)/marge,kx=k*lib.w/H,ky=k*lib.h/H;return Math.max(...P.map(p=>p[0]+Math.max(Math.abs(p[1])/kx,Math.abs(p[2])/ky)))};let f=32,d=dist(f);
 for(let n=0;n<3;n++){const m=i=>{const a=P.map(p=>p[i]/(d-p[0]));return(Math.max(...a)+Math.min(...a))/2*d};c.addScaledVector(r,m(1)).addScaledVector(h,m(2));centrer();d=dist(f)}
 if(deco){const L=limites(),q=[c.x,c.y,c.z],v=[u.x,u.y,u.z],dm=Math.min(...v.map((x,i)=>Math.abs(x)<1e-6?1e9:((x>0?L[i][1]:L[i][0])-q[i])/x));while(d>dm*.98&&f<78){f+=1;d=dist(f)}d=Math.min(d,dm)}
 return{az,el,d,x:c.x,y:c.y,z:c.z,f}}
const ANGLES={complete:[-.42,.2,-1.25,1],transparente:[-.5,.24,-1,.62],eclatee:[-1.02,.24,-.5,.34],mecanisme:[-.55,.25,-.9,.62],avant:[0,.06,-Math.PI/2,1.45],arriere:[Math.PI,.06,Math.PI/2,-1.45]};
function viser(sec){if(!ACT.length||!vueC)return;balade=false;const a=ANGLES[vueC],i=debout()?0:2;Object.assign(cible,cadrage(a[i],a[i+1],enveloppe(ecartC),vueC==="complete"||vueC==="transparente"?(LIBRE.h<330?1.3:1.16):1.08));avantFiltre=null;C.az-=Math.round((C.az-cible.az)/TAU)*TAU;if(sec||calme)Object.assign(C,cible);sale=true}
function vue(v,{camera=true,sec=false}={}){vueC=v;ecartC=v==="eclatee"?ECART_VUE:0;$("#ecl").value=ecartC;if(calme||sec)ecart=ecartC;peindre();if(camera)viser(sec)}
function reinitialiser(){choix={};suivi=null;histo=diff=false;choisi=null;fiche();detail();vue("complete")}

// ---- zone libre et découpe de l'écran
let LIBRE={x:0,y:0,w:innerWidth,h:innerHeight},ZONES=[LIBRE],sale=true,sobre=false,regle=false;      // sobre : la machine seule, sans l'atelier ; regle : la personne a choisi elle-même le décor
// petit écran tactile : commandes repliées. Ne dit rien de la puissance de l'appareil
const COMPACT=matchMedia("(max-width:899px),(max-height:520px) and (pointer:coarse)"),TACTILE=matchMedia("(pointer:coarse)").matches,poche=TACTILE&&Math.min(innerWidth,innerHeight)<600;

// ---- qualité. Trois profils : auto, eco, haute. leger : décor allégé (mémoire), fixé à l'ouverture.
// Deux finesses : « vif » quand l'image bouge, « net » à l'arrêt. Chacune baisse d'un cran seulement si les images mesurées sont trop lentes.
let profil="auto",leger=false,econome=false,finesse=1,cranVif=0,cranNet=0,sansOmbre=false,vif=false,repos=0,charge=0,lente=[0,0],nbl=[0,0];
const VIF=[1,.8,.62,.5],NET=[1,.82,.68],ombres=()=>!!deco&&!econome&&!sansOmbre;
function ratio(){const d=devicePixelRatio,h=profil==="haute";if(econome)return(poche?Math.min(d,1.5):Math.min(d,1)*.65)*finesse;
 const max=TACTILE?Math.min(h?3:2.5,Math.sqrt((h?3.6e6:2.4e6)/(innerWidth*innerHeight))):2;return Math.min(d,max)*NET[cranNet]*(vif?VIF[cranVif]:1)}
function materiaux(){ant?.qualite();R.shadowMap.enabled=ombres();R.shadowMap.needsUpdate=true;S.traverse(o=>{for(const q of[o.material].flat())if(q)q.needsUpdate=true});if(actif)taille();sale=true}
function alleger(x){if(x===econome)return;econome=SURFACE.simple=x;finesse=1;materiaux()}
function profiler(p){profil=p;cranVif=cranNet=0;sansOmbre=false;lente=[0,0];nbl=[0,0];econome=SURFACE.simple=p==="eco"||p==="auto"&&logiciel();finesse=1;$("#q-"+p).checked=true;majFiltre();materiaux()}
// un cran de moins : d'abord la finesse, puis les ombres, puis le profil économie. 30 images/s n'est pas « lent » : c'est aussi la limite du mode économie d'énergie d'iOS
function mesurer(n,brut,bouge){if(bouge)repos=n;const v=n-repos<300;if(v!==vif){vif=v;if(cranVif&&!econome)taille()}
 if(n-charge<3000||brut<=0||brut>.5)return;const k=+vif;lente[k]+=(brut-lente[k])*(nbl[k]++?.1:1);
 if(econome){if(lente[k]>.09&&nbl[k]>12){nbl[k]=0;if(finesse>.7){finesse*=.8;taille()}else if(deco&&!visite&&!regle){sobre=true;entrer(false)}}return}
 if(vif&&lente[1]>.037&&nbl[1]>15&&cranVif<3){cranVif++;nbl=[0,0];return taille()}
 if(profil==="auto"&&lente[k]>.05&&nbl[k]>40){nbl=[0,0];if(!vif&&cranNet<2){cranNet++;taille()}else if(!sansOmbre&&ombres()){sansOmbre=true;materiaux()}else alleger(true)}}
const logiciel=()=>{try{const g=R.getContext(),e=g.getExtension("WEBGL_debug_renderer_info");return/swiftshader|llvmpipe|softpipe|software|basic render/i.test(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{return false}};
function taille(){const W=innerWidth,H=innerHeight,bas=visite?$("#film").getBoundingClientRect().height+24:$("#barre").offsetHeight,haut=visite?52:$("#haut").offsetHeight;document.body.style.setProperty("--bas",$("#barre").offsetHeight+"px");let x=0,w=W,h=H-bas-haut;
 // un panneau ouvert, sur le côté ou en bas, réduit la zone libre
 if(!visite)for(const e of[$("#tiroir"),$("#filtres")]){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.width<W*.9){w-=r.width;if(r.left<W/2)x=r.width}else h-=r.height}
 h=Math.max(h,120);LIBRE={x,y:haut,w,h};R.setPixelRatio(ratio());R.setSize(W,H);if(comp)for(const c of[comp.renderTarget1,comp.renderTarget2]){const s=econome?0:TACTILE&&profil!=="haute"?2:4;if(c.samples!==s){c.samples=s;c.dispose()}}
 ZONES=ACT.length<2?[{x:0,y:0,w:W,h:H}]:w>h?[0,1].map(i=>({x:x+i*(w/2),y:haut,w:w/2-1,h})):[0,1].map(i=>({x,y:haut+i*(h/2),w,h:h/2-1}));if(comp){comp.setPixelRatio(R.getPixelRatio());comp.setSize(ZONES[0].w,ZONES[0].h)}
 document.querySelectorAll(".nomv").forEach(e=>e.remove());if(ACT.length>1)ACT.forEach((a,i)=>{const e=document.createElement("div");e.className="nomv";e.textContent=nomV(a.cle);e.style.left=ZONES[i].x+ZONES[i].w/2+"px";e.style.top=ZONES[i].y+10+"px";scene.append(e)});sale=true}
function cadrer(z){cam.aspect=z.w/z.h;if(ACT.length>1)cam.clearViewOffset();else cam.setViewOffset(z.w,z.h,z.w/2-LIBRE.x-LIBRE.w/2,z.h/2-LIBRE.y-LIBRE.h/2,z.w,z.h)}
// la barre d'adresse de Safari change un peu la hauteur : la vue choisie ne doit pas être perdue pour si peu
let vuW=innerWidth,vuH=innerHeight;addEventListener("resize",()=>{if(!actif)return;const gros=innerWidth!==vuW||Math.abs(innerHeight-vuH)>130;if(gros||!TACTILE){filtrer(false);deplier(false);vuW=innerWidth;vuH=innerHeight}taille();if(visite)recadrerVisite();else if(gros||!TACTILE)viser()});

// ---- étiquettes et cotes
function noms(){const TG=[];for(const k of[...Object.keys(D.bille),"q"]){const e=document.createElement("div");e.className="t";e.dataset.a=k==="q"?"moon":AST[k][0];e.textContent=X.astres[e.dataset.a];scene.append(e);const o=new THREE.Object3D;if(k==="q"){o.position.set(13,0,53);N.moon.add(o)}else{const[r,a,z]=D.bille[k];o.position.set(r*Math.cos(a),r*Math.sin(a),z);N[k].add(o)}TG.push([e,o,k])}return TG}
const dans=(x,y,z)=>y<LIBRE.y+LIBRE.h-8&&y>LIBRE.y+4&&x>z.x&&x>LIBRE.x&&x<Math.min(z.x+z.w,LIBRE.x+LIBRE.w)-50;
function etiquettes(z,pris){const v=new THREE.Vector3,I=suivi!==null&&Object.values(D.ind)[suivi],ok=!visite&&$("#noms").checked&&(debout()?Math.cos(C.az)*Math.cos(C.el)>.1:C.el>.1)&&ecart<.02&&vueC!=="eclatee"&&C.d<1750&&!etroit(z)&&(montre("planetes")||I);for(const[e,o,k]of TG){let vu=ok&&(!I||I.corps===k);if(Cosmos.suivi(k)&&ecart<.02&&montre("planetes")&&Math.cos(C.az)*Math.cos(C.el)>.1)vu=true;if(vu){o.getWorldPosition(v).project(cam);const x=z.x+(v.x+1)/2*z.w,y=z.y+(1-v.y)/2*z.h;vu=v.z>=-1&&v.z<=1&&dans(x,y,z);e.style.display="";const w=e.offsetWidth,h=e.offsetHeight,X=Math.min(x+9,z.x+z.w-w-2),Y=y-22;vu=vu&&Y+h<z.y+z.h;      // toujours au même endroit près de son astre : deux noms peuvent se couvrir, aucun ne saute
  e.style.transform=`translate(${X}px,${Y}px)`}e.style.display=vu?"":"none"}}
// en comparaison sur petit écran, il n'y a pas la place d'écrire sur la machine : seul le nom de la version reste
const etroit=z=>ACT.length>1&&(z.w<420||z.h<340),heurte=(L,x,y,w,h)=>L.some(q=>x<q[0]+q[2]+2&&q[0]<x+w+2&&y<q[1]+q[3]+1&&q[1]<y+h+1);
function cotes(racine){const[[x0,y0,z0],[x1,y1,z1]]=D.cote,T=["h","l","p"].map(k=>{const e=document.createElement("div");e.className="t cote";scene.append(e);return[k,e]}),L=[[x1+6,y0,z1,x1+6,y1,z1],[x1+1,y0,z1,x1+13,y0,z1],[x1+1,y1,z1,x1+13,y1,z1],[x0,y1+7,z1,x1,y1+7,z1],[x0,y1+2,z1,x0,y1+14,z1],[x1,y1+2,z1,x1,y1+14,z1],[x0-6,y1,z0,x0-6,y1,z1],[x0-1,y1,z0,x0-13,y1,z0],[x0-1,y1,z1,x0-13,y1,z1]],trait=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(L.flatMap(a=>[new THREE.Vector3(...a.slice(0,3)),new THREE.Vector3(...a.slice(3))])),new THREE.LineBasicMaterial({color:0xffcf7a,toneMapped:false}));racine.add(trait);return{T,trait}}
// le texte entier reste dans la zone libre, à l'extérieur de la machine ; il s'écarte de son trait plutôt que d'en couvrir un autre
function coter(m,z,pris){const vu=$("#cotes").checked&&!etroit(z)&&suivi===null&&ecart<.02&&(montre("boitier")||!D.cote[2])&&!visite,k=$("#replique").checked?D.E:1,[[x0,y0,z0],[x1,y1,z1]]=D.cote,v=new THREE.Vector3,pt=(...a)=>{v.set(...a).project(cam);return[z.x+(v.x+1)/2*z.w,z.y+(1-v.y)/2*z.h,v.z]},
 d={h:[[x1+6,y0,z1],[x1+6,y1,z1],y1-y0],l:[[x0,y1+7,z1],[x1,y1+7,z1],x1-x0],p:[[x0-6,y1,z0],[x0-6,y1,z1],z1-z0]},G=Math.max(z.x,LIBRE.x)+4,DR=Math.min(z.x+z.w,LIBRE.x+LIBRE.w)-4,HA=Math.max(z.y,LIBRE.y)+4,BA=Math.min(z.y+z.h,LIBRE.y+LIBRE.h)-4;m.cotes.trait.visible=vu;const o=pt((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 for(const[n,e]of m.cotes.T){e.style.display="none";if(!vu)continue;const A=pt(...d[n][0]),B=pt(...d[n][1]),L=Math.hypot(B[0]-A[0],B[1]-A[1]),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;if(A[2]>1||B[2]>1||L<16||mx<G||mx>DR||my<HA||my>BA)continue;
  let nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;if(nx*(mx-o[0])+ny*(my-o[1])<0){nx=-nx;ny=-ny}e.textContent=ui("cm",{n:nf(d[n][2]*k/10)});e.style.display="";const w=e.offsetWidth,h=e.offsetHeight,r=Math.abs(nx)*w/2+Math.abs(ny)*h/2+5;let ok=false,X,Y;
  for(let q=0;q<5&&!ok;q++){X=borne(mx+nx*(r+q*h*.6)-w/2,G,DR-w);Y=borne(my+ny*(r+q*h*.6)-h/2,HA,BA-h);ok=!heurte(pris,X,Y,w,h)}
  if(ok){pris.push([X,Y,w,h]);e.style.transform=`translate(${X}px,${Y}px)`}else e.style.display="none"}}

// ---- noms des pièces : règles sur l'identifiant de taciclei ; sans règle, l'identifiant seul
function nomPiece(p){const n=p.nom,P=X.pieces,A=k=>X.astres[{true_sun:"trueSun",lunar:"moon"}[k]||k]||P[k];let m;if(P[n])return P[n];if(p.z.some(z=>z[0]===n))return tx(P.roue,{x:n.toUpperCase()});
 for(const[re,k]of[[/^ring_(\w+)$/,"anneau"],[/^marker_(\w+)$/,"bille"],[/^(\w+)_follower$/,"suiveur"],[/^pin_(\w+)$/,"goupille"],[/^t_(\w+)$/,"tube"]])if((m=n.match(re))&&A(m[1]))return tx(P[k],{a:A(m[1])});
 if((m=n.match(/^(metonic|saros|olympiad|callippic|exeligmos|moon|date)_(pointer|slider_pin|slider|dial|cells|rim)$/)))return tx(P[m[2]],{a:P[m[1]]||A(m[1])});
 for(const[re,k]of[[/^(?:frame|short|long)_pillar_(\d)$/,"pilier"],[/_tenon_(\d)$/,"tenon"],[/^standoff_(\d)$/,"entretoise"],[/^case_corner_(\d)$/,"appui"],[/^calendar_peg_(\d)$/,"cheville"],[/^parapegma_(\d)$/,"parapegme"],[/^parapegma_lines_(\d)$/,"parapegme_l"],[/^moon_hanger_(\d)$/,"support"],[/^stud_(\w+)$/,"stud"],[/^(?:hub_(\w+)|(b1?)_hub)$/,"hub"],[/^boss_(\w+)$/,"boss"],[/^(?:shaft_(\w+)|(a)_shaft|(q)_arbor)$/,"shaft"],[/^pipe_(\w+)$/,"pipe"]])if((m=n.match(re)))return tx(P[k],{x:(m[1]||m[2]||m[3]).toUpperCase().replace("_"," ")});
 return tx(P.piece,{x:n})}
function fiche(){const f=$("#fiche"),p=choisi?.userData;f.hidden=!p;if(!p)return;const L=[[ui("groupe"),X.groupes[p.groupe]],[ui("statut"),ui(p.statut)]];if(p.z.length)L.push([ui("contient"),p.z.map(z=>`${ident(z[0])} : ${ui("dents",{n:z[1]})}`).join("<br>")]);L.push([ui("dimensions"),`<bdi dir="ltr">${p.dim.map(v=>nf(v)).join(" × ")} mm</bdi>`],[ui("identifiant"),`<code dir="ltr">${ech(p.nom)}</code>`]);$("#fiche-nom").textContent=nomPiece(p);$("#fiche-corps").innerHTML=L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}
function choisir(m){choisi=m||null;fiche();peindre()}
function suivre(k){suivi=suivi===k?null:k;detail();peindre()}
function detail(){const d=$("#det");if(suivi===null||!ACT[0]){d.innerHTML="";return}avec(ACT[0]);const I=Object.values(D.ind)[suivi];d.innerHTML=`<h3>${ui("responsables")}</h3><p>${X.indicateurs[suivi][1]}. ${I.goujons.length?ui("goujon")+" ":""}${ui("retirer")}</p><ul id="roues"></ul>`;for(const r of I.roues){const b=document.createElement("button"),l=document.createElement("li");b.innerHTML=`<i style="background:#${STAT[r.statut].toString(16)}"></i>${ident(r.id)}<span>${ui("dents",{n:r.dents})}</span>`;b.title=ui(r.statut);const q=PN[r.piece];b.onclick=()=>choisir(q);l.append(b);$("#roues").append(l)}}

// ---- lecture des cadrans
const lon=a=>mod(-a*DEG,360),wrap=x=>mod(x+180,360)-180;
const pos=t=>{const A=local(t),W=k=>A[k]+(D.corps.find(c=>c.id===k).parent&&D.corps.find(c=>c.id===k).parent!=="frame"?A[D.corps.find(c=>c.id===k).parent]:0),X={b:lon(W("b")),moon:lon(W("moon")),t_nodes:lon(W("t_nodes"))};for(const k in D.bille)X[k]=lon(W(k)+D.bille[k][1]);return X};
const LATIN={"ΘΩΥΘ":"Thoth","ΦΑΩΦΙ":"Phaophi","ΑΘΥΡ":"Hathyr","ΧΟΙΑΚ":"Choiak","ΤΥΒΙ":"Tybi","ΜΕΧΙΡ":"Mecheir","ΦΑΜΕΝΩΘ":"Phamenoth","ΦΑΡΜΟΥΘΙ":"Pharmouthi","ΠΑΧΩΝ":"Pachon","ΠΑΥΝΙ":"Payni","ΕΠΕΙΦ":"Epeiph","ΜΕΣΟΡΗ":"Mesore","ΕΠΑΓΟΜΕΝΑΙ":"Epagomenai"};
// élongation de la Lune, de 0 (nouvelle) à 1 : la même que celle du cadran de phase et de la boule
let lune=0;const elongation=t=>{const Q=pos(t);return mod(Q.moon-Q.b,360)/360};
function lire(t){const T=X.cadrans,Q=pos(t),Y=pos(t+.002),sg=x=>{const k=Math.floor(x/30);return `<bdi>${Math.floor(x-30*k)+1}°</bdi> ${T.signes[k]}`},L=[[X.astres.trueSun,sg(Q.t_trueSun)],[X.astres.moon,sg(Q.moon)],[T.phase,T.phases[Math.floor(mod(Q.moon-Q.b+22.5,360)/45)]],[T.noeud,sg(mod(Q.t_nodes+68/446*360+180,360))]];for(const k of["t_mercury","t_venus","t_mars","t_jupiter","t_saturn"])L.push([X.astres[AST[k][0]],sg(Q[k])+(wrap(Y[k]-Q[k])<0?` <small>${T.retro}</small>`:"")]);
 const j=Math.floor(mod(Q.b-D.decal,360)*AN_EGYPTIEN/360),mo=Math.floor(mod(t*235/19,235)),sa=Math.floor(mod(t*235/19,223))+1,eg=D.egypte[Math.floor(j/30)],ec=D.ecl[sa];L.push([T.jour,`${j%30+1} ${grc(eg)}${X.code==="el"||!LATIN[eg]?"":` <small>${LATIN[eg]}</small>`}`],[T.mois,`${grc(D.mois[mo][1])}, ${tx(T.an,{n:D.mois[mo][0]})}`],[T.jeux,grc(D.jeux[Math.floor(mod(t+8/90,4))].slice(1).join(" "))],[T.callippe,tx(T.periode,{n:Math.floor(mod(t/19,4))+1})],[T.saros,tx(T.mois_n,{n:sa})],[T.eclipse,ec?T[{Lune:"L",Soleil:"S"}[ec]||"LS"]:T.aucune],[T.exeligmos,tx(T.heures,{n:[0,8,16][Math.floor(mod(t*235/19/223,3))]})]);$("#lec").innerHTML=L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}
function horloge(){const v=vitesse()*AN;const n=v<9.95&&v%1>.04?nf(v):String(Math.round(v));$("#vit-o").textContent=v<.99?ui("s_jour",{n:Math.round(1/v)}):ui(n==="1"?"jour_s":"jours_s",{n});$("#an").textContent=Cosmos.dateLocale(Cosmos.instant(t));$("#vit").setAttribute("aria-valuetext",$("#vit-o").textContent);$("#tps").setAttribute("aria-valuetext",$("#an").textContent);$("#l-moy").hidden=!(lumiere==="cycle"&&moyenne>.5)}
const pauser=x=>{marche=x;const b=$("#marche");b.textContent=ui(x?"pause":"lecture");b.dataset.marche=x;sale=true};

// ---- atelier antique : même machine, debout sur un établi
function ambiance(){const pm=new THREE.PMREMGenerator(R);S.background.setHex(0x0b0705);hemi.visible=l1.visible=false;ant.env=pm.fromScene(S,.02,20,9000,{position:new THREE.Vector3(0,40,20)}).texture;pm.dispose();}
function entrer(x){document.body.classList.toggle("antique",x);$("#antique").checked=x;if(x&&!ant&&ACT[0]){avec(ACT[0]);ant=decorAntique(D,leger);S.add(ant.racine);ant.racine.position.y=D.cote[0][1]-14;
  for(const m of MACH.values())m.racine.visible=false;ant.maj(0,1,true,FIXE.nuit);ambiance();
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:0});comp=new THREE.EffectComposer(R,rt);const rp=new THREE.RenderPass(S,cam),origR=rp.render.bind(rp);rp.render=(...a)=>{R.info.autoReset=false;R.info.reset();origR(...a);statRendu={calls:R.info.render.calls,triangles:R.info.render.triangles};R.info.autoReset=true};comp.addPass(rp);comp.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(4,4),.24,.48,1.25));comp.addPass(new THREE.OutputPass)}
 deco=x?ant:null;if(ant)ant.racine.visible=x;S.environment=x?ant.env:null;S.background.setHex(x?0x0b0705:0x16201e);hemi.visible=!x;l1.visible=true;l1.intensity=x?.6:2.1;l1.color.setHex(x?0xffe6c8:0xffffff);charge=performance.now();R.shadowMap.enabled=ombres();R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;R.toneMapping=x?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;R.toneMappingExposure=1.02;for(const a of MACH.values())for(const m of a.M)for(const q of m.material)q.needsUpdate=true;taille();peindre();viser(true)}

// ---- choix des versions
let demande=0;const etat=(s,bouton)=>{const e=$("#attente");e.textContent=s;if(bouton){const b=document.createElement("button");b.textContent=ui("reessayer");b.onclick=bouton;e.append(b)}};
// Rend vrai quand les versions demandées sont à l'écran, faux si une autre demande a pris la suite. Lève une erreur si un fichier manque.
async function montrer(a,b=""){if(b===a)b="";const n=++demande,veut=[a,b].filter(Boolean);voulus=new Set(veut);let lent,annonce;try{const L=[];for(const c of veut){for(const m of[...MACH.values()])if(!voulus.has(m.cle)&&!ACT.includes(m))jeter(m);if(!MACH.has(c)){clearTimeout(lent);clearTimeout(annonce);const dire=()=>n===demande&&etat(ui("chargement",{v:nomV(c)}));visite?annonce=setTimeout(dire,1500):dire();lent=setTimeout(()=>n===demande&&etat(ui("lent",{v:nomV(c)})),6000)}L.push(await charger(c));if(n!==demande)return false}
  clearTimeout(lent);clearTimeout(annonce);choisi=null;const neuf=!vueC;ACT=L;for(const m of[...MACH.values()])if(!L.includes(m))jeter(m);avec(ACT[0]);etat("");selecteurs();if(neuf){vueC="complete";ecart=ecartC=0;entrer(!sobre)}else taille();charge=performance.now();fiche();detail();peindre();resumer();R.shadowMap.needsUpdate=true;return true}
 catch(e){clearTimeout(lent);clearTimeout(annonce);if(n!==demande||e instanceof Annule)return false;selecteurs();throw e}}
const selecteurs=()=>{if(ACT[0]){$("#va").value=ACT[0].cle;$("#vb").value=ACT[1]?.cle||""}};
const demander=(a,b)=>montrer(a,b).catch(()=>etat(ui("echec",{v:[a,b].filter(Boolean).map(nomV).join(" / ")}),()=>demander(a,b)));
function resumer(){if(!ACT[0])return;const[a,b]=ACT.map(m=>ORDRE.indexOf(m.cle)),deux=ACT.length>1,lo=deux?Math.min(a,b):a-1,hi=deux?Math.max(a,b):a,L=deux?ORDRE.slice(lo+1,hi+1):[ORDRE[a]],V=X.versions,v=V[ORDRE[a]];
 $("#resume").innerHTML=(deux?`<h2>${ui("change_de",{a:V[ORDRE[lo]].nom,b:V[ORDRE[hi]].nom})}</h2>`:`<h2>${v.nom}${v.nom===v.titre?"":` : ${v.titre}`}</h2><p>${v.p}</p><p>${v.c}</p><p>${v.r}</p>`)+[["mecanique","mecanique"],["histoire","histoire"],["fabrication","fabrication_"]].map(([k,n])=>{const q=L.flatMap(c=>V[c][k].map(x=>[V[c].nom,x]));return q.length?`<h3>${ui(n)}</h3><ul>${q.map(([c,x])=>`<li>${deux?`<b>${c}</b> `:""}${x}</li>`).join("")}</ul>`:""}).join("")+`<p class="menu">${ui(ACT.every(m=>m.cle==="original")?"credit_o":"credit")}</p>`}

// ---- gestes & marche libre à hauteur d'homme (ZQSD / WASD, flèches, manette Gamepad, pad tactile)
const el=R.domElement;let g0=null,bouge=0,balade=false;const pts=new Map,touches=new Set,padVec=[0,0];let gpPrevA=false,gpPrevB=false;
el.oncontextmenu=e=>e.preventDefault();
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)bouge=0;g0=e.button};
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||visite&&!visite.pause)return;const dx=e.clientX-p[0],dy=e.clientY-p[1],ec=()=>{const[a,b]=[...pts.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))},d0=pts.size===2?ec():0;p[0]=e.clientX;p[1]=e.clientY;bouge+=Math.abs(dx)+Math.abs(dy);
 if(pts.size===2)zoomer(d0/ec());
 else if(g0===2||e.shiftKey){avantFiltre=null;const k=C.d*.0008,r=new THREE.Vector3().setFromMatrixColumn(cam.matrix,0),u=new THREE.Vector3().setFromMatrixColumn(cam.matrix,1);cible.x-=(r.x*dx-u.x*dy)*k;cible.y-=(r.y*dx-u.y*dy)*k;cible.z-=(r.z*dx-u.z*dy)*k}
 else tourner(-dx*.006,dy*.006)};
const tourner=(a,b)=>{cible.az+=a;cible.el=borne(cible.el+b,balade?-1.18:-1.55,balade?1.25:1.55);sale=true},zoomer=k=>{avantFiltre=null;if(balade&&k>1.01)balade=false;cible.d=borne(cible.d*k,balade?12*eMin:40,3000);sale=true};
// Positionne le visiteur à hauteur d'homme (1,64 m au-dessus du sol SOL = -780 -> y = +860 mm) et permet d'avancer jusqu'au balcon
// Gestes contextuels : un tour réel, deux raccourcis calendaires et le retour à l'établi.
const gestes=document.createElement("div");gestes.id="gestes-manivelle";gestes.className="geste-scene";gestes.hidden=true;scene.append(gestes);
const placeAssise=document.createElement("button");placeAssise.type="button";placeAssise.id="geste-assise";placeAssise.className="geste-scene";placeAssise.hidden=true;scene.append(placeAssise);
const pasManivelle=(m,mode)=>mode==="lunaison"?19/235:mode==="an"?1:1/Math.abs(m.D.manivelle);
function tournerManivelle(m,mode="tour"){if(visite||!m?.D.manivelle)return;pauser(false);Cosmos.effacer();manivTour+=pasManivelle(m,mode);manivFlash=1;sale=true}
function retourAssise(){if(!balade||!deco||visite)return;touches.clear();padVec[0]=padVec[1]=0;padKnob.style.transform="";viser();el.focus({preventScroll:true})}
for(const [mode,icone,cle] of [["tour","↻","geste_tour"],["lunaison","☾","geste_lune"],["an","☉","geste_an"]]){const b=document.createElement("button");b.type="button";b.dataset.mode=mode;b.dataset.ta=cle;const i=document.createElement("span");i.textContent=icone;i.setAttribute("aria-hidden","true");const l=document.createElement("span");l.dataset.t=cle;b.append(i,l);b.onclick=()=>tournerManivelle(ACT[0],mode);gestes.append(b)}
placeAssise.dataset.t="geste_assise";placeAssise.dataset.ta="geste_assise";placeAssise.onclick=retourAssise;
for(const e of [gestes,placeAssise])e.onpointerdown=x=>x.stopPropagation();
const vGeste=new THREE.Vector3;
function projeterGeste(o,z,local){o.updateWorldMatrix(true,false);vGeste.copy(local).applyMatrix4(o.matrixWorld);const distance=vGeste.distanceTo(cam.position);vGeste.project(cam);const x=z.x+(vGeste.x+1)*z.w/2,y=z.y+(1-vGeste.y)*z.h/2;return {x,y,distance,visible:vGeste.z>=-1&&vGeste.z<=1&&x>=LIBRE.x+8&&x<LIBRE.x+LIBRE.w-8&&y>=LIBRE.y+8&&y<LIBRE.y+LIBRE.h-8}}
const tabouret=()=>ant?.objets.find(([nom])=>nom==="tabouret")?.[1]?.[0];
function majGestes(m,z){const libre=!visite&&ACT.length===1,q=m.PN.crank_arm||m.PN.a_shaft;let pos=null;if(libre&&q?.visible&&m.D.manivelle){pos=projeterGeste(q,z,q.geometry.boundingSphere.center);if(balade&&pos.distance>1800*eMin)pos=null}gestes.hidden=!pos?.visible;if(!gestes.hidden){const w=gestes.offsetWidth||160,x=borne(pos.x+18,LIBRE.x+6,Math.max(LIBRE.x+6,LIBRE.x+LIBRE.w-w-6)),y=borne(pos.y-24,LIBRE.y+6,LIBRE.y+LIBRE.h-52);gestes.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`}placeAssise.hidden=!(libre&&deco&&balade);if(!placeAssise.hidden){const o=tabouret(),p=o&&projeterGeste(o,z,new THREE.Vector3(0,490,0));const w=placeAssise.offsetWidth||130,x=p?.visible&&p.distance<2400*eMin?p.x-w/2:LIBRE.x+(LIBRE.w-w)/2,y=p?.visible&&p.distance<2400*eMin?p.y-44:LIBRE.y+LIBRE.h-55;placeAssise.style.transform=`translate(${Math.round(borne(x,LIBRE.x+6,Math.max(LIBRE.x+6,LIBRE.x+LIBRE.w-w-6)))}px,${Math.round(borne(y,LIBRE.y+6,LIBRE.y+LIBRE.h-46))}px)`}}
function entrerBalade(){
 if(!deco||visite&&!visite.pause)return false;
 const e=eMin,yOeil=yHaut+860*e;
 if(!balade){
  const [u]=axes(C.az,C.el);
  const p=bornerSalle([C.x+C.d*u.x,yOeil,C.z+C.d*u.z]);
  cible.x=p[0];cible.y=yOeil;cible.z=p[2];cible.d=12*e;cible.f=50;
  cible.el=borne(C.el,-.85,.85);
  balade=true;avantFiltre=null;sale=true;
 }else cible.y=yOeil;
 return true;
}
function deplacerPied(av,dr,dt,vite=1){
 if(!entrerBalade())return;
 const e=eMin,vit=1600*e*vite*dt;
 const fx=-Math.sin(C.az),fz=-Math.cos(C.az),rx=Math.cos(C.az),rz=-Math.sin(C.az);
 let nx=cible.x+(fx*av+rx*dr)*vit,nz=cible.z+(fz*av+rz*dr)*vit;
 // Glissement souple autour de l'établi central (ne bloque pas le passage vers la baie et le balcon)
 const tx=1120*e,tz0=-500*e,tz1=590*e;
 if(Math.abs(nx)<tx&&nz>tz0&&nz<tz1){
  if(Math.abs(cible.x)>=tx)nx=Math.sign(cible.x)*tx;
  else nz=cible.z<=tz0?tz0:tz1;
 }
 const p=bornerSalle([nx,cible.y,nz]);
 cible.x=p[0];cible.z=p[2];sale=true;
}
// Pad tactile discret en bas à gauche (écrans tactiles uniquement, jamais en visite guidée ni hors atelier)
const padEl=document.createElement("div");padEl.id="pad-marche";padEl.setAttribute("role","application");padEl.setAttribute("aria-label","Déplacement");
const padKnob=document.createElement("i");padEl.append(padKnob);scene.append(padEl);
let padId=null;
const majPad=()=>{padEl.dataset.actif=TACTILE&&deco&&!visite?"1":"0"};
padEl.addEventListener("pointerdown",e=>{e.stopPropagation();padEl.setPointerCapture(e.pointerId);padId=e.pointerId;padEl.classList.add("actif");const r=padEl.getBoundingClientRect();const x=borne((e.clientX-(r.left+r.width/2))/(r.width*.38),-1,1),y=borne((e.clientY-(r.top+r.height/2))/(r.height*.38),-1,1);padVec[0]=x;padVec[1]=y;padKnob.style.transform=`translate(${x*24}px,${y*24}px)`});
padEl.addEventListener("pointermove",e=>{if(e.pointerId!==padId)return;e.stopPropagation();const r=padEl.getBoundingClientRect();const x=borne((e.clientX-(r.left+r.width/2))/(r.width*.38),-1,1),y=borne((e.clientY-(r.top+r.height/2))/(r.height*.38),-1,1);const l=Math.hypot(x,y),k=l>1?1/l:1;padVec[0]=x*k;padVec[1]=y*k;padKnob.style.transform=`translate(${padVec[0]*24}px,${padVec[1]*24}px)`});
const finPad=e=>{if(e.pointerId!==padId)return;e.stopPropagation();padId=null;padVec[0]=padVec[1]=0;padEl.classList.remove("actif");padKnob.style.transform=""};
padEl.addEventListener("pointerup",finPad);padEl.addEventListener("pointercancel",finPad);

el.onpointerup=e=>{pts.delete(e.pointerId);if(bouge<5&&e.button===0&&!visite){const i=ZONES.findIndex(z=>e.clientX>=z.x&&e.clientX<z.x+z.w&&e.clientY>=z.y&&e.clientY<z.y+z.h);if(i<0||!ACT[i])return;if(Cosmos.pointer(e))return;const z=ZONES[i],r=new THREE.Raycaster;cadrer(z);caler();cam.updateMatrixWorld();r.setFromCamera(new THREE.Vector2((e.clientX-z.x)/z.w*2-1,1-(e.clientY-z.y)/z.h*2),cam);ACT[i].racine.updateMatrixWorld(true);const h=r.intersectObjects(ACT[i].M.filter(m=>m.visible&&m.material[0].opacity>.2),false)[0];if(balade&&deco&&ACT.length===1){const o=tabouret();if(o){o.updateWorldMatrix(true,true);const siege=r.intersectObject(o,true)[0];if(siege&&siege.distance<2400*eMin&&(!h||siege.distance<h.distance)){retourAssise();return}}}if(h&&h.object.userData.groupe==="manivelle"&&ACT[i].D.manivelle){choisir(h.object);tournerManivelle(ACT[i]);return}choisir(h?h.object:null)}};el.onpointercancel=e=>pts.delete(e.pointerId);
el.addEventListener("wheel",e=>{e.preventDefault();if(!visite||visite.pause)zoomer(Math.exp(e.deltaY*.0011))},{passive:false});
const estChamp=t=>t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName);
// Clavier : ZQSD (AZERTY) / WASD (QWERTY) via e.code physique + Flèches (avancer/reculer à hauteur d'homme + tourner gauche/droite)
window.addEventListener("keydown",e=>{
 if($("#atelier")?.hidden||estChamp(e.target))return;
 const c=e.code;
 if(deco&&(!visite||visite.pause)&&(c==="KeyW"||c==="KeyS"||c==="KeyA"||c==="KeyD"||(!e.shiftKey&&(c==="ArrowUp"||c==="ArrowDown")))){
  e.preventDefault();touches.add(c);entrerBalade();return;
 }
 if(c==="ArrowLeft"||c==="ArrowRight"){
  e.preventDefault();touches.add(c);tourner(c==="ArrowLeft"?.12:-.12,0);return;
 }
 if(e.target===el){
  const f={ArrowUp:()=>tourner(0,.1),ArrowDown:()=>tourner(0,-.1),"+":()=>zoomer(.88),"=":()=>zoomer(.88),"-":()=>zoomer(1.14)," ":()=>visite?pauseVisite():pauser(!marche)}[e.key];
  if(f){e.preventDefault();f()}
 }
});
window.addEventListener("keyup",e=>{touches.delete(e.code)});
window.addEventListener("blur",()=>{touches.clear();padVec[0]=padVec[1]=0;padKnob.style.transform=""});

// ---- images
let avant=0,nb=0,tl=0,hor=0,imp=0,actif=false,boucleId=0,statRendu={calls:0,triangles:0};
function lireManette(dt){
 if(!deco||visite&&!visite.pause||!navigator.getGamepads)return false;
 const pads=navigator.getGamepads();let bougeGP=false;
 for(const gp of pads){
  if(!gp||!gp.connected)continue;
  const dz=v=>Math.abs(v)>.16?(v-Math.sign(v)*.16)/.84:0;
  let lx=dz(gp.axes[0]||0),ly=dz(gp.axes[1]||0);
  const rx=dz(gp.axes[2]||0),ry=dz(gp.axes[3]||0);
  if(gp.buttons[12]?.pressed)ly=-1;if(gp.buttons[13]?.pressed)ly=1;
  if(gp.buttons[14]?.pressed)lx=-1;if(gp.buttons[15]?.pressed)lx=1;
  const sprint=(gp.buttons[7]?.value>.4||gp.buttons[10]?.pressed)?1.55:1;
  if(Math.abs(lx)>.01||Math.abs(ly)>.01){deplacerPied(-ly,lx,dt,sprint);bougeGP=true}
  if(Math.abs(rx)>.01||Math.abs(ry)>.01){tourner(-rx*2.1*dt,ry*1.6*dt);bougeGP=true}
  const bA=!!gp.buttons[0]?.pressed,bB=!!gp.buttons[1]?.pressed;
  if(bA&&!gpPrevA)pauser(!marche);
  if(bB&&!gpPrevB)vue("complete");
  gpPrevA=bA;gpPrevB=bB;
  break;
 }
 return bougeGP;
}
function boucle(n){boucleId=requestAnimationFrame(boucle);if(econome&&n-avant<24)return;const brut=avant?Math.max(0,(n-avant)/1000):0,dt=Math.min(.1,brut);avant=n;if(!ACT.length)return;
 majPad();
 // Déplacement continu clavier (ZQSD/WASD + flèches) + pad tactile + manette Gamepad
 let marcheActif=false;
 if(deco&&(!visite||visite.pause)){
  let av=0,dr=0,rot=0;
  if(touches.has("KeyW")||touches.has("ArrowUp"))av+=1;
  if(touches.has("KeyS")||touches.has("ArrowDown"))av-=1;
  if(touches.has("KeyD"))dr+=1;
  if(touches.has("KeyA"))dr-=1;
  if(balade&&touches.has("ArrowLeft"))rot+=1;
  if(balade&&touches.has("ArrowRight"))rot-=1;
  av-=padVec[1];dr+=padVec[0];
  if(Math.abs(av)>.01||Math.abs(dr)>.01){deplacerPied(av,dr,dt,touches.has("ShiftLeft")||touches.has("ShiftRight")?1.55:1);marcheActif=true}
  if(rot){tourner(rot*1.7*dt,0);marcheActif=true}
  if(lireManette(dt))marcheActif=true;
 }
 if(marche&&!glisse){const depart=t;avancerTemps(brut);if(!visite&&onglet==="cosmos")Cosmos.arreter(depart,t);$("#tps").value=t;sale=true}if(glisse>0)glisse=Math.max(0,glisse-brut);
 // Impulsion manivelle : 1 clic = 1 tour exact de manivelle (accélération fluide du temps mécanique correspondant)
 if(manivTour>0&&!visite){
  const tour1=1/Math.abs(ACT[0]?.D?.manivelle||4.65);
  const vitTour=tour1/.95; // ~0,95 s par tour complet de manivelle
  const step=Math.min(manivTour,dt*vitTour*(.35+1.15*Math.min(1,manivTour/tour1)));
  placerTemps(t+step);manivTour=Math.max(0,manivTour-step);$("#tps").value=t;sale=true;
 }
 // Éclat incitatif discret sur la manivelle quand le visiteur s'approche de la machine
 if(!visite&&ACT[0]){
  const dMac=Math.hypot(cam.position.x,cam.position.y-(yHaut+150*eMin),cam.position.z);
  const proche=dMac<780*eMin;
  if(manivCooldown>0)manivCooldown=Math.max(0,manivCooldown-dt);
  if(proche&&!manivProche&&manivCooldown<=0){manivFlash=1;manivCooldown=6}
  manivProche=proche;
  if(manivFlash>0){manivFlash=Math.max(0,manivFlash-dt*1.05);sale=true}
 }
 for(const k in C){const d=cible[k]-C[k];if(!visite&&Math.abs(d)>1e-4){C[k]+=d*Math.min(1,dt*9);sale=true}}
 if(visite)avancerVisite(dt);else if(Math.abs(ecartC-ecart)>1e-4){ecart+=(ecartC-ecart)*Math.min(1,dt*7);if(Math.abs(ecartC-ecart)<.002)ecart=ecartC;sale=true}
 const bougeait=sale,c=ciel(dt);if(moyenne>0&&moyenne<1)sale=true;
 if(deco){if(!calme)hor+=dt;const k=calme?1:Math.min(1,dt*5);for(const m of ACT){const v=$("#replique").checked?1/m.D.E:1;if(Math.abs(v-m.e)>1e-4){m.e+=(v-m.e)*k;sale=true}}if(!sale&&!calme&&++imp%(econome?4:2)===0)sale=true;}
 mesurer(n,brut,marcheActif||pts.size>0||glisse>0||visite&&!visite.pause||Math.abs(ecartC-ecart)>1e-3||Math.abs(cible.az-C.az)+Math.abs(cible.el-C.el)>.004||Math.abs(cible.d-C.d)>C.d*.004);
 if(sale)dessiner(n,c,bougeait);window.images=nb}
// mode léger, boîtier fermé : ce que les façades cachent n'est pas dessiné. L'état des pièces, lui, ne change pas
const CACHES=new Set(["arriere","train"]);
function dessinerLeger(){const ferme=ecart===0&&suivi===null&&vueC!=="transparente"&&cam.position.z>D.cote[0][2]+40&&["avant","boitier"].every(g=>M.some(q=>q.visible&&q.userData.groupe===g))&&M.every(q=>q.visible||!["avant","boitier"].includes(q.userData.groupe)),L=ferme?M.filter(q=>q.visible&&CACHES.has(q.userData.groupe)):[];for(const q of L)q.visible=false;R.render(S,cam);for(const q of L)q.visible=true}
function dessiner(n,c,bougeait){sale=false;const deux=ACT.length>1;R.setScissorTest(deux);for(const m of MACH.values())m.racine.visible=false;
  ACT.forEach((m,i)=>{avec(m);const z=ZONES[i],h=ecart*ETABLI;m.racine.visible=true;poser(t);
   // Reflet flash doré bref sur la manivelle lors de l'approche ou du clic (incitation naturelle sans modifier peindre1)
   const fM=manivFlash>0&&!histo?Math.sin(manivFlash*Math.PI)*(0.45+0.55*Math.sin(manivFlash*Math.PI*2.5)**2):0;
   const sauveEm=[];
   if(fM>.01)for(const q of m.M)if(q.userData.groupe==="manivelle")for(const mt of q.material)if(mt.role===0){sauveEm.push([mt,mt.emissive.getHex(),mt.emissiveIntensity]);mt.emissive.setHex(0xffd27a);mt.emissiveIntensity=1.6*fM}
   if(deco){eMin=Math.min(...ACT.map(a=>a.e));ant.racine.scale.setScalar(SURFACE.E.value=m.e);ant.racine.position.y=D.cote[0][1]-14*m.e-h;yHaut=Math.max(...ACT.map(a=>a.D.cote[0][1]-14*a.e-h));ant.maj(hor,m.e,calme,{...c,planetes:Cosmos.projeter(c)},lune=elongation(t));S.environmentIntensity=.95+.5*c.jour;if(ombres()&&(deux?!cranNet||bougeait:bougeait&&nb%(poche?6:3)===0||nb<4))R.shadowMap.needsUpdate=true}
   cadrer(z);caler();R.setViewport(z.x,innerHeight-z.y-z.h,z.w,z.h);R.setScissor(z.x,innerHeight-z.y-z.h,z.w,z.h);if(econome){R.info.autoReset=false;R.info.reset();dessinerLeger();statRendu={calls:R.info.render.calls,triangles:R.info.render.triangles};R.info.autoReset=true}else if(deco)comp.render();else R.render(S,cam);
   for(const[mt,hx,ei]of sauveEm){mt.emissive.setHex(hx);mt.emissiveIntensity=ei}
   const pris=[];coter(m,z,pris);etiquettes(z,pris);if(i===0)majGestes(m,z);m.racine.visible=false});avec(ACT[0]);SON.suivre(cam,deco&&ant.racine,c,t*AN);if(n-tl>140||!marche){tl=n;horloge();if($("#p-cadrans").offsetParent)lire(t);if(onglet==="cosmos")Cosmos.lire()}nb++}
// Fondu enchaîné : une copie de l'image reste devant pendant que la scène change dessous, puis s'efface.
// Le navigateur anime l'opacité à part : le fondu reste fluide même si le modèle suivant occupe le processeur.
let voile=null;
function figer(){if(!ACT.length||document.hidden)return;dessiner(performance.now(),ciel(0),false);const s=R.domElement,c=document.createElement("canvas");c.className="voile";c.setAttribute("aria-hidden","true");c.width=s.width;c.height=s.height;c.style.width=s.clientWidth+"px";c.style.height=s.clientHeight+"px";c.getContext("2d").drawImage(s,0,0);voile?.remove();voile=c;s.after(c);scene.classList.add("fondu")}
function fondre(ms=1400){const v=voile;scene.classList.remove("fondu");if(!v)return;voile=null;requestAnimationFrame(()=>requestAnimationFrame(()=>{const a=v.animate([{opacity:1},{opacity:0}],{duration:calme?400:ms,easing:"ease-in-out",fill:"forwards"}),f=()=>v.remove();a.onfinish=a.oncancel=f;setTimeout(f,ms+1500)}))}
document.addEventListener("visibilitychange",()=>{avant=0;SON.dormir(document.hidden)});
// iOS peut reprendre la mémoire graphique : on repart en économie au lieu de laisser un écran noir
R.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();$("#q-eco").checked=true});R.domElement.addEventListener("webglcontextrestored",()=>{const x=!!deco;if(ant){for(const m of MACH.values())m.racine.visible=false;ant.racine.visible=true;ambiance()}profiler("eco");entrer(x)});
