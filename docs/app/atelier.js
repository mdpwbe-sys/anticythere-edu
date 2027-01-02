/* Anticythère Edu, ATSETOP, CC BY 4.0. Moteur et lois de mouvement d'après taciclei (MIT). Océan FFT d'après IanCadle/Ultra-Water (MIT). Voir LICENCES. */
window.ANTI.change={"r2":["metonic_slider","saros_slider","back_plate","saros_pointer","metonic_pointer"],"r3":["back_plate","front_plate","dragon_hand","ring_mercury","ring_venus","ring_trueSun","ring_mars","ring_jupiter","ring_saturn","olympiad_pointer","calendar_ring","parapegma_1","parapegma_2","case_left","case_bottom","case_top","case_cover_front","case_cover_back","calendar_peg_1","calendar_peg_2","calendar_peg_3","earth_dome","case_right","case_corner_1","case_corner_2","case_corner_3","case_corner_4"],"r4":["back_plate","front_plate","calendar_ring","parapegma_1","parapegma_2","case_cover_back"],"r5":["back_plate","front_plate","dragon_hand","ring_mercury","ring_venus","ring_mars","ring_jupiter","ring_saturn","calendar_ring","parapegma_1","parapegma_2","case_cover_back"]};
// Surface des matières : micro-relief, brillance inégale, usure et patine, projetés sur les trois axes (aucune coordonnée à préparer, aucune géométrie modifiée).
// P : ech (mm par motif), relief, brille, teinte, raies (rayures, brosse), fil (veines de bois le long de y), tour (stries de tournage), vert (vert-de-gris), use (poli d'usage)
const SURFACE=(()=>{let tex=null;
 const faire=()=>{let g=77;const al=()=>(g=g*16807%2147483647)/2147483647,N=leger&&!poche?256:512,A=new Float32Array(N*N),B=new Float32Array(N*N),L=new Float32Array(N*N);
  const octave=(T,n,a)=>{const v=Array.from({length:n*n},al);for(let j=0;j<N;j++){const y=j/N*n,J=y|0;let f=y-J;f*=f*(3-2*f);const r0=J%n*n,r1=(J+1)%n*n;for(let i=0;i<N;i++){const x=i/N*n,I=x|0;let u=x-I;u*=u*(3-2*u);const k=I%n,l=(I+1)%n,p=v[r0+k]+(v[r0+l]-v[r0+k])*u,q=v[r1+k]+(v[r1+l]-v[r1+k])*u;T[j*N+i]+=a*(p+(q-p)*f-.5)}}};
  for(const[n,a]of[[6,.35],[13,.3],[29,.26],[61,.22],[127,.17]])octave(A,n,a);for(const[n,a]of[[3,.6],[7,.45],[17,.25],[41,.15]])octave(L,n,a);
  // piqûres
  for(let k=0;k<N*1.6;k++){const x=al()*N|0,y=al()*N|0,R=1+al()**3*N/90,a=.12+.35*al(),q=Math.ceil(R);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const d=Math.hypot(i,j)/R;if(d<1)A[(y+j+N)%N*N+(x+i+N)%N]-=a*(1-d*d)}}
  // rayures presque parallèles
  for(let k=0;k<N*3.4;k++){let x=al()*N,y=al()*N,n=N*(.08+.6*al()**2)|0,a=(al()-.62)*.5,p=(al()-.5)*(al()<.08?.5:.05);for(let i=0;i<n;i++){B[((y|0)+N)%N*N+((x|0)+N)%N]+=a*Math.sin(Math.PI*i/n);x++;y+=p}}
  const t=(H,C)=>{const d=new Uint8Array(N*N*4),b=x=>x<0?0:x>255?255:x;for(let j=0,o=0;j<N;j++)for(let i=0;i<N;i++,o++){d[o*4]=b(128+(H[o]-H[j*N+(i+1)%N])*210);d[o*4+1]=b(128+(H[o]-H[(j+1)%N*N+i])*210);d[o*4+2]=b(128+H[o]*190);d[o*4+3]=b(128+C[o]*170)}const q=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=THREE.LinearFilter;q.minFilter=THREE.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=8;q.needsUpdate=true;return q};return[t(A,L),t(B,L)]};
 const V=`varying vec3 vTx;void main(){`,VB=`#include <begin_vertex>
 vec3 eTx=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))/uE;vTx=position*eTx;
 #ifdef USE_INSTANCING
 vTx=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+instanceMatrix[3].xyz*1.37;
 #endif
`,F=`varying vec3 vTx;uniform mat3 normalMatrix;uniform sampler2D tGr,tRa;uniform vec4 uA,uB;uniform float uS,uMarbre;
 void trois(sampler2D s,vec3 q,vec3 w,out vec3 g,out vec2 v){vec4 a=texture2D(s,q.yz+.13),b=texture2D(s,q.yx+.41),c=texture2D(s,q.xz+.77);g=w.x*vec3(0.,a.r-.5,a.g-.5)+w.z*vec3(b.g-.5,b.r-.5,0.)+w.y*vec3(c.r-.5,0.,c.g-.5);v=w.x*a.ba+w.z*b.ba+w.y*c.ba-.5;}
 void main(){`;
 const MAP=`#include <map_fragment>
 vec3 wT=abs(normalize(cross(dFdx(vTx),dFdy(vTx))+1e-9));wT=pow(wT,vec3(6.));wT/=wT.x+wT.y+wT.z;vec3 gA,gB,gC;vec2 hA,hB,hC;trois(tGr,vTx/uS,wT,gA,hA);trois(tGr,vTx/(uS*5.3)+.3,wT,gC,hC);trois(tRa,vTx/vec3(uS*1.9),wT,gB,hB);
 vec3 gF=vec3(0.);float fil=0.;if(uB.x>0.){vec2 hF;trois(tRa,vTx/vec3(34.,420.,34.)+.05*hC.y,wT,gF,hF);vec2 hG;vec3 gG;trois(tGr,vTx/vec3(60.,1500.,60.)+.2,wT,gG,hG);gF*=vec3(1.,.1,1.);fil=hF.x*1.1+hG.y*.9;}
 float st=uB.y>0.?texture2D(tRa,vec2(.3,vTx.y/46.)).b-.5+.5*(texture2D(tRa,vec2(.7,vTx.y/130.)).b-.5):0.;
 float creux=clamp(hA.x*.8+hC.x*1.1,-1.,1.);diffuseColor.rgb*=max(.25,1.+uA.z*(1.5*hC.y+.9*hA.x+.5*hA.y)+uA.w*.35*hB.x+uB.x*fil*1.25+uB.y*st*.6);
 // Veines minérales déformées par deux échelles de bruit, continues autour du fût.
 if(uMarbre>0.){
  float lit=dot(vTx,vec3(.0032,.0014,-.0021))+.48*hC.y+.13*hC.x+.038*hA.y;
  float ecart=abs(fract(lit)-.5);
  float veine=(1.-smoothstep(.002,.019+fwidth(lit),ecart))*(.5+.5*smoothstep(-.2,.2,hA.y));
  diffuseColor.rgb*=1.-vec3(.16,.18,.19)*veine-.064*(1.-smoothstep(.0,.13,ecart));
 }
 float vg=uB.z*smoothstep(.02,.34,hC.y*.9-hA.x*.55+.05);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.40,.34)+vec3(.012,.040,.030),vg);
 diffuseColor.rgb*=mix(1.,1.-.55*(1.-smoothstep(-.45,.0,creux)),min(.6,uA.x*1.3));
`;
 const RO=`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+uA.y*(1.25*hC.y-.9*hA.x+.5*hA.y)-uA.w*.5*hB.x+uB.x*.35*fil+vg*.45-uB.w*smoothstep(.0,.35,hC.x+.1)*.22,.07,1.);
`,ME=`#include <metalnessmap_fragment>
 metalnessFactor*=1.-.8*vg;
`,NO=`#include <normal_fragment_maps>
 {vec3 gT=gA*uA.x*1.9+gC*uA.x*1.5+gB*uA.w*1.5+gF*uB.x*1.5;gT.y+=uB.y*(texture2D(tRa,vec2(.3,vTx.y/46.)).r-.5+texture2D(tRa,vec2(.3,vTx.y/46.)).g-.5)*1.2;normal=normalize(normal+normalMatrix*gT*faceDirection);}
`;
 const E={value:1};
 const regler=(m,P)=>{const u=m.userData.surface;if(!u)return;u.uA.value.set(P.relief||0,P.brille||0,P.teinte||0,P.raies||0);u.uB.value.set(P.fil||0,P.tour||0,P.vert||0,P.use||0);u.uS.value=P.ech||40;u.uMarbre.value=P.marbre||0};
 return{E,regler,simple:false,poser(m,P){tex??=faire();const u=m.userData.surface={uA:{value:new THREE.Vector4},uB:{value:new THREE.Vector4},uS:{value:40},uMarbre:{value:0},uE:E,tGr:{value:tex[0]},tRa:{value:tex[1]}};regler(m,P);m.customProgramCacheKey=()=>"surface"+SURFACE.simple;m.onBeforeCompile=s=>{if(SURFACE.simple)return;Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace("void main() {","uniform float uE;"+V).replace("#include <begin_vertex>",VB);s.fragmentShader=s.fragmentShader.replace("void main() {",F).replace("#include <map_fragment>",MAP).replace("#include <roughnessmap_fragment>",RO).replace("#include <metalnessmap_fragment>",ME).replace("#include <normal_fragment_maps>",NO)};return m}}})();

// Heritage Engine · paramètres illustratifs méditerranéens, aucune météo observée.
// Latitude, longitude, moyenne et amplitude thermiques (°C), réserve hydrique, vent d'été.
const Saisons=(()=>{
 const profil=(lat,lon,moyenne,amplitude,reserve,etesien)=>({lat,lon,moyenne,amplitude,reserve,etesien});
 const profils={
  Rhodes:profil(36.44,28.23,19.5,8,.64,.26),
  Athènes:profil(37.98,23.73,18.5,10,.51,.22),
  Ambracie:profil(39.16,20.99,17,10,.83,.08),
  Alexandrie:profil(31.20,29.92,20.5,6.6,.24,.14),
  Syracuse:profil(37.07,15.29,18.7,8,.60,.09)
 };
 const rad=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x));
 // Longitude solaire apparente approchée de date, jamais utilisée dans les lois R5.
 function soleil(jd,lat,theta){
  const T=(jd-2451545)/36525;
  const M=(357.52911+T*(35999.05029-.0001537*T))*rad;
  const L=280.46646+T*(36000.76983+.0003032*T);
  const C=(1.914602-T*(.004817+.000014*T))*Math.sin(M)+(.019993-.000101*T)*Math.sin(2*M)+.000289*Math.sin(3*M);
  const longitude=((L+C-.00569-.00478*Math.sin((125.04-1934.136*T)*rad))%360+360)%360;
  const l=longitude*rad,e=(23.43929-.013004*T)*rad,p=lat*rad;
  const decl=Math.asin(Math.sin(e)*Math.sin(l)),ad=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l));
  const sinAlt=Math.sin(p)*Math.sin(decl)+Math.cos(p)*Math.cos(decl)*Math.cos(theta*rad-ad);
  const duree=24/Math.PI*Math.acos(Math.max(-1,Math.min(1,-Math.tan(p)*Math.tan(decl))));
  return {longitude,declinaison:decl/rad,duree,sinAlt}
 }
 function climat(p,longitude){
  const l=longitude*rad,ete=Math.sin(l-.51),sec=.5+.5*ete;
  const temperature=p.moyenne+p.amplitude*ete;
  const humidite=clamp(.17+.49*p.reserve+.21*Math.cos(l+.92));
  const secheresse=clamp(.11+.58*sec+.42*(.6-p.reserve)+.22*(.5-humidite));
  const floraison=Math.exp(5*(Math.cos(l-.65)-1))*(1-secheresse)*(.42+p.reserve);
  const nuages=clamp(.12+.46*humidite+.14*(1-sec));
  const vent=.84+.26*(1-sec)+p.etesien*sec*sec;
  return {temperature,humidite,secheresse,floraison,nuages,vent}
 }
 function calcul(i){
  const astro=soleil(i.jd,i.lat,i.theta);
  return {...astro,...climat(profils[i.lieu],astro.longitude)}
 }
 return {profils,soleil,climat,calcul}
})();

// Noyau physique et topographique Environment V2 (partagé entre l'atelier et le laboratoire graphique).
// Unités : mètres. Niveau moyen de la mer à MER = -38 m sous l'établi. Graines déterministes, zéro actif externe.
const ENV_MONDE=(()=>{
 const MER=-38,KC=4.4,TAU_=Math.PI*2;
 // Bruit de valeur déterministe, fBm et multifractale à crêtes pour le karst méditerranéen.
 const ha=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
 const br=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=ha(i,j),b=ha(i+1,j),c=ha(i,j+1),d=ha(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
 const fb=(x,y,n)=>{let s=0,a=.5;while(n--){s+=a*br(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
 const ridge=(x,y,n)=>{let s=0,a=.5,w=1;while(n--){let v=1-Math.abs(2*br(x,y)-1);v*=v*w;w=Math.min(1,Math.max(.2,v*1.8));s+=a*v;x=x*2.07+13.1;y=y*2.07+7.7;a*=.5}return s};

 // Pitons proches (<100 m) et îles / chaînes montagneuses égéennes lointaines (>100 m).
 const ILOTS=[
  [-34,-300,13,26],[-52,-322,9,17],[58,-395,15,33],[112,-610,19,38],
  [-62,-742,170,60],[-330,-1380,310,104],[520,-2500,540,162],[-900,-3300,860,228],[1500,-3800,740,185]
 ];

 // Sanctuaire dorique : repère local <-> monde exact (corrige le décalage d'esplanade V1 qui faisait flotter le mur droit).
 const TEMPLE={x:-22,z:-738,ry:.62,echelle:1.35,y:MER+60};
 const ct=Math.cos(TEMPLE.ry),st=Math.sin(TEMPLE.ry);
 const versMonde=(lx,lz)=>[TEMPLE.x+TEMPLE.echelle*(lx*ct+lz*st),TEMPLE.z+TEMPLE.echelle*(-lx*st+lz*ct)];
 const versTemple=(wx,wz)=>{
  const dx=(wx-TEMPLE.x)/TEMPLE.echelle,dz=(wz-TEMPLE.z)/TEMPLE.echelle;
  return[dx*ct-dz*st,dx*st+dz*ct]
 };
 // Esplanade étendue couvrant l'intégralité du temple, de l'autel et du mur de péribole (lx ∈ [-18,18], lz ∈ [-27,33]).
 const esp=(x,z)=>{
  const[lx,lz]=versTemple(x,z);
  const u=Math.max(0,Math.abs(lx)-18.5),v=Math.max(0,Math.abs(lz-3)-31.5);
  const q=Math.hypot(u,v);
  return Math.min(1,Math.max(0,1-q/24))
 };

 let sansPitons=false;
 const terre=(x,z)=>{
  const d=-z,e0=esp(x,z);
  const w=(1-e0)*(25*(fb(x/46,z/46,3)-.45)+9*(br(x/11,z/11)-.5)+4.5*(ridge(x/28+3,z/28-2,2)-.35));
  const f=Math.pow(1-Math.abs(2*br(x/38+5,z/38)-1),5)*16;
  // Falaise côtière sous le balcon (ligne d'eau à z ≈ -14,5 m, arase rocheuse à -5,5 m sous le soubassement maçonné) :
  // dégage totalement la vue mer et reste strictement sous le niveau du plancher de l'atelier.
  let s=z+14.5+1.8*Math.sin(x/14)+1.2*(br(x/7,z/7)-.5),H=32.5+1.1*br(x/9,z/9);
  const sBase=s,hBase=H;
  const pr=(k,h)=>{if(k>s){s=k;H=h}};
  // Rives gauche et droite de la calanque avec criques secondaires et caps karstiques.
  const g=Math.min(-x-58-.11*d-20*Math.sin(d/85+1),z+455+.5*Math.min(0,x+90))+w-f;
  const r=Math.min(x-54-.085*d-22*Math.sin(d/105+2.6),z+640-.4*Math.max(0,x-160))+w-f;
  const pl=(h,k)=>h+18*fb(x/115,z/115,3)+6*ridge(x/70+2,z/70+5,2)+k*Math.min(190,Math.max(0,s))**.9;
  pr(g,0);if(s===g)H=pl(40,.24);
  pr(r,0);if(s===r)H=pl(30,.17);
  // Raccord local des deux falaises au socle de l'atelier : conserver exactement le SDF côtier,
  // mais interpoler progressivement les altitudes des deux reliefs là où ils se rencontrent.
  // Sans ce raccord, le choix brutal du max crée une marche pouvant dépasser 18 m.
  const ss=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
  const sCote=Math.max(g,r),hCote=g>=r?pl(40,.24):pl(30,.17);
  const local=ss(-90,-35,z)*(1-ss(115,155,Math.abs(x)));
  const hRaccord=hBase+(hCote-hBase)*ss(-16,16,sCote-sBase);
  H+=(hRaccord-H)*local;
  // Soutien rocheux dédié sous le sanctuaire : prolonge naturellement l'acropole sous le péribole droit.
  if(e0>.001){
   const kAcro=42*e0-6+6*(fb(x/30,z/30,2)-.5);
   pr(kAcro,60);
  }
  for(const[a,b,R,h]of ILOTS){
   if(sansPitons&&R<100)continue;
   const e=R>100?R*.44:R,q=Math.hypot((x-a)/R,(z-b)/e);
   if(q<1.65){
    // Pitons karstiques (<100 m) : flancs sous-marins raides tombant vite en eau profonde (aucun faux haut-fond sableux)
    const k=(1-q)*e*(R>100?1:(q>1?2.85:1.25))+(R>100?w*2.1:w*.14);
    const crete=R>200?(.62+.58*ridge(x/190+a*.01,z/190+b*.01,3)):(.78+.44*fb(x/150,z/150,3));
    pr(k,R>100?h*(.32+.68*Math.min(1,Math.max(0,k)/(e*.68)))*crete:h*(.8+.3*br(x/6,z/6)))
   }
  }
  return[s,H]
 };

 // Altitude au-dessus du niveau moyen MER : bancs stratifiés, éboulis en pied de falaise, encoche d'érosion littorale.
 const haut=(x,z)=>{
  const[s,H]=terre(x,z);
  const k=Math.min(1,Math.max(0,(s+2.5)/15.5)),p=k*k*(3-2*k);
  // Gradins calcaires + talus d'éboulis doux à la base des falaises (s ∈ [0, 8]).
  const strates=.042*Math.sin(p*21+4*br(x/22,z/22))*Math.sin(p*Math.PI);
  const eboulis=s>-1&&s<9?1.35*Math.exp(-Math.pow((s-2.2)/3.2,2))*(.65+.7*br(x/9,z/9)):0;
  // Encoche marine discrète juste au-dessus de la ligne d'eau sur les falaises raides.
  const encoche=s>-.5&&s<2.8?-.42*Math.exp(-Math.pow((s-.9)/.8,2)):0;
  const m=p+strates;
  const y=-7.5+(H+7.5)*m+eboulis+encoche+(p>.88?1.8*(fb(x/8,z/8,2)-.42)+.9*ridge(x/18,z/18,2):0);
  let e=esp(x,z);e*=e*(3-2*e);
  // L'esplanade s'intègre sans marche artificielle tout en assurant une assise continue à y ≈ 60 m sous tout le péribole.
  return s>1?y+(60+.35*(br(x/3.5,z/3.5)-.5)*(1-e)-y)*e*Math.min(1,(s-1)/4):y
 };

 // Parement émergé seulement. La carte de profondeur et le SDF gardent leur surface de référence.
 const calcaire=(x,z)=>{
  const y=haut(x,z);
  if(y<=.45||z<=-19||Math.abs(x)>=32)return y;
  const doux=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  const poids=doux((y-.45)/3)*doux((32-Math.abs(x))/15)*doux((z+19)/5);
  const tilt=.12*x+.65*br(x*.37,z*.24);
  const lit=(y+tilt)/2.15,frac=lit-Math.floor(lit);
  const banc=1.48*(doux((frac-.23)/.54)-frac);
  // Deux familles de diaclases légèrement obliques, coupant des lits inclinés.
  const faille=u=>Math.max(0,1-7*Math.abs(u-Math.round(u)))**2;
  const joint=faille(.39*x+.08*z+.31*br(x*.31,z*.42))+.55*faille(.71*x-.34*z+2.7);
  const relief=banc-1.12*joint+1.15*(fb(x*1.6,z*1.6,3)-.45);
  return y+poids*(Math.min(33.05,y+relief)-y)
 };

 // Bathymétrie positive en mètres (0 sur la rive, jusqu'à 34 m au large), identique CPU/GPU.
 const profondeur=(x,z)=>{
  const[s]=terre(x,z);
  if(s>=0)return 0;
  const d=-s;
  return Math.min(34,.45*d+.038*d*d/(1+.04*d))
 };

 // Pente locale (0 = plat, 1 = vertical) pour les contraintes d'implantation géologique et végétale.
 const pente=(x,z)=>{
  const e=2.2,hx=(haut(x+e,z)-haut(x-e,z))/(2*e),hz=(haut(x,z+e)-haut(x,z-e))/(2*e);
  const g=Math.hypot(hx,hz);
  return g/Math.sqrt(1+g*g)
 };

 // Spectre de 6 ondes directionnelles de Gerstner (mer Égée mouvementée type Meltem, croisée en 3D).
 // Partagé à l'identique entre CPU navire (echantillonMer) et GPU vertex shader (écart < 0,1 mm).
 // [dx, dz, longueur d'onde m, cambrure Q, amplitude m, vitesse rad/s]
 const VAGUES=[
  [ .42,  .91, 52.0, .56, .68, 1.18],
  [-.64,  .77, 33.0, .54, .48, 1.46],
  [ .82,  .57, 20.5, .50, .31, 1.82],
  [-.88,  .47, 13.0, .46, .21, 2.24],
  [ .31, -.95,  8.2, .40, .13, 2.78],
  [-.96, -.28,  5.1, .35, .075, 3.45]
 ];

 // Sous-système de micro-marée méditerranéenne (approximation d'équilibre M2 + S2 :
 // ±0,08 m en morte-eau à ±0,20 m en vive-eau, non prédiction marégraphique historique locale).
 // Synchronisé à l'heure solaire locale p0 et à l'élongation lunaire el (sans modifier les calculs astronomiques R5).
 const maree=(p0,el,actif=true)=>actif?(.14*Math.cos(2*TAU_*(p0-(el??.5)))+.06*Math.cos(2*TAU_*p0)):0;

 const smoothstep=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
 // Évaluation CPU exacte du champ d'ondes de Gerstner (identique au vertex shader GPU : même bathymétrie,
 // même atténuation [0.06, 1], même shoaling, même distFade et même amplitude effective U.onde).
 const echantillonMer=(x,z,t,nivMaree=0,echelleOnde=1,profFn=profondeur)=>{
  const prof=profFn(x,z);
  const att=Math.min(1,Math.max(.06,prof/7.5))*echelleOnde;
  const shoal=1+.22*Math.exp(-Math.pow((prof-3.5)/2.8,2));
  const distFade=1-smoothstep(1600,5200,Math.hypot(x,z));
  let dx=0,dy=0,dz=0,nx=0,nz=0;
  for(const[wx,wz,lam,Q,amp,om]of VAGUES){
   const k=TAU_/lam,a=amp*att*shoal,ph=k*(wx*x+wz*z)-om*t;
   const c=Math.cos(ph),s=Math.sin(ph),wa=k*a;
   dx+=Q*a*wx*c;
   dz+=Q*a*wz*c;
   dy+=a*s;
   nx-=wx*wa*c;
   nz-=wz*wa*c;
  }
  dx*=distFade;dy*=distFade;dz*=distFade;nx*=distFade;nz*=distFade;
  const nl=Math.hypot(nx,1,nz);
  return{x:x+dx,y:MER+nivMaree+dy,z:z+dz,dy,nx:nx/nl,ny:1/nl,nz:nz/nl,prof,att}
 };

 // Direction solaire / lunaire STRICTEMENT UNIFIÉE (0° d'écart entre Soleil affiché et éclairage au-dessus de l'horizon).
 const lumiereUnifiee=(J,el)=>{
  const a=(J.p-.25)*TAU_;
  const sa=Math.sin(a),ca=Math.cos(a);
  const sx=-1.5*ca/KC,sy=(-.12+2.1*(J.saison?.sinAlt??sa))/KC,sz=-1;
  const sl=Math.hypot(sx,sy,sz);
  const sc=[sx/sl,sy/sl,sz/sl];
  // Direction solaire strictement unifiée : soleilLum === soleilCiel en tout point du cycle (0,000000° d'écart).
  // L'ombrage de relief (ombreRelief) garde lui-même son seuil rasant dir.y < 0.03 et la diffuse utilise max(0, dot(N, L)).
  const am=(J.p-.25-(el??.5))*TAU_;
  const mx=-1.5*Math.cos(am)/KC,my=(-.12+.56*Math.sin(am))/KC,mz=-1;
  const ml=Math.hypot(mx,my,mz);
  const phaseLune=.5-.5*Math.cos((el??.5)*TAU_);
  return{
   soleilCiel:sc,
   soleilLum:sc,
   luneCiel:[mx/ml,my/ml,mz/ml],
   hauteurSoleil:J.saison?.sinAlt??sa,
   phaseLune
  }
 };

 // Carte monde 384×384 (R: distance côte s, G: altitude normalisée, B: bathymétrie 0..34 m, A: variation sol).
 // Expose aussi profCarte(x, z) qui reproduit exactement le filtrage bilinéaire GPU (texture2D(carte, uc).b * 34).
 const DOM={x0:-480,lx:960,z0:-1180,lz:1220};
 const carteMonde=(T,N=384)=>{
  const d=new Uint8Array(N*N*4),cl=x=>x<0?0:x>255?255:x|0;
  sansPitons=false;
  for(let j=0;j<N;j++){
   const wz=DOM.z0+DOM.lz*(j+.5)/N;
   for(let i=0;i<N;i++){
    const wx=DOM.x0+DOM.lx*(i+.5)/N;
    const[s]=terre(wx,wz);
    const y=haut(wx,wz);
    const pr=s<0?Math.min(34,.45*(-s)+.038*s*s/(1+.04*(-s))):0;
    const o=(j*N+i)*4;
    d[o]=cl(128+s*2.6);
    d[o+1]=cl((y+10)/125*255);
    d[o+2]=cl(pr/34*255);
    d[o+3]=cl((.5+.5*(fb(wx/36,wz/36,2)-.5))*255);
   }
  }
  const tex=new T.DataTexture(d,N,N,T.RGBAFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.unpackAlignment=1;tex.needsUpdate=true;
  // Échantillonnage bilinéaire CPU identique au sampler2D LinearFilter du GPU
  const profCarte=(wx,wz)=>{
   const u=(wx-DOM.x0)/DOM.lx,v=(wz-DOM.z0)/DOM.lz;
   if(u<0||u>1||v<0||v>1)return 34;
   const fx=Math.min(N-1,Math.max(0,u*N-.5)),fy=Math.min(N-1,Math.max(0,v*N-.5));
   const i0=Math.floor(fx),j0=Math.floor(fy),i1=Math.min(N-1,i0+1),j1=Math.min(N-1,j0+1);
   const tx=fx-i0,ty=fy-j0;
   const bAt=(i,j)=>d[(j*N+i)*4+2]/255*34;
   const a=bAt(i0,j0)*(1-tx)+bAt(i1,j0)*tx,b_=bAt(i0,j1)*(1-tx)+bAt(i1,j1)*tx;
   return a*(1-ty)+b_*ty
  };
  tex.userData.profCarte=profCarte;
  return tex
 };

 const sansPitonsMode=v=>{sansPitons=!!v};
 return{MER,KC,ILOTS,TEMPLE,VAGUES,DOM,ha,br,fb,ridge,versMonde,versTemple,esp,terre,haut,calcaire,profondeur,pente,maree,echantillonMer,lumiereUnifiee,carteMonde,sansPitonsMode}
})();

// Simulation océanique spectrale FFT 4 cascades + champ eikonal côtier + texture d'écume procédurale + requête GPU navire.
// Adapté de IanCadle/Ultra-Water (Licence MIT, Copyright (c) 2026 Humpalumps) et Dave Hoskins (Hash without Sine, MIT).
// Voir ENVIRONMENT_V2_ASSET_LICENSES.md. Autonome, 100 % hors ligne, compatible Three.js 0.180+ WebGL2.
const OCEAN_FFT=(()=>{
 const G=9.81,SIGMA_RHO=7.4e-5,LOOP=300,INF=1e20;
 // Échelles calibrées pour une grande baie égéenne (ratios non entiers, sans houle atlantique démesurée)
 const CASCADE_LENGTHS=[280,52,10.5,2.0];

 // ---- 1. Passe plein écran partagée (triangle unique, GLSL3) ----
 const FS_VERT=`in vec3 position;
out vec2 vUv;
void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

 let fsGeo=null,fsCam=null;
 function mkQuad(T,mat){
  if(!fsGeo){
   fsGeo=new T.BufferGeometry();
   fsGeo.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
   fsCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  }
  const mesh=new T.Mesh(fsGeo,mat);
  mesh.frustumCulled=false;
  return{
   mesh,
   set material(m){mesh.material=m},
   get material(){return mesh.material},
   render(r,rt){r.setRenderTarget(rt);r.render(mesh,fsCam)}
  };
 }
 function rawPass(T,frag,uniforms={}){
  return new T.RawShaderMaterial({
   glslVersion:T.GLSL3,vertexShader:FS_VERT,fragmentShader:frag,uniforms,depthTest:false,depthWrite:false
  });
 }

 // ---- 2. Simulation FFT Tessendorf 4 cascades (Stockham radix-2 MRT) ----
 function jonswapParams(windSpeed,fetchKm){
  const fetch=fetchKm*1000;
  return{
   alpha:.076*Math.pow((G*fetch)/(windSpeed*windSpeed),-.22),
   peakOmega:22*Math.pow((windSpeed*fetch)/(G*G),-.33)
  };
 }

 function defaultParams(){
  return{
   // Meltem égéen vif à l'échelle de la baie (vagues ~0,9–1,5 m crête-à-creux, proportionnées au navire de 20 m)
   windSpeed:7.4,windDirection:28,fetchKm:65,spreadBlend:.85,windSwell:.25,gamma:3.3,
   shortWavesFade:.032,capillaryFade:.070,
   waveScale:.48,swellScale:.42,swellWindSpeed:5.8,swellDirection:-20,swellFetchKm:180,swellSwell:1.0,
   choppiness:.86,foamRecovery:.65,timeScale:1.0
  };
 }

 function createSim(T,renderer,leger){
  const N=leger?128:256,LOG_N=leger?7:8;
  const COMMON=`precision highp float;
precision highp int;
#define N ${N}
#define PI 3.14159265359
#define G ${G.toFixed(2)}
#define ST ${SIGMA_RHO.toExponential()}
vec2 cmul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
float omega(float k){return sqrt(G*k+ST*k*k*k);}
`;
  const INIT_FRAG=COMMON+`
uniform vec4 uSpecA[2];
uniform vec4 uSpecB[2];
uniform vec4 uLength;
uniform vec4 uCut;
uniform float uCapFade;
uniform uint uSeed;
out vec4 outColor;
uvec2 pcg2d(uvec2 v){
 v=v*1664525u+1013904223u;
 v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;
 v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;
 return v;
}
vec2 gauss(ivec2 id,int c){
 uvec2 h=pcg2d(uvec2(id)+uvec2(uint(c)*7919u,uint(c)*104729u)+uSeed);
 float u1=(float(h.x)+1.)/4294967296.,u2=float(h.y)/4294967296.;
 return sqrt(-2.*log(u1))*vec2(cos(2.*PI*u2),sin(2.*PI*u2));
}
float jonswap(float w,vec4 a,vec4 b){
 float wp=b.y,sigma=w<=wp?.07:.09;
 float r=exp(-(w-wp)*(w-wp)/(2.*sigma*sigma*wp*wp)),iw=1./w,q=wp*iw;
 return a.x*b.x*G*G*iw*iw*iw*iw*iw*exp(-1.25*q*q*q*q)*pow(b.z,r);
}
float normS(float s){
 float s2=s*s,s3=s2*s,s4=s3*s;
 if(s<5.)return -.000564*s4+.00776*s3-.044*s2+.192*s+.163;
 return -4.80e-8*s4+1.07e-5*s3-9.53e-4*s2+5.90e-2*s+3.93e-1;
}
float directional(float theta,float w,vec4 a,vec4 b){
 float x=w/b.y,s=x>1.?9.77*pow(x,-2.5):6.97*pow(x,5.);
 s+=16.*tanh(min(x,20.))*a.w*a.w;
 float t=theta-a.y;
 float c2s=normS(s)*pow(abs(cos(.5*t)),2.*s);
 return mix(2./PI*cos(t)*cos(t),c2s,a.z);
}
vec2 h0(ivec2 id,int c){
 float L=uLength[c],dk=2.*PI/L;
 vec2 k=vec2(id-N/2)*dk;float kl=length(k);
 float lo=c==0?1e-4:uCut[c-1],hi=c==3?1e4:uCut[c];
 if(kl<lo||kl>hi)return vec2(0.);
 float w=omega(kl),dwdk=(G+3.*ST*kl*kl)/(2.*w),theta=atan(k.y,k.x),S=0.;
 for(int i=0;i<2;i++){
  if(uSpecA[i].x<=0.)continue;
  float fade=c==3?uCapFade:uSpecB[i].w;
  S+=jonswap(w,uSpecA[i],uSpecB[i])*directional(theta,w,uSpecA[i],uSpecB[i])*exp(-fade*fade*kl*kl);
 }
 return gauss(id,c)*sqrt(2.*S*dwdk/kl*dk*dk);
}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);int c=p.y/N;ivec2 id=ivec2(p.x,p.y-c*N);
 vec2 a=h0(id,c),b=h0((N-id)%N,c);
 outColor=vec4(a,b.x,-b.y);
}`;
  const EVOLVE_FRAG=COMMON+`
uniform highp sampler2D uH0;
uniform vec4 uLength;
uniform float uTime;
layout(location=0) out vec4 out0;
layout(location=1) out vec4 out1;
vec2 pack2(vec2 a,vec2 b){return vec2(a.x-b.y,a.y+b.x);}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);int c=p.y/N;
 vec2 k=vec2(ivec2(p.x,p.y-c*N)-N/2)*(2.*PI/uLength[c]);
 float kl=length(k),ik=kl>1e-6?1./kl:0.;
 const float W0=2.*PI/${LOOP.toFixed(1)};
 float ph=2.*PI*fract(floor(omega(kl)/W0)*(uTime/${LOOP.toFixed(1)}));
 vec2 e=vec2(cos(ph),sin(ph));
 vec4 h0=texelFetch(uH0,p,0);
 vec2 h=cmul(h0.xy,e)+cmul(h0.zw,vec2(e.x,-e.y)),ih=vec2(-h.y,h.x);
 vec2 dx=ih*k.x*ik,dz=ih*k.y*ik;
 vec2 dxdx=-h*k.x*k.x*ik,dzdz=-h*k.y*k.y*ik,dxdz=-h*k.x*k.y*ik;
 vec2 dydx=ih*k.x,dydz=ih*k.y;
 out0=vec4(pack2(dx,dz),pack2(h,dxdz));
 out1=vec4(pack2(dydx,dydz),pack2(dxdx,dzdz));
}`;
  const FFT_FRAG=COMMON+`
uniform highp sampler2D uIn0;
uniform highp sampler2D uIn1;
uniform int uSub;
uniform int uVertical;
layout(location=0) out vec4 out0;
layout(location=1) out vec4 out1;
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);
 int i=uVertical==1?p.y%N:p.x,hs=uSub>>1,e=(i/uSub)*hs+(i&(hs-1));
 ivec2 pe,po;
 if(uVertical==1){int base=p.y-i;pe=ivec2(p.x,base+e);po=ivec2(p.x,base+e+N/2);}
 else{pe=ivec2(e,p.y);po=ivec2(e+N/2,p.y);}
 float a=2.*PI*float(i&(uSub-1))/float(uSub);
 vec2 tw=vec2(cos(a),sin(a));
 vec4 e0=texelFetch(uIn0,pe,0),o0=texelFetch(uIn0,po,0);
 vec4 e1=texelFetch(uIn1,pe,0),o1=texelFetch(uIn1,po,0);
 out0=vec4(e0.xy+cmul(tw,o0.xy),e0.zw+cmul(tw,o0.zw));
 out1=vec4(e1.xy+cmul(tw,o1.xy),e1.zw+cmul(tw,o1.zw));
}`;
  const ASSEMBLE_FRAG=COMMON+`
uniform highp sampler2D uIn0;
uniform highp sampler2D uIn1;
uniform sampler2D uPrev;
uniform int uCascade;
uniform float uLambda;
uniform float uDt;
uniform float uFoamRecovery;
layout(location=0) out vec4 outDisp;
layout(location=1) out vec4 outSlope;
void main(){
 ivec2 id=ivec2(gl_FragCoord.xy),p=id+ivec2(0,uCascade*N);
 float s=((id.x+id.y)&1)==0?1.:-1.;
 vec4 a=texelFetch(uIn0,p,0)*s,b=texelFetch(uIn1,p,0)*s;
 float dxx=uLambda*b.z,dzz=uLambda*b.w,dxz=uLambda*a.w;
 float jac=(1.+dxx)*(1.+dzz)-dxz*dxz;
 vec2 slope=b.xy/max(vec2(1.+dxx,1.+dzz),vec2(.2));
 float prev=texelFetch(uPrev,id,0).w;
 float turb=min(jac,prev+uDt*uFoamRecovery/max(jac,.5));
 outDisp=vec4(uLambda*a.x,a.z,uLambda*a.y,turb);
 outSlope=vec4(slope,slope*slope);
}`;

  const hasFloatRT=!!renderer.extensions.get("EXT_color_buffer_float");
  const H=N*CASCADE_LENGTHS.length;
  const fftOpt={type:hasFloatRT?T.FloatType:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false,generateMipmaps:false};
  const h0RT=new T.WebGLRenderTarget(N,H,fftOpt);
  const halfOpt={...fftOpt,type:T.HalfFloatType,count:2};
  const ping=new T.WebGLRenderTarget(N,H,halfOpt),pong=new T.WebGLRenderTarget(N,H,halfOpt);
  const outOpt={
   type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
   wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,
   anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy()),depthBuffer:false,count:2
  };
  const out=CASCADE_LENGTHS.map(()=>[new T.WebGLRenderTarget(N,N,outOpt),new T.WebGLRenderTarget(N,N,outOpt)]);

  const prevRT=renderer.getRenderTarget(),prevCol=renderer.getClearColor(new T.Color()),prevAlp=renderer.getClearAlpha();
  renderer.setClearColor(0x000000,1);
  for(const pair of out)for(const rt of pair){renderer.setRenderTarget(rt);renderer.clear(true,false,false)}
  renderer.setClearColor(prevCol,prevAlp);renderer.setRenderTarget(prevRT);

  const lengths=new T.Vector4(...CASCADE_LENGTHS);
  const initMat=rawPass(T,INIT_FRAG,{
   uSpecA:{value:[new T.Vector4(),new T.Vector4()]},
   uSpecB:{value:[new T.Vector4(),new T.Vector4()]},
   uLength:{value:lengths},
   uCut:{value:new T.Vector4(...CASCADE_LENGTHS.slice(1).map(L=>(2*Math.PI/L)*6),0)},
   uCapFade:{value:0},uSeed:{value:1337}
  });
  const evolveMat=rawPass(T,EVOLVE_FRAG,{uH0:{value:h0RT.texture},uLength:{value:lengths},uTime:{value:0}});
  const fftMat=rawPass(T,FFT_FRAG,{uIn0:{value:null},uIn1:{value:null},uSub:{value:2},uVertical:{value:0}});
  const assembleMat=rawPass(T,ASSEMBLE_FRAG,{
   uIn0:{value:null},uIn1:{value:null},uPrev:{value:null},
   uCascade:{value:0},uLambda:{value:1},uDt:{value:0},uFoamRecovery:{value:.55}
  });
  const quad=mkQuad(T,initMat);

  const params=defaultParams();
  let time=0,dirty=true,parity=0;
  const displacement=out.map(p=>p[0].textures[0]),slope=out.map(p=>p[0].textures[1]);

  function updateSpectrum(){
   const w=jonswapParams(params.windSpeed,params.fetchKm),sw=jonswapParams(params.swellWindSpeed,params.swellFetchKm);
   const rad=T.MathUtils.degToRad,u=initMat.uniforms;
   u.uSpecA.value[0].set(params.waveScale,rad(params.windDirection),params.spreadBlend,params.windSwell);
   u.uSpecB.value[0].set(w.alpha,w.peakOmega,params.gamma,params.shortWavesFade);
   u.uSpecA.value[1].set(params.swellScale*params.waveScale,rad(params.swellDirection),1,params.swellSwell);
   u.uSpecB.value[1].set(sw.alpha,sw.peakOmega,params.gamma,params.shortWavesFade);
   u.uCapFade.value=params.capillaryFade;
   quad.material=initMat;quad.render(renderer,h0RT);
   dirty=false;
  }

  function update(dt){
   const oldRT=renderer.getRenderTarget(),oldAuto=renderer.autoClear;
   renderer.autoClear=false;
   if(dirty)updateSpectrum();
   const dtEff=Math.min(Math.max(dt,0),.05)*params.timeScale;
   time=(time+dtEff)%LOOP;

   evolveMat.uniforms.uTime.value=time;
   quad.material=evolveMat;quad.render(renderer,ping);

   let src=ping,dst=pong;
   const fu=fftMat.uniforms;
   quad.material=fftMat;
   for(let dir=0;dir<2;dir++){
    fu.uVertical.value=dir;
    for(let s=1;s<=LOG_N;s++){
     fu.uSub.value=1<<s;fu.uIn0.value=src.textures[0];fu.uIn1.value=src.textures[1];
     quad.render(renderer,dst);[src,dst]=[dst,src];
    }
   }
   const au=assembleMat.uniforms,next=parity^1;
   au.uIn0.value=src.textures[0];au.uIn1.value=src.textures[1];
   au.uLambda.value=params.choppiness;au.uDt.value=dtEff;au.uFoamRecovery.value=params.foamRecovery;
   quad.material=assembleMat;
   for(let c=0;c<out.length;c++){
    au.uCascade.value=c;au.uPrev.value=out[c][parity].textures[0];
    quad.render(renderer,out[c][next]);
    displacement[c]=out[c][next].textures[0];
    slope[c]=out[c][next].textures[1];
   }
   parity=next;
   renderer.autoClear=oldAuto;renderer.setRenderTarget(oldRT);
  }

  // Première passe immédiate pour peupler les textures avant le 1er rendu
  update(.016);
  return{N,LOG_N,lengths:CASCADE_LENGTHS,params,displacement,slope,update,markDirty:()=>{dirty=true},get time(){return time}};
 }

 // ---- 3. Texture procédurale d'écume (Voronoi dentelle + choux-fleurs + gradient, 512²) ----
 function bakeFoamTexture(T,renderer,size=512){
  const FOAM=`precision highp float;
in vec2 vUv;out vec4 outColor;
vec2 hash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
vec2 voronoi(vec2 p,float period){
 vec2 i=floor(p),f=fract(p);float f1=8.,f2=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 g=vec2(x,y),o=hash22(mod(i+g,period));float d=length(g+o-f);
  if(d<f1){f2=f1;f1=d;}else if(d<f2)f2=d;
 }
 return vec2(f1,f2);
}
float billow(vec2 uv){
 vec2 a=voronoi(uv*7.+.3,7.),b=voronoi(uv*17.+.7,17.),c=voronoi(uv*41.+.1,41.);
 return .5*sqrt(clamp((a.y-a.x)*2.2,0.,1.))+.32*sqrt(clamp((b.y-b.x)*2.2,0.,1.))+.18*sqrt(clamp((c.y-c.x)*2.2,0.,1.));
}
void main(){
 vec2 a=voronoi(vUv*9.,9.),b=voronoi(vUv*23.+.5,23.),c=voronoi(vUv*61.,61.);
 float lace=1.-smoothstep(0.,.22,a.y-a.x),fine=1.-smoothstep(0.,.16,b.y-b.x),bubbles=smoothstep(.55,.15,c.x);
 float v=lace*.55+fine*.30+bubbles*.25+(1.-a.x)*.25;
 const float e=1./1024.;
 vec2 g=vec2(billow(vUv+vec2(e,0.))-billow(vUv-vec2(e,0.)),billow(vUv+vec2(0.,e))-billow(vUv-vec2(0.,e)))/(2.*e);
 outColor=vec4(clamp(v*.85,0.,1.),billow(vUv),clamp(.5+g/64.,0.,1.));
}`;
  const oldRT=renderer.getRenderTarget();
  const rt=new T.WebGLRenderTarget(size,size,{
   wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
   generateMipmaps:true,depthBuffer:false,anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy())
  });
  const mat=rawPass(T,FOAM);
  mkQuad(T,mat).render(renderer,rt);
  mat.dispose();renderer.setRenderTarget(oldRT);
  return rt.texture;
 }

 // ---- 4. Champ côtier eikonal : EDT exact + temps de trajet tau + réfraction + shoaling + abri (shoreMap.js) ----
 function edt1d(f,n,d,v,z){
  let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
  for(let q=1;q<n;q++){
   let s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);
   while(s<=z[k]){k--;s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}
   k++;v[k]=q;z[k]=s;z[k+1]=INF;
  }
  k=0;
  for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]]}
 }
 function edt2d(mask,size){
  const out=new Float64Array(size*size);
  for(let i=0;i<out.length;i++)out[i]=mask[i]?0:INF;
  const f=new Float64Array(size),d=new Float64Array(size),v=new Int32Array(size),z=new Float64Array(size+1);
  for(let x=0;x<size;x++){for(let y=0;y<size;y++)f[y]=out[y*size+x];edt1d(f,size,d,v,z);for(let y=0;y<size;y++)out[y*size+x]=d[y]}
  for(let y=0;y<size;y++){for(let x=0;x<size;x++)f[x]=out[y*size+x];edt1d(f,size,d,v,z);for(let x=0;x<size;x++)out[y*size+x]=d[x]}
  return out;
 }
 const clampi=(x,hi)=>x<0?0:x>hi?hi:x;
 function boxBlur(src,size,r){
  const tmp=new Float32Array(src.length),dst=new Float32Array(src.length),w=2*r+1,hi=size-1;
  for(let y=0;y<size;y++){const o=y*size;let s=0;for(let i=-r;i<=r;i++)s+=src[o+clampi(i,hi)];for(let x=0;x<size;x++){tmp[o+x]=s/w;s+=src[o+clampi(x+r+1,hi)]-src[o+clampi(x-r,hi)]}}
  for(let x=0;x<size;x++){let s=0;for(let i=-r;i<=r;i++)s+=tmp[clampi(i,hi)*size+x];for(let y=0;y<size;y++){dst[y*size+x]=s/w;s+=tmp[clampi(y+r+1,hi)*size+x]-tmp[clampi(y-r,hi)*size+x]}}
  return dst;
 }
 function makeDataTex(T,data,size,format,floatLin){
  let arr=data,type=T.FloatType;
  if(!floatLin&&T.DataUtils?.toHalfFloat){
   arr=new Uint16Array(data.length);
   for(let i=0;i<data.length;i++)arr[i]=T.DataUtils.toHalfFloat(Math.max(-65000,Math.min(65000,data[i])));
   type=T.HalfFloatType;
  }
  const tex=new T.DataTexture(arr,size,size,format,type);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  tex.needsUpdate=true;
  return tex;
 }

 function bakeShoreMap(T,renderer,heightFn,cx,cz,extent,size=512){
  const texel=extent/size,n=size*size;
  const bed=new Float32Array(n),land=new Uint8Array(n),sea=new Uint8Array(n);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const x=cx+((i+.5)/size-.5)*extent,z=cz+((j+.5)/size-.5)*extent;
   const h=heightFn(x,z),k=j*size+i;
   bed[k]=h;land[k]=h>0?1:0;sea[k]=h<=0?1:0;
  }
  const toLand=edt2d(land,size),toSea=edt2d(sea,size);
  let sdf=new Float32Array(n);
  for(let k=0;k<n;k++)sdf[k]=sea[k]?(Math.sqrt(toLand[k])-.5)*texel:-(Math.sqrt(toSea[k])-.5)*texel;
  sdf=boxBlur(boxBlur(sdf,size,2),size,2);

  // Masque mer avec petits pitons noyés dans l'eikonal afin que les fronts les contournent par réfraction sans anneaux concentriques
  const ISLET=Math.max(16,Math.round(48*(size/512)*(size/512)));
  const wet=sea.slice(),seen=new Uint8Array(n),stack=new Int32Array(n),comp=new Int32Array(n);
  for(let s=0;s<n;s++){
   if(sea[s]||seen[s])continue;
   let top=0,cnt=0;stack[top++]=s;seen[s]=1;
   while(top>0){
    const k=stack[--top],i=k%size;comp[cnt++]=k;
    if(i>0&&!sea[k-1]&&!seen[k-1]){seen[k-1]=1;stack[top++]=k-1}
    if(i<size-1&&!sea[k+1]&&!seen[k+1]){seen[k+1]=1;stack[top++]=k+1}
    if(k>=size&&!sea[k-size]&&!seen[k-size]){seen[k-size]=1;stack[top++]=k-size}
    if(k<n-size&&!sea[k+size]&&!seen[k+size]){seen[k+size]=1;stack[top++]=k+size}
   }
   if(cnt<ISLET)for(let q=0;q<cnt;q++)wet[comp[q]]=1;
  }
  const DMIN=.3,DMAX=14,c=new Float32Array(n),slow=new Float64Array(n);
  for(let k=0;k<n;k++){c[k]=Math.sqrt(G*Math.min(DMAX,Math.max(DMIN,-bed[k])));slow[k]=texel/c[k]}

  const W=size+2,Tv=new Float64Array(W*W).fill(Infinity),open=new Uint8Array(W*W).fill(2);
  for(let j=0;j<size;j++)open.fill(1,(j+1)*W+1,(j+1)*W+1+size);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const k=j*size+i,w=wet[k],h=bed[k];let dx=Infinity,dy=Infinity;
   if(i>0&&wet[k-1]!==w)dx=h/(h-bed[k-1]);
   if(i<size-1&&wet[k+1]!==w)dx=Math.min(dx,h/(h-bed[k+1]));
   if(j>0&&wet[k-size]!==w)dy=h/(h-bed[k-size]);
   if(j<size-1&&wet[k+size]!==w)dy=Math.min(dy,h/(h-bed[k+size]));
   if(dx===Infinity&&dy===Infinity)continue;
   const d=dx===Infinity?dy:dy===Infinity?dx:dx*dy/(Math.sqrt(dx*dx+dy*dy)||1);
   const p=k+2*j+W+1;Tv[p]=d*slow[k];open[p]=2;
  }
  const sweepPass=(di,dj)=>{
   let ch=0;
   for(let jj=0,j=dj>0?0:size-1;jj<size;jj++,j+=dj)for(let ii=0,i=di>0?0:size-1;ii<size;ii++,i+=di){
    const k=j*size+i,p=k+2*j+W+1;if(open[p]!==1)continue;open[p]=0;
    const l=Tv[p-1],r=Tv[p+1],u=Tv[p-W],v=Tv[p+W],a=l<r?l:r,b=u<v?u:v,f=slow[k],d=a>b?a-b:b-a;
    const tv=d>=f?(a<b?a:b)+f:.5*(a+b+Math.sqrt(2*f*f-d*d));
    if(tv<Tv[p]-1e-4){
     Tv[p]=tv;ch++;
     if(open[p-1]===0)open[p-1]=1;if(open[p+1]===0)open[p+1]=1;
     if(open[p-W]===0)open[p-W]=1;if(open[p+W]===0)open[p+W]=1;
    }
   }
   return ch;
  };
  for(let it=0;it<12&&(sweepPass(1,1)+sweepPass(-1,1)+sweepPass(1,-1)+sweepPass(-1,-1))>0;it++);
  let tau=new Float32Array(n);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){const k=j*size+i,tv=Tv[k+2*j+W+1];tau[k]=tv===Infinity?0:wet[k]?tv:-tv}
  tau=boxBlur(boxBlur(tau,size,2),size,2);

  const dirX=new Float32Array(n),dirZ=new Float32Array(n),coh=new Float32Array(n);
  for(let j=0;j<size;j++){
   const jm=j>0?-size:0,jp=j<size-1?size:0;
   for(let i=0;i<size;i++){
    const k=j*size+i,im=i>0?-1:0,ip=i<size-1?1:0;
    const gx=tau[k+ip]-tau[k+im],gz=tau[k+jp]-tau[k+jm],g=Math.sqrt(gx*gx+gz*gz);
    if(g>1e-9){dirX[k]=-gx/g;dirZ[k]=-gz/g}
    const q=Math.min(1,Math.max(0,(g/(2*texel)*c[k]-.7)/.25));
    coh[k]=q*q*(3-2*q);
   }
  }
  const KAPPA_MAX=1/25,kappa0=new Float32Array(n);
  for(let j=0;j<size;j++){
   const jm=j>0?-size:0,jp=j<size-1?size:0;
   for(let i=0;i<size;i++){
    const k=j*size+i,im=i>0?-1:0,ip=i<size-1?1:0;
    const kp=-(dirX[k+ip]-dirX[k+im]+dirZ[k+jp]-dirZ[k+jm])/(2*texel);
    kappa0[k]=Math.min(KAPPA_MAX,Math.max(-KAPPA_MAX,kp))*coh[k];
   }
  }
  const kappa=boxBlur(boxBlur(kappa0,size,2),size,2),fade=boxBlur(boxBlur(coh,size,2),size,2);

  // Ray-tube convergence
  const h=size>>1,Gtub=new Float32Array(h*h),RAY_L=50,RAY_STEP=3,RAY_BAND=300;
  const ds=RAY_STEP*texel,steps=Math.ceil(2.5*RAY_L/ds),wts=new Float32Array(steps);
  for(let s=0;s<steps;s++)wts[s]=Math.exp(-s*ds/RAY_L)*ds;
  for(let J=0;J<h;J++)for(let I=0;I<h;I++){
   const i=2*I,j=2*J,k=j*size+i,band=Math.min(1,Math.max(0,(RAY_BAND-sdf[k])/80));
   if(sdf[k]<-3*texel||band===0)continue;
   let x=i,y=j,g=0;
   for(let s=0;s<steps;s++){
    const ii=Math.min(size-2,x|0),jj=Math.min(size-2,y|0),m=jj*size+ii,fx=x-ii,fy=y-jj;
    const w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
    g+=wts[s]*(kappa[m]*w00+kappa[m+1]*w10+kappa[m+size]*w01+kappa[m+size+1]*w11);
    x-=RAY_STEP*(dirX[m]*w00+dirX[m+1]*w10+dirX[m+size]*w01+dirX[m+size+1]*w11);
    y-=RAY_STEP*(dirZ[m]*w00+dirZ[m+1]*w10+dirZ[m+size]*w01+dirZ[m+size+1]*w11);
    if(x<0||y<0||x>size-1||y>size-1)break;
   }
   Gtub[J*h+I]=g*band;
  }

  // Surf shelter (abri derrière les pitons et caps)
  const SMAX=6,HYST=.3,S_STEP=1.5,S_DEEP=12,Sarr=new Float32Array(n).fill(SMAX),sSteps=Math.ceil(900/(S_STEP*texel));
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const k=j*size+i;if(sdf[k]>360||sdf[k]<-50)continue;
   let x=i,y=j,w_=false,runMax=-Infinity,s_=SMAX;
   for(let st=0;st<sSteps;st++){
    const ii=Math.min(size-2,x|0),jj=Math.min(size-2,y|0),m=jj*size+ii,fx=x-ii,fy=y-jj;
    const w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
    const d=-(bed[m]*w00+bed[m+1]*w10+bed[m+size]*w01+bed[m+size+1]*w11);
    if(d>0)w_=true;
    if(w_){if(d<=0&&runMax>HYST){s_=0;break}if(d>S_DEEP)break;if(d<runMax-HYST&&d<s_)s_=d;if(d>runMax)runMax=d}
    x-=S_STEP*(dirX[m]*w00+dirX[m+1]*w10+dirX[m+size]*w01+dirX[m+size+1]*w11);
    y-=S_STEP*(dirZ[m]*w00+dirZ[m+1]*w10+dirZ[m+size]*w01+dirZ[m+size+1]*w11);
    if(x<0||y<0||x>size-1||y>size-1)break;
   }
   Sarr[k]=Math.max(0,s_);
  }
  const surfBlur=boxBlur(boxBlur(Sarr,size,2),size,2);

  // Pack shore (bed, sdf, gradSdf.x, gradSdf.z) et travel (tau, dirX, dirZ, shoal)
  const shData=new Float32Array(n*4),trData=new Float32Array(n*4);
  const sAt=(x,y)=>sdf[clampi(y,size-1)*size+clampi(x,size-1)];
  for(let j=0;j<size;j++){
   const y=Math.min(h-1,j*.5),J=Math.min(h-2,y|0),fy=y-J;
   for(let i=0;i<size;i++){
    const k=j*size+i,x=Math.min(h-1,i*.5),I=Math.min(h-2,x|0),fx=x-I,m=J*h+I;
    const g=(Gtub[m]*(1-fx)+Gtub[m+1]*fx)*(1-fy)+(Gtub[m+h]*(1-fx)+Gtub[m+h+1]*fx)*fy;
    const green=1/Math.sqrt(Math.sqrt(Math.min(1,Math.max(.04,Math.max(-bed[k],.6)/DMAX))));
    shData[k*4]=bed[k];shData[k*4+1]=sdf[k];
    shData[k*4+2]=(sAt(i+1,j)-sAt(i-1,j))/(2*texel);
    shData[k*4+3]=(sAt(i,j+1)-sAt(i,j-1))/(2*texel);
    trData[k*4]=tau[k];trData[k*4+1]=dirX[k];trData[k*4+2]=dirZ[k];
    trData[k*4+3]=Math.min(2.5,Math.max(.3,g===0?green:green*Math.exp(.5*g)))*fade[k];
   }
  }
  const floatLin=!!renderer.extensions.get("OES_texture_float_linear");
  return{
   cx,cz,extent,size,shData,trData,
   shore:makeDataTex(T,shData,size,T.RGBAFormat,floatLin),
   travel:makeDataTex(T,trData,size,T.RGBAFormat,floatLin),
   surf:makeDataTex(T,surfBlur,size,T.RedFormat,floatLin)
  };
 }

 // ---- 5. Blocs GLSL3 partagés (eikonal shoreWaves, swash, waterDisplacement/waterAt) ----
 function glslCore(N){
  return`#define N_TEX ${N.toFixed(1)}
#define PI_W 3.14159265359
uniform sampler2D uDisp0,uDisp1,uDisp2;
uniform sampler2D uSlope0,uSlope1,uSlope2,uSlope3;
uniform sampler2D uShore,uTravel,uSurf;
uniform vec4 uLength;
uniform vec2 uShoreCenter;
uniform float uShoreExtent;
uniform float uSimTime;
uniform vec4 uShoreWave;
uniform vec2 uWaveDamp;
uniform vec2 uSwellDir;
uniform float uOndeEch;

vec4 shoreSample(vec2 xz){
 vec2 uv=(xz-uShoreCenter)/uShoreExtent+.5;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec4(-34.,1e4,0.,0.);
 return textureLod(uShore,uv,0.);
}
float surfSample(vec2 xz){
 vec2 uv=(xz-uShoreCenter)/uShoreExtent+.5;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 6.;
 return textureLod(uSurf,uv,0.).r;
}
vec4 travelSample(vec2 xz){
 vec2 uv=(xz-uShoreCenter)/uShoreExtent+.5;
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec4(0.);
 return textureLod(uTravel,uv,0.);
}
float hash12w(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoisew(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash12w(i),hash12w(i+vec2(1,0)),u.x),mix(hash12w(i+vec2(0,1)),hash12w(i+1.),u.x),u.y);}
float shoreNoisePhase(vec2 xz){return vnoisew(xz*.0048)*8.5+vnoisew(xz*.012+7.)*2.4;}
float shoreGroup(vec2 xz){return .45+.55*vnoisew(xz*.0042+vec2(uSimTime*.024,-uSimTime*.019));}
float shoreExposure(vec2 dir){return mix(.35,1.,smoothstep(-.35,.65,dot(dir,uSwellDir)));}
vec2 shoreDir(vec4 sh,vec4 tr){return dot(tr.yz,tr.yz)>.25?normalize(tr.yz):-sh.zw/max(length(sh.zw),1e-3);}

vec3 cascadeDamp(float depth){
 float swell=smoothstep(1.8,uWaveDamp.x,depth);
 float chop=smoothstep(-.4,2.0,depth)*mix(uWaveDamp.y,1.,smoothstep(0.,9.,depth));
 return vec3(swell,chop,chop)*uOndeEch;
}

struct Shore{vec3 disp;vec2 slope;float foam;vec4 wave0;float breaking0;vec2 dir;float lip;float residual;};
Shore shoreWaves(vec2 xz,vec4 sh,float cell){
 Shore o=Shore(vec3(0.),vec2(0.),0.,vec4(0.),0.,vec2(0.),0.,0.);
 float depth=-sh.x,sdf=sh.y,gl=length(sh.zw);
 float env=smoothstep(150.,45.,sdf)*smoothstep(.30,.75,gl)*smoothstep(-1.0,.4,depth)*uOndeEch;
 if(env<=0.||uShoreWave.x<=0.)return o;
 vec4 tr=travelSample(xz);
 vec2 dir=shoreDir(sh,tr);o.dir=dir;
 env*=shoreExposure(dir);
 float shoal=dot(tr.yz,tr.yz)>.25?tr.w:pow(clamp(max(depth,.6)/14.,.04,1.),-.25);
 float cel=sqrt(9.81*clamp(depth,.3,14.));
 float S=surfSample(xz);
 float amax=.42*min(max(depth,0.),S)+.14*smoothstep(.5,2.,S)+.02;
 float gate=smoothstep(1.4,1.05,depth/max(S,.05));
 float nPh=shoreNoisePhase(xz),grp=shoreGroup(xz),pinch=.85;
 for(int i=0;i<2;i++){
  float lam=uShoreWave.y*(i==0?1.:.61);
  float w=sqrt(9.81*2.*PI_W/lam)*uShoreWave.z,k=w/cel;
  float a=min(uShoreWave.x*(i==0?1.:.45)*env*shoal*grp,amax*(i==0?1.:.5));
  float ph=w*(tr.x+uSimTime)+nPh*(i==0?1.:1.37)+float(i)*2.1;
  float c=.5+.5*cos(ph),s=sin(ph);
  const float P=1.6;float cp=pow(max(c,0.),P-1.);
  float rel=a/max(depth,.05);
  float cyc=floor((ph+PI_W)/(2.*PI_W));
  float early=vnoisew(xz*.03+vec2(cyc*7.3,cyc*3.1+float(i)*31.));
  float energy=smoothstep(.03,.18,a);
  float brk=smoothstep(.12+.14*early,.30+.20*early,rel)*gate*energy;
  float pitch=i==0?2.*uShoreWave.w*a*smoothstep(.16,.28,rel)*(1.-smoothstep(.4,.6,rel))*gate:0.;
  pitch=min(pitch,.35/(1.08*k));
  pitch*=1.-smoothstep(.03,.10,k*cell/(2.*PI_W));
  pinch-=1.08*pitch*k;
  float qak=min(pinch,uShoreWave.w*a*k*8.);pinch-=qak;
  float c5=c*c*c*c*c;
  float bl=1.-smoothstep(.10,.30,k*cell/(2.*PI_W));
  o.disp.y+=bl*a*(2.*cp*c-.78);
  o.disp.xz+=bl*dir*((qak/k)*s+pitch*c5*c);
  o.slope+=bl*dir*(a*k*P*cp*s/max(1.-qak*cos(ph)+3.*pitch*k*c5*s,.2));
  float psi=mod(ph+PI_W,2.*PI_W)-PI_W;
  float big=smoothstep(.18,.48,a);
  float tail=max(exp(-max(psi,0.)*mix(.45,1.,big)),.65*smoothstep(.30,.55,rel)*smoothstep(2.4,.3,psi));
  o.foam+=brk*smoothstep(mix(-.7,-.35,big),0.,psi)*tail*mix(.55,1.,big);
  if(i==0){
   o.wave0=vec4(a,k,w,ph);o.breaking0=brk;
   o.lip=brk*c5*smoothstep(.6,-.2,psi);
   o.residual=smoothstep(.16,.38,rel)*(.3+.45*exp(-mod(ph,2.*PI_W)*.4))*gate*energy;
  }
 }
 return o;
}

vec3 waterDisplacement(vec2 xz,vec3 lod){
 vec4 sh=shoreSample(xz);
 vec3 damp=cascadeDamp(-sh.x);
 vec3 d=textureLod(uDisp0,xz/uLength.x,max(lod.x,0.)).xyz*damp.x
       +textureLod(uDisp1,xz/uLength.y,max(lod.y,0.)).xyz*damp.y
       +textureLod(uDisp2,xz/uLength.z,max(lod.z,0.)).xyz*damp.z;
 d+=shoreWaves(xz,sh,exp2(lod.x-1.)*uLength.x/N_TEX).disp;
 return d;
}
vec3 waterAt(vec2 q,vec3 lod){
 vec2 p=q;vec3 d=vec3(0.);
 for(int i=0;i<4;i++){d=waterDisplacement(p,lod);p=q-d.xz;}
 return waterDisplacement(p,lod);
}
`;
 }

 // ---- 6. Requête GPU asynchrone PBO pour la flottabilité exacte du navire (WaterQuery.js) ----
 function createWaterQuery(T,renderer,N,sharedUniforms,cap=8){
  const FRAG=`precision highp float;precision highp int;
${glslCore(N)}
uniform highp sampler2D uQueries;
out vec4 outColor;
void main(){
 vec2 q=texelFetch(uQueries,ivec2(gl_FragCoord.xy),0).xy;
 vec3 d=waterAt(q,vec3(0.));
 outColor=vec4(d.y,d.x,d.z,1.);
}`;
  const input=new T.DataTexture(new Float32Array(cap*4),cap,1,T.RGBAFormat,T.FloatType);
  input.minFilter=input.magFilter=T.NearestFilter;
  const hasFloatRT=!!renderer.extensions.get("EXT_color_buffer_float");
  const target=new T.WebGLRenderTarget(cap,1,{
   type:hasFloatRT?T.FloatType:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,
   depthBuffer:false,generateMipmaps:false
  });
  const quad=mkQuad(T,rawPass(T,FRAG,{...sharedUniforms,uQueries:{value:input}}));
  let inFlight=0,ready=false;
  const result=new Float32Array(cap*4);
  function submit(pts){
   if(inFlight>=2||!pts.length||!renderer.readRenderTargetPixelsAsync)return;
   const cnt=Math.min(cap,pts.length>>1);
   const d=input.image.data;
   for(let i=0;i<cnt;i++){d[i*4]=pts[i*2];d[i*4+1]=pts[i*2+1]}
   input.needsUpdate=true;
   const oldRT=renderer.getRenderTarget(),oldAuto=renderer.autoClear;
   renderer.autoClear=false;
   quad.render(renderer,target);
   renderer.autoClear=oldAuto;renderer.setRenderTarget(oldRT);
   inFlight++;
   const buf=hasFloatRT?new Float32Array(cnt*4):new Uint16Array(cnt*4);
   renderer.readRenderTargetPixelsAsync(target,0,0,cnt,1,buf).then(()=>{
    if(hasFloatRT)result.set(buf);
    else if(T.DataUtils?.fromHalfFloat){for(let i=0;i<buf.length;i++)result[i]=T.DataUtils.fromHalfFloat(buf[i])}
    ready=true;
   }).catch(()=>{}).finally(()=>{inFlight--});
  }
  return{submit,result,get ready(){return ready}};
 }

 // ---- 7. Embruns côtiers sans état sur GPU (Spray.js adapté aux falaises & pitons) ----
 function createSpray(T,N,shore,sharedUniforms,leger){
  if(leger)return null;
  const emitters=[];
  const {size,extent,cx,cz,shData}=shore,texel=extent/size;
  let rng=424242;const rnd=()=>(rng=(rng*16807)%2147483647)/2147483647;
  // Échantillonner la bande de déferlement (sdf ∈ [0.3, 14 m]) autour des falaises (y compris sous le balcon) et des pitons
  for(let j=4;j<size-4;j+=2)for(let i=4;i<size-4;i+=2){
   const k=(j*size+i)*4,bed=shData[k],sdf=shData[k+1];
   if(sdf<.3||sdf>14||bed>-.12)continue;
   const wx=cx+((i+.5)/size-.5)*extent,wz=cz+((j+.5)/size-.5)*extent;
   if(wz>-12||wz<-900||Math.abs(wx)>420)continue;
   const prob=(sdf<6&&wz>-660&&wz<-260)?.58:(wz>-65?.55:.32);
   if(rnd()>prob)continue;
   emitters.push(wx+(rnd()-.5)*texel,wz+(rnd()-.5)*texel,rnd(),rnd());
  }
  if(!emitters.length)return null;
  const cnt=Math.min(emitters.length>>2,2200);
  const quad=new T.PlaneGeometry(2,2);
  const geo=new T.InstancedBufferGeometry();
  geo.index=quad.index;geo.attributes.position=quad.attributes.position;
  geo.setAttribute("aEmit",new T.InstancedBufferAttribute(new Float32Array(emitters.slice(0,cnt*4)),4));
  geo.instanceCount=cnt;

  const VERT=`precision highp float;
${glslCore(N)}
uniform vec3 Lsky,lc,la;
uniform float maree,brumeK;
uniform vec4 j,optA,optB;
in vec4 aEmit;
out vec2 vUv;
out float vAlpha,vSeed;
out vec3 vLight;
const float MER=-38.;
void main(){
 vAlpha=0.;gl_Position=vec4(2.,2.,2.,1.);
 if(optB.x<.5||optA.w<.5||optB.z>.5)return;
 vec2 e=aEmit.xy;float r1=aEmit.z,r2=aEmit.w;
 Shore s=shoreWaves(e,shoreSample(e),0.);
 float a=s.wave0.x,k=s.wave0.y,w=s.wave0.z;
 float str=s.breaking0*smoothstep(.18,.48,a);
 if(str<=.01)return;
 float psi=mod(s.wave0.w+PI_W,2.*PI_W)-PI_W;
 float age=psi/w-r1*.32,life=.85+1.35*r2;
 if(age<0.||age>life)return;
 const float KD=1.7,G_=9.81;
 float ex=(1.-exp(-KD*age))/KD,c=w/max(k,1e-3);
 vec2 side=vec2(-s.dir.y,s.dir.x)*(fract(r1*31.7)-.5)*2.0;
 vec2 xz=e+side+s.dir*c*(.25+.45*fract(r2*17.3))*ex;
 float vy=(1.4+3.4*fract(r1*7.9))*sqrt(max(a,.05));
 float y=MER+maree+1.05*a+(vy+G_/KD)*ex-G_*age/KD;
 if(y<MER+maree-.3)return;
 float sz=(.12+.55*age)*(.6+.8*fract(r2*5.3))*sqrt(max(a,.08)/.45);
 vec3 p=vec3(xz.x,y,xz.y);
 vec3 right=vec3(modelViewMatrix[0][0],modelViewMatrix[1][0],modelViewMatrix[2][0]);
 vec3 up=vec3(modelViewMatrix[0][1],modelViewMatrix[1][1],modelViewMatrix[2][1]);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 mv.xyz+=(right*position.x+up*position.y)*sz*1000.; // racine->G scale 1000 dans modelViewMatrix
 // Calcul propre en repère local G (mètres)
 vec3 rL=normalize(vec3(modelViewMatrix[0][0],modelViewMatrix[1][0],modelViewMatrix[2][0]));
 vec3 uL=normalize(vec3(modelViewMatrix[0][1],modelViewMatrix[1][1],modelViewMatrix[2][1]));
 vec4 mvp=projectionMatrix*(modelViewMatrix*vec4(p+(rL*position.x+uL*position.y)*sz,1.));
 float n_=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);
 mvp.z=mvp.w-2.*n_;
 gl_Position=mvp;
 vUv=position.xy;vSeed=r1;
 vLight=(lc*.85+la*.95)*(1.+.25*j.y);
 vAlpha=str*.48*smoothstep(0.,.14,age)*pow(1.-age/life,1.5)*smoothstep(MER+maree-.2,MER+maree+.3,y)*clamp(brumeK,.4,1.6);
}`;
  const FRAG=`precision highp float;
in vec2 vUv;in float vAlpha,vSeed;in vec3 vLight;
out vec4 fragColor;
float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){
 float r=length(vUv);if(r>1.||vAlpha<.005)discard;
 vec2 q=vUv*2.6+vec2(vSeed*13.1,vSeed*7.7);
 float mist=vn(q)*.62+vn(q*2.3+4.1)*.38;
 float a=pow(1.-r,2.1)*smoothstep(.18,.88,mist)*vAlpha;
 if(a<.004)discard;
 fragColor=vec4(vLight,a);
}`;
  const mat=new T.ShaderMaterial({
   glslVersion:T.GLSL3,vertexShader:VERT,fragmentShader:FRAG,uniforms:sharedUniforms,
   transparent:true,depthWrite:false,depthTest:true
  });
  const mesh=new T.Mesh(geo,mat);
  mesh.frustumCulled=false;mesh.renderOrder=6;mesh.userData.dehors=true;mesh.name="embruns-v2";
  return mesh;
 }

 // ---- 8. Point d'entrée unifié pour exterieur.js ----
 function create(T,renderer,leger,M_){
  if(!renderer)return null;
  const sim=createSim(T,renderer,leger);
  const foamTex=bakeFoamTexture(T,renderer,leger?256:512);
  // Hauteur bathymétrique continue du site d'Anticythère (> 0 sur falaises/pitons, < 0 profondeur réelle en mer)
  const heightFn=(x,z)=>{
   const[s]=M_.terre(x,z);
   if(s>=0)return Math.max(.05,M_.haut(x,z));
   return -M_.profondeur(x,z);
  };
  const shore=bakeShoreMap(T,renderer,heightFn,0,-560,1120,leger?256:512);
  return{sim,foamTex,shore,glslCore:()=>glslCore(sim.N),createWaterQuery:(u)=>createWaterQuery(T,renderer,sim.N,u),createSpray:(u)=>createSpray(T,sim.N,shore,u,leger)};
 }

 return{create,CASCADE_LENGTHS,defaultParams};
})();

// Environment V2 : calanque méditerranéenne physique (relief stratifié, sanctuaire ancré,
// végétation instanciée, océan Gerstner + micro-marée, flottabilité navire 4 points,
// atmosphère Rayleigh/Mie, nuages éclairés, ombres analytiques et laboratoire diagnostique).
// Aucun actif externe. Zéro modification des calculs mécaniques ou astronomiques.
function exterieur(racine,leger,uni){
 const T=THREE,M_=ENV_MONDE,MER=M_.MER,G=new T.Group;
 racine.add(G);G.scale.setScalar(1000);

 // Contrôles diagnostiques (exposés uniquement pour env-lab et essais ; neutres pour le visiteur).
 const ctrl={
  flags:{terrain:true,vegetation:true,oceanDisp:true,foam:true,tides:true,shipPhysics:true,atmosphere:true,clouds:true,shadows:true,ao:true,reflections:true,volumetrics:true},
  debug:0, // 0 beauté, 1 normales, 2 profondeur, 3 albédo, 4 rugosité, 5 AO, 6 éclairage seul, 7 déplacement mer, 8 bathymétrie, 9 filaire
  config:{wind:1,waveScale:1,mist:1,tideOverride:null,exposure:1},
  etat:{maree:0,houleNavire:0,tangage:0,roulis:0,hauteurSoleil:0,trisTerrain:0,trisMer:0,instancesVeg:0}
 };

 // 1. Carte monde 384×384 (R: distance côte, G: altitude relief, B: bathymétrie, A: variation sol).
 const NC=leger?256:384;
 const carte=M_.carteMonde(T,NC),profCarte=carte.userData.profCarte;

 // 2. Texture procédurale calcaire haute densité (3 échelles Voronoi fracturées + micro-grain).
 const NT=leger?256:512,hr=new Float32Array(NT*NT),te=new Float32Array(NT*NT);
 for(const[n,a,fi]of[[6,1,.055],[15,.52,.075],[35,.26,.055]]){
  const c=[];
  for(let i=0;i<n*n;i++){
   const x=i%n,y=i/n|0,q=k=>M_.ha(x+k*57+n*311,y+k*91);
   c.push([q(1),q(2),(q(3)-.5)*1.5,(q(4)-.5)*.9,q(5),q(6)])
  }
  for(let j=0;j<NT;j++)for(let i=0;i<NT;i++){
   const X=i/NT*TAU,Y_=j/NT*TAU;
   const u=((i/NT+.028*Math.sin(2*Y_+1.3*Math.sin(X))+.013*Math.sin(5*Y_+2*X)+.006*Math.sin(11*Y_-3*X)+1)%1)*n;
   const v=((j/NT+.024*Math.sin(3*X+Math.sin(2*Y_))+.011*Math.sin(7*X-Y_)+.005*Math.sin(13*X+4*Y_)+1)%1)*n;
   const I=Math.min(n-1,u|0),J=Math.min(n-1,v|0);
   let a1=9,a2=9,b=null,bx=0,by=0;
   for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){
    const k=c[(J+y+n)%n*n+(I+x+n)%n],dx=I+x+k[0]-u,dy=J+y+k[1]-v,d=dx*dx*1.85+dy*dy*.44;
    if(d<a1){a2=a1;a1=d;b=k;bx=dx;by=dy}else if(d<a2)a2=d
   }
   const f=Math.sqrt(a2)-Math.sqrt(a1),o=j*NT+i;
   hr[o]+=a*(bx*b[2]+by*b[3]+.55*b[4]-fi*2.1*Math.max(0,1-f/.13));
   te[o]+=a*b[5]
  }
 }
 const ro=new Uint8Array(NT*NT*4),bo8=x=>Math.max(0,Math.min(255,x));
 for(let j=0;j<NT;j++)for(let i=0;i<NT;i++){
  const o=j*NT+i,g=.12*(M_.ha(i,j)-.5);
  ro.set([
   bo8(128+(hr[o]-hr[j*NT+(i+1)%NT]+g*.35)*NT*1.32),
   bo8(128+(hr[o]-hr[(j+1)%NT*NT+i]+g*.35)*NT*1.32),
   bo8(128+118*(hr[o]-.35)+g*85),
   bo8(te[o]/1.78*255+g*115)
  ],o*4)
 }
 const roche=new T.DataTexture(ro,NT,NT,T.RGBAFormat);
 roche.wrapS=roche.wrapT=T.RepeatWrapping;
 roche.minFilter=T.LinearMipmapLinearFilter;roche.magFilter=T.LinearFilter;
 roche.generateMipmaps=true;roche.anisotropy=8;roche.needsUpdate=true;

 // 3. Uniforms partagés par tous les shaders de l'environnement V2.
 const U={
  ...uni,
  roche:{value:roche},
  carte:{value:carte},
  L:{value:new T.Vector3(0,.8,-.6)},          // direction lumière solaire unifiée
  Lsky:{value:new T.Vector3(0,.4,-.9)},       // direction disque solaire dans la voûte
  Lm:{value:new T.Vector3(0,.3,-.95)},        // direction disque lunaire dans la voûte
  lc:{value:new T.Color},                     // irradiance directe soleil
  lmc:{value:new T.Color},                    // irradiance directe lune
  la:{value:new T.Color},                     // ambiante voûte céleste (zénith)
  lb:{value:new T.Color},                     // rebond mer / sol méditerranéen
  feu:{value:new T.Vector3},                  // position flamme d'autel
  nef:{value:new T.Vector4(0,0,1,0)},         // x, z, dirX, dirZ navire
  nefVel:{value:new T.Vector4(1,0,0,0)},      // vitesse, tangage, roulis, pilonnement
  maree:{value:0},                            // niveau micro-marée (m)
  climat:{value:new T.Vector4(.35,0,.5,.4)},
  vent:{value:1},                             // facteur vent (voile, arbres, vagues)
  onde:{value:1},                             // amplitude vagues (0 = plat)
  brumeK:{value:1},                           // facteur brume / volumétrie
  optA:{value:new T.Vector4(1,1,1,1)},        // x:shadows, y:ao, z:reflections, w:volumetrics
  optB:{value:new T.Vector4(1,1,0,1)},        // x:foam, y:clouds, z:debugMode, w:atmosphere
  uNav:{value:new T.Matrix4},                 // matrice navGroup -> repère G (mètres)
  nefLampA:{value:new T.Vector3},            // petite lampe à huile abritée à la poupe (monde G)
  nefLampB:{value:new T.Vector3},            // petite lampe à huile abritée sur le pont (monde G)
  galMat:{value:new T.Matrix3}                // repère baie -> coordonnées galactiques (synchronisé sur Cosmos)
 };
 // Base galactique IAU précessée à l'époque hellénistique moyenne (-166 av. J.-C., cohérente avec etoiles.bin à <0,5°).
 // Lignes : X = Centre Galactique (l=0°, b=0°), Y = Cygnus (l=90°, b=0°), Z = Pôle Nord Galactique (b=+90°).
 const M_EQ_GAL=new T.Matrix3().set(
  -.546250,-.725501,-.418639,
   .373927,-.658442, .653171,
  -.749526, .200254, .630959
 ),cadT=new T.Matrix3;
 // Orientation par défaut (Rhodes, axe Sud, nuit d'été) utilisée dans env-lab quand Cosmos.orienter est absent.
 U.galMat.value.set(
   .044,.481,-.876,
  -.705,.580, .408,
   .708,.656, .263
 );
 ctrl.M_EQ_GAL=M_EQ_GAL;
 ctrl.galMat=U.galMat.value;

 // 4. Bibliothèque GLSL partagée (atmosphère Rayleigh/Mie, nuages, perspective aérienne, ombres relief, diagnostics).
 const VS=`varying vec3 P,O,N,C;varying float vAO;
 void loin(vec3 p){
  vec4 m=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*m;
  float n=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);
  gl_Position.z=gl_Position.w-2.*n;
  P=p;O=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
 }`;

 const FS=`varying vec3 P,O,N,C;varying float vAO;
 uniform float t,p0,el,maree,vent,onde,brumeK;
 uniform vec4 j,nef,nefVel,optA,optB,climat;
 uniform vec3 L,Lsky,Lm,lc,lmc,la,lb,feu,nefLampA,nefLampB;
 uniform mat3 galMat;
 uniform sampler2D carte;
 const float MER=-38.,KC=4.4;
 const vec4 DOM=vec4(-480.,960.,-1180.,1220.);

 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float b3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+1.),f.x),f.y),f.z);}
 float nua(vec2 p){return .5*b(p)+.25*b(p*2.07+7.1)+.14*b(p*4.21+2.3)+.075*b(p*8.53+5.7);}

 vec4 litCarte(vec2 xz){
  vec2 uc=(xz-vec2(DOM.x,DOM.z))/vec2(DOM.y,DOM.w);
  if(all(greaterThanEqual(uc,vec2(0.)))&&all(lessThanEqual(uc,vec2(1.))))return texture2D(carte,uc);
  return vec4(0.,0.,1.,.5);
 }
 float distCote(vec2 xz){vec4 q=litCarte(xz);return (q.r*255.-128.)/2.6;}
 float profMer(vec2 xz){return litCarte(xz).b*34.;}
 float altRelief(vec2 xz){return MER+(litCarte(xz).g*125.-10.);}

 // Enveloppe irrégulière des trains de vagues (sets) et ressac côtier partagés entre l'eau et les roches
 float groupeHoule(vec2 xz){return .48+.52*sin(t*.21+b(xz*.013+vec2(1.9,4.2))*6.2832);}
 float ressac(vec2 xz){
  float g1=sin(t*.82+b(xz*.036)*5.4);
  float g2=sin(t*.51-b(xz*.022+7.3)*4.8+1.3);
  float g3=sin(t*1.27+b(xz*.072+3.1)*3.9);
  return (g1*.50+g2*.34+g3*.16)*groupeHoule(xz)*clamp(onde,.35,1.25);
 }

 // Ombres portées analytiques du relief (5 pas vers la direction solaire/lunaire).
 float ombreRelief(vec3 p,vec3 dir){
  if(optA.x<.5||dir.y<.03)return 1.;
  float om=1.;
  for(int k=1;k<=5;k++){
   float s=float(k)*float(k)*6.8+6.;
   vec3 q=p+dir*s;
   vec2 uc=(q.xz-vec2(DOM.x,DOM.z))/vec2(DOM.y,DOM.w);
   if(any(lessThan(uc,vec2(.01)))||any(greaterThan(uc,vec2(.99))))break;
   float hSol=MER+(texture2D(carte,uc).g*125.-10.);
   float diff=q.y-hSol;
   om=min(om,smoothstep(-2.4,2.8+s*.025,diff));
  }
  return mix(.36,1.,om);
 }

 // Lueur réaliste et localisée du feu sacrificiel de l'autel (portée sobre, aucune surexposition du temple).
 vec3 lueur(vec3 n){
  vec3 v=feu-P;float d=length(v);
  float att=smoothstep(24.,2.5,d)*3.6/(3.2+d*d*.42);
  float vac=.88+.07*sin(t*8.5)+.05*sin(t*13.7);
  return vec3(1.35,.48,.13)*(j.z+.30*j.y)*vac*(.3+.7*max(0.,dot(n,v/max(d,.001))))*att;
 }

 vec2 soleil(){return Lsky.xy/(-Lsky.z);}
 vec2 lune(){float a=(p0-.25-el)*6.2832;return vec2(-1.5*cos(a),-.12+.56*sin(a))/KC;}

 // Diffusion atmosphérique physique simplifiée : Rayleigh + Mie (Henyey-Greenstein) + bande d'ozone au crépuscule.
 vec3 voute(vec3 d){
  float mu=clamp(d.y,0.,1.);
  if(optB.w<.5){
   float y1=smoothstep(0.,.65,mu);
   return mix(vec3(.45,.58,.70),vec3(.12,.28,.54),y1)*j.x+mix(vec3(.04,.08,.14),vec3(.006,.012,.032),y1)*j.z;
  }
  // Masse d'air optique (Kasten-Young)
  float air=1./(mu+.11*pow(mu*57.3+4.2,-1.18)+.04);
  // Rayleigh méditerranéen limpide : azur profond au zénith, bleu clair lumineux à l'horizon
  vec3 betaR=vec3(.0058,.0135,.0331);
  vec3 trRay=exp(-betaR*min(air*11.,4.5));
  vec3 jourCiel=mix(vec3(.44,.68,.86),vec3(.048,.18,.48),pow(mu,.52))*mix(vec3(1.),vec3(1.,.94,.86),clamp(1.-trRay.r,.0,.35));
  // Mie avant-diffusion ciblée autour du soleil (sans voiler tout le ciel)
  float cosS=dot(d,Lsky);
  float g1=.82,mie1=(1.-g1*g1)/(4.*3.1416*pow(max(1.+g1*g1-2.*g1*cosS,.012),1.5));
  float g2=.96,mie2=(1.-g2*g2)/(4.*3.1416*pow(max(1.+g2*g2-2.*g2*cosS,.004),1.5));
  float horBand=exp(-mu*8.5);
  vec3 mieJour=vec3(1.,.95,.86)*(mie1*.075+mie2*.028)*(1.+horBand*.55)*j.x;
  // Crépuscule / coucher : diffusion Mie ambre-cuivre à l'horizon + indigo profond/ozone au zénith
  vec3 crepHor=mix(vec3(.78,.36,.20),vec3(1.15,.52,.18),smoothstep(-.15,.85,cosS));
  vec3 crepZen=vec3(.022,.038,.105);
  vec3 crepCiel=mix(crepHor,crepZen,pow(mu,.46))+vec3(1.22,.50,.16)*(mie1*.20+mie2*.065)*(.40+horBand*.85);
  // Nuit profonde antique sans pollution lumineuse (zénith bleu-noir profond, léger halo naturel d'airglow à l'horizon)
  // + diffusion Rayleigh/Mie lunaire qui éclaircit réellement la voûte par pleine Lune.
  float cosM=dot(d,Lm),pl=.5-.5*cos(el*6.2832);
  float luneHaut=smoothstep(-.05,.28,Lm.y)*j.w;
  float nuitHor=exp(-mu*5.8);
  vec3 nuitCiel=mix(vec3(.00045,.0010,.0030),vec3(.0115,.0215,.044),nuitHor);
  nuitCiel+=vec3(.0052,.0108,.0245)*pl*luneHaut*mix(1.,.44,pow(mu,.48));
  nuitCiel+=vec3(.022,.035,.058)*pl*luneHaut*exp(-mu*6.2);
  nuitCiel+=vec3(.052,.075,.112)*pl*luneHaut*exp(-max(1.-cosM,0.)*14.);
  vec3 col=nuitCiel*(1.-j.x)*(1.-.68*j.y)+jourCiel*j.x*(1.-.55*j.y)+mieJour*(1.-.45*j.y)+crepCiel*j.y*.85;
  // Légère absorption horizon marin
  return mix(col,col*.88+vec3(.018,.030,.044)*(j.x+.30*j.y),exp(-mu*28.)*.26);
 }

 // Perspective aérienne physique (extinction exponentielle par altitude + diffusion Mie + brume côtière sobre).
 vec3 brume(vec3 c,float m,float k){
  if(optB.w<.5)return c;
  vec3 d=normalize(P-O);
  float altH=max(P.y-MER,0.);
  float densAlt=exp(-altH/280.);
  float ext=1.-exp(-m/(k/max(brumeK,.15))*(.38+.62*densAlt));
  vec3 dHor=normalize(vec3(d.x,max(d.y,.035),d.z));
  vec3 fogCol=voute(dHor);
  // Brume marine côtière rasante (discrète de jour, dorée au coucher, fraîche la nuit)
  if(optA.w>.5){
   float cosS=max(0.,dot(d,Lsky));
   float mist=smoothstep(90.,680.,m)*exp(-altH/16.)*(.035*j.x+.13*j.y+.05*j.z)*brumeK;
   vec3 mistCol=mix(fogCol,vec3(1.12,.66,.34),pow(cosS,5.)*(.28*j.x+.72*j.y));
   c=mix(c,mistCol,clamp(mist,0.,.26));
  }
  return mix(c,fogCol,clamp(ext,0.,.88));
 }

 // Mode diagnostique unifié pour le laboratoire graphique (0 = rendu cinématographique normal).
 vec3 diagSortie(vec3 beauty,vec3 n,vec3 alb,float rough,float ao,vec3 lumSeule,float disp,float prof){
  int dm=int(optB.z+.5);
  if(dm==0)return beauty;
  if(dm==1)return n*.5+.5;
  if(dm==2){float z=clamp(length(P-O)/2400.,0.,1.);return vec3(1.-pow(z,.55));}
  if(dm==3)return alb;
  if(dm==4)return vec3(rough);
  if(dm==5)return vec3(ao);
  if(dm==6)return lumSeule;
  if(dm==7)return vec3(clamp(.5+disp*1.2,0.,1.),clamp(.5+disp*.4,0.,1.),clamp(.5-disp*1.2,0.,1.));
  if(dm==8)return mix(vec3(.02,.10,.28),vec3(.25,.92,.78),exp(-prof/9.));
  return beauty;
 }
 `;

 const mat=(vs,fs,o)=>new T.ShaderMaterial({uniforms:U,fog:false,vertexShader:VS+vs,fragmentShader:FS+fs,...o});
 const maille=(g,m,o,nom="")=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;q.userData.dehors=true;q.name=nom;G.add(q);return q};

 // 5. Catalogue d'étoiles HYG + planètes R5 + repère DE441 (strictement inchangé scientifiquement).
 const catalogue=Cosmos.catalogue(T,leger);
 G.add(catalogue);

 // 6. Voûte céleste physique (Rayleigh/Mie/Ozone, nuages stratifiés éclairés, Lune détaillée, Soleil).
 const gc=new T.SphereGeometry(6000,56,36);
 const cielMesh=maille(gc,mat("void main(){vAO=1.;vec3 o=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;loin(position+o);gl_Position.z=gl_Position.w*.999999;}",`
 float tache(vec2 p,vec4 m){vec2 q=(p-m.xy)/m.zw;return exp(-dot(q,q)*1.05);}
 float mers(vec2 p){vec2 p0=p;p+=.15*(vec2(nua(p*3.1+3.),nua(p*3.1+11.))-.48)+.09*(vec2(nua(p*8.),nua(p*8.+5.))-.48);float m=tache(p,vec4(-.25,.50,.31,.27));m+=tache(p,vec4(.25,.45,.19,.17));m+=tache(p,vec4(.42,.15,.25,.20));m+=tache(p,vec4(.77,.30,.09,.13));m+=tache(p,vec4(.71,-.08,.12,.20));m+=tache(p,vec4(.53,-.27,.11,.10));m+=.9*tache(p,vec4(-.64,.20,.26,.46));m+=tache(p,vec4(-.60,-.42,.12,.12));m+=.85*tache(p,vec4(-.24,-.34,.26,.18));return smoothstep(.30,.82,m+.6*tache(p,vec4(.0,.85,.50,.07))+.55*(nua(p0*6.+2.)-.5)+.35*(nua(p0*17.)-.5));}
 float rayons(vec2 p,vec2 c,float R,float n){vec2 q=p-c;float l=length(q),a=atan(q.y,q.x);return exp(-l/(R*.22))*.9+smoothstep(.55,.95,b(vec2(a*n,3.+c.x*9.)))*smoothstep(R,0.,l)*.75;}
 vec3 crateres(vec2 p,float n,float s){vec2 g=floor(p*n),f=fract(p*n);vec3 o=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=vec2(x,y),c=g+k+s;float t_=h(c+4.);if(t_<.45)continue;vec2 q=f-k-vec2(h(c),h(c+9.))*.8-.1;float R=.16+.30*t_*t_,l=length(q)/R;if(l<1.5){float pe=l<1.?l*1.2:-(1.5-l)*1.6;o+=vec3(-q/max(length(q),1e-3)*pe,l<.8?-.5:.35)*(1.-smoothstep(1.2,1.5,l));}}return o;}

 // Nuages méditerranéens stratifiés (cumulus bas + cirrus hauts) avec auto-ombrage 2 pas vers le soleil.
 float densNuage(vec2 uv){
  vec2 w=vec2(nua(uv*.75+vec2(t*.0015,0.)),nua(uv*.75+vec2(4.2,-t*.0011)));
  float cum=nua(uv*1.55+w*.45+vec2(t*.0032,0.));
  float cir=nua(uv*vec2(2.6,.95)+vec2(t*.0018,3.1));
  cum+=.42*(climat.w-.4);
  return smoothstep(.47,.79,cum)*.82+smoothstep(.58,.86,cir)*.26;
 }

 // Voie lactée granuleuse en coordonnées galactiques (confrontée à ESO eso0932a, synchronisée sur Cosmos.orienter / etoiles.bin).
 // Texture fine d'étoiles non résolues + filaments sombres de poussière (Grand Rift, Ophiuchus, Cygne) sans inventer d'étoiles ni sursaturer.
 // Atténuée physiquement par le crépuscule/jour, la Lune (phase + hauteur + proximité) et l'extinction d'horizon.
 vec3 voieLactee(vec3 d){
  if(optB.w<.5||j.z<.02||d.y<.008)return vec3(0.);
  float attCrep=smoothstep(.20,.90,j.z)*(1.-smoothstep(.02,.38,j.x))*(1.-smoothstep(.05,.48,j.y));
  if(attCrep<.003)return vec3(0.);
  float pl=.5-.5*cos(el*6.2832);
  float luneHaut=smoothstep(-.05,.26,Lm.y)*j.w;
  float cosM=dot(d,Lm);
  float attLuneGlob=mix(1.,.08,pow(pl,.66)*luneHaut);
  float attLuneProx=1.-.90*pl*luneHaut*exp(-max(1.-cosM,0.)*11.);
  float attBrume=smoothstep(.018,.22,d.y)*exp(-.44/(d.y+.085)*clamp(brumeK,.35,2.6));
  float vis=attCrep*attLuneGlob*attLuneProx*attBrume;
  if(vis<.003)return vec3(0.);
  // Repère galactique exact (g.x = Centre Galactique l=0°, g.y = Cygnus l=+90°, g.z = Pôle Nord Galactique b=+90°)
  vec3 g=normalize(galMat*d);
  float lLon=atan(g.y,g.x);
  // Multi-échelles 3D sans couture : grands nuages stellaires (5.5, 13.5), grumeaux (31), grain non résolu (72, 155)
  float n1=b3(g*5.5+vec3(1.7,4.2,2.9));
  float n2=b3(g*13.5+vec3(n1*1.4,7.3,1.1));
  float n3=b3(g*31.0+vec3(3.1,n2*1.2,8.4));
  float n4=b3(g*72.0+vec3(n3*.9,11.2,5.6));
  float n5=b3(g*155.0+vec3(6.4,2.8,n4*.8));
  float bOff=g.z+.024*(n1-.5)+.012*(n2-.5);
  // Enveloppe large + cœur galactique mince
  float halo=exp(-pow(bOff/.225,2.));
  float coeur=exp(-pow(bOff/.086,2.));
  // Structures réelles ESO eso0932a : Bulbe central, Grand Nuage du Sagittaire & Écu (b ≈ -4°), Cygne, Carène
  float bulbe=exp(-pow(lLon/.42,2.))*exp(-pow(g.z/.145,2.));
  float sgrScut=exp(-pow((lLon-.26)/.32,2.))*exp(-pow((g.z+.066)/.062,2.))*1.18;
  float cygne=exp(-pow((lLon-1.32)/.40,2.))*exp(-pow((g.z-.022)/.078,2.))*.68;
  float carina=exp(-pow((lLon+1.22)/.42,2.))*exp(-pow((g.z+.015)/.080,2.))*.48;
  float lonMod=.26+.52*smoothstep(-1.,1.,cos(lLon-.12))+bulbe*1.28+sgrScut+cygne+carina;
  // Filaments sombres de poussière (Grand Rift Ophiuchus–Sagittaire–Aigle–Cygne + ramifications obscures)
  // Bruit en crêtes (ridged) à haute fréquence pour briser l'aspect "nuage lisse" en vraies bandes poussiéreuses
  float rA=1.-abs(2.*b3(g*9.5+vec3(n1*1.8,2.1,5.4))-1.);
  float rB=1.-abs(2.*b3(g*24.0+vec3(rA*1.1,6.7,3.2))-1.);
  float rC=1.-abs(2.*b3(g*56.0+vec3(4.3,rB*.9,9.1))-1.);
  float riftC=g.z-.014+.034*(n1-.5)+.018*(n2-.5)+.008*(n3-.5);
  float riftEnv=exp(-pow(riftC/.036,2.))*smoothstep(-.48,.28,cos(lLon-.42));
  float ophRift=exp(-pow((lLon-.04)/.30,2.))*exp(-pow((g.z-.078)/.050,2.))*.78;
  float scRift=exp(-pow((lLon-.52)/.36,2.))*exp(-pow((g.z-.032)/.042,2.))*.62;
  float filPous=smoothstep(.30,.76,rA*.44+rB*.36+rC*.20);
  float poussiere=clamp((riftEnv*1.15+ophRift+scRift)*(.35+.65*filPous)+coeur*pow(max(0.,rB*rC-.28),1.4)*1.15,0.,1.35);
  // Texture granuleuse fine de myriades d'étoiles non résolues (jamais de points nets ni de bande coton lisse)
  float amas=(.34+.66*smoothstep(.16,.84,n1*.48+n2*.52))*(.55+.45*n3);
  float grainFin=.62+.54*n4+.32*(n5-.5);
  float dens=(halo*.24+coeur*.98)*lonMod*amas*grainFin*exp(-poussiere*2.45);
  // Couleur naturelle à l'œil nu (argent-ardoise doux sur les bras, ivoire pâle sur le bulbe & Sagittaire — aucune couleur télescope)
  vec3 col=mix(vec3(.54,.63,.80),vec3(.84,.76,.65),clamp(bulbe*.65+sgrScut*.35+.10*coeur*max(0.,cos(lLon)),0.,1.));
  col=mix(col,vec3(.16,.14,.19),clamp(poussiere*.55,0.,.65));
  return col*dens*vis*.162;
 }

 void main(){
  vec3 d=normalize(P-O);float pz=max(-d.z,.05);vec2 q=d.xy/pz;
  vec3 c=voute(d);
  if(d.y>0.){
   c+=voieLactee(d);
   // Lune
   float eps=el*6.2832,am=(p0-.25-el)*6.2832;vec2 M=KC*(q-lune());float dl=length(M),pl=.5-.5*cos(eps),lu=j.w*mix(.32,1.,j.z);vec2 w=M/.125,u=normalize(vec2(1.5*sin(am),.56*cos(am))+1e-4);float r2=dot(w,w);
   if(r2<1.){
    float z=sqrt(1.-r2);c=mix(c,voute(d),smoothstep(1.,.97,r2)*j.z);vec2 pl2=w/(.45+.55*z);
    vec3 k1=crateres(pl2,4.2,0.),k2=crateres(pl2,9.5,31.),k3=crateres(pl2,21.,77.);float ma=mers(w);
    vec3 so3=vec3(u*sin(eps),-cos(eps)),nm=vec3(w,z);float gr=mix(1.,.35,ma);
    nm.xy+=gr*(k1.xy*.20+k2.xy*.22+k3.xy*.18)+.12*(vec2(nua(w*14.),nua(w*14.+7.))-.45);nm=normalize(nm);
    float mu=dot(nm,so3),m0=dot(vec3(w,z),so3),ec=smoothstep(-.03,.10,m0)*clamp(1.55*max(mu,0.)/(max(mu,0.)+.55*z+.12),0.,1.25);
    float ra=rayons(w,vec2(-.12,-.68),1.05,3.4)+.7*rayons(w,vec2(-.33,.16),.34,3.)+.5*rayons(w,vec2(-.60,.14),.24,3.)+.7*rayons(w,vec2(-.67,.40),.15,2.);
    vec3 alb=mix(vec3(.66,.63,.56),vec3(.20,.205,.215),ma*.92)*(.66+.70*nua(w*7.+4.))*(.86+.28*nua(w*23.))*(1.+gr*(.22*k1.z+.26*k2.z+.22*k3.z));
    alb=mix(alb,vec3(.98,.96,.88),clamp(ra,0.,1.)*.62);
    c+=lu*smoothstep(1.,.93,r2)*alb*(ec*vec3(1.06,1.03,.94)+vec3(.016,.021,.030)*(1.-pl));
   }
   c+=lu*j.z*pl*vec3(.05,.068,.098)*(exp(-dl*2.2)+.85*exp(-dl*9.))*smoothstep(.7,1.15,r2);

   // Soleil (auréole Mie physique + disque avec assombrissement centre-bord)
   vec2 Z=soleil();float e=KC*length(q-Z),so=j.w*(1.-j.z);
   vec3 hal=so*mix(vec3(1.05,.44,.12),vec3(.30,.28,.23),j.x)*exp(-e*2.8);
   vec2 zs=KC*(q-Z)/.135;float rs=dot(zs,zs);
   c+=hal+so*exp(-max(e-.13,0.)*16.)*mix(vec3(.85,.78,.60),vec3(1.18,.44,.12),j.y)*.55;
   if(rs<1.){
    float mu=sqrt(1.-rs),gr=.92+.16*nua(zs*9.+t*.04);
    vec3 discCol=mix(mix(vec3(2.2,1.65,.88),vec3(3.1,2.85,2.35),mu),mix(vec3(1.2,.26,.04),vec3(2.1,.95,.28),pow(mu,.65)),smoothstep(.15,.82,j.y));
    c=mix(c,discCol*gr,min(1.,so)*smoothstep(1.,.88,rs));
   }

   // Nuages volumétriques projetés sur plan sphérique haut
   if(optB.y>.5){
    vec2 cuv=d.xz/(d.y+.18)*1.35;
    float cd=densNuage(cuv)*smoothstep(.015,.16,d.y)*smoothstep(1.,.25,length(cuv)*.08);
    if(cd>.005){
     vec2 stepS=Lsky.xz/(max(Lsky.y,.15)+.35)*.14;
     float occ=densNuage(cuv+stepS)*.65+densNuage(cuv+stepS*2.2)*.35;
     float lit=exp(-occ*1.65);
     float cosS=max(0.,dot(d,Lsky));
     float silver=pow(cosS,7.)*(1.-cd*.55)*(.45*j.x+.95*j.y);
     vec3 baseN=mix(vec3(.34,.44,.58),vec3(.18,.14,.25),j.y)*j.x+vec3(.16,.11,.21)*j.y*(1.-j.x)+vec3(.02,.035,.06)*j.z;
     vec3 topN=mix(vec3(1.02,1.00,.96),vec3(1.36,.58,.26),j.y)*(j.x+.85*j.y)+vec3(.05,.07,.11)*j.z*(.4+pl);
     vec3 clCol=mix(baseN,topN,clamp(.20+.80*lit,0.,1.))+vec3(1.25,.72,.38)*silver;
     c=mix(c,clCol,clamp(cd*mix(.66,.38,j.z),0.,.84));
    }
   }

   // Rayons rasants subtils dans la calanque au soleil bas (volumétrie)
   if(optA.w>.5){
    float cosS=max(0.,dot(d,Lsky));
    float shaft=pow(cosS,10.)*exp(-d.y*4.5)*(.55+.45*b(vec2(atan(d.x,pz)*8.+t*.03,2.)))*(j.y*.42+j.x*.10)*j.w*brumeK;
    c+=vec3(1.1,.68,.35)*shaft*.32;
   }
  }
  // Dithering triangulaire subtil contre le banding 8-bit dans les dégradés sombres du ciel nocturne
  float dith=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+vec2(17.3,31.7))-1.)*.00055;
  c=max(vec3(0.),c+dith);
  gl_FragColor=vec4(diagSortie(c,vec3(0.,1.,0.),c,1.,1.,c,0.,34.),1.);
 }`,{side:T.BackSide}),4,"ciel-v2");

 // 7. Reflet d'objectif discret (conservé pour la continuité de la baie).
 {
  const u={...U,vis:{value:0},ec:{value:new T.Vector2},asp:{value:1}};
  const ff=new T.ShaderMaterial({uniforms:u,fog:false,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:"varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}",
   fragmentShader:`varying vec2 v;uniform float vis,asp,t;uniform vec2 ec;uniform vec4 j;
   float rond(vec2 p,vec2 c,float r,float f){return smoothstep(r,r*(1.-f),length(p-c));}
   void main(){vec2 k=vec2(asp,1.),p=v*k,s=ec*k,q=p-s;float l=length(q),a=atan(q.y,q.x);vec3 c=vec3(0.);
   c+=vec3(1.,.82,.55)*(.11*exp(-l*4.8)+.035*exp(-l*1.4));
   float et=pow(abs(cos(a*3.+.4)),90.)+.5*pow(abs(cos(a*3.+.95)),160.);
   c+=vec3(1.,.86,.62)*et*exp(-l*3.8)*.18;
   c+=vec3(1.,.45,.16)*rond(p,s*.52,.05,.35)*.04+vec3(.25,.9,.55)*rond(p,s*.28,.028,.4)*.05+vec3(.35,.55,1.)*rond(p,-s*.22,.08,.2)*.03;
   gl_FragColor=vec4(c*vis*mix(vec3(1.),vec3(1.,.62,.36),j.y),1.);}`});
  const m=maille(new T.PlaneGeometry(2,2),ff,9,"reflet-soleil"),I=new T.Matrix4,o=new T.Vector3,v=new T.Vector3;
  m.onBeforeRender=(R_,S_,cam)=>{
   const a=(U.p0.value-.25)*TAU,J_=U.j.value,dx=-1.5*Math.cos(a)/4.4,dy=U.Lsky.value.y/(-U.Lsky.value.z);
   o.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I.copy(racine.matrixWorld).invert());
   let k=J_.w*(1-J_.z)*Math.min(1,Math.max(0,(dy-.045)*40))*(U.optB.value.z>.5?0:1);
   if(R_?.xr?.isPresenting)k=0;
   const n=(-2000-o.z)/-1,x=o.x+dx*n,y=o.y+dy*n,d=z=>Math.min(1,Math.max(0,z/70));
   if(n<=0||cam.isOrthographicCamera||Math.abs(cam.fov)===90)k=0;
   else{
    k*=d(620-Math.abs(x))*d(y+80)*d(1500-y);
    let t0=0,t1=1e9;
    for(const[p,q,l,h]of[[o.x,dx,-100,100],[o.y,dy,0,336],[o.z,-1,-45,62]]){
     const e=1/(Math.abs(q)<1e-6?1e-6:q),A=(l-p)*e,B=(h-p)*e;t0=Math.max(t0,Math.min(A,B));t1=Math.min(t1,Math.max(A,B))
    }
    if(t1>t0)k=0
   }
   v.set(o.x+dx*1e6,o.y+dy*1e6,o.z-1e6).applyMatrix4(racine.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
   if(v.z>0)k=0;v.applyMatrix4(cam.projectionMatrix);
   const bo=Math.max(Math.abs(v.x),Math.abs(v.y));
   k*=Math.min(1,Math.max(0,(1.15-bo)*6));
   u.vis.value+=(k-u.vis.value)*.25;u.ec.value.set(v.x,v.y);
   u.asp.value=cam.projectionMatrix.elements[5]/cam.projectionMatrix.elements[0];
   ff.uniformsNeedUpdate=true
  }
 }

 // 8. Océan Physique V2 — Ultra-Water FFT 4 cascades (280/52/10,5/2,0 m) + champ eikonal côtier + écume Voronoi + embruns.
 const oceanFFT=(typeof OCEAN_FFT!=="undefined"&&typeof R!=="undefined")?OCEAN_FFT.create(T,R,leger,M_):null;
 const NA_M=leger?128:224,AM=1.88;
 const RM=[6];
 while(RM.at(-1)<13500){
  const d=RM.at(-1);
  RM.push(d+(d<120?(leger?4.5:2.2):d<750?(leger?9.5:4.8):d<2000?d*.044:d*.105))
 }
 const NDM=RM.length-1,pMer=new Float32Array((NA_M+1)*(NDM+1)*3),iMer=[];
 for(let i=0,n=0;i<=NDM;i++){
  const d=RM[i];
  for(let j=0;j<=NA_M;j++){
   const a=-AM+2*AM*j/NA_M;
   pMer[n++]=d*Math.sin(a);pMer[n++]=MER;pMer[n++]=-2-d*Math.cos(a)
  }
 }
 for(let i=0;i<NDM;i++)for(let j=0;j<NA_M;j++){
  const a=i*(NA_M+1)+j,b=a+1,c=a+NA_M+1,d=c+1;iMer.push(a,b,c,b,d,c)
 }
 const gm=new T.BufferGeometry;
 gm.setAttribute("position",new T.BufferAttribute(pMer,3));
 gm.setIndex(iMer);
 ctrl.etat.trisMer=iMer.length/3;

 // Pitons proches (x, z, rayon) pour les jupes d'écume d'impact & sillages sous le vent
 const stacksNear=M_.ILOTS.filter(([,,r])=>r<100).slice(0,4).map(([x,z,r])=>new T.Vector4(x,z,r,1));
 while(stacksNear.length<4)stacksNear.push(new T.Vector4(0,0,0,0));

 let merMat,sprayMesh=null,merU=null;
 if(oceanFFT){
  const sim=oceanFFT.sim,sh=oceanFFT.shore;
  merU={
   ...U,
   uDisp0:{value:sim.displacement[0]},uDisp1:{value:sim.displacement[1]},uDisp2:{value:sim.displacement[2]},
   uSlope0:{value:sim.slope[0]},uSlope1:{value:sim.slope[1]},uSlope2:{value:sim.slope[2]},uSlope3:{value:sim.slope[3]},
   uShore:{value:sh.shore},uTravel:{value:sh.travel},uSurf:{value:sh.surf},
   uFoamTex:{value:oceanFFT.foamTex},
   uLength:{value:new T.Vector4(...sim.lengths)},
   uShoreCenter:{value:new T.Vector2(sh.cx,sh.cz)},
   uShoreExtent:{value:sh.extent},
   uSimTime:{value:0},
   uShoreWave:{value:new T.Vector4(.42,16.,1.0,.92)},
   uWaveDamp:{value:new T.Vector2(16.,.55)},
   uSwellDir:{value:new T.Vector2(.34,.94)},
   uOndeEch:{value:1.},
   uWind:{value:sim.params.windSpeed},
   uMaxMip:{value:sim.LOG_N},
   uCellStep:{value:(2*AM)/NA_M},
   uGlint:{value:leger?.25:.75},
   uStacks:{value:stacksNear}
  };
  const merVert=`precision highp float;
${oceanFFT.glslCore()}
uniform float maree,uWind,uMaxMip,uCellStep;
out vec3 vP,vO;
out vec2 vXZ;
out float vUnresolved,vDispY,vProf;
void main(){
 vec2 xz=position.xz;
 float r=length(xz);
 float cell=max(r*uCellStep,.75);
 vec3 d=waterDisplacement(xz,log2(cell*N_TEX/uLength.xyz)+1.0);
 float distFade=1.-smoothstep(1800.,5600.,r);
 d*=distFade;
 vec4 m0=textureLod(uSlope0,vec2(.5),uMaxMip),m1=textureLod(uSlope1,vec2(.5),uMaxMip);
 vec4 m2=textureLod(uSlope2,vec2(.5),uMaxMip),m3=textureLod(uSlope3,vec2(.5),uMaxMip);
 vUnresolved=max(.003+.00512*uWind-(m0.z+m0.w+m1.z+m1.w+m2.z+m2.w+m3.z+m3.w),0.);
 vec3 p=vec3(position.x+d.x,position.y+maree+d.y,position.z+d.z);
 vP=p;vO=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
 vXZ=xz;vDispY=d.y;vProf=-shoreSample(xz).x;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float n_=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);
 gl_Position.z=gl_Position.w-2.*n_;
}`;
  const merFrag=`precision highp float;
${oceanFFT.glslCore()}
uniform float t,p0,el,maree,vent,onde,brumeK,uGlint;
uniform vec4 j,nef,nefVel,optA,optB;
uniform vec3 L,Lsky,Lm,lc,lmc,la,lb,nefLampA,nefLampB;
uniform sampler2D carte,uFoamTex;
uniform vec4 uStacks[4];
in vec3 vP,vO;
in vec2 vXZ;
in float vUnresolved,vDispY,vProf;
out vec4 fragColor;
const float MER=-38.;
const vec4 DOM=vec4(-480.,960.,-1180.,1220.);

float ombreRelief3(vec3 p,vec3 dir){
 if(optA.x<.5||dir.y<.03)return 1.;
 float om=1.;
 for(int k=1;k<=5;k++){
  float s=float(k)*float(k)*6.8+6.;
  vec3 q=p+dir*s;
  vec2 uc=(q.xz-vec2(DOM.x,DOM.z))/vec2(DOM.y,DOM.w);
  if(any(lessThan(uc,vec2(.01)))||any(greaterThan(uc,vec2(.99))))break;
  float hSol=MER+(texture(carte,uc).g*125.-10.);
  om=min(om,smoothstep(-2.4,2.8+s*.025,q.y-hSol));
 }
 return mix(.36,1.,om);
}
vec3 voute3(vec3 d){
 float mu=clamp(d.y,0.,1.);
 if(optB.w<.5){
  float y1=smoothstep(0.,.65,mu);
  return mix(vec3(.45,.58,.70),vec3(.12,.28,.54),y1)*j.x+mix(vec3(.04,.08,.14),vec3(.006,.012,.032),y1)*j.z;
 }
 float air=1./(mu+.11*pow(mu*57.3+4.2,-1.18)+.04);
 vec3 betaR=vec3(.0058,.0135,.0331);
 vec3 trRay=exp(-betaR*min(air*11.,4.5));
 vec3 jourCiel=mix(vec3(.44,.68,.86),vec3(.048,.18,.48),pow(mu,.52))*mix(vec3(1.),vec3(1.,.94,.86),clamp(1.-trRay.r,0.,.35));
 float cosS=dot(d,Lsky);
 float g1=.82,mie1=(1.-g1*g1)/(4.*PI_W*pow(max(1.+g1*g1-2.*g1*cosS,.012),1.5));
 float g2=.96,mie2=(1.-g2*g2)/(4.*PI_W*pow(max(1.+g2*g2-2.*g2*cosS,.004),1.5));
 float horBand=exp(-mu*8.5);
 vec3 mieJour=vec3(1.,.95,.86)*(mie1*.075+mie2*.028)*(1.+horBand*.55)*j.x;
 vec3 crepHor=mix(vec3(.78,.36,.20),vec3(1.15,.52,.18),smoothstep(-.15,.85,cosS));
 vec3 crepZen=vec3(.022,.038,.105);
 vec3 crepCiel=mix(crepHor,crepZen,pow(mu,.46))+vec3(1.22,.50,.16)*(mie1*.20+mie2*.065)*(.40+horBand*.85);
 float cosM=dot(d,Lm),pl=.5-.5*cos(el*6.2832);
 float luneHaut=smoothstep(-.05,.28,Lm.y)*j.w;
 vec3 nuitCiel=mix(vec3(.00045,.0010,.0030),vec3(.0115,.0215,.044),exp(-mu*5.8));
 nuitCiel+=vec3(.0052,.0108,.0245)*pl*luneHaut*mix(1.,.44,pow(mu,.48));
 nuitCiel+=vec3(.022,.035,.058)*pl*luneHaut*exp(-mu*6.2);
 nuitCiel+=vec3(.052,.075,.112)*pl*luneHaut*exp(-max(1.-cosM,0.)*14.);
 vec3 col=nuitCiel*(1.-j.x)*(1.-.68*j.y)+jourCiel*j.x*(1.-.55*j.y)+mieJour*(1.-.45*j.y)+crepCiel*j.y*.85;
 return mix(col,col*.88+vec3(.018,.030,.044)*(j.x+.30*j.y),exp(-mu*28.)*.26);
}
vec3 brume3(vec3 c,float m,float k){
 if(optB.w<.5)return c;
 vec3 d=normalize(vP-vO);
 float altH=max(vP.y-MER,0.);
 float densAlt=exp(-altH/280.);
 float ext=1.-exp(-m/(k/max(brumeK,.15))*(.38+.62*densAlt));
 vec3 fogCol=voute3(normalize(vec3(d.x,max(d.y,.035),d.z)));
 return mix(c,fogCol,clamp(ext,0.,.88));
}
float poisson(float lam,float u){
 if(lam>6.)return max(0.,lam+sqrt(lam)*log(u/(1.-u))/1.702);
 float p=exp(-lam),F=p,n=0.;
 for(int k=0;k<12;k++){if(u<=F)break;n+=1.;p*=lam/n;F+=p;}
 return n;
}
vec3 diag3(vec3 beauty,vec3 n,vec3 alb,float rough,vec3 lumSeule,float disp,float prof){
 int dm=int(optB.z+.5);
 if(dm==0)return beauty;
 if(dm==1)return n*.5+.5;
 if(dm==2){float z=clamp(length(vP-vO)/2400.,0.,1.);return vec3(1.-pow(z,.55));}
 if(dm==3)return alb;
 if(dm==4)return vec3(rough);
 if(dm==5)return vec3(1.);
 if(dm==6)return lumSeule;
 if(dm==7)return vec3(clamp(.5+disp*.75,0.,1.),clamp(.5+disp*.25,0.,1.),clamp(.5-disp*.75,0.,1.));
 if(dm==8)return mix(vec3(.02,.10,.28),vec3(.25,.92,.78),exp(-prof/9.));
 return beauty;
}

void main(){
 vec3 toCam=vO-vP;float dist=length(toCam);vec3 V=toCam/dist;
 vec4 sh=shoreSample(vXZ);
 float depthBelow=max(-sh.x,0.),sdf=sh.y;
 vec3 damp=cascadeDamp(-sh.x);
 // Pentes + variance LEAN sur 4 cascades FFT (600 / 85 / 12 / 2,1 m)
 vec4 s0=texture(uSlope0,vXZ/uLength.x)*damp.x;
 vec4 s1=texture(uSlope1,vXZ/uLength.y)*damp.y;
 vec4 s2=texture(uSlope2,vXZ/uLength.z)*damp.z;
 vec4 s3=texture(uSlope3,vXZ/uLength.w)*damp.z;
 s0.zw*=damp.x;s1.zw*=damp.y;s2.zw*=damp.z;s3.zw*=damp.z;
 // Risées de vent & zones calmes (wind slicks Ultra-Water)
 float slick=smoothstep(.28,.74,vnoisew(vXZ*.0065+uSimTime*.012));
 float sl2=mix(.72,1.,slick),sl3=mix(.38,1.,slick);
 s2.xy*=sl2;s2.zw*=sl2*sl2;s3.xy*=sl3;s3.zw*=sl3*sl3;
 vec2 fwXZ=fwidth(vXZ);
 Shore shore=shoreWaves(vXZ,sh,max(fwXZ.x,fwXZ.y));
 vec2 slope=s0.xy+s1.xy+s2.xy+s3.xy+shore.slope;
 vec2 variance=max(s0.zw-s0.xy*s0.xy,0.)+max(s1.zw-s1.xy*s1.xy,0.)
              +max(s2.zw-s2.xy*s2.xy,0.)+max(s3.zw-s3.xy*s3.xy,0.);
 vec3 Nrm=normalize(vec3(-slope.x,1.,-slope.y));

 // Anti-aliasing géométrique spéculaire (Kaplanyan) + variance LEAN + Cox-Munk
 vec3 dndx=dFdx(Nrm),dndy=dFdy(Nrm);
 float geoVar=min(.25*(dot(dndx,dndx)+dot(dndy,dndy)),.18);
 float alpha2=.0009+vUnresolved*damp.z*damp.z*sl3*sl3+variance.x+variance.y+geoVar;
 float alpha=clamp(sqrt(alpha2),.02,.65);

 float NoV=max(dot(Nrm,V),1e-4);
 vec3 Ld=j.z>.5?Lm:Lsky;
 float NoL=dot(Nrm,Ld);
 float omb=ombreRelief3(vP,Ld);
 float visAst=j.z>.5?(j.w*(.25+.75*(.5-.5*cos(el*6.2832)))):(j.w*(1.-j.z));
 vec3 sunCol=(j.z>.5?lmc*1.8:lc*1.35)*omb*visAst;

 // --- Corps d'eau égéen : Beer-Lambert + turquoise profond (roche immergée sombre près des pitons, aucun faux haut-fond blanc) ---
 vec3 absorb=exp(-vec3(.44,.078,.042)*max(depthBelow+.45,0.));
 vec3 fondRoche=vec3(.15,.20,.19)*(.74+.26*vnoisew(vXZ*.22));
 float caust=exp(-depthBelow/4.5)*pow(max(0.,vnoisew(vXZ*.44+vec2(uSimTime*.52,-uSimTime*.36))*vnoisew(vXZ*.62-vec2(uSimTime*.39,uSimTime*.49))*2.3),2.1)*j.x*omb*.55;
 vec3 scatterCol=mix(vec3(.006,.088,.132),vec3(.004,.034,.062),j.y);
 vec3 ambientSky=la*(1.15+.25*j.x);
 vec3 inscatter=scatterCol*(ambientSky+sunCol*(.38+.62*max(Ld.y,0.)));
 inscatter*=mix(vec3(1.),vec3(.82,1.24,1.16),exp(-.24*depthBelow))*(1.+.58*exp(-.26*depthBelow));
 // Contraste creux/crêtes & Atlas-style SSS turquoise-émeraude dans les crêtes fines rétroéclairées + lèvres de déferlement
 float hWave=max(vDispY,0.);
 float k1=1.18*hWave*pow(clamp(dot(Ld,-V),0.,1.),4.)*pow(.5-.5*NoL,3.);
 float k2=.075*pow(NoV,2.);
 vec3 sss=(k1+k2)*vec3(.014,.205,.195)*sunCol+.065*max(NoL,0.)*scatterCol*sunCol;
 sss+=shore.lip*sunCol*exp(-vec3(.44,.078,.042)*2.)*.18*(.3+1.8*pow(clamp(dot(Ld,-V),0.,1.),3.));
 vec3 eauClaire=fondRoche*(lc*omb*.68+la*.40+caust);
 vec3 body=eauClaire*absorb+(inscatter+sss)*(1.-absorb);
 // Turbidité côtière aigue-marine sous les déferlantes (localisée aux brisants réels)
 float shoreFoam=clamp(shore.foam,0.,1.);
 float turb=clamp(shore.residual*.7+shoreFoam*.55,0.,1.)*smoothstep(5.5,.6,depthBelow);
 if(turb>0.){
  turb*=.55+.45*vnoisew(vXZ*.09-shore.dir*uSimTime*.35);
  body=mix(body,inscatter*vec3(1.02,1.24,1.08)+vec3(.008,.062,.065)*(j.x+.25*j.y),turb*.32);
 }

 // --- Réflexion Fresnel Lagarde (sensible à la rugosité, évite le voile blanc au loin) ---
 const float F0=.02;
 float F90=max(1.-.7*sqrt(alpha),F0);
 float F=F0+(F90-F0)*pow(1.-NoV,5.);
 vec3 R_=reflect(-V,Nrm);R_.y=max(abs(R_.y),.018);R_=normalize(R_);
 vec3 Rblur=normalize(vec3(R_.x*(1.-.5*alpha),mix(R_.y,max(R_.y,.42)+.28*alpha,smoothstep(.04,.45,alpha)),R_.z*(1.-.5*alpha)));
 vec3 refl=optA.z>.5?mix(voute3(R_),voute3(Rblur),smoothstep(.04,.38,alpha)):vec3(.02,.05,.10);
 refl*=mix(vec3(.78,.86,.96),vec3(.94,.86,.82),j.y);

 // --- Spéculaire GGX + Paillettes Poisson Ultra-Water ---
 float aS=max(alpha,.018),aS2=aS*aS;
 vec3 H=normalize(Ld+V);
 float NoH=max(dot(Nrm,H),0.),nl=max(NoL,0.);
 float dd=NoH*NoH*(aS2-1.)+1.;
 float D=aS2/(PI_W*dd*dd);
 float vis=.5/(nl*sqrt(NoV*NoV*(1.-aS2)+aS2)+NoV*sqrt(nl*nl*(1.-aS2)+aS2)+1e-5);
 float Fs=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.);
 vec3 spec=sunCol*(PI_W*D*vis*Fs*nl)*smoothstep(-.02,.08,Ld.y);
 if(uGlint>0.&&dot(spec,vec3(1.))>.015){
  const float FACETS=2e4;
  float lf=log2(max(max(fwXZ.x,fwXZ.y),1e-3))+1.,l0=floor(lf);
  float per=FACETS*D*NoH*6.8e-5/(4.*max(dot(V,H),.05)),mg=0.;
  for(int gi=0;gi<2;gi++){
   float l=l0+float(gi),sz=exp2(l);vec2 cell=floor(vXZ/sz);
   float lam=per*sz*sz,tt=uSimTime*3.+hash12w(cell+l*17.17)*64.,it=floor(tt);
   float n0=poisson(lam,clamp(hash12w(cell*1.31+it*3.7),1e-4,.9999));
   float n1=poisson(lam,clamp(hash12w(cell*1.31+(it+1.)*3.7),1e-4,.9999));
   mg+=(gi==0?1.-(lf-l0):lf-l0)*min(mix(n0,n1,smoothstep(0.,1.,tt-it))/max(lam,1e-4),22.);
  }
  spec*=mix(1.,mg,uGlint*smoothstep(6.,35.,dist));
 }
 spec=spec/(1.+.45*spec);

 vec3 col=mix(body,refl,F*mix(.55,1.,smoothstep(.2,1.6,depthBelow)))+spec;

 // Reflet tremblant très discret des deux petites lampes à huile du navire sur l'eau nocturne/crépusculaire
 float lNefVis=j.z+.42*j.y;
 if(lNefVis>.02){
  float vacN=.88+.07*sin(t*7.8+1.2)+.05*sin(t*13.1);
  vec3 lWarm=vec3(1.25,.50,.11)*lNefVis*vacN;
  for(int li=0;li<2;li++){
   vec3 lp=(li==0)?nefLampA:nefLampB;
   vec3 toL=lp-vP;
   float dHor=length(toL.xz);
   if(dHor<52.){
    vec3 lDir=normalize(toL);
    vec3 Hn=normalize(lDir+V);
    // Spéculaire étroit sur les vraies normales FFT : crée un filet d'or tremblant brisé par les vagues
    float nh=max(dot(Nrm,Hn),0.);
    float glint=pow(nh,38.)*.85+pow(nh,9.)*.10;
    float att=exp(-dHor*.085)/(2.2+dHor*dHor*.055);
    col+=lWarm*glint*att*(li==0?1.15:.75);
   }
  }
 }

 // --- Écume multicouche Ultra-Water (Jacobien FFT + déferlantes advectées + dentelle résiduelle + pitons + sillage navire) ---
 float foam=0.;
 if(optB.x>.5){
  float t0=texture(uDisp0,vXZ/uLength.x).w,t1=texture(uDisp1,vXZ/uLength.y).w,t2=texture(uDisp2,vXZ/uLength.z).w;
  float jac=mix(1.,t0,damp.x)+mix(1.,t1,damp.y)+mix(1.,t2,damp.z)-2.;
  foam=clamp((.22-jac)*1.65*vent,0.,1.);
  // Contact géométrique réel rivage / falaises / pitons via SDF eikonal (écume advectée en dentelle, aucun halo circulaire plat)
  if(sdf<8.5){
   float impact=clamp(shore.breaking0*.95+shoreFoam*.85+shore.residual*.65+.22*smoothstep(1.8,0.,sdf),0.,1.);
   float advPh=fract(uSimTime*.36);
   vec2 drift=-shore.dir*3.6;
   float n0=vnoisew((vP.xz+drift*advPh)*.42)*.6+vnoisew((vP.xz+drift*advPh)*1.55)*.4;
   float n1=vnoisew((vP.xz+drift*fract(advPh+.5))*.42+3.7)*.6+vnoisew((vP.xz+drift*fract(advPh+.5))*1.55+1.9)*.4;
   float lace=mix(n0,n1,abs(2.*advPh-1.));
   float reach=mix(2.2,7.2,impact);
   float band=smoothstep(reach,.0,sdf)*smoothstep(.64-.34*impact,.86-.28*impact,lace);
   // Frange d'impact étroite contre la paroi rocheuse qui reflue avec les crêtes
   float splash=smoothstep(1.4,0.,sdf)*smoothstep(.42,.76,lace)*mix(.24,.78,impact);
   foam=max(foam,max(band*mix(.30,.85,impact),splash));
  }
  // Vague d'étrave + sillage en V de Kelvin du navire + occlusion sous la coque
  vec2 rn=vP.xz-nef.xy,rb=vec2(dot(rn,nef.zw),rn.x*-nef.w+rn.y*nef.z);
  float ar=11.5-rb.x,la_=abs(rb.y),si_=step(0.,ar)*exp(-max(ar-16.,0.)/44.)*clamp(nefVel.x,.4,1.6);
  float kelvin=smoothstep(1.8+ar*.038,0.,abs(la_-.75-ar*.23));
  float centreS=smoothstep(3.0,.4,la_)*smoothstep(16.,24.,ar)*.78;
  float etrave=smoothstep(3.2,0.,length(vec2(rb.x-9.5,rb.y*1.6)))*1.05;
  foam=max(foam,max(si_*(kelvin+centreS),etrave));
  col*=1.-.50*smoothstep(12.5,7.2,abs(rb.x))*smoothstep(5.0,2.2,la_);

  // Érosion & relief en choux-fleurs via uFoamTex (dentelle + advection 2 phases à la vitesse de phase des déferlantes)
  float cover=0.,pat=0.,fh=.5,dens=0.;vec2 fg=vec2(0.);
  if(foam>0.){
   vec4 ft0=texture(uFoamTex,vXZ*.11);
   pat=ft0.r*.65+texture(uFoamTex,vXZ*.031+.37).r*.35;
   cover=smoothstep(1.05-foam,1.30-foam,pat)*sqrt(foam);
   fh=ft0.g;fg=(ft0.ba-.5)*64.*.11;dens=foam;
  }
  if(shoreFoam>0.){
   const float FLOW_T=2.5;
   vec2 vel=shore.dir*shore.wave0.z/max(shore.wave0.y,1e-3);
   float f0=fract(uSimTime/FLOW_T),f1=fract(uSimTime/FLOW_T+.5),wb=abs(2.*f0-1.);
   vec4 b0=texture(uFoamTex,(vP.xz-vel*(f0*FLOW_T))*.15);
   vec4 b1=texture(uFoamTex,(vP.xz-vel*(f1*FLOW_T))*.15+.43);
   float sh_=mix(b0.g,b1.g,wb);
   float sPat=mix(b0.r,b1.r,wb)*.30+sh_*.45+texture(uFoamTex,vP.xz*.023+.5).r*.25;
   float sCov=smoothstep(1.-shoreFoam*1.1,1.45-shoreFoam*1.1,sPat)*sqrt(shoreFoam);
   sCov=max(sCov,.30*smoothstep(.45,.90,shoreFoam)*smoothstep(.35,.70,sPat));
   if(sCov>=cover){pat=sPat;fh=sh_;dens=shoreFoam;fg=mix(b0.ba,b1.ba,wb)*(64.*.15)-32.*.15;}
   cover=max(cover,sCov);
  }
  if(shore.residual>0.){
   float fp_=fract(uSimTime/8.);vec2 drift=shore.dir*2.8;
   float r0=texture(uFoamTex,(vP.xz-drift*fp_)*.06).r;
   float r1=texture(uFoamTex,(vP.xz-drift*fract(fp_+.5))*.06+.5).r;
   float rp=mix(r0,r1,abs(2.*fp_-1.));
   float rCov=smoothstep(1.2-shore.residual,1.35-shore.residual,rp)*shore.residual;
   if(rCov>=cover){pat=rp;fh=.5;fg=vec2(0.);dens=shore.residual*.5;}
   cover=max(cover,rCov);
  }
  if(cover>0.){
   vec3 fN=normalize(Nrm-vec3(fg.x,0.,fg.y)*(.03+.12*dens));
   float fl=dot(fN,Ld);
   float ao=mix(.48,1.,smoothstep(.15,.75,fh));
   float solid=smoothstep(.20,.88,dens*(.55+.70*fh));
   vec3 foamAlb=mix(vec3(.50,.82,.84),vec3(.94,.93,.90),max(solid,smoothstep(.30,.90,pat)*.6));
   vec3 lit=sunCol*(.20+.80*clamp(fl*.8+.2,0.,1.))*mix(ao,1.,.4)+ambientSky*1.15*ao;
   lit+=sunCol*pow(clamp(dot(Ld,-V),0.,1.),4.)*.35*(1.-solid);
   vec3 foamCol=.85*foamAlb*lit+sunCol*pow(max(dot(fN,H),0.),90.)*.4*smoothstep(.55,.85,fh)*solid;
   col=mix(col,foamCol,clamp(cover*mix(.80,1.,solid),0.,.95));
  }
 }
 vec3 finalC=brume3(col,dist,9200.);
 fragColor=vec4(diag3(finalC,Nrm,body,alpha,sunCol+ambientSky,vDispY,depthBelow),1.);
}`;
  merMat=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:merU,vertexShader:merVert,fragmentShader:merFrag,fog:false});
  oceanFFT.query=oceanFFT.createWaterQuery(merU);
  sprayMesh=oceanFFT.createSpray(merU);
  if(sprayMesh)G.add(sprayMesh);
  ctrl.etat.fft=true;ctrl.etat.fftN=sim.N;
 } else {
  // Secours hors navigateur (tests CPU sans WebGLRenderer)
  merMat=mat("void main(){vAO=1.;N=vec3(0.,1.,0.);loin(position);}",`void main(){gl_FragColor=vec4(.02,.08,.18,1.);}`,{});
  ctrl.etat.fft=false;ctrl.etat.fftN=0;
 }
 const merMesh=maille(gm,merMat,3,"mer-v2");

 // 9. Terrain géologique stratifié multi-échelle (±108° pour fermer totalement les flancs gauche/droite vus du balcon, hors salle).
 M_.sansPitonsMode(true);
 const NA=leger?260:500,A0=1.88,RD=[];
 // Raccorder le soubassement aux deux flancs sur la même grille, sans couture à 6,5 m.
 const anneaux=leger?42:78;
 for(let i=0;i<anneaux;i++)RD.push(.06+11.94*i/anneaux);
 RD.push(12);
 while(RD.at(-1)<4800){
  const d=RD.at(-1);
  RD.push(d+(d>640&&d<860?(leger?6.5:3.4):d*(leger?.033:d>55&&d<640?.0138:.028)))
 }
 const ND=RD.length-1,pos=new Float32Array((NA+1)*(ND+1)*3),aoT=new Float32Array((NA+1)*(ND+1)),idx=[];
 for(let i=0,n=0,k=0;i<=ND;i++){
  const d=RD[i];
  for(let j=0;j<=NA;j++){
   const a=-A0+2*A0*j/NA,x=d*Math.sin(a),z=-2-d*Math.cos(a),y=M_.calcaire(x,z);
   pos[n++]=x;pos[n++]=MER+y;pos[n++]=z;
   // Occlusion concave locale (fond de crique / pieds de falaise)
   const hAvg=.25*(M_.haut(x+6,z)+M_.haut(x-6,z)+M_.haut(x,z+6)+M_.haut(x,z-6));
   aoT[k++]=Math.min(1,Math.max(.52,1-.065*Math.max(0,hAvg-y)))
  }
 }
 // Éclats anguleux solidaires du maillage : un pied commun au lieu de blocs flottants.
 // Chaque banquette est bornée en hauteur et se fond dans la grille avant la ligne d’eau.
 const amas=Array.from({length:74},(_,i)=>{
  const r=M_.ha(i,71),k=.22+.53*r*r;
  return {x:(i%2?1:-1)*(2.6+10*M_.ha(i,92)),z:-2.7-5.8*M_.ha(i,18),
          c:Math.cos(i*2.4),s:Math.sin(i*2.4),k}
 });
 for(let i=0;i<anneaux*(NA+1);i++){
  const x=pos[3*i],z=pos[3*i+2];
  if(Math.abs(x)<1.65||z>-2||z<-9.4)continue;
  let ajout=0;
  for(const a of amas){
   const dx=x-a.x,dz=z-a.z;
   if(Math.abs(dx)>a.k*1.5||Math.abs(dz)>a.k*1.5)continue;
   const u=(dx*a.c+dz*a.s)/a.k,v=(dz*a.c-dx*a.s)/a.k;
   const bord=Math.max(Math.abs(u)*.86,Math.abs(v)*1.48,Math.abs(u+.7*v)*.81);
   ajout=Math.max(ajout,a.k*Math.min(.81+.16*u,2.25*(1-bord)))
  }
  pos[3*i+1]=Math.min(-4.95,pos[3*i+1]+ajout)
 }
 const Yt=k=>pos[k*3+1]-MER;
 for(let i=0;i<ND;i++)for(let j=0;j<NA;j++){
  const a=i*(NA+1)+j,b=a+1,c=a+NA+1,d=c+1;
  if(Math.max(Yt(a),Yt(b),Yt(c),Yt(d))>-3.5)idx.push(a,b,c,b,d,c)
 }
 const rel=new T.BufferGeometry;
 rel.setAttribute("position",new T.BufferAttribute(pos,3));
 rel.setAttribute("aAO",new T.BufferAttribute(aoT,1));
 rel.setIndex(idx);rel.computeVertexNormals();
 M_.sansPitonsMode(false);
 ctrl.etat.trisTerrain=idx.length/3;

 // Shader PBR géologique anti-tiling : calcaire stratifié, diaclases, éboulis, sable/galets, zone humide de marée, garrigue, ombres relief.
 const mr=mat("attribute float aAO;void main(){N=normal;vAO=aAO;loin(position);}",`uniform sampler2D roche;
 // Triplanaire anti-répétition avec décalage de phase entre échelles
 void pierre(vec3 q,vec3 n,out vec3 pe,out vec2 v){
  vec3 w=pow(abs(n),vec3(4.5));w/=w.x+w.y+w.z;
  vec4 a=texture2D(roche,q.zy),b2=texture2D(roche,q.xy+.37),c=texture2D(roche,q.xz+.71);
  pe=w.x*vec3(0.,a.g-.5,a.r-.5)+w.z*vec3(b2.r-.5,b2.g-.5,0.)+w.y*vec3(c.r-.5,0.,c.g-.5);
  v=w.x*a.ba+w.z*b2.ba+w.y*c.ba;
 }
 void main(){
  float m=length(P-O),y=P.y-(MER+maree);
  vec3 n0=normalize(N),q=P;
  // Déformation anti-tiling multi-fréquences
  q.xz+=3.2*vec2(b3(P*.048),b3(P*.048+19.3))+1.1*vec2(b3(P*.14+7.),b3(P*.14+23.));
  vec3 p1,p2,p3;vec2 v1,v2,v3;
  pierre(q/vec3(48.,60.,48.),n0,p1,v1);
  pierre(q/vec3(13.,15.,13.)+.23,n0,p2,v2);
  pierre(q/vec3(3.8,4.4,3.8)+.61,n0,p3,v3);
  float g1=b3(P*.024),g2=b3(P*.11),l=clamp(460./m,.20,1.),lFine=clamp(160./m,0.,1.);
  vec3 n=normalize(n0+p1*1.75+p2*1.55*l+p3*.65*lFine);

  // Bancs calcaires stratifiés pendants + joints d'érosion
  float st=(y+.105*P.x+14.*g1+2.8*g2+2.1*v1.x+.75*v2.x)/(8.8+4.8*b3(vec3(y*.03,1.,P.x*.004)));
  float pj=smoothstep(.45,.66,b3(vec3(P.x*.045,y*.13,P.z*.045)+31.));
  float bi=floor(st),bf=fract(st),ban=h(vec2(bi,3.));
  float joint=1.-pj*(1.-smoothstep(.0,.055+.09*v2.x,bf)*smoothstep(1.,.965,bf));
  float cote_=1.-smoothstep(.52,.84,n0.y);
  n.y-=(1.-joint)*.34*cote_;n=normalize(n);

  // Calcaire de base + oxydes de fer + coulures sombres
  vec3 c=mix(vec3(.56,.47,.35),vec3(.82,.74,.61),.24+.48*v1.y+.15*ban+.26*(g2-.5));
  c*=.76+.48*v2.y*l+.24*(1.-l);
  float coul=b3(vec3(P.x*.16,P.y*.018,P.z*.16));
  float fer=smoothstep(.55,.80,coul*.72+.28*v1.y);
  c=mix(c,vec3(.62,.35,.18),fer*.55*cote_);
  float eau=smoothstep(.60,.82,b3(vec3(P.x*.33+50.,P.y*.022,P.z*.33)));
  c=mix(c,c*vec3(.46,.47,.49),eau*.55*cote_);

  // Creux & micro-AO
  float cr=smoothstep(.12,.58,v1.x)*mix(1.,.38+.62*smoothstep(.15,.55,v2.x),l)*mix(1.,.64+.36*joint,cote_);
  float ao=optA.y>.5?vAO*(.56+.44*cr):1.;

  // Transition sol : sable/galets en pied de crique doux, éboulis, terra rossa & garrigue sur les plateaux
  float pla=smoothstep(.50,.82,n0.y+.45*(v1.x-.5)+.32*(g2-.5));
  float sable=smoothstep(6.2,1.2,y)*smoothstep(.68,.90,n0.y)*(.6+.4*v2.y);
  c=mix(c,vec3(.72,.65,.51)*(.82+.32*v3.y),sable*.78);

  // Garrigue méditerranéenne & herbes sèches sur les replats en hauteur (roche calcaire nue sous le balcon proche)
  float ve=smoothstep(.34,.62,v2.y*.45+g2*.55);
  vec3 terra=vec3(.44,.34,.22);
  vec3 feuillage=mix(vec3(.11,.16,.055),vec3(.24,.28,.11),v2.y);
  feuillage=mix(feuillage,vec3(.47,.34,.14),.72*climat.x);
  feuillage=mix(feuillage,vec3(.73,.56,.27),climat.y*smoothstep(.61,.76,v2.x)*.68);
  vec3 herbe=mix(terra,feuillage,ve)*(.64+.52*v2.x);
  c=mix(c,herbe,pla*smoothstep(6.5,14.5,y)*smoothstep(18.,38.,-P.z));
  float bu=smoothstep(.62,.71,b3(P*.28+9.)*.58+v2.y*.26+.20*(1.-joint))*smoothstep(8.,18.,y)*cote_;
  c=mix(c,vec3(.11,.15,.06)*(.65+.85*v2.y),bu*.78);

  // Roche immergée sous le niveau de l'eau (assombrissement sous-marin continu des pitons et pieds de falaise)
  float sub=smoothstep(.25,-5.5,y);
  c=mix(c,c*vec3(.18,.30,.32),sub*.85);
  // Zone intertidale dynamique : ressac irrégulier, roche humide luisante temporairement découverte et frange d'écume
  float swR=ressac(P.xz),grpR=groupeHoule(P.xz);
  float yRun=.55+.95*max(swR,-.45);
  float yWet=2.25+.85*grpR+1.1*(v2.x-.5);
  // Roche mouillée découverte entre deux vagues (sombre + faible rugosité luisante)
  float humide=smoothstep(yWet+.95,yWet-.35,y);
  c*=1.-.13*climat.z*(1.-humide);
  float trempe=smoothstep(yRun+.45,yRun-.25,y);
  c=mix(c,c*vec3(.26,.26,.24),clamp(humide*.80+trempe*.16,0.,.92));
  // Frange d'écume fugace qui lèche la roche au moment de l'impact du ressac
  float ecRoc=optB.x>.5?smoothstep(.58,0.,abs(y-yRun))*smoothstep(-.15,.75,swR)*smoothstep(.34,.74,b(P.xz*.85+t*.32)):0.;
  c=mix(c,vec3(.88,.90,.92),ecRoc*.65);
  float sel=smoothstep(.85,.0,abs(y-(yWet+1.25)+.9*(v2.y-.5)))*cote_;
  c=mix(c,vec3(.74,.71,.64),sel*.28);

  // Occlusion de contact sous l'esplanade du sanctuaire (alignée exactement sur TR = 0.62)
  vec2 tp=mat2(.813878,-.581035,.581035,.813878)*(P.xz-vec2(-22.,-738.))/1.35;
  float omT=length(max(abs(tp)-vec2(14.5,27.),0.));
  c=mix(c,vec3(.56,.47,.34)*(.65+.5*v2.y),(1.-smoothstep(2.,16.,omT))*smoothstep(52.,58.,y)*.65);
  ao*=mix(.62,1.,smoothstep(0.,4.5,omT+step(y,55.)*9.));

  float rough=mix(.88,.14,clamp(humide*.85+trempe*.15,0.,1.));
  // Éclairage unifié : soleil + ombres relief + lune + voûte céleste + rebond mer + feu d'autel
  float omb=ombreRelief(P,L);
  float di=max(0.,dot(n,L))*(.30+.70*smoothstep(-.22,.35,dot(n0,L)))*omb;
  float diM=max(0.,dot(n,Lm))*ombreRelief(P,Lm);
  // Spéculaire humide dynamique sur la roche mouillée temporairement découverte
  vec3 V=normalize(O-P),H_=normalize(L+V);
  float specH=clamp(humide+trempe*.35,0.,1.)*pow(max(dot(n,H_),0.),48.)*(.35+.65*omb)*(j.x+.65*j.y);
  // Éclairage indirect hémisphérique ciel + rebond mer sur les falaises (cohérent avec soleil dans la baie)
  float cielFace=.55+.45*max(0.,dot(n,normalize(vec3(0.,.65,.76))));
  vec3 lum=lc*di*1.12+lmc*diM*.45+la*(.42+.58*n.y)*cielFace*1.18*ao+lb*(.35+max(0.,-n.y+.45))*ao*exp(-max(y,0.)/65.)+lueur(n);
  vec3 f=c*lum+lc*specH*.45;
  vec3 finalC=brume(f,m,4400.);
  gl_FragColor=vec4(diagSortie(finalC,n,c,rough,ao,lum,0.,0.),1.);
 }`,{});
 const terrainMesh=maille(rel,mr,2,"terrain-v2");

 // 10. Pitons karstiques sculptés ancrés profondément jusqu'au fond marin (-18 m) avec socle immergé évasé et encoche marine.
 const pitons=[];
 for(const[x0,z0,R,H]of M_.ILOTS)if(R<100){
  const na=leger?52:112,nh=leger?42:92,p=[],aov=[],ix=[],se=x0*.37;
  for(let i=0;i<=nh;i++)for(let j=0;j<=na;j++){
   const e=i/nh,a=j%na/na*TAU,ca=Math.cos(a),sa=Math.sin(a);
   const k=Math.min(1,e/.9),Yp=-18+(H+18)*k;
   const kAir=Math.max(0,Yp/H);
   const pan=M_.fb(ca*1.5+se+Yp*.035,sa*1.5+Yp*.05+se,4);
   const arete=Math.abs(2*M_.br(ca*2.6+se*2,sa*2.6+Yp*.02)-1);
   const ba=(Yp+2.2*M_.br(ca+se,sa))/4.6,bf=ba-Math.floor(ba),vi=M_.ha(Math.floor(ba),x0|0);
   // Socle sous-marin évasé ancré au fond marin + encoche d'érosion marine réaliste à la ligne de flottaison
   const baseFlare=Yp<0?1+.36*Math.min(1,-Yp/15):1;
   const notch=1-.13*Math.exp(-Math.pow((Yp-.9)/1.1,2));
   let q=R*baseFlare*notch*(1.04-.58*kAir**1.25)*(.62+.72*pan)*(.82+.30*arete)+R*.10*(vi-.5)-R*.07*Math.max(0,1-bf/.18)+.9*(M_.br(a*9+se,Yp*.7)-.5);
   if(e>.9)q*=Math.cos((e-.9)/.1*Math.PI/2);
   const sm=(kAir>.78?(kAir-.78)*4.5:0)*H*.15*(M_.br(ca*1.3+se,sa*1.3)-.6);
   p.push(x0+q*ca+kAir*kAir*R*.20*Math.sin(se),MER+Yp+sm+(e>.9?1.6*Math.sin((e-.9)/.1*1.57):0),z0+q*sa);
   aov.push(.55+.45*Math.min(1,Math.max(0,(Yp+4)/16)))
  }
  for(let i=0;i<nh;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry;
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("aAO",new T.Float32BufferAttribute(aov,1));
  g.setIndex(ix);g.computeVertexNormals();
  pitons.push(maille(g,mr,2,"piton"))
 }

 // 11. Sanctuaire dorique hellénistique ancré dans le rocher (G1 : 0 géométrie flottante, analemma, AO architecturale).
 const fondre=L=>{
  const Q=L.map(([g,m,k,ao=1])=>{const q=g.index?g.toNonIndexed():g;q.applyMatrix4(m);return[q,k,ao]});
  const n=Q.reduce((a,[q])=>a+q.attributes.position.count,0);
  const p=new Float32Array(n*3),o=new Float32Array(n*3),c=new Float32Array(n*3),aoArr=new Float32Array(n);
  let i=0,v=0;
  for(const[q,k,ao]of Q){
   const len=q.attributes.position.array.length;
   p.set(q.attributes.position.array,i);o.set(q.attributes.normal.array,i);
   for(let f=i+len;i<f;i+=3){c.set(k,i);aoArr[v++]=ao}
  }
  const g=new T.BufferGeometry;
  g.setAttribute("position",new T.BufferAttribute(p,3));
  g.setAttribute("normal",new T.BufferAttribute(o,3));
  g.setAttribute("couleur",new T.BufferAttribute(c,3));
  g.setAttribute("aAO",new T.BufferAttribute(aoArr,1));
  return g
 };

 // Shader architecture PBR calibré (albédo réaliste non surexposé, joints de pierre, AO colonnade, ombres soleil/lune).
 const bati=mat("attribute vec3 couleur;attribute float aAO;void main(){N=mat3(modelMatrix)*normal;C=couleur;vAO=aAO;loin(position);}",`uniform sampler2D roche;
 void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
  vec3 q=P/5.5;vec4 a=texture2D(roche,q.zy),b2=texture2D(roche,q.xy),e=texture2D(roche,q.xz);
  n=normalize(n+.62*(w.x*vec3(0.,a.g-.5,a.r-.5)+w.z*vec3(b2.r-.5,b2.g-.5,0.)+w.y*vec3(e.r-.5,0.,e.g-.5)));
  vec2 v=w.x*a.ba+w.z*b2.ba+w.y*e.ba;
  // Albédo physiquement borné (jamais > 1) + patine minérale
  vec3 alb=C*(.78+.18*v.x+.18*v.y)*(.88+.22*b3(P*.7));
  float ao=optA.y>.5?vAO*(.82+.18*v.x):1.;
  float omb=ombreRelief(P,L);
  float di=max(0.,dot(n,L))*omb;
  float diM=max(0.,dot(n,Lm))*ombreRelief(P,Lm);
  float cielFace=.58+.42*max(0.,dot(n,normalize(vec3(0.,.65,.76))));
  vec3 lum=lc*di*1.08+lmc*diM*.58+la*(.44+.56*n.y)*cielFace*1.16*ao+lb*(.30+max(0.,-n.y+.40))*ao*.70+lueur(n);
  vec3 c=alb*lum;
  vec3 finalC=brume(c,length(P-O),4400.);
  gl_FragColor=vec4(diagSortie(finalC,n,alb,.78,ao,lum,0.,0.),1.);
 }`,{side:T.DoubleSide});

 const M4=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(sx,sy,sz));
 // Palette calibrée : poros/marbre patiné (non aveuglant), calcaire d'analemma assorti à la falaise, terre cuite sobre.
 const MB=[.68,.62,.51],MBS=[.58,.52,.43],RO=[.54,.47,.37],TC=[.46,.24,.15],LT=[];
 const gt=M4(M_.TEMPLE.x,M_.TEMPLE.y,M_.TEMPLE.z,M_.TEMPLE.ry,M_.TEMPLE.echelle,M_.TEMPLE.echelle,M_.TEMPLE.echelle);
 const ot=(ge,m,c=MB,ao=1)=>LT.push([ge,gt.clone().multiply(m),c,ao]);
 const bo=(a,b,c)=>new T.BoxGeometry(a,b,c);
 // Hauteur locale du terrain dans le repère du temple pour ancrer chaque élément au rocher.
 const solLocal=(lx,lz)=>{const[wx,wz]=M_.versMonde(lx,lz);return(M_.haut(wx,wz)-60)/M_.TEMPLE.echelle};

 const feuT=new T.Vector3(0,2.75,25.5).applyMatrix4(gt);
 {
  // Analemma (terrasse de soutènement profonde ancrée dans le karst sous toute la cour du temple).
  ot(bo(33.2,8.5,57.5),M4(0,-4.45,3.0),RO,.82);
  // Contreforts latéraux d'analemma en appareil polygonal/isodome sur le flanc est (droit) et nord
  for(let k=-22;k<=28;k+=10){
   const gR=Math.min(-1.5,solLocal(16.8,k)-3.2);
   const hB=0-gR;
   ot(bo(1.8,hB,2.2),M4(16.8,gR+hB/2,k),RO,.78);
   const gL=Math.min(-1.5,solLocal(-16.8,k)-3.2);
   const hL=0-gL;
   ot(bo(1.8,hL,2.2),M4(-16.8,gL+hL/2,k),RO,.78);
  }
  // Stéréobate + krépis à 3 degrés (ancrés sur l'analemma)
  ot(bo(21.4,6.4,41.2),M4(0,-3.0,0),RO,.85);
  for(let k=0;k<3;k++)ot(bo(19.6-k*1.1,.52,38.8-k*1.1),M4(0,.55+k*.52,0),MB,.86+.04*k);

  const Y0=1.85,HC=7.3;
  // Cella intérieure ombrée (AO plus basse à l'intérieur du péristyle)
  ot(bo(8.6,HC,23),M4(0,Y0+HC/2,0),[.46,.40,.31],.58);
  ot(bo(3.2,5.4,.3),M4(0,Y0+2.7,11.55),[.07,.05,.04],.35);
  for(const e of[-1,1])ot(bo(.7,6,.5),M4(e*2,Y0+3,11.6),MBS,.68);

  // Péristyle dorique 6×13 (AO réaliste entre base, fût et chapiteau sous architrave)
  for(let i=0;i<6;i++)for(let k=0;k<13;k++)if(i%5===0||k%12===0){
   const x=-7.6+i*3.04,z=-17.2+k*2.867;
   ot(new T.CylinderGeometry(.50,.68,HC-.75,14,1,true),M4(x,Y0+(HC-.75)/2,z),MB,.86);
   ot(new T.CylinderGeometry(.94,.52,.40,14),M4(x,Y0+HC-.55,z),MBS,.78);
   ot(bo(1.88,.35,1.88),M4(x,Y0+HC-.175,z),MBS,.74);
  }
  const Y1=Y0+HC;
  ot(bo(17.2,1.05,36.2),M4(0,Y1+.52,0),MB,.88);
  ot(bo(16.9,1.1,35.9),M4(0,Y1+1.6,0),[.48,.25,.17],.82);
  const tg=[];
  for(let i=0;i<11;i++)for(const e of[-1,1])tg.push([-7.9+i*1.58,e*17.95,0]);
  for(let k=0;k<24;k++)for(const e of[-1,1])tg.push([e*8.45,-17.2+k*1.496,1]);
  for(const[x,z,c]of tg)ot(bo(c?.25:.72,1.1,c?.72:.25),M4(x,Y1+1.6,z),MB,.92);
  ot(bo(18.8,.44,37.8),M4(0,Y1+2.36,0),MB,.95);

  const Y2=Y1+2.58,HF=3.3;
  const tri=(l,h,d)=>new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-l,0),new T.Vector2(l,0),new T.Vector2(0,h)]),{depth:d,bevelEnabled:false});
  ot(tri(8.9,HF-.3,35.6),M4(0,Y2,-17.8),MBS,.78);
  const pen=Math.hypot(9.5,HF),an=Math.atan2(HF,9.5);
  for(const e of[-1,1]){
   const rof=(g,x,y,z,c,ao=1)=>{g.rotateZ(-e*an);ot(g,M4(x,y,z),c,ao)};
   rof(bo(pen,.34,37.9),e*4.72,Y2+HF/2+.15,0,TC,.92);
   for(const z of[-18.7,18.7])rof(bo(pen,.55,.45),e*4.72,Y2+HF/2+.12,z,MB,.95);
   for(let k=0;k<19;k++)rof(bo(pen,.16,.30),e*4.72,Y2+HF/2+.38,-18+k*2,[.52,.28,.17],.96);
   for(const z of[-18.6,18.6])ot(new T.ConeGeometry(.42,1.05,8),M4(e*9.1,Y2+.9,z),MB,.95)
  }
  for(const z of[-18.6,18.6])ot(new T.ConeGeometry(.55,1.65,8),M4(0,Y2+HF+1.0,z),MB,.98);

  // Rampe d'accès et autel (ancrés sur la cour)
  const rp=tri(3.4,1.55,3.2);rp.rotateY(Math.PI/2);ot(rp,M4(-1.6,.2,20.2),MB,.85);
  ot(bo(4.6,.6,3.4),M4(0,.3,25.5),RO,.82);
  ot(bo(3.2,1.65,2.0),M4(0,1.35,25.5),MB,.88);
  ot(bo(3.7,.28,2.5),M4(0,2.28,25.5),MB,.92);

  // Péribole (mur d'enceinte) : CHAQUE bloc échantillonne le rocher réel solLocal(lx,lz) et descend en fondation !
  let q0=5;const a1=()=>(q0=q0*16807%2147483647)/2147483647;
  for(const[x0,z0,x1,z1]of[[-16,-25,16,-25],[-16,-25,-16,31],[16,-25,16,31],[-16,31,-5,31],[5,31,16,31]]){
   const n=Math.hypot(x1-x0,z1-z0)/2.1|0;
   for(let i=0;i<=n;i++){
    const lx=x0+(x1-x0)*i/n,lz=z0+(z1-z0)*i/n;
    const hTop=.55+1.35*a1();
    if(a1()<.12)continue;
    const gY=solLocal(lx,lz);
    const bas=Math.min(-.9,gY-2.2); // Fondation continue dans le rocher : 0 bloc flottant !
    const hTot=Math.max(1.2,hTop-bas);
    const teinte=[RO[0]*(.86+.26*a1()),RO[1]*(.86+.24*a1()),RO[2]*.94];
    ot(bo(2.15,hTot,2.15),M4(lx,bas+hTot/2,lz,a1()*.09),teinte,.82)
   }
  }
  // Blocs / tambours tombés : ancrés exactement sur solLocal(lx,lz) (0 pierre en lévitation !)
  for(let i=0;i<22;i++){
   const a=a1()*TAU,d=.85+.42*a1(),k=.45+.85*a1();
   const lx=Math.cos(a)*16.5*d,lz=3+Math.sin(a)*28*d;
   const gY=solLocal(lx,lz);
   ot(new T.IcosahedronGeometry(k,1),M4(lx,gY+k*.22,lz,a1()*6,1,.65,1.08),RO,.78)
  }
 }
 const templeMesh=maille(fondre(LT),bati,2,"sanctuaire-v2");
 U.feu.value.copy(feuT);

 // Flamme d'autel réaliste à l'échelle humaine (~1,4 m au lieu de 8 m !)
 const gf=new T.PlaneGeometry(1.15,1.85);gf.translate(0,.78,0);
 const ffAutel=mat("varying vec2 w;void main(){vAO=1.;w=uv;vec3 e=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-feu;vec3 r=normalize(vec3(e.z,0.,-e.x));loin(feu+vec3(0.,-.35,0.)+r*position.x+vec3(0.,position.y,0.));}",
 `varying vec2 w;void main(){float y=w.y,T=t*1.9;vec2 p=vec2(w.x-.5,y);p.x+=(nua(vec2(y*2.6-T*.95,3.))-.5)*.45*y;float l=.24*pow(max(0.,sin(3.1416*pow(y*.93+.05,.6))),.8)*(1.-.35*y),q=nua(vec2(p.x*6.,y*3.2-T*2.2)),a=smoothstep(0.,.55,1.-abs(p.x)/max(l,.001)-.9*q*y*y)*smoothstep(0.,.06,y)*smoothstep(1.,.6,y+.25*q);vec3 k=mix(vec3(1.4,.28,.03),vec3(2.8,1.6,.52),smoothstep(.35,1.,a*1.15-.5*y));gl_FragColor=vec4(k*a*(j.z+.65*j.y+.18*j.x),1.);}`,
 {transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 ffAutel.vertexShader=ffAutel.vertexShader.replace("void loin","uniform vec3 feu;void loin");
 maille(gf,ffAutel,6,"flamme-autel");

 // 12. Végétation méditerranéenne & rochers d'éboulis par GPU Instancing (G2 : 0 cône primitif, animée au vent).
 const vegGroup=new T.Group;vegGroup.userData.dehors=true;G.add(vegGroup);
 // Shader végétation instanciée : balancement réaliste au vent, transmission foliaire (SSS), ombres relief + AO.
 const vegMat=mat(`attribute vec3 couleur;attribute float aAO;
 uniform float t,vent;
 void main(){
  vec3 posL=position;
  // Balancement au vent proportionnel à la hauteur locale
  float phase=instanceMatrix[3].x*.17+instanceMatrix[3].z*.13;
  float hFac=max(0.,posL.y);
  float sway=(.042*sin(t*1.65+phase)+.022*sin(t*3.1+phase*1.7))*hFac*vent;
  posL.x+=sway;posL.z+=sway*.6;
  vec4 wp=instanceMatrix*vec4(posL,1.);
  N=normalize(mat3(instanceMatrix)*normal);
  C=couleur;vAO=aAO;
  loin(wp.xyz);
 }`,`void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float grain=b3(P*.45);
  vec3 alb=C*(.84+.28*grain);
  float feuille=smoothstep(.0,.045,C.g-C.r);
  alb=mix(alb,vec3(.26,.21,.08),.38*feuille*climat.x);
  alb=mix(alb,vec3(.75,.55,.26),.65*climat.y*feuille*smoothstep(.73,.84,grain));
  float ao=optA.y>.5?vAO:1.;
  float omb=ombreRelief(P,L);
  float di=max(0.,dot(n,L))*omb;
  float diM=max(0.,dot(n,Lm))*ombreRelief(P,Lm);
  // Translucidité foliaire subtile au contre-jour solaire
  vec3 V=normalize(O-P);
  float back=pow(max(0.,dot(V,-Lsky)),3.)*omb*(j.x*.45+j.y*.65);
  vec3 lum=lc*(di*.88+back*.35)+lmc*diM*.32+la*(.45+.55*n.y)*ao+lb*max(0.,-n.y+.3)*ao*.4+lueur(n)*.7;
  vec3 c=alb*lum;
  vec3 finalC=brume(c,length(P-O),4300.);
  gl_FragColor=vec4(diagSortie(finalC,n,alb,.86,ao,lum,0.,0.),1.);
 }`,{side:T.DoubleSide});

 // Géométrie organique Cyprès méditerranéen (tronc + 5 étages de houppier sculpté irrégulier).
 const geoCypres=()=>{
  const L=[];
  L.push([new T.CylinderGeometry(.16,.28,2.2,7),M4(0,1.0,0),[.23,.16,.11],.62]);
  const tiers=[[2.5,1.05,2.4,.75],[4.4,1.18,2.8,.84],[6.4,1.02,2.8,.90],[8.2,.76,2.5,.95],[9.7,.44,2.0,1.]];
  for(const[y,r,h,ao]of tiers){
   const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
    const lob=.86+.26*Math.sin(Math.atan2(vz,vx)*5+y*1.3);
    p.setXYZ(i,vx*r*lob*(1-.28*Math.max(0,vy)),vy*h*.55,vz*r*lob*(1-.28*Math.max(0,vy)))
   }
   g.computeVertexNormals();
   L.push([g,M4(0,y,0,y*.7),[.10,.16,.075],ao])
  }
  return fondre(L)
 };
 // Géométrie organique Pin d'Alep / Olivier méditerranéen (tronc légèrement courbé + 4 lobes de couronne).
 const geoPin=()=>{
  const L=[];
  const tr=new T.CylinderGeometry(.18,.34,3.8,7);tr.rotateZ(.07);
  L.push([tr,M4(.12,1.8,0),[.26,.18,.12],.65]);
  const lobes=[[0,4.3,0,2.5,1.05,2.3,.92],[-1.3,3.85,.6,1.65,.82,1.55,.84],[1.25,4.0,-.55,1.75,.88,1.6,.88],[.2,4.85,-.2,1.45,.72,1.35,1.]];
  for(const[x,y,z,sx,sy,sz,ao]of lobes){
   const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
    const n=.85+.28*Math.sin(vx*3.7+vz*4.1+y);
    p.setXYZ(i,vx*sx*n,vy*sy*(vy<0?.65:1)*n,vz*sz*n)
   }
   g.computeVertexNormals();
   L.push([g,M4(x,y,z),[.14,.20,.095],ao])
  }
  return fondre(L)
 };
 // Géométrie Buisson de maquis / garrigue méditerranéenne (3 touffes irrégulières).
 const geoMaquis=()=>{
  const L=[];
  for(const[x,y,z,r,col,ao]of[[0,.55,0,1.05,[.19,.23,.10],.86],[-.65,.42,.35,.72,[.24,.26,.12],.80],[.58,.38,-.30,.68,[.16,.20,.09],.78]]){
   const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
    p.setXYZ(i,vx*(.85+.3*Math.sin(vy*4+x*3)),vy*.68,vz*(.85+.3*Math.cos(vx*4+z*3)))
   }
   g.computeVertexNormals();
   L.push([g,M4(x,y,z),col,ao])
  }
  return fondre(L)
 };
 // Géométrie Rocher / éboulis calcaire fracturé.
 const geoRocher=()=>{
  const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
   const f=.78+.36*Math.abs(Math.sin(vx*3.1+vy*2.4+vz*3.7));
   p.setXYZ(i,vx*1.15*f,vy*.68*f,vz*1.05*f)
  }
  g.computeVertexNormals();
  return fondre([[g,M4(0,0,0),[.54,.47,.37],.82]])
 };

 // Placement écologique déterministe (pente, altitude, exposition, groupement naturel, 0 flottement).
 const mCyp=[],mPin=[],mMaq=[],mRoc=[];
 // 5 cyprès du sanctuaire ancrés sur le sol réel !
 for(const[lx,lz,k]of[[-13.4,20,1.05],[13.2,22,.92],[13.6,-8,1.12],[-13.6,-14,.96],[-13.5,4,.84]]){
  const[wx,wz]=M_.versMonde(lx,lz);
  mCyp.push(M4(wx,MER+M_.haut(wx,wz)-.25,wz,lx*.7,k*.92,k*1.08,k*.92))
 }
 let gr=11;const al=()=>(gr=gr*16807%2147483647)/2147483647;
 const maxArbres=leger?130:310,maxMaq=leger?180:420,maxRoc=leger?120:260;
 for(let i=0;i<5000&&(mCyp.length+mPin.length)<maxArbres;i++){
  const side=al()<.5?-1:1,x=side*(58+al()*230),z=-(48+al()*780);
  const[s]=M_.terre(x,z);
  if(s<14||M_.esp(x,z)>.40)continue;
  const sl=M_.pente(x,z);if(sl>.36)continue;
  const hSol=M_.haut(x,z);if(hSol<22)continue;
  const cl=M_.br(x/28,z/28);if(cl<.38)continue;
  const y=MER+hSol-.25,k=.72+.58*al();
  if(al()<.44)mCyp.push(M4(x,y,z,al()*TAU,k*.9,k*1.08,k*.9));
  else mPin.push(M4(x,y,z,al()*TAU,k,k*(.9+.2*al()),k))
 }
 for(let i=0;i<4200&&mMaq.length<maxMaq;i++){
  const side=al()<.5?-1:1,x=side*(44+al()*240),z=-(36+al()*820);
  const[s]=M_.terre(x,z);
  if(s<6||M_.esp(x,z)>.55)continue;
  const sl=M_.pente(x,z);if(sl>.58)continue;
  if(M_.br(x/22+4,z/22+9)<.36)continue;
  const y=MER+M_.haut(x,z)-.18,k=.65+1.15*al();
  mMaq.push(M4(x,y,z,al()*TAU,k*1.15,k*.85,k))
 }
 // Éboulis & rochers calcaires au pied des falaises (pente <= 0,60 pour zéro bloc collé à une paroi verticale)
 for(let i=0;i<3600&&mRoc.length<maxRoc;i++){
  const side=al()<.5?-1:1,x=side*(36+al()*190),z=-(30+al()*760);
  const[s]=M_.terre(x,z);
  if(s<-2||s>16||M_.pente(x,z)>.60)continue;
  const y=MER+M_.haut(x,z);if(y<MER-1.2||y>MER+26)continue;
  const k=.7+1.9*al()*al();
  mRoc.push(M4(x,y-k*.25,z,al()*TAU,k*1.1,k*.72,k*.95))
 }

 const instancier=(geo,mats,nom)=>{
  if(!mats.length)return null;
  const im=new T.InstancedMesh(geo,vegMat,mats.length);
  im.frustumCulled=false;im.renderOrder=2;im.userData.dehors=true;im.name=nom;
  mats.forEach((m,i)=>im.setMatrixAt(i,m));
  im.instanceMatrix.needsUpdate=true;
  vegGroup.add(im);return im
 };
 const instVeg=[
  [instancier(geoCypres(),mCyp,"cypres-inst"),mCyp.length],
  [instancier(geoPin(),mPin,"pins-inst"),mPin.length],
  [instancier(geoMaquis(),mMaq,"maquis-inst"),mMaq.length],
  [instancier(geoRocher(),mRoc,"eboulis-inst"),mRoc.length]
 ].filter(([im])=>im);
 ctrl.etat.instancesVeg=mCyp.length+mPin.length+mMaq.length+mRoc.length;

 // 13. Navire marchand rond hellénistique (G3 : couplage flottabilité 4 points + gonflement de voile au vent).
 const LB=[],BOIS=[.28,.16,.09],BOF=[.16,.095,.055],COR=[.32,.25,.16];
 const o3=(g,c,m=M4(0,0,0),ao=.9)=>LB.push([g,m,c,ao]),V3=(x,y,z)=>new T.Vector3(x,y,z);
 const bau=u=>2.9*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.92))),.55)+.06;
 const liv=u=>{const e=2*u-1;return 1.75+(e<0?3.1:1.9)*Math.abs(e)**3.2};
 const qui=u=>-1.3+2.2*Math.abs(2*u-1)**6;
 const pt=(u,v)=>V3(-9+18*u-(u<.5?1:-1)*-.9*Math.abs(2*u-1)**5*v,qui(u)+(liv(u)-qui(u))*v**1.5,bau(u)*Math.pow(v,.5));
 const nappe=(f,a,b)=>{const g=new T.PlaneGeometry(1,1,a,b),q=g.attributes.position,w=g.attributes.uv;for(let i=0;i<q.count;i++){const k=f(w.getX(i),w.getY(i));q.setXYZ(i,k.x,k.y,k.z)}g.computeVertexNormals();return g};
 const tube=(P_,e,c,n=12)=>o3(new T.TubeGeometry(new T.CatmullRomCurve3(P_),n,e,6),c);
 for(const e of[-1,1]){
  const cote=(a,b,c,k=1)=>o3(nappe((u,v)=>{const q=pt(u,a+(b-a)*v);return V3(q.x,q.y,e*q.z*k)},36,3),c,M4(0,0,0),a<.46?.72:.92);
  cote(0,.46,[.08,.06,.045]);cote(.46,.60,BOIS);cote(.60,.72,[.36,.22,.11]);cote(.72,.84,BOIS);cote(.84,.94,[.54,.16,.08]);cote(.94,1,[.74,.60,.33]);
  for(const v of[.58,.72,.84,1])tube([...Array(13)].map((_,i)=>{const q=pt(.02+.96*i/12,v);return V3(q.x,q.y,e*(q.z+.05))}),v===1?.13:.085,v===1?[.42,.25,.13]:BOF,36);
  const q=pt(.90,.86),q2=pt(.94,.86),a=Math.atan2(q.z-q2.z,q2.x-q.x);
  for(const[R_,c,d]of[[.52,[.88,.84,.72],.10],[.27,[.06,.10,.16],.13]]){
   const g=new T.CircleGeometry(R_,18);g.scale(1.45,1,1);if(e<0)g.rotateY(Math.PI);o3(g,c,M4(q.x+.1,q.y,e*(q.z+d),e*a))
  }
  tube([V3(-7.0,4.6,e*1.3),V3(-7.9,1.6,e*2.7),V3(-8.6,-.9,e*3.1)],.09,COR);
  const pa=new T.BoxGeometry(.9,2.3,.09);pa.rotateZ(-.25);o3(pa,BOIS,M4(-8.5,-.5,e*3.08));
  for(const x of[-1.6,-.2,2.6])tube([V3(.7,11.2,0),V3(x,liv((x+9)/18),e*bau((x+9)/18))],.035,COR,1)
 }
 o3(nappe((u,v)=>{const k=.07+.86*u,q=pt(k,.72);return V3(q.x,q.y,(v*2-1)*q.z*.93)},24,2),[.42,.29,.16],M4(0,0,0),.78);
 tube([V3(8.1,-.6,0),V3(9.2,1.6,0),V3(9.9,3.9,0),V3(9.7,4.9,0)],.17,BOF,16);
 tube([V3(-8.2,-.5,0),V3(-9.4,2,0),V3(-10.3,4.9,0),V3(-10,6.6,0),V3(-8.9,7,0),V3(-8.3,6.3,0)],.2,BOF,24);
 const bec=new T.ConeGeometry(.24,.9,8);bec.rotateZ(-2.3);o3(bec,[.74,.58,.24],M4(-8.0,5.95,0));
 o3(new T.BoxGeometry(2.6,1.5,2.6),[.38,.25,.14],M4(-5.2,2.2,0));
 const trN=new T.CylinderGeometry(1.55,1.55,3,14,1,false,-.95,1.9);trN.rotateX(-Math.PI/2);trN.rotateY(Math.PI/2);o3(trN,[.60,.48,.32],M4(-5.2,1.95,0));
 o3(new T.BoxGeometry(2.4,.35,2),BOF,M4(3.6,1.35,0));
 // Deux petites lampes à huile hellénistiques en bronze protégées du vent (poupe près du barreur + pont près du mât)
 const LAMP_LOC=[V3(-5.15,3.42,1.02),V3(1.55,1.88,-.72)];
 for(const lp of LAMP_LOC){
  const BRZ=[.48,.34,.18],BRS=[.24,.17,.09];
  o3(new T.CylinderGeometry(.11,.14,.06,8),BRZ,M4(lp.x,lp.y-.16,lp.z));
  o3(new T.ConeGeometry(.14,.11,8),BRZ,M4(lp.x,lp.y+.15,lp.z));
  for(let k=0;k<4;k++){
   const ang=k*Math.PI/2+.4;
   o3(new T.CylinderGeometry(.012,.012,.25,5),BRS,M4(lp.x+Math.cos(ang)*.095,lp.y-.02,lp.z+Math.sin(ang)*.095));
  }
 }
 for(let i=0;i<12;i++){
  const g=new T.LatheGeometry([[0,0],[.1,.02],[.24,.45],[.22,.68],[.09,.82],[.08,1.02],[.12,1.05]].map(a=>new T.Vector2(...a)),9);
  o3(g,[.58+.05*(i%3),.30,.16],M4(-2.6+.56*(i%6),1.0,(i<6?-.34:.3)),.82)
 }
 for(const[x,z,c]of[[-6.9,1.1,[.76,.70,.56]],[-1.0,-1.35,[.54,.20,.12]],[6.2,.2,[.68,.58,.39]]]){
  const y=pt((x+9)/18,.72).y;
  o3(new T.CylinderGeometry(.17,.30,1.15,8),c,M4(x,y+.6,z));
  o3(new T.SphereGeometry(.16,10,8),[.40,.24,.15],M4(x,y+1.36,z));
  for(const e of[-1,1])tube([V3(x,y+1.1,z+e*.16),V3(x+.35,y+.85,z+e*.32),V3(x+.6,y+1.0,z+e*.15)],.06,[.40,.24,.15],3)
 }
 o3(new T.CylinderGeometry(.13,.23,12.2,10),BOIS,M4(.6,6.6,0));
 const vg=.62,cg=Math.cos(vg),sg=Math.sin(vg);
 const vo=(a,b)=>{const gal=1-b,f=(1-.55*(2*a-1)**2)*Math.sin(Math.PI*(.06+.80*gal)),z=(2*a-1)*(5.2+.35*gal),x=.35+2.3*f,y=11.1-gal*(7.3-.7*Math.sin(Math.PI*a));return V3(.6+x*cg+z*sg,y+.10*Math.sin(a*Math.PI*8)*gal,-x*sg+z*cg)};
 tube([V3(.9+5.7*sg,11.15,5.7*cg),V3(.95,11.35,0),V3(.9-5.7*sg,11.15,-5.7*cg)],.12,BOIS);
 // Voile & flamme de mât dans un sous-maillage animé au vent
 const LV=[];const oV=(g,c,ao=.95)=>LV.push([g,M4(0,0,0),c,ao]);
 for(let k=0;k<8;k++)for(const[b0,b1,c]of[[0,.20,[.92,.85,.68]],[.20,.34,[.56,.19,.11]],[.34,1,[.96,.90,.74]]])
  oV(nappe((a,b)=>vo((k+a)/8,b0+(b1-b0)*b),3,b1-b0>.3?10:3),c.map(x=>x*(k%2?1:.94)));
 for(let k=0;k<=8;k++)tube([...Array(7)].map((_,i)=>{const q=vo(k/8,i/6);q.x+=.06;return q}),k%8?.03:.06,COR,10);
 for(const a of[0,1]){
  const q=vo(a,0);tube([q,V3(-5.5,3.2,q.z>0?2.1:-2.1)],.035,COR,1);
  tube([vo(a,1),V3(-7,3.9,q.z>0?1.2:-1.2)],.03,COR,1)
 }
 tube([V3(.7,12.3,0),V3(9.7,4.6,0)],.04,COR,1);tube([V3(.5,12.3,0),V3(-8.6,5,0)],.04,COR,1);
 oV(nappe((a,b)=>V3(.6-1.7*a,12.75+.5*b*(1-.7*a),.25*Math.sin(a*5)*a),8,2),[.64,.17,.09]);

 const navGroup=new T.Group;navGroup.userData.dehors=true;navGroup.scale.setScalar(1.35);G.add(navGroup);
 const coqueMat=mat(`attribute vec3 couleur;attribute float aAO;uniform mat4 uNav;
 void main(){
  loin(position);
  P=(uNav*vec4(position,1.)).xyz;
  O=(uNav*inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
  N=normalize(mat3(uNav)*normal);
  C=couleur;vAO=aAO;
 }`,`uniform sampler2D roche;
 void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
  vec3 q=P/4.5;vec4 a=texture2D(roche,q.zy),b2=texture2D(roche,q.xy),e=texture2D(roche,q.xz);
  vec2 v=w.x*a.ba+w.z*b2.ba+w.y*e.ba;
  vec3 alb=C*(.82+.16*v.x+.16*v.y)*(.90+.18*b3(P*.9));
  // Assombrissement humide près de la ligne de flottaison
  float hum=smoothstep(1.3,-.1,P.y-(MER+maree));
  alb*=mix(1.,.55,hum);
  float ao=optA.y>.5?vAO:1.;
  float omb=ombreRelief(P,L);
  float di=max(0.,dot(n,L))*omb;
  float diM=max(0.,dot(n,Lm))*ombreRelief(P,Lm);
  vec3 lum=lc*di*.96+lmc*diM*.38+la*(.48+.52*n.y)*ao+lb*max(0.,-n.y+.35)*ao*.75;
  // Lueur chaude très faible et locale des deux petites lampes à huile abritées (poupe et pont)
  float lVis=j.z+.42*j.y;
  if(lVis>.02){
   float vac=.88+.07*sin(t*7.8+1.2)+.05*sin(t*13.1);
   vec3 vA=nefLampA-P,vB=nefLampB-P;
   float dA=length(vA),dB=length(vB);
   float aA=smoothstep(6.5,.4,dA)*(.32+.68*max(0.,dot(n,vA/max(dA,.01))))/(1.2+dA*dA*.55);
   float aB=smoothstep(5.5,.4,dB)*(.32+.68*max(0.,dot(n,vB/max(dB,.01))))/(1.4+dB*dB*.65);
   lum+=vec3(1.15,.46,.11)*lVis*vac*(aA*.95+aB*.65);
  }
  vec3 c=alb*lum;
  vec3 finalC=brume(c,length(P-O),4400.);
  gl_FragColor=vec4(diagSortie(finalC,n,alb,mix(.72,.28,hum),ao,lum,0.,0.),1.);
 }`,{side:T.DoubleSide});
 const coqueMesh=new T.Mesh(fondre(LB),coqueMat);coqueMesh.frustumCulled=false;coqueMesh.renderOrder=2;coqueMesh.userData.dehors=true;navGroup.add(coqueMesh);
 // Shader voile animée par le vent + translucidité solaire
 const voileMat=mat(`attribute vec3 couleur;attribute float aAO;
 uniform float t,vent;uniform mat4 uNav;
 void main(){
  vec3 p=position;
  float hV=clamp((p.y-3.5)/9.,0.,1.);
  float batt=(.22*sin(t*2.4+p.z*.6)+.10*sin(t*4.7+p.y*.9))*sin(hV*3.1416)*vent;
  p.x+=batt*(p.y>12.2?1.8:.85);p.z+=batt*.35;
  loin(p);
  P=(uNav*vec4(p,1.)).xyz;
  O=(uNav*inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
  N=normalize(mat3(uNav)*normal);
  C=couleur;vAO=aAO;
 }`,`void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float omb=ombreRelief(P,L);
  float di=max(0.,dot(n,L))*omb;
  float sss=max(0.,dot(-n,L))*.36*omb; // toile de lin rétroéclairée par le soleil
  float diM=max(0.,dot(n,Lm));
  vec3 lum=lc*(di*.92+sss)+lmc*diM*.35+la*(.55+.45*n.y)*vAO+lb*.22;
  float lVis=j.z+.42*j.y;
  if(lVis>.02){
   float vac=.88+.07*sin(t*7.8+1.2)+.05*sin(t*13.1);
   float dB=length(nefLampB-P),dA=length(nefLampA-P);
   lum+=vec3(1.05,.42,.10)*lVis*vac*(smoothstep(7.5,1.,dB)/(1.6+dB*dB*.42)*.55+smoothstep(8.,1.5,dA)/(2.+dA*dA*.45)*.35);
  }
  vec3 c=C*lum;
  vec3 finalC=brume(c,length(P-O),4400.);
  gl_FragColor=vec4(diagSortie(finalC,n,C,.82,vAO,lum,0.,0.),1.);
 }`,{side:T.DoubleSide});
 const voileMesh=new T.Mesh(fondre(LV),voileMat);voileMesh.frustumCulled=false;voileMesh.renderOrder=2;voileMesh.userData.dehors=true;navGroup.add(voileMesh);
 // Minuscules flammes abritées dans les deux lanternes du navire (visibles au crépuscule et la nuit, zéro grande torche)
 {
  const mkL=(pos,rad)=>{
   const g=new T.PlaneGeometry(rad*2,rad*2.6);
   const m=mat(`uniform vec3 lp;uniform mat4 uNav;varying vec2 w;void main(){vAO=1.;w=uv;vec3 c=(uNav*vec4(lp,1.)).xyz;vec3 e=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-c;vec3 r=normalize(vec3(e.z,0.,-e.x));loin(c+r*position.x+vec3(0.,position.y,0.));}`,
   `varying vec2 w;void main(){float lVis=j.z+.48*j.y;if(lVis<.02)discard;vec2 p=w*2.-1.;float r=length(vec2(p.x*1.15,p.y+.08));if(r>1.)discard;float vac=.86+.08*sin(t*8.4)+.06*sin(t*14.7);float core=exp(-7.5*r*r),halo=exp(-2.4*r*r)*.42;vec3 col=mix(vec3(1.25,.40,.06),vec3(2.4,1.55,.65),core)*vac*lVis;gl_FragColor=vec4(col*(core+halo),clamp((core+halo)*lVis,0.,1.));}`,
   {transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   m.uniforms.lp={value:pos};
   return maille(g,m,6,"lanterne-nef");
  };
  mkL(LAMP_LOC[0],.26);mkL(LAMP_LOC[1],.21);
 }

 // 14. Goélands méditerranéens (silhouette 3D sculptée, ailes articulées 2 segments, battements/vol plané, trajectoires garanties sans collision falaise).
 const gm2=new T.BufferGeometry,pm=[],nm=[],cm=[],qm=[],q2m=[];
 {
  const pushT=(a,b,c,col,bird)=>{
   const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
   let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];
   const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
   for(const v of[a,b,c]){pm.push(...v);nm.push(nx,ny,nz);cm.push(...col);qm.push(...bird[0]);q2m.push(...bird[1])}
  };
  // 12 trajectoires variées (ellipses et grands 8 au-dessus de la baie) dont l'altitude est vérifiée sur 64 points contre ENV_MONDE.haut
  const specs=[
   [-8,-135,28,22,0,.18,1,0],[16,-195,34,26,1,.15,-1,1.1],[-22,-240,26,20,0,.20,1,2.2],
   [8,-330,42,32,1,.14,-1,3.4],[-18,-390,36,28,0,.17,1,4.5],[28,-275,32,24,0,.19,-1,5.3],
   [-4,-450,48,36,1,.13,1,.7],[18,-155,24,18,0,.21,-1,2.8],[-14,-285,30,22,1,.16,1,3.9],
   [24,-420,38,30,0,.15,-1,1.7],[-26,-175,25,19,0,.20,1,4.9],[6,-230,36,26,1,.17,-1,6.0]
  ];
  const BLANC=[.95,.95,.93],MANTEAU=[.66,.69,.72],POINTE=[.14,.15,.17],BEC=[.88,.72,.26];
  specs.forEach(([cx,cz,rx,rz,fig8,spd,dir,ph],id)=>{
   // Garantir une garde minimale de +10 m au-dessus de tout relief/piton/temple le long de toute la boucle
   let maxSol=-28;
   for(let k=0;k<64;k++){
    const a=k/64*TAU,x=cx+Math.cos(a)*rx,z=cz+(fig8?.5*Math.sin(2*a):Math.sin(a))*rz;
    maxSol=Math.max(maxSol,MER+M_.haut(x,z));
   }
   const altY=Math.max(MER+18+(id%4)*4.5,maxSol+10.5);
   const bird=[[cx,altY,cz],[rx,rz,spd*dir+(fig8?10:0)+ph*.0001]];
   // Stocker aussi phase & seed proprement : on encode [cx,altY,cz,ph] via attributs 4D
   bird[0]=[cx,altY,cz,ph];
   bird[1]=[rx,rz,spd*dir,fig8];
   // Fuselage 3D profilé (tête, bec, poitrail blanc, dos gris pâle, queue en éventail)
   const bec=[0,.025,.56],tete=[0,.065,.42],cou=[0,.05,.24],dos=[0,.075,-.02],crp=[0,.04,-.28],qC=[0,.035,-.50];
   const poit=[0,-.075,.20],vent=[0,-.070,-.08];
   for(const s of[-1,1]){
    const jou=[s*.042,.03,.36],flA=[s*.085,.01,.16],flM=[s*.095,0,-.06],flP=[s*.060,.01,-.26],qE=[s*.12,.03,-.49];
    // Bec & tête
    pushT(bec,jou,tete,BEC,bird);pushT(bec,poit,jou,BEC,bird);
    pushT(tete,jou,cou,BLANC,bird);pushT(jou,poit,flA,BLANC,bird);pushT(jou,flA,cou,BLANC,bird);
    // Corps dorsal (manteau gris clair) et ventral (blanc pur)
    pushT(cou,flA,flM,MANTEAU,bird);pushT(cou,flM,dos,MANTEAU,bird);
    pushT(dos,flM,flP,MANTEAU,bird);pushT(dos,flP,crp,MANTEAU,bird);
    pushT(poit,vent,flM,BLANC,bird);pushT(poit,flM,flA,BLANC,bird);
    pushT(vent,crp,flP,BLANC,bird);pushT(vent,flP,flM,BLANC,bird);
    // Queue en éventail blanche
    pushT(crp,qE,qC,BLANC,bird);pushT(crp,flP,qE,BLANC,bird);
    // Ailes cambrées articulées : bras interne (x ∈ [0.08, 0.48]) + rémiges primaires effilées (x ∈ [0.48, 1.02])
    const aL0=[s*.08,.04,.16],aT0=[s*.075,.025,-.14];
    const aL1=[s*.46,.055,.11],aT1=[s*.44,.025,-.15];
    const aL2=[s*.78,.035,-.02],aT2=[s*.72,.015,-.18];
    const tip=[s*1.04,.005,-.15];
    // Bras interne (manteau gris)
    pushT(aL0,aL1,aT1,MANTEAU,bird);pushT(aL0,aT1,aT0,MANTEAU,bird);
    // Milieu d'aile (transition gris->blanc)
    pushT(aL1,aL2,aT2,MANTEAU,bird);pushT(aL1,aT2,aT1,BLANC,bird);
    // Rémiges primaires (pointes charbon caractéristiques du goéland leucophée)
    pushT(aL2,tip,aT2,POINTE,bird);
   }
  });
 }
 gm2.setAttribute("position",new T.Float32BufferAttribute(pm,3));
 gm2.setAttribute("normal",new T.Float32BufferAttribute(nm,3));
 gm2.setAttribute("aCol",new T.Float32BufferAttribute(cm,3));
 gm2.setAttribute("q0",new T.Float32BufferAttribute(qm,4));
 gm2.setAttribute("q1",new T.Float32BufferAttribute(q2m,4));
 maille(gm2,mat(`attribute vec3 aCol;attribute vec4 q0,q1;uniform float t;uniform vec4 j;
 void main(){
  vAO=1.;
  vec3 c0=q0.xyz;float ph=q0.w,rx=q1.x,rz=q1.y,spd=q1.z,fig8=q1.w;
  float a=t*spd+ph;
  vec3 c=c0+vec3(cos(a)*rx,2.2*sin(t*.32+ph*1.7),fig8>.5?.5*sin(2.*a)*rz:sin(a)*rz);
  vec2 vXZ=vec2(-sin(a)*rx*spd,(fig8>.5?cos(2.*a)*rz:cos(a)*rz)*spd);
  vec2 accXZ=vec2(-cos(a)*rx*spd*spd,(fig8>.5?-2.*sin(2.*a)*rz:-sin(a)*rz)*spd*spd);
  float vL=max(length(vXZ),1e-4);
  vec2 dir=vXZ/vL;
  // Roulis réaliste dans les virages (accélération centripète)
  float bank=clamp((dir.x*accXZ.y-dir.y*accXZ.x)*.14,-.48,.48);
  // Alternance réaliste : salves de battements amples suivies de longs vols planés en "M"
  float glideCycle=sin(t*.26+ph*2.3)+.35*cos(t*.14+ph*4.1);
  float flapEnv=smoothstep(.12,.68,glideCycle);
  float nu=smoothstep(.35,.85,j.z);
  flapEnv*=1.-.85*nu;
  float wPh=t*(5.2+abs(spd)*5.5)+ph*7.;
  float sIn=sin(wPh),sOut=sin(wPh-.78); // retard de phase naturel du poignet / rémiges
  vec3 p=position*1.85;
  float ax=abs(p.x),sx=sign(p.x);
  if(ax>.14){
   float uIn=clamp((ax-.14)/.72,0.,1.);
   float uOut=clamp((ax-.85)/1.05,0.,1.);
   // Battement articulé 2 segments + courbure en "M" typique du goéland en vol plané
   float dyIn=uIn*(flapEnv*.62*sIn+(1.-flapEnv)*.16);
   float dyOut=uOut*(flapEnv*.78*sOut-(1.-flapEnv)*.26);
   p.y+=dyIn+dyOut;
   p.x-=sx*uOut*abs(sOut)*flapEnv*.14;
   p.z+=uOut*sOut*flapEnv*.08;
  }
  // Appliquer le roulis (bank) + léger tangage vertical
  float cb=cos(bank),sb=sin(bank);
  vec3 pb=vec3(p.x*cb-p.y*sb,p.x*sb+p.y*cb,p.z);
  vec3 av=normalize(vec3(dir.x,.06*cos(t*.32+ph*1.7),dir.y));
  vec3 dr=normalize(vec3(-av.z,0.,av.x));
  vec3 up=cross(dr,av);
  vec3 wPos=c+dr*pb.x+up*pb.y+av*pb.z;
  vec3 nLoc=normalize(vec3(normal.x*cb-normal.y*sb,normal.x*sb+normal.y*cb,normal.z));
  N=normalize(dr*nLoc.x+up*nLoc.y+av*nLoc.z);
  C=aCol;
  loin(wPos);
 }`,
 `void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float di=max(0.,dot(n,L));
  vec3 lum=lc*di*.85+la*(.62+.38*n.y)+lb*.22+lmc*max(0.,dot(n,Lm))*.35;
  vec3 col=C*lum;
  gl_FragColor=vec4(brume(col,length(P-O),2400.),1.);
 }`,{side:T.DoubleSide}),2,"mouettes");

 // 15. API Laboratoire graphique, profils adaptatifs & diagnostics (window.ENV_V2).
 const matsDebug=[cielMesh.material,merMat,mr,bati,vegMat,coqueMat,voileMat];
 const appliquerQualite=(mode)=>{
  const dens=mode==="eco"?.45:mode==="auto"?.80:1.;
  let total=0;
  for(const[im,maxN]of instVeg){
   const n=Math.max(5,Math.round(maxN*dens));
   im.count=n;total+=n
  }
  ctrl.etat.instancesVeg=total;
  ctrl.etat.profilEnv=mode;
 };
 const appliquerFlags=()=>{
  const f=ctrl.flags;
  const mode=typeof profil!=="undefined"?profil:"haute";
  if(ctrl.etat.profilEnv!==mode&&!ctrl.config.forceDensite)appliquerQualite(mode);
  const ecoMode=mode==="eco";
  terrainMesh.visible=f.terrain;pitons.forEach(p=>p.visible=f.terrain);
  vegGroup.visible=f.vegetation;
  U.onde.value=f.oceanDisp?(ctrl.config.waveScale*(ecoMode?.75:1.)):0;
  U.vent.value=ctrl.config.wind;
  U.brumeK.value=ctrl.config.mist;
  U.optA.value.set(f.shadows?1:0,f.ao?1:0,f.reflections?1:0,f.volumetrics&&(!ecoMode||ctrl.config.forceVol)?1:0);
  U.optB.value.set(f.foam?1:0,f.clouds?1:0,ctrl.debug,f.atmosphere?1:0);
  const wf=ctrl.debug===9;
  for(const m of matsDebug)m.wireframe=wf;
 };
 window.ENV_V2={
  ctrl,
  monde:M_,
  qualite:m=>{ctrl.config.forceDensite=true;appliquerQualite(m);if(typeof sale!=="undefined")sale=true},
  appliquer:()=>{appliquerFlags();if(typeof sale!=="undefined")sale=true},
  info:()=>({...ctrl.etat,flags:{...ctrl.flags},debug:ctrl.debug,config:{...ctrl.config}})
 };

 // 16. Boucle de mise à jour par image (lumière unifiée, FFT 4 cascades, micro-marée, flottabilité 4 points du navire).
 const BL=new T.Color,CO=new T.Color(1.48,.60,.24),JR=new T.Color(1.16,1.02,.84),LN=new T.Color(.18,.24,.34);
 const AJ=new T.Color(.28,.36,.46),AC=new T.Color(.38,.23,.26),AN_=new T.Color(.026,.040,.068);
 const BJ=new T.Color(.10,.20,.22),BC=new T.Color(.18,.11,.08),BN=new T.Color(.012,.020,.032);
 let tempsClimat=0,ventLocal=1;
 let tangageS=0,roulisS=0,heaveS=MER,lastT=0,fftTick=0;
 const ptsNav=new Float32Array(8);

 return(t_,J,el_)=>{
  appliquerFlags();
  // Filtre visuel partagé par la mer, les nuages et la végétation, même pendant le scrubbing.
  if(J.saison){
   const s=J.saison;
   const f=ctrl.etat.saison&&t_!==tempsClimat?1-Math.exp(-Math.min(.1,Math.max(0,t_-tempsClimat))*3):1;
   tempsClimat=t_;
   const c=U.climat.value;
   c.x+=(s.secheresse-c.x)*f;c.y+=(s.floraison-c.y)*f;
   c.z+=(s.humidite-c.z)*f;c.w+=(s.nuages-c.w)*f;
   ventLocal+=(s.vent-ventLocal)*f;
   U.vent.value*=ventLocal;
   U.brumeK.value*=1+.34*(c.z-.5);
   ctrl.etat.saison=s
  }
  catalogue.visible=!!J.planetes&&J.nuit>.002&&J.astre>.01;
  if(catalogue.visible){
   Cosmos.orienter(catalogue,J);
   const cad=catalogue.material?.uniforms?.cadre?.value;
   if(cad){cadT.copy(cad).transpose();U.galMat.value.multiplyMatrices(M_EQ_GAL,cadT)}
  }

  // Avancer la simulation spectrale FFT 4 cascades (Stockham MRT ; demi-cadence en profil eco pour économiser batterie/GPU)
  if(oceanFFT&&merU){
   const dtSim=lastT>0?Math.min(.05,Math.max(.004,t_-lastT)):.016;
   lastT=t_;
   const ecoEnv=ctrl.etat.profilEnv==="eco";
   oceanFFT.sim.params.windSpeed=7.4*Math.max(.35,U.vent.value);
   if(!ecoEnv||((fftTick++&1)===0))oceanFFT.sim.update(ecoEnv?Math.min(.05,dtSim*2):dtSim);
   const s=oceanFFT.sim;
   merU.uDisp0.value=s.displacement[0];merU.uDisp1.value=s.displacement[1];merU.uDisp2.value=s.displacement[2];
   merU.uSlope0.value=s.slope[0];merU.uSlope1.value=s.slope[1];merU.uSlope2.value=s.slope[2];merU.uSlope3.value=s.slope[3];
   merU.uSimTime.value=s.time;
   merU.uOndeEch.value=U.onde.value;
   merU.uWind.value=s.params.windSpeed;
   merU.uGlint.value=ecoEnv?0:(leger?.25:.75);
   if(sprayMesh)sprayMesh.visible=ctrl.flags.foam&&ctrl.flags.volumetrics&&!ecoEnv;
  }

  // Direction solaire / lunaire unifiée & irradiances cohérentes
  const lum=M_.lumiereUnifiee(J,el_);
  U.Lsky.value.set(...lum.soleilCiel);
  U.L.value.set(...lum.soleilLum);
  U.Lm.value.set(...lum.luneCiel);
  ctrl.etat.hauteurSoleil=lum.hauteurSoleil;
  if(catalogue.visible&&catalogue.material?.uniforms?.luneEclat){
   const lh=Math.max(0,Math.min(1,(lum.luneCiel[1]+.05)/.28));
   catalogue.material.uniforms.luneEclat.value=lum.phaseLune*lh*J.astre;
  }

  U.lc.value.setRGB(0,0,0)
   .add(BL.copy(JR).multiplyScalar(J.jour*(1-.55*J.crep)))
   .add(BL.copy(CO).multiplyScalar(J.crep*(.85-.45*J.nuit)));
  U.lmc.value.copy(LN).multiplyScalar(J.nuit*(.28+.72*lum.phaseLune)*J.astre);
  U.la.value.setRGB(0,0,0)
   .add(BL.copy(AJ).multiplyScalar(J.jour*(1-.5*J.crep)))
   .add(BL.copy(AC).multiplyScalar(J.crep*.72))
   .add(BL.copy(AN_).multiplyScalar(J.nuit));
  U.lb.value.setRGB(0,0,0)
   .add(BL.copy(BJ).multiplyScalar(J.jour*(1-.4*J.crep)))
   .add(BL.copy(BC).multiplyScalar(J.crep*.75))
   .add(BL.copy(BN).multiplyScalar(J.nuit));

  // Micro-marée méditerranéenne synchronisée à (p0, el)
  const nivMaree=ctrl.config.tideOverride!==null?ctrl.config.tideOverride:M_.maree(J.p,el_,ctrl.flags.tides);
  U.maree.value=nivMaree;
  ctrl.etat.maree=nivMaree;

  // Trajectoire elliptique + flottabilité physique 4 points sur la surface FFT GPU (WaterQuery PBO)
  const q=t_*.012+.1,nx=20+48*Math.sin(q),nz=-500+24*Math.cos(q);
  const vx=48*Math.cos(q),vz=-24*Math.sin(q),n=Math.hypot(vx,vz);
  const dx=vx/n,dz=vz/n,rx=-dz,rz=dx; // avant (dx,dz), tribord (rx,rz)
  const cap=Math.atan2(-vz,vx);

  if(ctrl.flags.shipPhysics){
   const oEch=U.onde.value;
   ptsNav[0]=nx+dx*9.5;ptsNav[1]=nz+dz*9.5;
   ptsNav[2]=nx-dx*9.5;ptsNav[3]=nz-dz*9.5;
   ptsNav[4]=nx+rx*3.4;ptsNav[5]=nz+rz*3.4;
   ptsNav[6]=nx-rx*3.4;ptsNav[7]=nz-rz*3.4;
   let yPr,yPo,yTr,yBa;
   if(oceanFFT?.query){
    oceanFFT.query.submit(ptsNav);
    if(oceanFFT.query.ready){
     const qr=oceanFFT.query.result;
     yPr=MER+nivMaree+qr[0];yPo=MER+nivMaree+qr[4];yTr=MER+nivMaree+qr[8];yBa=MER+nivMaree+qr[12];
     ctrl.etat.fftQueryReady=true;
    }
   }
   if(yPr===undefined){
    yPr=M_.echantillonMer(ptsNav[0],ptsNav[1],t_,nivMaree,oEch,profCarte).y;
    yPo=M_.echantillonMer(ptsNav[2],ptsNav[3],t_,nivMaree,oEch,profCarte).y;
    yTr=M_.echantillonMer(ptsNav[4],ptsNav[5],t_,nivMaree,oEch,profCarte).y;
    yBa=M_.echantillonMer(ptsNav[6],ptsNav[7],t_,nivMaree,oEch,profCarte).y;
   }
   const heaveCible=.25*(yPr+yPo+yTr+yBa)-.18;
   const pitchCible=Math.atan2(yPr-yPo,19)*.82;
   const rollCible=Math.atan2(yBa-yTr,6.8)*.75;
   heaveS+=(heaveCible-heaveS)*.26;
   tangageS+=(pitchCible-tangageS)*.22;
   roulisS+=(rollCible-roulisS)*.22;
   navGroup.position.set(nx,heaveS,nz);
   navGroup.rotation.set(roulisS,cap,tangageS,"YXZ");
   ctrl.etat.houleNavire=+(heaveS-(MER+nivMaree)).toFixed(3);
   ctrl.etat.tangage=+(tangageS*DEG).toFixed(2);
   ctrl.etat.roulis=+(roulisS*DEG).toFixed(2);
   ctrl.etat.ondeEffective=oEch;
  } else {
   navGroup.position.set(nx,MER+nivMaree-.18,nz);
   navGroup.rotation.set(0,cap,0,"YXZ");
   ctrl.etat.ondeEffective=U.onde.value;
  }
  navGroup.updateMatrix();
  U.uNav.value.copy(navGroup.matrix);
  U.nefLampA.value.copy(LAMP_LOC[0]).applyMatrix4(navGroup.matrix);
  U.nefLampB.value.copy(LAMP_LOC[1]).applyMatrix4(navGroup.matrix);
  U.nef.value.set(navGroup.position.x,navGroup.position.z,dx,dz);
  U.nefVel.value.set(n/38,tangageS,roulisS,heaveS-(MER+nivMaree));
 }
}

// Décor imaginaire : atelier-bibliothèque grec. La lumière suit J (jour, crep, nuit, astre : 0 à 1 ; p : heure, 0 = minuit), calculé par le moteur depuis le temps simulé. Une unité = 1 mm de la machine d'origine, tout est à sa vraie taille.
// Le dessus de l'établi est à y = 0 ; la machine est debout dessus. Les cartes photographiques sont servies localement.
function decorAntique(D,leger){
 let g0=7;const al=()=>(g0=(g0*16807)%2147483647)/2147483647,en=(a,b)=>a+(b-a)*al(),T=THREE,racine=new T.Group,V3=(x,y,z)=>new T.Vector3(x,y,z);
 const toile=(w,h,f,srgb=true)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
 const grain=(c,w,h,n,a,t=1.6)=>{for(let i=0;i<n;i++){const s=en(.3,t);c.fillStyle=al()<.5?`rgba(0,0,0,${a*al()})`:`rgba(255,240,210,${a*al()})`;c.fillRect(al()*w,al()*h,s,s)}};
 const taches=(c,w,h,n,a,r)=>{for(let i=0;i<n;i++){const x=al()*w,y=al()*h,R=en(r/4,r),q=c.createRadialGradient(x,y,0,x,y,R),k=al()<.6?"40,24,10":"255,230,190";q.addColorStop(0,`rgba(${k},${a})`);q.addColorStop(1,`rgba(${k},0)`);c.fillStyle=q;c.fillRect(x-R,y-R,2*R,2*R)}};
 // Scans CC0 (voir LICENCES). Une carte par usage, partagée entre tous les objets.
 // On ne charge les images qu'à l'entrée dans la salle. Lors d'un changement
 // de profil, conserver la carte précédente jusqu'au décodage de sa remplaçante.
 const cartes=new Map,habillages=[];
 const texture=(nom,type,taille)=>{
  const cle=nom+type;
  let t=cartes.get(cle);
  if(!t){
   const c=document.createElement("canvas");c.width=c.height=1;
   const ctx=c.getContext("2d");ctx.fillStyle=type==="n"?"#8080ff":type==="r"?(nom==="gres"?"#dddddd":"#777777"):nom==="gres"?"#b69c81":"#a07150";ctx.fillRect(0,0,1,1);
   t=new T.Texture(c);t.wrapS=t.wrapT=T.RepeatWrapping;
   if(!type)t.colorSpace=T.SRGBColorSpace;
   t.needsUpdate=true;cartes.set(cle,t)
  }
  if(t.userData.taille!==taille){
   t.userData.taille=taille;t.anisotropy=taille>=1024?8:4;
   const url=window.ANTI.base+"app/images/matieres/"+nom+"-"+type+taille+".jpg";
   new T.ImageLoader().load(url,image=>{
    if(cartes.get(cle)!==t||t.userData.taille!==taille)return;
    t.dispose();t.image=image;t.needsUpdate=true;sale=true
   },undefined,()=>{if(t.userData.taille===taille)t.userData.taille=0})
  }
  return t
 };
 const habiller=(m,nom)=>{
  // La matrice de la pierre conserve un fond clair même au creux des joints.
  // Une huile mate sur le chêne limite le poli aux fibres les plus lisses.
  m.customProgramCacheKey=()=>"atelier-"+nom;
  m.onBeforeCompile=shader=>{
   if(nom==="gres")shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",
    "#include <map_fragment>\n diffuseColor.rgb=mix(vec3(.39,.30,.21),diffuseColor.rgb,.52);");
   else shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",
    "#include <roughnessmap_fragment>\n roughnessFactor=clamp(.36+.46*roughnessFactor,.46,.88);")
  };
  habillages.push([m,nom]);return m
 };
 const qualite=()=>{
  const n=econome?512:profil==="haute"?2048:1024;
  for(const [m,nom] of habillages){
   m.map=texture(nom,"",n);
   m.normalMap=econome?null:texture(nom,"n",n/2);
   m.roughnessMap=econome?null:texture(nom,"r",256);
   m.needsUpdate=true
  }
  if(econome)for(const [cle,t] of cartes)if(cle.endsWith("n")||cle.endsWith("r")){t.dispose();cartes.delete(cle)}
 };
 // Les trois graines conservent la disposition d'origine des rouleaux et des objets.
 g0=725736190;
 const sol=toile(1024,1024,(c,w,h)=>{c.fillStyle="#2b1c12";c.fillRect(0,0,w,h);const n=4,q=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=(i+j)%2?`hsl(${en(14,20)},${en(38,46)}%,${en(25,31)}%)`:`hsl(${en(32,38)},${en(22,30)}%,${en(40,47)}%)`;c.fillRect(i*q+3,j*q+3,q-6,q-6)}taches(c,w,h,70,.16,190);grain(c,w,h,22000,.18,2.2)});
 const fibre=(c,w,h)=>{c.fillStyle="#d2b178";c.fillRect(0,0,w,h);for(let i=0;i<w*.5;i++){c.fillStyle=`rgba(${al()<.5?"112,72,26":"250,226,172"},${en(.04,.16)})`;c.fillRect(al()*w,0,en(.5,2.5),h)}for(let i=0;i<h*.6;i++){c.fillStyle=`rgba(${al()<.5?"112,72,26":"250,226,172"},${en(.04,.17)})`;c.fillRect(0,al()*h,w,en(.5,2))}taches(c,w,h,24,.12,w/5);
  // Deux nappes de fibres brisées, indépendantes du tirage des objets et de l'encre.
  let graine=13+w;
  const hasard=()=>(graine=graine*16807%2147483647)/2147483647;
  for(let k=0;k<2;k++){
   c.save();if(k){c.translate(w,0);c.rotate(Math.PI/2)}
   const a=k?h:w,b=k?w:h;
   for(let i=0;i<w*h/185;i++){
    const x=hasard()*a,y=hasard()*b,l=(10+hasard()*94)*(w/1600);
    c.strokeStyle=hasard()<.5?"#633b1814":"#fff7d91a";c.lineWidth=.4+hasard()*1.25;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+hasard()*3-1.5,x+l,y+hasard()-.5);c.stroke()
   }
   c.restore()
  }};
 const TYPES={pierre:{ech:310,relief:.55,brille:.30,teinte:.15},dalle:{ech:260,relief:.34,brille:.50,teinte:.22,raies:.25,use:1},marbre:{ech:156,relief:.12,brille:.24,teinte:.13,use:.6,marbre:1},bronze:{ech:31,relief:.14,brille:.29,teinte:.18,raies:.23,vert:.28,use:.52},terre:{ech:34,relief:.36,brille:.30,teinte:.30,tour:.45},terreG:{ech:150,relief:.42,brille:.30,teinte:.24,tour:.5},vernis:{ech:42,relief:.10,brille:.32,teinte:.22,raies:.12,tour:.40},argent:{ech:11,relief:.24,brille:.42,teinte:.30,raies:.35},cuir:{ech:95,relief:.60,brille:.35,teinte:.30},cire:{ech:30,relief:.28,brille:.30,teinte:.20,raies:.35},papier:{ech:42,relief:.16,brille:.09,teinte:.1,raies:.12}};
 const std=({s,...o})=>{const m=new T.MeshStandardMaterial({roughness:.85,metalness:0,...o});return s?SURFACE.poser(m,TYPES[s]):m},rep=(t,x,y)=>{const u=t.clone();u.repeat.set(x,y);u.needsUpdate=true;return u};
 g0=1148874864;
 const menuiserie=(color,roughness)=>habiller(std({color,roughness,normalScale:new T.Vector2(.65,.65)}),"chene");
 const M={table:menuiserie(0xa69b90,1.25),casier:menuiserie(0x766353,1.53),bronze:std({s:'bronze',color:0xa9763a,metalness:.92,roughness:.36}),bronzeS:std({s:'bronze',color:0x5c3d20,metalness:.85,roughness:.5}),terre:std({s:'terre',color:0xa9532c,roughness:.72}),terreG:std({s:'terreG',color:0xa9532c,roughness:.72}),noir:std({s:'vernis',color:0x17110e,roughness:.32}),marbre:std({s:'marbre',color:0xd8cdb6,roughness:.55}),argent:std({s:'argent',color:0xcfcdc6,metalness:.95,roughness:.34}),cire:std({s:'cire',color:0x2c1a12,roughness:.45}),cuir:std({s:'cuir',color:0x6d1f16,roughness:.7})};
 const aj=(g,m,x=0,y=0,z=0,p=racine,om=true)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=om;q.receiveShadow=true;p.add(q);return q};
 const boite=(w,h,d,m,x,y,z,p,om)=>aj(new T.BoxGeometry(w,h,d),m,x,y,z,p,om),tour=(pts,n=48)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
 const plan=(w,h,m,mm)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/mm,u.getY(i)*h/mm);return new T.Mesh(g,m)};
 // chaque objet posé est inscrit ici : essais/essais.mjs vérifie qu'aucun n'en traverse un autre
 const OB=[],ob=(n,...o)=>{OB.push([n,o]);return o[0]};
 // salle : 5,2 × 3,4 × 4,4 m ; le sol est 78 cm sous l'établi
 const SOL=-780,HT=2620,LX=2600,ZF=-2000,ZA=2400,mm=habiller(std({color:0xfff9ea,roughness:1,normalScale:new T.Vector2(.18,.18)}),"gres");
 const pose=(m,x,y,z,ry=0,rx=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.receiveShadow=true;racine.add(m);return m};
 pose(plan(2*LX,ZA-ZF,std({s:'dalle',map:sol,bumpMap:sol,bumpScale:3,roughness:.52}),1300),0,SOL,(ZA+ZF)/2,0,-Math.PI/2);
 const OU=620,OH=1500,y0=-80;                                // baie ouverte de plain-pied sur le balcon
 for(const s of[-1,1])pose(plan(LX-OU,HT-SOL,mm,1500),s*(LX+OU)/2,(HT+SOL)/2,ZF);pose(plan(2*OU,HT-OH,mm,1500),0,(HT+OH)/2,ZF);
 pose(plan(ZA-ZF,HT-SOL,mm,1500),-LX,(HT+SOL)/2,(ZA+ZF)/2,Math.PI/2);pose(plan(ZA-ZF,HT-SOL,mm,1500),LX,(HT+SOL)/2,(ZA+ZF)/2,-Math.PI/2);const PO=490,PT=SOL+2140;for(const s of[-1,1])pose(plan(LX-PO,HT-SOL,mm,1500),s*(LX+PO)/2,(HT+SOL)/2,ZA,Math.PI);pose(plan(2*PO,HT-PT,mm,1500),0,(HT+PT)/2,ZA,Math.PI); // baie de porte
 pose(plan(2*LX,ZA-ZF,menuiserie(0x766353,1.8),1400),0,HT,(ZA+ZF)/2,0,Math.PI/2);
 // Fusion statique par matériau pour la charpente et le balcon (réduit ~65 appels de dessin à 4 appels GPU)
 const fusionBat=(lots,parent=racine)=>{
  for(const[mat,geos]of lots){
   if(!geos.length)continue;
   const P_=[],N_=[],U_=[];
   for(const g of geos){
    const q=g.index?g.toNonIndexed():g;
    const pa=q.attributes.position,na=q.attributes.normal,ua=q.attributes.uv;
    for(let i=0;i<pa.count;i++){
     const vx=pa.getX(i),vy=pa.getY(i),vz=pa.getZ(i),nx=na.getX(i),ny=na.getY(i);
     P_.push(vx,vy,vz);N_.push(nx,ny,na.getZ(i));
     if(mat===M.casier)U_.push((Math.abs(nx)>.5?vz:vx)/1400,(Math.abs(ny)>.5?vz:vy)/1400);
     else U_.push(ua?ua.getX(i):0,ua?ua.getY(i):0);
    }
   }
   const fg=new T.BufferGeometry;
   fg.setAttribute("position",new T.Float32BufferAttribute(P_,3));
   fg.setAttribute("normal",new T.Float32BufferAttribute(N_,3));
   fg.setAttribute("uv",new T.Float32BufferAttribute(U_,2));
   const m=new T.Mesh(fg,mat);m.receiveShadow=true;m.castShadow=false;parent.add(m);
  }
 };
 const pushBox=(arr,w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);arr.push(g)};
 // Charpente hellénistique raffinée : entraits chanfreinés, solives longitudinales, sablières et corbeaux de pierre en jonction murale
 {
  const gBois=[],gPier=[],gJoint=[];
  const corbGeo=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(0,0),new T.Vector2(175,0),new T.Vector2(175,-52),new T.Vector2(95,-112),new T.Vector2(38,-185),new T.Vector2(0,-215)]),{depth:178,bevelEnabled:true,bevelThickness:8,bevelSize:6,bevelSegments:2});
  corbGeo.translate(0,0,-89);
  for(const s of[-1,1])pushBox(gBois,95,78,ZA-ZF-60,s*(LX-48),HT-225,(ZA+ZF)/2);
  for(let z=ZF+250;z<ZA;z+=620){
   const bg=new T.BoxGeometry(2*LX-30,188,148,10,3,3),bp=bg.attributes.position;
   for(let i=0;i<bp.count;i++){
    const x=bp.getX(i),y=bp.getY(i),z_=bp.getZ(i);
    const ch=(Math.abs(y)>80&&Math.abs(z_)>62)?12:0;
    const sag=-8*Math.cos(x/LX*Math.PI*.5);
    bp.setXYZ(i,x,y+(y<0?ch:-ch*.4)+sag,z_-(Math.sign(z_)*ch*.8));
   }
   bg.computeVertexNormals();bg.translate(0,HT-98,z);gBois.push(bg);
   for(const s of[-1,1]){
    const cb=corbGeo.clone();if(s>0)cb.rotateY(Math.PI);cb.translate(s*LX,HT-188,z);gPier.push(cb);
    pushBox(gJoint,26,204,174,s*(LX-10),HT-98,z);
   }
  }
  for(const x of[-1780,-920,0,920,1780])pushBox(gBois,82,68,ZA-ZF-120,x,HT-36,(ZA+ZF)/2);
  fusionBat([[M.casier,gBois],[mm,gPier],[M.cire,gJoint]]);
 }
 // Balcon hellénistique accessible de plain-pied, ancré dans la façade, le sol et la falaise (4 lots GPU, zéro fente ni trou)
 {
  const gPier=[],gMarb=[],gJoint=[],gBois=[];
  const jointMat=std({s:'pierre',color:0x362b21,roughness:.96});
  // Seuil de marbre de plain-pied reliant le sol de l'atelier (SOL = -780) à la dalle du balcon
  pushBox(gMarb,2*OU+160,26,280,0,SOL+10,ZF-110);
  // Façade extérieure continue en grès prolongée par des ailes de soutènement à gauche/droite (zéro bord coupé vu du balcon)
  for(const s of[-1,1]){
   pushBox(gPier,LX-OU+1400,HT-SOL+4800,260,s*(LX+OU+1400)/2,(HT+SOL-4800)/2,ZF-128);
   // Pilastres d'angle et murs de retour latéraux encastrés dans la falaise
   pushBox(gPier,340,HT-SOL+4800,1200,s*(LX+1250),(HT+SOL-4800)/2,ZF+400);
   pushBox(gMarb,LX-OU+1480,90,340,s*(LX+OU+1400)/2,HT+160,ZF-165);
  }
  pushBox(gPier,2*OU,HT-OH+200,260,0,(HT+OH+200)/2,ZF-128);
  pushBox(gMarb,2*OU+80,90,340,0,HT+160,ZF-165);
  pushBox(gPier,2*OU,4800,260,0,SOL-2400,ZF-128);
  // Jambages de pierre taillée descendant jusqu'au sol (SOL) + linteau bois massif sur consoles
  for(const s of[-1,1]){
   pushBox(gPier,76,OH-SOL+44,260,s*(OU+38),(OH+SOL)/2+20,ZF-110);
   pose(plan(250,OH-SOL,mm,1500),s*OU,(OH+SOL)/2,ZF-110,-s*Math.PI/2);
   pushBox(gBois,92,155,210,s*(OU+92),OH-25,ZF-165);
  }
  pushBox(gBois,2*OU+340,122,330,0,OH+60,ZF-85);
  // Dalle du balcon (raccord continu à SOL = -780 mm, projection 1,28 m vers la mer : z ∈ [-2140, -3420])
  const yDal=SOL-10,zOut=ZF-1420;
  pushBox(gPier,2360,150,1320,0,yDal-75,(ZF-210+zOut)/2);
  pushBox(gJoint,2240,18,1220,0,yDal+2,(ZF-220+zOut)/2); // lit de mortier continu sous les dalles (zéro jour)
  for(let ix=-2;ix<=2;ix++){
   const px=ix*440,wP=426;
   for(let iz=0;iz<3;iz++)pushBox(gPier,wP,24,372,px,yDal+8,ZF-240-(iz+.5)*385);
  }
  pushBox(gMarb,2460,64,1390,0,yDal-18,(ZF-190+zOut-35)/2);
  // Parapet de pierre en appareil isodome (hauteur 660 mm -> arase -74 mm, garde-corps sûr à hauteur d'homme) + ÂME DE MORTIER CONTINUE
  const hPar=660,yParTop=yDal+hPar;
  pushBox(gJoint,2150,hPar-10,162,0,yDal+20+hPar*.5,zOut+110);
  for(const s of[-1,1])pushBox(gJoint,162,hPar-10,1190,s*1065,yDal+20+hPar*.5,(ZF-220+zOut+110)/2);
  for(let r=0;r<3;r++){
   const hR=hPar/3,yR=yDal+20+(r+.5)*hR,off=(r%2)*160;
   for(let bx=-1060+off;bx<1060;bx+=360){
    const x0=Math.max(-1055,bx),x1=Math.min(1055,bx+348);
    if(x1-x0>40)pushBox(gPier,x1-x0,hR-8,186,(x0+x1)*.5,yR,zOut+110);
   }
   if(off>0)pushBox(gPier,off-12,hR-8,186,-1055+(off-12)*.5,yR,zOut+110);
   for(const s of[-1,1])pushBox(gPier,186,hR-8,1180,s*1065,yR,(ZF-220+zOut+110)/2);
  }
  // Couvertine en marbre sur le parapet + 2 dés d'angle + 2 pilastres d'ancrage façade
  pushBox(gMarb,2360,56,245,0,yParTop+38,zOut+110);
  for(const s of[-1,1]){
   pushBox(gMarb,245,56,1250,s*1065,yParTop+38,(ZF-210+zOut+110)/2);
   pushBox(gMarb,255,hPar+100,255,s*1075,yDal+hPar*.5+50,zOut+110);
   pushBox(gPier,230,hPar+90,190,s*1075,yDal+hPar*.5+45,ZF-240);
  }
  // 4 consoles de pierre en gradins sous la dalle + soubassement maçonné à fruit descendant jusqu'à -10 m dans la falaise
  for(const cx of[-940,-340,340,940]){
   pushBox(gPier,180,170,1180,cx,yDal-215,ZF-810);
   pushBox(gPier,170,210,820,cx,yDal-395,ZF-630);
   pushBox(gPier,160,240,480,cx,yDal-610,ZF-460);
  }
  pushBox(gPier,2740,2600,1360,0,yDal-1420,ZF-780);
  pushBox(gPier,3400,3800,1680,0,yDal-4400,ZF-680);
  pushBox(gPier,4200,4200,2100,0,yDal-8000,ZF-580);
  fusionBat([[mm,gPier],[M.marbre,gMarb],[jointMat,gJoint],[M.casier,gBois]]);
 }
 const uni={t:{value:0},j:{value:new T.Vector4(0,0,1,1)},p0:{value:0},el:{value:.5}},dehors=exterieur(racine,leger,uni);
 // plinthe et frise de grecques
 const gre=toile(256,128,(c,w,h)=>{c.fillStyle="#b99a63";c.fillRect(0,0,w,h);c.fillStyle="#7c2f1c";c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);c.strokeStyle="#7c2f1c";c.lineWidth=9;for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x,100);c.lineTo(x,30);c.lineTo(x+48,30);c.lineTo(x+48,78);c.lineTo(x+24,78);c.lineTo(x+24,54);c.moveTo(x,100);c.lineTo(x+64,100);c.stroke()}taches(c,w,h,8,.1,60);grain(c,w,h,1500,.16)}),fr=(l,x,z,ry)=>{const m=plan(l,130,std({s:'pierre',map:rep(gre,1,1),roughness:.95}),1),u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)/260,u.getY(i)/130);pose(m,x,2060,z,ry)};
 fr(2*LX,0,ZF+3,0);fr(2*LX,0,ZA-3,Math.PI);fr(ZA-ZF,-LX+3,(ZA+ZF)/2,Math.PI/2);fr(ZA-ZF,LX-3,(ZA+ZF)/2,-Math.PI/2);
 // porte à deux vantaux, au fond d'une embrasure de pierre de 30 cm : 90 cm × 2,05 m, panneaux, clous, anneaux et pivots de bronze
 {const g=new T.Group;g.position.set(0,SOL,ZA);g.rotation.y=Math.PI;racine.add(g);ob("porte",g);g0=70629105;const vp=menuiserie(0xd0b89b,1.3),vs=menuiserie(0xaa907c,1.5),LP=445,HP=2040,E=-262,X0=490,HB=2140;
  const bo=(w,h,d,x,y,z,m=vp)=>{al();al();const q=new T.BoxGeometry(w,h,d,2,2,2),pa=q.attributes.position,ch=Math.min(5,Math.min(w,h,d)*.16);for(let i=0;i<pa.count;i++){const vx=pa.getX(i),vy=pa.getY(i),vz=pa.getZ(i);if(Math.abs(vx)>w*.48&&Math.abs(vy)>h*.48)pa.setXYZ(i,vx-Math.sign(vx)*ch*.5,vy-Math.sign(vy)*ch*.5,vz)}q.computeVertexNormals();return aj(q,m,x,y,z,g,false)};
  for(const s of[-1,1]){const j=plan(300,HB,mm,1500);j.position.set(s*X0,HB/2,-150);j.rotation.y=-s*Math.PI/2;g.add(j);boite(150,HB+26,34,M.marbre,s*(X0+71),HB/2+13,15,g,false);boite(34,HB,22,M.marbre,s*(X0+11),HB/2,40,g,false)}
  const pl=plan(2*X0,300,mm,1500);pl.position.set(0,HB,-150);pl.rotation.x=Math.PI/2;g.add(pl);boite(2*X0,24,420,M.marbre,0,12,-70,g,false);
  boite(2*X0+292,150,40,M.marbre,0,HB+101,18,g,false);boite(2*X0+340,26,72,M.marbre,0,HB+189,34,g,false);boite(2*X0+400,34,112,M.marbre,0,HB+219,54,g,false);for(const s of[-1,1])boite(52,120,62,M.marbre,s*(X0+108),HB+115,62,g,false);
  bo(2*X0,HB-24,10,0,24+(HB-24)/2,E-34,vs);for(const s of[-1,1])bo(42,HB-24,70,s*(X0-21),24+(HB-24)/2,E+6);bo(2*X0-84,50,70,0,HB-25,E+6);
  const cl=[];for(const s of[-1,1]){const x=s*(LP/2+1),y0=34;for(const k of[-1,1])bo(74,HP,40,x+k*(LP/2-38),y0+HP/2,E);const T_=[[55,110],[640,90],[1180,120],[HP-50,100]];for(const[y,h]of T_){bo(LP-150,h,38,x,y0+y,E);for(let k=-2;k<3;k++)cl.push([x+k*92,y0+y,E+(Math.abs(k)===2?20:19)])}
   for(let k=0;k<3;k++){const a=T_[k][0]+T_[k][1]/2,b=T_[k+1][0]-T_[k+1][1]/2,w=LP-150,h=b-a;bo(w,h,14,x,y0+(a+b)/2,E-8,vs);bo(w-70,h-70,12,x,y0+(a+b)/2,E+4);}
   // heurtoir : rosace et anneau ; pivots
   const X=s*70,Y=y0+1180;const ro=aj(tour([[0,16],[10,15],[20,9],[34,7],[40,3],[40,0]],32),M.bronze,X,Y,E+20,g,false);ro.rotation.x=Math.PI/2;const an=aj(new T.TorusGeometry(40,5.5,12,36),M.bronze,X,Y-36,E+41,g,false);an.rotation.x=.1;aj(new T.SphereGeometry(9,16,12),M.bronze,X,Y+4,E+39,g,false);
   for(const y of[150,1020,1890]){const c=aj(new T.CylinderGeometry(11,11,120,14),M.bronzeS,s*(LP+1),y0+y,E+26,g,false);for(const e of[-62,62])aj(new T.SphereGeometry(12,12,8),M.bronzeS,s*(LP+1),y0+y+e,E+26,g,false)}}
  const c=new T.InstancedMesh(new T.SphereGeometry(12,14,10),M.bronze,cl.length),m=new T.Matrix4;cl.forEach(([x,y,z],i)=>c.setMatrixAt(i,m.makeScale(1,1,.65).setPosition(x,y,z)));g.add(c)}
 // colonnes doriques cannelées
 {const pts=[],n=20;for(let i=0;i<n*6;i++){const a=i/(n*6)*TAU,f=Math.abs(Math.sin(a*n/2));pts.push(new T.Vector2((1-.06*f)*Math.cos(a),(1-.06*f)*Math.sin(a)))}const f=new T.ExtrudeGeometry(new T.Shape(pts),{depth:1,bevelEnabled:false,steps:6});f.rotateX(-Math.PI/2);const P=f.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),k=1-.18*y-.03*y*y+.02*Math.sin(y*Math.PI);P.setXYZ(i,P.getX(i)*k,y,P.getZ(i)*k)}f.computeVertexNormals();
  for(const s of[-1,1]){const c=aj(f,M.marbre,s*(OU+130),SOL,ZF+190,racine,false);c.scale.set(135,HT-SOL-365,135);aj(tour([[0,0],[112,0],[120,20],[175,75],[178,95],[0,95]]),M.marbre,s*(OU+130),HT-365,ZF+190,racine,false);ob('colonne '+s,c,boite(370,78,370,M.marbre,s*(OU+130),HT-231,ZF+190,racine,false))}}
 // Rouleaux de papyrus hellénistiques (réf. matière Met 09.182.50, Hibeh, ~285-250 av. J.-C.) :
 // 8 variantes originales à spirales irrégulières fines, bords effilochés, fibres croisées, liens en lin,
 // étiquettes grecques (sillyboi) et rouleaux partiellement déroulés. Rayonnages inchangés.
 const pGraine=s=>{let q=(s*16807)%2147483647;if(q<=0)q+=2147483646;return()=>(q=q*16807%2147483647)/2147483647};
 const peindrePapyrus=(c,w,h,ecrit=false,relief=false)=>{
  const rnd=pGraine(ecrit?9137:relief?4421:7719);
  c.fillStyle=relief?"#808080":"#ccb07e";c.fillRect(0,0,w,h);
  // Bandes de moelle de Cyperus papyrus pressées (horizontales recto + verticales verso)
  for(let y=0;y<h;y+=16+Math.floor(rnd()*14)){
   const bw=14+rnd()*14,t=(rnd()-.5)*22;
   c.fillStyle=relief?`rgb(${128+t*1.2|0},${128+t*1.2|0},${128+t*1.2|0})`:`rgba(${t>0?"242,222,176":"126,88,44"},${.08+rnd()*.09})`;
   c.fillRect(0,y,w,bw);
   c.fillStyle=relief?"rgba(60,60,60,.28)":"rgba(84,54,22,.16)";c.fillRect(0,y,w,1.1);
  }
  for(let x=0;x<w;x+=18+Math.floor(rnd()*16)){
   const bw=14+rnd()*15,t=(rnd()-.5)*18;
   c.fillStyle=relief?`rgb(${128+t|0},${128+t|0},${128+t|0})`:`rgba(${t>0?"238,216,170":"116,78,38"},${.05+rnd()*.07})`;
   c.fillRect(x,0,bw,h);
  }
  // Fibres végétales fines croisées (recto & verso)
  for(let dir=0;dir<2;dir++){
   const nb=relief?2600:3400;
   for(let i=0;i<nb;i++){
    const x=rnd()*w,y=rnd()*h,l=18+rnd()*96,sombre=rnd()<.56;
    c.strokeStyle=relief?(sombre?"rgba(55,55,55,.26)":"rgba(210,210,210,.22)"):(sombre?`rgba(92,58,24,${.09+rnd()*.14})`:`rgba(246,230,192,${.08+rnd()*.12})`);
    c.lineWidth=.45+rnd()*1.15;c.beginPath();
    if(dir===0){c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+(rnd()-.5)*2.6,x+l,y+(rnd()-.5)*1.6)}
    else{c.moveTo(x,y);c.quadraticCurveTo(x+(rnd()-.5)*2.6,y+l*.5,x+(rnd()-.5)*1.6,y+l)}
    c.stroke()
   }
  }
  if(!relief){
   // Patine d'oxydation sur les bords haut/bas (v ∈ 0 / 1) et légères taches d'âge (type Hibeh)
   const gb=c.createLinearGradient(0,0,0,h);
   gb.addColorStop(0,"rgba(72,44,18,.48)");gb.addColorStop(.07,"rgba(98,64,28,.12)");gb.addColorStop(.5,"rgba(0,0,0,0)");
   gb.addColorStop(.93,"rgba(98,64,28,.12)");gb.addColorStop(1,"rgba(72,44,18,.48)");
   c.fillStyle=gb;c.fillRect(0,0,w,h);
   for(let i=0;i<26;i++){
    const x=rnd()*w,y=rnd()*h,r=14+rnd()*56,rg=c.createRadialGradient(x,y,0,x,y,r);
    rg.addColorStop(0,`rgba(${rnd()<.6?"96,60,24":"238,220,180"},${.06+rnd()*.08})`);rg.addColorStop(1,"rgba(0,0,0,0)");
    c.fillStyle=rg;c.fillRect(x-r,y-r,2*r,2*r);
   }
   // Colonnes d'écriture onciale grecque (scriptio continua) sur les volets déroulés
   if(ecrit){
    const lignes=["ΤΟΣΦΑΙΡΙΟΝΦΕΡΕΙ","ΚΥΚΛΟΣΗΛΙΟΥΚΑΙ","ΣΕΛΗΝΗΣΠΟΡΕΙΑ","ΕΠΙΚΥΚΛΟΣΑΡΚΤΟΥ","ΟΔΥΣΣΕΙΑΣΡΑΨΩΔ","ΑΣΤΡΩΝΦΑΙΝΟΜΕΝΑ","ΑΡΙΘΜΟΣΗΜΕΡΩΝ","ΜΗΝΩΝΠΕΡΙΟΔΟΣ","ΖΩΔΙΑΚΟΣΚΥΚΛΟΣ","ΠΑΡΑΠΗΓΜΑΕΤΟΥΣ"];
    c.fillStyle="rgba(42,26,12,.72)";c.font="15px Georgia,'DejaVu Serif',serif";
    for(let col=0;col<3;col++)for(let r=0;r<18;r++){
     c.fillText(lignes[(col*5+r)%lignes.length],24+col*166+(rnd()-.5)*3,62+r*22);
    }
   }
  }
 };
 const papCol=toile(512,512,(c,w,h)=>peindrePapyrus(c,w,h,false,false));
 const papEcr=toile(512,512,(c,w,h)=>peindrePapyrus(c,w,h,true,false));
 const papBmp=toile(512,512,(c,w,h)=>peindrePapyrus(c,w,h,false,true),false);
 const linTex=toile(128,128,(c,w,h)=>{
  c.fillStyle="#cbb58b";c.fillRect(0,0,w,h);
  for(let i=-w;i<2*w;i+=7){c.strokeStyle=i%14?"rgba(84,60,30,.36)":"rgba(244,232,202,.30)";c.lineWidth=2.8;c.beginPath();c.moveTo(i,0);c.lineTo(i+h*.7,h);c.stroke()}
 });
 // Atlas 4×2 d'étiquettes grecques anciennes (sillyboi) : parchemin / papyrus vieilli, tons patinés discrets (très rares)
 const SILLYBOI=[
  ["ΑΡΑΤΟΥ","ΦΑΙΝΟΜ","#c8b38c","#362212"],
  ["ΙΠΠΑΡΧ","ΜΗΝΩΝ","#b89670","#2f1c0e"],
  ["ΑΡΧΙΜΗ","ΣΦΑΙΡ","#c2aa80","#321f10"],
  ["ΕΥΚΛΕΙ","ΦΑΙΝΟ","#ad8a64","#2c190c"],
  ["ΑΠΟΛΛΩ","ΚΩΝΙΚΑ","#c6b088","#342011"],
  ["ΕΡΑΤΟΣ","ΜΕΤΡΗ","#baa278","#2e1c0e"],
  ["ΟΜΗΡΟΥ","ΟΔΥΣΣ","#b2946a","#301d0f"],
  ["ΑΥΤΟΛΥ","ΚΙΝΟΥ","#a58b69","#2a190c"]
 ];
 const sillTex=toile(512,256,(c,w,h)=>{
  const cw=w/4,ch=h/2,rnd=pGraine(5501);
  SILLYBOI.forEach(([t1,t2,bg,fg],idx)=>{
   const ox=(idx%4)*cw,oy=(idx>>2)*ch;
   c.fillStyle=bg;c.fillRect(ox,oy,cw,ch);
   // Fibres papyrus/parchemin vieilli + patine sombre sur les bords usés (zéro cadre moderne criard)
   for(let i=0;i<110;i++){c.fillStyle=rnd()<.55?"rgba(68,42,18,.11)":"rgba(245,232,202,.08)";c.fillRect(ox+rnd()*cw,oy+rnd()*ch,10+rnd()*26,1.3)}
   const rg=c.createRadialGradient(ox+cw*.5,oy+ch*.5,cw*.18,ox+cw*.5,oy+ch*.5,cw*.72);
   rg.addColorStop(0,"rgba(0,0,0,0)");rg.addColorStop(1,"rgba(48,28,12,.34)");
   c.fillStyle=rg;c.fillRect(ox,oy,cw,ch);
   // Trou d'attache en haut
   c.fillStyle="#24150a";c.beginPath();c.arc(ox+cw/2,oy+15,3.5,0,TAU);c.fill();
   // Encre ferrogallique grecque discrète et ancienne
   c.fillStyle=fg;c.globalAlpha=.74;c.textAlign="center";c.textBaseline="middle";
   c.font="bold 17px Georgia,'DejaVu Serif',serif";c.fillText(t1,ox+cw/2,oy+58);
   c.font="14px Georgia,'DejaVu Serif',serif";c.fillText(t2,ox+cw/2,oy+86);
   c.strokeStyle=fg;c.globalAlpha=.30;c.lineWidth=1.1;c.beginPath();c.moveTo(ox+26,oy+72);c.lineTo(ox+cw-26,oy+72);c.stroke();c.globalAlpha=1;
  });
 });
 const matPap=std({s:'papier',map:papCol,bumpMap:papBmp,bumpScale:2.8,roughness:.91,vertexColors:true});
 const matPapEcr=std({s:'papier',map:papEcr,bumpMap:papBmp,bumpScale:2.6,roughness:.90,vertexColors:true});
 const matLin=std({s:'papier',map:linTex,bumpMap:linTex,bumpScale:2.0,roughness:.94});
 const matSill=std({s:'papier',map:sillTex,bumpMap:papBmp,bumpScale:1.4,roughness:.88,side:T.DoubleSide});
 matSill.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec2 aSillUv;");
  sh.vertexShader=sh.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=vMapUv*vec2(.25,.5)+aSillUv;\n#endif");
 };

 // Constructeur géométrique de rouleau de papyrus organique & léger :
 // Spires internes (nz=1, bouts 3D complets + creux sombre) + dernière spire visible (nz=4 : pincement, évasement, cintrage, effilochage).
 // Liens en lin épousant exactement la surface + calcul exact yMin/yMax pour zéro flottement ni collision.
 const creerRouleau=({graine,tours=3.3,r0=.15,r1=.465,ovalY=.84,effiloche=.013,pinch=0,liens=[],omphalos=false,deroule=0,tele=.028,flareEnd=.065,bow=.018})=>{
  const rnd=pGraine(graine);
  const segT=leger?9:12,N=Math.round(tours*segT),nzOut=liens.length?4:2,th=.013;
  const iSplit=Math.max(1,N-Math.round(1.12*segT));
  const p=[],no=[],uv=[],co=[],ix=[];
  const ph2=rnd()*TAU,ph3=rnd()*TAU,ph5=rnd()*TAU,frayPh=rnd()*TAU,bowAng=rnd()*TAU;
  const bowX=Math.cos(bowAng)*bow,bowY=Math.sin(bowAng)*bow;
  const squashY=y=>y<-.20?y*.72-.20*.28:y;
  const ptSpir=(i,zLin,bord)=>{
   const u=i/N,thA=u*tours*TAU;
   let r=r0+(r1-r0)*u+(.022*Math.sin(thA*2+ph2)+.014*Math.cos(thA*3+ph3)+.007*Math.sin(thA*5+ph5))*(.22+.78*u);
   const levre=Math.max(0,(u-.91)/.09);
   r+=levre*levre*.022;
   let zFac=1+flareEnd*(4*zLin*zLin-.35)+.018*Math.sin(zLin*5.2+ph2)*u;
   for(const lz of liens)zFac-=pinch*Math.exp(-Math.pow((zLin-lz)/.10,2));
   const zTele=tele*(1-u)*(1-.3*Math.abs(zLin));
   const onde=Math.sin(thA*3+frayPh)*.50+Math.cos(thA*5+ph3)*.32+Math.sin(thA*11+ph5)*.18;
   const encoche=Math.pow(Math.max(0,Math.sin(thA*4.5+ph2)),6)*.55;
   const dz=bord?bord*effiloche*(.35+.65*onde-encoche)*(.4+.6*u):0;
   const flareB=bord?effiloche*.30*Math.max(0,onde)*u:0;
   const rr=Math.min(.486,Math.max(.08,r*zFac+flareB));
   const arc=4*zLin*zLin-.33;
   const x=Math.cos(thA)*rr+bowX*arc;
   const y=squashY(Math.sin(thA)*rr*ovalY)+bowY*arc;
   return{x,y,z:zLin+zTele+dz,u,thA,rr,bord};
  };
  let yMin=1e9,yMax=-1e9;
  const regY=v=>{if(v[1]<yMin)yMin=v[1];if(v[1]>yMax)yMax=v[1]};
  const addQuad=(a,b,c,d,ca,cb,cc,cd,ua,ub,uc,ud)=>{
   const base=p.length/3;
   const v1x=b[0]-a[0],v1y=b[1]-a[1],v1z=b[2]-a[2],v2x=c[0]-a[0],v2y=c[1]-a[1],v2z=c[2]-a[2];
   let nx=v1y*v2z-v1z*v2y,ny=v1z*v2x-v1x*v2z,nz_=v1x*v2y-v1y*v2x;
   const nl=Math.hypot(nx,ny,nz_)||1;nx/=nl;ny/=nl;nz_/=nl;
   for(const[v,col,tuv]of[[a,ca,ua],[b,cb,ub],[c,cc,uc],[d,cd,ud]]){regY(v);p.push(...v);no.push(nx,ny,nz_);co.push(...col);uv.push(...tuv)}
   ix.push(base,base+1,base+2,base,base+2,base+3);
  };
  const mkPt=(i,zLin,bord)=>{
   const s=ptSpir(i,zLin,bord),cx=Math.cos(s.thA),sy=Math.sin(s.thA);
   const aoExt=(.30+.70*Math.pow(s.u,.72))*(s.bord?.86:1);
   const aoInn=(.18+.52*Math.pow(s.u,.85))*(s.bord?.82:1);
   return[
    {v:[s.x+cx*th*.5,s.y+sy*th*.5,s.z],c:[aoExt,aoExt*.96,aoExt*.88],u:[s.u*tours*1.1,s.z+.5]},
    {v:[s.x-cx*th*.5,s.y-sy*th*.5,s.z],c:[aoInn,aoInn*.92,aoInn*.80],u:[s.u*tours*1.1,s.z+.5]}
   ];
  };
  // 1) Spires internes (i = 0 .. iSplit) : nz = 1 (tranches avant/arrière 3D complètes, léger en triangles)
  const eIn=[],iIn=[];
  for(let i=0;i<=iSplit;i++){
   const[e0,i0]=mkPt(i,-.5,-1),[e1,i1]=mkPt(i,.5,1);
   eIn.push([e0,e1]);iIn.push([i0,i1]);
  }
  const cRim=[.82,.75,.62];
  for(let i=0;i<iSplit;i++){
   addQuad(eIn[i][0].v,eIn[i+1][0].v,eIn[i+1][1].v,eIn[i][1].v,eIn[i][0].c,eIn[i+1][0].c,eIn[i+1][1].c,eIn[i][1].c,eIn[i][0].u,eIn[i+1][0].u,eIn[i+1][1].u,eIn[i][1].u);
   addQuad(iIn[i][1].v,iIn[i+1][1].v,iIn[i+1][0].v,iIn[i][0].v,iIn[i][1].c,iIn[i+1][1].c,iIn[i+1][0].c,iIn[i][0].c,iIn[i][1].u,iIn[i+1][1].u,iIn[i+1][0].u,iIn[i][0].u);
   addQuad(iIn[i][1].v,iIn[i+1][1].v,eIn[i+1][1].v,eIn[i][1].v,cRim,cRim,eIn[i+1][1].c,eIn[i][1].c,iIn[i][1].u,iIn[i+1][1].u,eIn[i+1][1].u,eIn[i][1].u);
   addQuad(eIn[i][0].v,eIn[i+1][0].v,iIn[i+1][0].v,iIn[i][0].v,eIn[i][0].c,eIn[i+1][0].c,cRim,cRim,eIn[i][0].u,eIn[i+1][0].u,iIn[i+1][0].u,iIn[i][0].u);
  }
  // 2) Spire extérieure visible (i = iSplit .. N) : nz = 4 (pincement, évasement, cintrage organique complet)
  const eOut=[],iOut=[];
  for(let i=iSplit;i<=N;i++){
   const eR=[],iR=[];
   for(let k=0;k<=nzOut;k++){
    const zLin=-.5+k/nzOut,bord=k===0?-1:k===nzOut?1:0;
    const[ep,ip]=mkPt(i,zLin,bord);
    eR.push(ep);iR.push(ip);
   }
   eOut.push(eR);iOut.push(iR);
  }
  for(let i=0;i<eOut.length-1;i++){
   for(let k=0;k<nzOut;k++){
    addQuad(eOut[i][k].v,eOut[i+1][k].v,eOut[i+1][k+1].v,eOut[i][k+1].v,eOut[i][k].c,eOut[i+1][k].c,eOut[i+1][k+1].c,eOut[i][k+1].c,eOut[i][k].u,eOut[i+1][k].u,eOut[i+1][k+1].u,eOut[i][k+1].u);
   }
   addQuad(iOut[i][nzOut].v,iOut[i+1][nzOut].v,iOut[i+1][0].v,iOut[i][0].v,iOut[i][nzOut].c,iOut[i+1][nzOut].c,iOut[i+1][0].c,iOut[i][0].c,iOut[i][nzOut].u,iOut[i+1][nzOut].u,iOut[i+1][0].u,iOut[i][0].u);
   addQuad(iOut[i][nzOut].v,iOut[i+1][nzOut].v,eOut[i+1][nzOut].v,eOut[i][nzOut].v,cRim,cRim,eOut[i+1][nzOut].c,eOut[i][nzOut].c,iOut[i][nzOut].u,iOut[i+1][nzOut].u,eOut[i+1][nzOut].u,eOut[i][nzOut].u);
   addQuad(eOut[i][0].v,eOut[i+1][0].v,iOut[i+1][0].v,iOut[i][0].v,eOut[i][0].c,eOut[i+1][0].c,cRim,cRim,eOut[i][0].u,eOut[i+1][0].u,iOut[i+1][0].u,iOut[i][0].u);
  }
  const last=eOut.length-1;
  for(let k=0;k<nzOut;k++){
   addQuad(eOut[last][k].v,iOut[last][k].v,iOut[last][k+1].v,eOut[last][k+1].v,eOut[last][k].c,iOut[last][k].c,iOut[last][k+1].c,eOut[last][k+1].c,eOut[last][k].u,iOut[last][k].u,iOut[last][k+1].u,eOut[last][k+1].u);
  }
  // 3) Volute partiellement déroulée (variantes 6 & 7) : feuille souple ondulée avec texte grec visible
  if(deroule>0){
   const nF=6,sEnd=ptSpir(N,0,0),thE=sEnd.thA;
   const tx=-Math.sin(thE),ty=Math.cos(thE)*ovalY,tl=Math.hypot(tx,ty)||1,ux=tx/tl,uy=ty/tl,nx0=uy,ny0=-ux;
   const fE=[],fI=[];
   for(let j=0;j<=nF;j++){
    const f=j/nF,len=f*(deroule===1?.78:.64);
    const sag=deroule===1?-.30*f*f+.06*Math.sin(f*4.5):(.14*Math.sin(f*4.2)-.08*f*f);
    const eRow=[],iRow=[];
    for(let k=0;k<=nzOut;k++){
     const zB=-.5+k/nzOut,bord=k===0?-1:k===nzOut?1:0;
     const dz=bord?bord*effiloche*1.1*(.4+.6*Math.sin(f*7+ph2)):0;
     const cx=sEnd.x+ux*len+nx0*sag,cy=sEnd.y+uy*len+ny0*sag;
     const aoF=.86+.14*(1-f);
     eRow.push({v:[cx+nx0*th*.5,cy+ny0*th*.5,zB+dz],c:[aoF,aoF*.97,aoF*.90],u:[f*.95,zB+.5]});
     iRow.push({v:[cx-nx0*th*.5,cy-ny0*th*.5,zB+dz],c:[aoF*.94,aoF*.91,aoF*.84],u:[f*.95,zB+.5]});
    }
    fE.push(eRow);fI.push(iRow);
   }
   for(let j=0;j<nF;j++){
    for(let k=0;k<nzOut;k++){
     addQuad(fE[j][k].v,fE[j+1][k].v,fE[j+1][k+1].v,fE[j][k+1].v,fE[j][k].c,fE[j+1][k].c,fE[j+1][k+1].c,fE[j][k+1].c,fE[j][k].u,fE[j+1][k].u,fE[j+1][k+1].u,fE[j][k+1].u);
     addQuad(fI[j][k+1].v,fI[j+1][k+1].v,fI[j+1][k].v,fI[j][k].v,fI[j][k+1].c,fI[j+1][k+1].c,fI[j+1][k].c,fI[j][k].c,fI[j][k+1].u,fI[j+1][k+1].u,fI[j+1][k].u,fI[j][k].u);
    }
    const cR=[.84,.76,.62];
    addQuad(fI[j][nzOut].v,fI[j+1][nzOut].v,fE[j+1][nzOut].v,fE[j][nzOut].v,cR,cR,fE[j+1][nzOut].c,fE[j][nzOut].c,fI[j][nzOut].u,fI[j+1][nzOut].u,fE[j+1][nzOut].u,fE[j][nzOut].u);
    addQuad(fE[j][0].v,fE[j+1][0].v,fI[j+1][0].v,fI[j][0].v,fE[j][0].c,fE[j+1][0].c,cR,cR,fE[j][0].u,fE[j+1][0].u,fI[j+1][0].u,fI[j][0].u);
   }
  }
  const gPap=new T.BufferGeometry();
  gPap.setAttribute("position",new T.Float32BufferAttribute(p,3));
  gPap.setAttribute("normal",new T.Float32BufferAttribute(no,3));
  gPap.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  gPap.setAttribute("color",new T.Float32BufferAttribute(co,3));
  gPap.setIndex(ix);gPap.computeVertexNormals();

  // Liens en lin torsadés légers épousant EXACTEMENT la surface irrégulière du dernier tour (zéro flottement, zéro antenne)
  const extraParts=[];
  const surfOuter=(ang,zLin)=>{
   const thBase=(tours-1)*TAU+((ang%TAU+TAU)%TAU);
   const u=Math.min(1,thBase/(tours*TAU));
   let r=r0+(r1-r0)*u+(.022*Math.sin(thBase*2+ph2)+.014*Math.cos(thBase*3+ph3)+.007*Math.sin(thBase*5+ph5))*(.22+.78*u);
   const levre=Math.max(0,(u-.91)/.09);r+=levre*levre*.022;
   let zFac=1+flareEnd*(4*zLin*zLin-.35)+.018*Math.sin(zLin*5.2+ph2)*u;
   for(const lz of liens)zFac-=pinch*Math.exp(-Math.pow((zLin-lz)/.10,2));
   const rr=Math.min(.488,r*zFac)+th*.5+.008;
   const arc=4*zLin*zLin-.33;
   return V3(Math.cos(ang)*rr+bowX*arc,squashY(Math.sin(ang)*rr*ovalY)+bowY*arc,zLin);
  };
  for(const lz of liens){
   const nB=liens.length>1?1:2,rad=liens.length>1?.015:.012;
   for(let b=0;b<nB;b++){
    const pts=[],m=16,zOff=lz+(nB>1?(b-.5)*.018:0);
    for(let s=0;s<m;s++){
     const ang=s/m*TAU;
     pts.push(surfOuter(ang,zOff+Math.sin(ang+b)*.007));
    }
    const tg=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),16,rad,4,true);
    const pa=tg.attributes.position;for(let q=0;q<pa.count;q++){const yy=pa.getY(q);if(yy<yMin)yMin=yy;if(yy>yMax)yMax=yy}
    extraParts.push([tg,0]);
   }
   const pTop=surfOuter(Math.PI*.5,lz);
   const kn=new T.SphereGeometry(.022,5,4);kn.scale(1.2,.62,1.1);kn.translate(pTop.x,pTop.y+.003,pTop.z);extraParts.push([kn,0]);
   for(const s of[-1,1]){
    const tailPts=[pTop.clone(),surfOuter(Math.PI*.5+s*.15,lz+.032*s),surfOuter(Math.PI*.5+s*.28,lz+.068*s)];
    extraParts.push([new T.TubeGeometry(new T.CatmullRomCurve3(tailPts),4,.008,3,false),0]);
   }
  }
  if(omphalos){
   const rod=new T.CylinderGeometry(.078,.078,1.03,8);rod.rotateX(Math.PI/2);extraParts.push([rod,1]);
  }
  // IMPORTANT : un seul matériau (non tableau) quand il n'y a pas de groupes, sinon Three.js ne rend aucun triangle !
  if(!extraParts.length)return{geo:gPap,mats:deroule?matPapEcr:matPap,yMin,yMax};
  const gAll=new T.BufferGeometry();
  const P_=[],N_=[],U_=[],C_=[];let off=0;
  const pushGeo=(gg,matIdx,col=[1,1,1])=>{
   const q=gg.index?gg.toNonIndexed():gg;
   const pa=q.attributes.position,na=q.attributes.normal,ua=q.attributes.uv,ca=q.attributes.color;
   for(let i=0;i<pa.count;i++){
    P_.push(pa.getX(i),pa.getY(i),pa.getZ(i));
    N_.push(na.getX(i),na.getY(i),na.getZ(i));
    U_.push(ua?ua.getX(i):0,ua?ua.getY(i):0);
    if(ca)C_.push(ca.getX(i),ca.getY(i),ca.getZ(i));else C_.push(...col);
   }
   gAll.addGroup(off,pa.count,matIdx);off+=pa.count;
  };
  pushGeo(gPap,0);
  for(const[eg,kind]of extraParts)pushGeo(eg,kind===0?1:2,kind===0?[1,1,1]:[.45,.32,.20]);
  gAll.setAttribute("position",new T.Float32BufferAttribute(P_,3));
  gAll.setAttribute("normal",new T.Float32BufferAttribute(N_,3));
  gAll.setAttribute("uv",new T.Float32BufferAttribute(U_,2));
  gAll.setAttribute("color",new T.Float32BufferAttribute(C_,3));
  return{geo:gAll,mats:[deroule?matPapEcr:matPap,matLin,M.casier],yMin,yMax};
 };

 // 8 variantes hellénistiques distinctes : formes organiques, télescopage, liens lin ajustés, omphalos, déroulés
 const VROUL=[
  creerRouleau({graine:101,tours:3.1,r0:.15,r1:.455,ovalY:.86,effiloche:.010,tele:.022,flareEnd:.055,bow:.014}),                           // 0 : fin serré
  creerRouleau({graine:202,tours:3.4,r0:.15,r1:.465,ovalY:.82,effiloche:.013,tele:-.030,flareEnd:.075,bow:.020}),                          // 1 : moyen organique affaissé
  creerRouleau({graine:303,tours:3.6,r0:.13,r1:.470,ovalY:.78,effiloche:.016,tele:.036,flareEnd:.085,bow:.024}),                           // 2 : épais usé très souple
  creerRouleau({graine:404,tours:3.3,r0:.16,r1:.462,ovalY:.84,effiloche:.013,pinch:.075,liens:[.04],tele:.020,flareEnd:.065,bow:.016}),    // 3 : noué lien de lin central cintré
  creerRouleau({graine:505,tours:3.4,r0:.15,r1:.465,ovalY:.82,effiloche:.014,pinch:.060,liens:[-.22,.26],tele:-.024,flareEnd:.060,bow:.015}),// 4 : double lien en lin
  creerRouleau({graine:606,tours:3.3,r0:.17,r1:.460,ovalY:.87,effiloche:.011,pinch:.055,liens:[.28],omphalos:true,tele:.015,flareEnd:.050,bow:.010}), // 5 : omphalos bois + lien
  creerRouleau({graine:707,tours:2.8,r0:.17,r1:.445,ovalY:.84,effiloche:.015,deroule:1,tele:.025,flareEnd:.065,bow:.018}),                 // 6 : partiellement déroulé (languette)
  creerRouleau({graine:808,tours:2.8,r0:.18,r1:.440,ovalY:.85,effiloche:.014,deroule:2,tele:-.022,flareEnd:.060,bow:.016})                 // 7 : partiellement déroulé (volute)
 ];
 // Variante 8 : liasse attachée (faisceau de 3 rouleaux liés ensemble par une grosse cordelette de lin)
 const liasseVR=(()=>{
  const P_=[],N_=[],U_=[],C_=[],gAll=new T.BufferGeometry();let off=0;
  const pushG=(gg,matIdx,ox,oy,oz,sx,sy,sz,rz,col=[1,1,1])=>{
   const q=gg.index?gg.toNonIndexed():gg.clone();
   const M_=new T.Matrix4().compose(V3(ox,oy,oz),new T.Quaternion().setFromEuler(new T.Euler(0,0,rz)),V3(sx,sy,sz));
   q.applyMatrix4(M_);
   const pa=q.attributes.position,na=q.attributes.normal,ua=q.attributes.uv,ca=q.attributes.color;
   for(let i=0;i<pa.count;i++){
    P_.push(pa.getX(i),pa.getY(i),pa.getZ(i));N_.push(na.getX(i),na.getY(i),na.getZ(i));
    U_.push(ua?ua.getX(i):0,ua?ua.getY(i):0);
    if(ca)C_.push(ca.getX(i),ca.getY(i),ca.getZ(i));else C_.push(...col);
   }
   gAll.addGroup(off,pa.count,matIdx);off+=pa.count;
  };
  pushG(VROUL[0].geo,0,-.24,-.14,.02,.46,.46,.98,.15);
  pushG(VROUL[1].geo,0, .24,-.14,-.03,.46,.46,.96,-.18);
  pushG(VROUL[2].geo,0, .01, .21,.01,.44,.44,1.00,.06);
  // Lien périphérique en lin ceinturant les 3 rouleaux
  for(const zL of[-.12,.16]){
   const pts=[V3(-.47,-.12,zL),V3(-.25,-.36,zL),V3(.25,-.36,zL),V3(.47,-.12,zL),V3(.26,.34,zL),V3(.0,.44,zL),V3(-.26,.34,zL)];
   pushG(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),18,.017,4,true),1,0,0,0,1,1,1,0);
  }
  gAll.setAttribute("position",new T.Float32BufferAttribute(P_,3));
  gAll.setAttribute("normal",new T.Float32BufferAttribute(N_,3));
  gAll.setAttribute("uv",new T.Float32BufferAttribute(U_,2));
  gAll.setAttribute("color",new T.Float32BufferAttribute(C_,3));
  return{geo:gAll,mats:[matPap,matLin],yMin:-.38,yMax:.45};
 })();
 VROUL.push(liasseVR);
 // 4 objets uniques de bibliothèque antique (cassent toute répétition : capsa cuir/bronze, pile de diptyques, encrier, pli de papyrus)
 const CURIOS=(()=>{
  const mk=(parts)=>{
   const P_=[],N_=[],U_=[],g=new T.BufferGeometry();let off=0;
   for(const[gg,matIdx,m]of parts){
    const q=(gg.index?gg.toNonIndexed():gg.clone());if(m)q.applyMatrix4(m);
    const pa=q.attributes.position,na=q.attributes.normal,ua=q.attributes.uv;
    for(let i=0;i<pa.count;i++){P_.push(pa.getX(i),pa.getY(i),pa.getZ(i));N_.push(na.getX(i),na.getY(i),na.getZ(i));U_.push(ua?ua.getX(i):0,ua?ua.getY(i):0)}
    g.addGroup(off,pa.count,matIdx);off+=pa.count;
   }
   g.setAttribute("position",new T.Float32BufferAttribute(P_,3));
   g.setAttribute("normal",new T.Float32BufferAttribute(N_,3));
   g.setAttribute("uv",new T.Float32BufferAttribute(U_,2));
   return g;
  };
  const m4=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(1,1,1));
  // 0 : Capsa (étui cylindrique en cuir brun cerclé de bronze pour manuscrits précieux)
  const gCapsa=mk([
   [new T.CylinderGeometry(31,32,218,14),0,m4(0,32,0,Math.PI/2)],
   [new T.CylinderGeometry(33.5,33.5,14,14),1,m4(0,32,88,Math.PI/2)],
   [new T.CylinderGeometry(33.5,33.5,14,14),1,m4(0,32,-88,Math.PI/2)],
   [new T.CylinderGeometry(33,33,10,14),1,m4(0,32,0,Math.PI/2)]
  ]);
  // 1 : Pile de 3 tablettes de cire en bois (pinakes / codex naissant) liées d'un fil de lin
  const gTab=mk([
   [new T.BoxGeometry(92,11,132),0,m4(0,5.5,0,0,.04)],
   [new T.BoxGeometry(88,11,128),0,m4(2,17,2,0,-.06)],
   [new T.BoxGeometry(90,11,130),0,m4(-2,28.5,-1,0,.09)],
   [new T.BoxGeometry(96,38,8),1,m4(0,18,0)]
  ]);
  // 2 : Petit encrier / flacon d'huile en vernis noir grec (aryballos à paroi intérieure complète et fond fermé)
  const gEnc=mk([
   [tour([[0,0],[20,0],[26,18],[28,44],[20,66],[10,76],[16,86],[16,92],[8,92],[6,76],[15,62],[22,42],[20,20],[12,10],[0,10]],14),0,m4(0,0,0)]
  ]);
  // 3 : Paquet de lettres / papyrus pliés à plat avec sceau de terre cuite
  const gPli=mk([
   [new T.BoxGeometry(84,12,148),0,m4(0,6,0,0,.05)],
   [new T.BoxGeometry(78,10,136),0,m4(3,17,-4,0,-.08)],
   [new T.CylinderGeometry(10,11,4,10),1,m4(2,24,-2)]
  ]);
  return[
   {geo:gCapsa,mats:[M.cuir,M.bronze]},
   {geo:gTab,mats:[M.casier,matLin]},
   {geo:gEnc,mats:M.noir},
   {geo:gPli,mats:[matPap,M.terre]}
  ];
 })();
 // Géométrie d'étiquette grecque (sillybos) bombée + bord bas irrégulier + fil de lin rattaché au rouleau
 const sillGeo=(()=>{
  const g=new T.PlaneGeometry(1,1,3,5),pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){
   const x=pa.getX(i),y=pa.getY(i);
   const curl=Math.sin((y+.5)*3.14)*.07+(y<-.35?-.06*(y+.35)/.15:0);
   const fray=y<-.45?(Math.sin(x*15)*.035):0;
   pa.setXYZ(i,x,y+fray,curl);
  }
  g.computeVertexNormals();return g;
 })();
 const c0=new T.Color;
 // Arrondir seulement la menuiserie, sans déplacer
 // le plan d'appui. La courbure se concentre sur les derniers mm de chaque face.
 const chants=new Map;
 const madrier=(w,h,d,x,y,z,plateau=false,parent=racine)=>{
  const taille=[w,h,d],r=parent===racine?5:Math.min(4,Math.min(w,h,d)*.19),rayon=plateau?[19,9,19]:[r,r,r];
  const pas=plateau?[36,1,12]:[1,1,1],bord=plateau?2:1;
  const g=new T.BoxGeometry(w,h,d,...pas.map(n=>n+2*bord));
  const {position:p,normal}=g.attributes,arrondi=normal.clone(),forme=p.clone();
  for(let i=0;i<p.count;i++){
   const centre=V3(),direction=V3();
   for(let a=0;a<3;a++){
    const L=taille[a],n=pas[a],k=Math.round((p.getComponent(i,a)/L+.5)*(n+2*bord))-bord;
    const t=Math.max(0,Math.min(n,k));
    centre.setComponent(a,(t/n-.5)*(L-2*rayon[a]));
    direction.setComponent(a,(k-t)/bord)
   }
   // Les coordonnées de la planche avant arrondi restent communes aux
   // faces voisines : le fil se poursuit sur la lèvre du plateau.
   p.setXYZ(i,centre.x+direction.x*rayon[0],centre.y+direction.y*rayon[1],centre.z+direction.z*rayon[2]);
   direction.normalize();
   const pos=centre.clone(),N=V3();
   for(let a=0;a<3;a++){
    pos.setComponent(a,centre.getComponent(a)+direction.getComponent(a)*rayon[a]);
    N.setComponent(a,direction.getComponent(a)/rayon[a])
   }
   if(plateau){
    // Le haut reste plan. Les deux rives ont des profils indépendants,
    // les bouts sont légèrement hors d'équerre et la sous-face est dressée à la main.
    const X=pos.x,Z=pos.z,avant=Z>0;
    const rive=avant?6+3.4*Math.sin(X*.008)+1.85*Math.sin(X*.021+.6)+.7*Math.sin(X*.043)
                    :5+2.7*Math.sin(X*.010+1)+1.6*Math.sin(X*.024);
    const bout=4+2.8*Z/450+1.15*Math.sin(Z*.017+X*.002);
    pos.z-=direction.z*rive;
    pos.x-=direction.x*bout;
    const epaisseur=2.8*Math.sin(X*.005+Z*.003)+1.5*Math.sin(X*.012-.8)+.8*Math.sin(X*.037);
    pos.y+=epaisseur*(32-pos.y)/64
   }
   forme.setXYZ(i,pos.x,pos.y,pos.z);N.normalize();arrondi.setXYZ(i,N.x,N.y,N.z)
  }
  // Conserver les normales des faces pour le dépliage, puis lisser les arêtes.
  chants.set(g,{forme,arrondi});
  return aj(g,plateau?M.table:M.casier,x,y,z,parent,parent===racine)
 };
 const casier=(x,z,ry,nx=9,ny=13)=>{
  const g=new T.Group;g.position.set(x,SOL,z);g.rotation.y=ry;racine.add(g);ob('casier '+x+' '+z,g);
  const cw=150,ch=150,W=nx*cw,H=ny*ch,p=290;
  const planche=(w,h,d,x,y,z)=>madrier(w,h,d,x,y,z,false,g);
  boite(W+40,H+20,14,M.casier,0,H/2+90,-p/2,g,false);
  // Montants extérieurs plus larges. Les fonds restent alignés, les nez
  // des tablettes varient de quelques mm sans déplacer les manuscrits.
  for(let i=0;i<=nx;i++){
   const rive=i===0||i===nx,jeu=2*Math.sin(i*17+x+z);
   planche(rive?25:14+jeu*.32,H,p+jeu,-W/2+i*cw+(rive?(i?5:-5):0),H/2+90,jeu/2)
  }
  for(let j=0;j<=ny;j++){
   const debord=13+3*Math.sin(j*4.64+x*.1+z*.3);
   planche(W+40,16,p+debord,0,90+j*ch,debord/2)
  }
  // Corniche en deux lits et socle légèrement en retrait.
  planche(W+62,29,p+34,0,H+111.5,0);
  planche(W+90,17,p+60,0,H+134.5,0);
  planche(W+50,68,p+20,0,48,0);
  planche(W+30,14,p+6,0,7,0);
  const gR=new T.Group;gR.position.set(x,SOL,z);gR.rotation.y=ry;racine.add(gR);
  const Lc=VROUL.map(()=>[]),ETc=[],Cc=CURIOS.map(()=>[]);
  const choisVi=(d,sommet)=>{
   const rV=al();
   if(sommet&&rV<.26)return rV<.13?6:7;
   if(d<32)return al()<.55?0:3;
   if(d>42)return al()<.50?2:4;
   return Math.floor(al()*6);
  };
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const X=-W/2+(i+.5)*cw,Y=90+j*ch+8;
   const mode=al();
   // ~15 % de niches vides pour casser la grille répétitive
   if(mode<.15)continue;
   // ~10 % : objet unique antique (capsa cuir/bronze, pile de tablettes, encrier, paquet plié) + 0 ou 1 rouleau
   if(mode<.25){
    const ci=Math.floor(al()*CURIOS.length);
    const co=new T.Object3D;
    co.position.set(X+en(-16,16),Y+.5,en(-18,48));
    co.rotation.set(0,en(-.28,.28),0);
    co.updateMatrix();
    Cc[ci].push(co.matrix.clone());
    if(ci>=2&&al()<.55){
     const d=en(30,39),vi=choisVi(d,false),vr=VROUL[vi],ro=new T.Object3D;
     ro.position.set(X+(co.position.x>X?-36:36),Y-vr.yMin*d+.5,en(-10,36));
     ro.rotation.set(0,en(-.12,.12)+(al()<.4?Math.PI:0),en(-.2,.2),"YXZ");
     ro.scale.set(d,d,en(205,248));ro.updateMatrix();
     Lc[vi].push([ro.matrix.clone(),en(.68,1.12)]);
    }
    continue;
   }
   // ~10 % : liasse attachée (faisceau lié de 3 rouleaux) ± 1 rouleau isolé
   if(mode<.35){
    const d=en(66,82),lo=new T.Object3D;
    lo.position.set(X+en(-18,18),Y-liasseVR.yMin*d+.5,en(-16,40));
    lo.rotation.set(0,en(-.14,.14)+(al()<.5?Math.PI:0),en(-.14,.14),"YXZ");
    lo.scale.set(d,d,en(212,248));lo.updateMatrix();
    Lc[8].push([lo.matrix.clone(),en(.70,1.10)]);
    continue;
   }
   // ~13 % : 1 seul rouleau isolé (légèrement en biais, profond ou saillant)
   if(mode<.48){
    const d=en(34,48),vi=choisVi(d,true),vr=VROUL[vi],o=new T.Object3D;
    o.position.set(X+en(-30,30),Y-vr.yMin*d+.5,en(-24,46));
    o.rotation.set(0,en(-.22,.22)+(al()<.45?Math.PI:0),en(-.24,.24),"YXZ");
    o.scale.set(d,d,en(205,250));o.updateMatrix();
    Lc[vi].push([o.matrix.clone(),en(.66,1.12)]);
    continue;
   }
   // Empilement varié de 2 à 8 rouleaux (asymétriques, cases presque pleines 6-8, profondeurs et sens variés, 0 collision)
   const plein=mode>.84; // ~16 % de niches presque pleines (6 à 8 rouleaux)
   const nBas=plein?(al()<.78?4:3):(al()<.40?2:3);
   const dBas=[];
   if(nBas===2){dBas.push(en(34,47),en(33,46))}
   else if(nBas===3){
    let a=en(29,40),b=en(29,40),c=en(28,39),tot=a+b+c;
    if(tot>118){const s=118/tot;a*=s;b*=s;c*=s}
    dBas.push(a,b,c);
   }else{
    let a=en(25,31),b=en(25,31),c=en(25,31),e=en(25,31),tot=a+b+c+e;
    if(tot>116){const s=116/tot;a*=s;b*=s;c*=s;e*=s}
    dBas.push(a,b,c,e);
   }
   const gap=2.3,sumW=dBas.reduce((s,v)=>s+v,0)+gap*(nBas-1);
   const decalX=nBas<4?en(-Math.max(0,(124-sumW)*.45),Math.max(0,(124-sumW)*.45)):0;
   let curX=-sumW*.5+decalX;
   const places=[],rows=[[]];
   for(let b=0;b<nBas;b++){
    const d=dBas[b],cx=curX+d*.5;curX+=d+gap;
    const vi=choisVi(d,false),vr=VROUL[vi];
    const pl={x:cx,y:-vr.yMin*d+.5,d,vi,row:0};
    places.push(pl);rows[0].push(pl);
   }
   // Empilement progressif rangée par rangée jusqu'à 3–4 rangs (jusqu'à 8 rouleaux) sans aucune interpénétration
   const maxRows=plein?4:3;
   for(let r=1;r<maxRows;r++){
    const prev=rows[r-1];if(prev.length<2)break;
    const cur=[];
    for(let m=0;m<prev.length-1;m++){
     if(!plein&&al()<(r===1?.32:.55))continue;
     if(plein&&r>=3&&al()<.40)continue;
     if(places.length>=8)break;
     const pa=prev[m],pb=prev[m+1],d=en(plein?24:28,Math.min(plein?33:40,Math.min(pa.d,pb.d)));
     const vi=choisVi(d,r>=maxRows-1||prev.length===2);
     const va=VROUL[pa.vi],vb=VROUL[pb.vi],vc=VROUL[vi];
     const mx=(pa.x+pb.x)*.5,dx=Math.abs(pb.x-pa.x)*.5;
     const Rsum=Math.max(va.yMax*pa.d,vb.yMax*pb.d)-vc.yMin*d+1.4;
     const my=Math.max(pa.y,pb.y)+Math.sqrt(Math.max(60,Rsum*Rsum-dx*dx*.82));
     if(my+vc.yMax*d<ch-12&&Math.abs(mx)+d*.5<64){
      const pl={x:mx,y:my,d,vi,row:r};
      places.push(pl);cur.push(pl);
     }
    }
    if(!cur.length)break;
    rows.push(cur);
   }
   for(let n=0;n<places.length;n++){
    const pl=places[n],d=pl.d,vi=pl.vi,len=en(205,252);
    const o=new T.Object3D;
    // Profondeur très variée (certains enfoncés au fond, d'autres tirés vers l'avant), sens inversé aléatoirement
    const zPos=en(-22,42)+(vi>=6?12:0);
    o.position.set(X+pl.x,Y+pl.y,zPos);
    const flip=vi<6&&al()<.36?Math.PI:0;
    const rz=vi>=6?(vi===6?-Math.PI*.35+en(-.15,.15):en(-.22,.22)):en(-.24,.24);
    o.rotation.set(en(-.008,.008),flip+en(-.055,.055),rz,"YXZ");
    o.scale.set(d,d,len);o.updateMatrix();
    Lc[vi].push([o.matrix.clone(),en(.64,1.14)]);
    // Étiquettes grecques anciennes très rares (~3,5 % des rouleaux) et uniquement si saillant vers l'avant
    if(!flip&&zPos>8&&al()<.038){
     const eObj=new T.Object3D,wTag=en(9.5,11.5),hTag=en(16,21);
     const zFront=zPos+len*.5+3;
     const yTag=zFront>p*.5+16?(Y+pl.y-d*.10-hTag*.32):Math.max(Y+hTag*.5+3,Y+pl.y-d*.04);
     eObj.position.set(X+pl.x+en(-1.5,1.5),yTag,zFront);
     eObj.rotation.set(en(.03,.12),en(-.14,.14),en(-.08,.08));
     eObj.scale.set(wTag,hTag,10);eObj.updateMatrix();
     ETc.push([eObj.matrix.clone(),Math.floor(al()*8)]);
    }
   }
  }
  // InstancedMesh par casier avec frustum culling exact : les casiers hors-champ coûtent 0 triangle
  const sphR=new T.Sphere(V3(0,H/2+90,20),Math.hypot(W/2+70,H/2+100,230));
  VROUL.forEach((vr,vi)=>{
   const list=Lc[vi];if(!list.length)return;
   const im=new T.InstancedMesh(vr.geo,vr.mats,list.length);
   list.forEach(([m,v],i)=>{
    im.setMatrixAt(i,m);
    const tint=1+((i*37%11)-5)*.016;
    im.setColorAt(i,c0.setRGB(v*tint,v*.96,v*.88/tint));
   });
   im.receiveShadow=true;im.boundingSphere=sphR;im.frustumCulled=true;gR.add(im);
  });
  CURIOS.forEach((cu,ci)=>{
   const list=Cc[ci];if(!list.length)return;
   const im=new T.InstancedMesh(cu.geo,cu.mats,list.length);
   list.forEach((m,i)=>im.setMatrixAt(i,m));
   im.receiveShadow=true;im.boundingSphere=sphR;im.frustumCulled=true;gR.add(im);
  });
  if(ETc.length){
   const sg=sillGeo.clone(),uvOff=new Float32Array(ETc.length*2);
   const ie=new T.InstancedMesh(sg,matSill,ETc.length);
   ETc.forEach(([m,idx],i)=>{ie.setMatrixAt(i,m);uvOff[i*2]=(idx%4)*.25;uvOff[i*2+1]=(idx>>2)*.5});
   sg.setAttribute("aSillUv",new T.InstancedBufferAttribute(uvOff,2));
   ie.boundingSphere=sphR;ie.frustumCulled=true;gR.add(ie);
  }
 };
 for(const s of[-1,1]){casier(s*1690,ZF+190,0);casier(s*(LX-190),-600,-s*Math.PI/2,11);if(!leger){casier(s*1860,ZA-190,Math.PI,9);casier(s*(LX-190),1150,-s*Math.PI/2,11)}}
 // Établi de 2 m × 90 cm (menuiserie assemblée : pieds chanfreinés, traverses basses, contrefiches et chevilles chêne).
 {
  const q=[madrier(2000,64,900,0,-32,40,true)];
  for(const x of[-1,1]){
   for(const z of[-1,1]){
    q.push(madrier(96,-SOL-64,96,x*880,(SOL-64)/2,40+z*370));
    // Contrefiche en biais assemblant le pied sous le plateau
    const cf=madrier(44,230,44,x*785,-145,40+z*370);cf.rotation.z=x*.72;q.push(cf);
   }
   q.push(madrier(60,90,680,x*880,-560,40));
   // Ceinture sous plateau (tablier)
   q.push(madrier(48,82,680,x*865,-105,40));
  }
  q.push(madrier(1720,70,50,0,-560,40));
  for(const z of[-1,1])q.push(madrier(1680,78,44,0,-105,40+z*355));
  ob('établi',...q)
 }
 // berceau de bois sous la machine, machine posée à y = 14
 const cale=new T.Group;racine.add(cale);boite(236,14,150,M.casier,0,7,19,cale);ob('berceau',cale);
 // papyrus : texte du couvercle arrière, et figure d'un épicycle
 const encre=(c,w,h,f)=>{fibre(c,w,h);c.fillStyle="rgba(28,15,7,.88)";c.strokeStyle="rgba(28,15,7,.8)";f(c,w,h);grain(c,w,h,5000,.12)},TX=(D.papyrus||["ΤΟ ΣΦΑΙΡΙΟΝ ΦΕΡΕ","ΗΛΙΟΥ ΑΚΤΙΝ"]).filter(x=>x.length>6);
 const texte=toile(2048,800,(c,w,h)=>encre(c,w,h,()=>{for(let k=0;k<4;k++){c.font="27px Georgia,'DejaVu Serif',serif";for(let i=0;i<17;i++){const s=(TX[(k*17+i)%TX.length]||"").replace(/ /g,"");c.fillText(s.slice(0,23),70+k*490+en(-2,2),82+i*40)}}})),
 figure=toile(1600,800,(c,w,h)=>encre(c,w,h,()=>{c.lineWidth=3;const cer=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.stroke()};cer(440,400,300);cer(440,400,6);cer(640,176,96);cer(640,176,5);cer(560,123,15);c.beginPath();c.moveTo(440,400);c.lineTo(640,176);c.lineTo(560,123);c.moveTo(120,400);c.lineTo(760,400);c.stroke();c.font="38px Georgia,'DejaVu Serif',serif";[["Α",420,446],["Β",655,166],["Γ",520,104],["Δ",88,412],["Ε",772,412]].forEach(a=>c.fillText(...a));c.lineWidth=2;for(let n=0;n<2;n++){const x=1120+n*270,y=250+n*280,r=n?96:150,z=n?24:38;c.beginPath();for(let i=0;i<=z*2;i++){const a=i/(z*2)*TAU,q=i%2?r:r-13;c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}c.stroke();cer(x,y,14)}c.font="27px Georgia,'DejaVu Serif',serif";for(let i=0;i<5;i++)c.fillText((TX[i+4]||"").replace(/ /g,"").slice(0,20),900,560+i*40)}));
 const feuille=(t,w,x,z,r)=>{const g=new T.Group;g.position.set(x,0,z);g.rotation.y=r;racine.add(g);ob('papyrus '+w,g);const q=new T.PlaneGeometry(w,240,60,8);q.rotateX(-Math.PI/2);const P=q.attributes.position;for(let i=0;i<P.count;i++){const a=Math.abs(P.getX(i))/(w/2);P.setY(i,1.5+2.5*Math.sin(P.getX(i)*.021)**2+9*Math.max(0,a-.86)/.14)}q.computeVertexNormals();aj(q,std({s:'papier',map:t,side:T.DoubleSide,roughness:.9}),0,0,0,g);for(const s of[-1,1]){const d=s<0?44:30,vr=VROUL[s<0?1:0],o=new T.Mesh(vr.geo,vr.mats);o.scale.set(d,d,240);o.position.set(s*(w/2+d*.28),d/2,0);o.castShadow=o.receiveShadow=true;g.add(o);const b=aj(new T.CylinderGeometry(4.5,4.5,268,12),M.casier,s*(w/2+d*.28),d/2,0,g);b.rotation.x=Math.PI/2}};
 feuille(texte,560,-470,205,.2);feuille(figure,430,455,-40,-.36);
 const etabliRoul=[[-640,-170,2,42,242],[-601.4,-191.1,5,41,236],[-620.7,-180.5,3,40,244]];
 const yBas0=-VROUL[2].yMin*42+.8,yBas1=-VROUL[5].yMin*41+.8,yHaut=Math.max(yBas0+VROUL[2].yMax*42,yBas1+VROUL[5].yMax*41)-VROUL[3].yMin*40+1.2;
 etabliRoul.forEach(([x,z,vi,d,len],idx)=>{const vr=VROUL[vi],o=new T.Mesh(vr.geo,vr.mats);o.scale.set(d,d,len);o.position.set(x,idx===0?yBas0:idx===1?yBas1:yHaut,z);o.rotation.y=.5;ob('rouleau '+x,o);o.castShadow=o.receiveShadow=true;racine.add(o)});
 // objets à taille connue : tétradrachmes 26 mm, lampe 10 cm, stylet 13 cm, tablette 14 × 10 cm, coupe, lécythe 22 cm, amphore 78 cm
 const face=toile(128,128,(c)=>{c.fillStyle="#808080";c.fillRect(0,0,128,128);c.fillStyle="#d8d8d8";c.beginPath();c.ellipse(64,70,27,32,0,0,7);c.fill();c.fillStyle="#808080";for(const s of[-1,1]){c.beginPath();c.arc(64+s*11,60,8,0,7);c.fill()}c.fillStyle="#eee";for(let i=0;i<40;i++){const a=i/40*TAU;c.beginPath();c.arc(64+55*Math.cos(a),64+55*Math.sin(a),2.4,0,7);c.fill()}},false),ma=std({s:'argent',color:0xd2d0c8,metalness:.95,roughness:.36,bumpMap:face,bumpScale:6});
 for(const[x,y,z]of[[150,0,150],[178,0,171],[139,0,183],[176,4.2,166],[205,0,148]]){const o=aj(new T.CylinderGeometry(13,13,4,40),[M.argent,ma,ma],x,2+y,z);o.rotation.y=en(0,6);ob('monnaie '+x,o)}
 const lampe=(x,z,r)=>{const g=new T.Group;ob('lampe '+x,g);g.position.set(x,0,z);g.rotation.y=r;racine.add(g);aj(tour([[0,0],[24,0],[26,4],[37,16],[36,27],[25,34],[12,35],[9,31],[0,31]]),M.terre,0,0,0,g);const b=aj(new T.CylinderGeometry(9,15,44,20),M.terre,46,21,0,g);b.rotation.z=-1.35;const bec=aj(new T.CylinderGeometry(6.2,6.2,1.6,20),M.cire,67.6,25.8,0,g);bec.rotation.z=-1.35;const me=aj(new T.CylinderGeometry(1.8,2.2,12,10),M.cuir,66,30,0,g);me.rotation.z=-.5;const a=aj(new T.TorusGeometry(14,4,10,24),M.terre,-42,22,0,g);a.scale.z=.7;return V3(x+68*Math.cos(r),35,z-68*Math.sin(r))};
 const l1=lampe(-190,-45,2.5),l2=lampe(225,75,-.3);
 {const g=new T.Group;g.position.set(330,0,235);g.rotation.y=-.3;racine.add(g);ob('tablette',g);boite(140,9,100,M.casier,0,4.5,0,g);boite(118,2,78,M.cire,0,9.4,0,g);const s=aj(new T.CylinderGeometry(2.4,1,130,12),M.bronze,18,13,8,g);s.rotation.set(0,.5,Math.PI/2)}
 {const g=new T.Group;g.position.set(-60,0,215);g.rotation.y=.5;racine.add(g);ob('compas',g);for(const s of[-1,1]){const j=new T.Group;j.position.set(0,5.5,-74);j.rotation.set(-.028,s*.17,0,'YXZ');g.add(j);const b=aj(new T.CylinderGeometry(3.4,.9,150,14),M.bronze,0,0,75,j);b.rotation.x=-Math.PI/2}aj(new T.CylinderGeometry(6.5,6.5,9,24),M.bronze,0,5.5,-74,g)}
 const vase=(p,x,y,z,k,m,an)=>{const g=new T.Group;ob('vase '+x,g);g.position.set(x,y,z);g.scale.setScalar(k);racine.add(g);aj(tour(p,56),m,0,0,0,g);for(const s of an?an.une?[1]:[-1,1]:[])aj(new T.TubeGeometry(new T.CatmullRomCurve3(an.map(a=>V3(s*a[0],a[1],a[2]||0))),40,an.r||11,12),m,0,0,0,g).userData.anse=true;return g};
 const AM=[[0,0],[46,0],[52,18],[40,42],[88,150],[142,290],[162,420],[146,530],[92,604],[56,634],[50,720],[66,752],[72,778],[56,780],[42,740],[38,634],[74,594],[128,520],[146,420],[126,290],[74,150],[32,46],[0,36]],AN=[[150,520],[168,600],[140,690],[52,726]];
 const figures=toile(1024,1024,(c,w,h)=>{c.fillStyle="#a8512a";c.fillRect(0,0,w,h);c.fillStyle="#15100d";c.fillRect(0,0,w,330);c.fillRect(0,700,w,324);const grec=y=>{c.strokeStyle="#15100d";c.lineWidth=7;for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x,y+44);c.lineTo(x,y);c.lineTo(x+50,y);c.lineTo(x+50,y+32);c.lineTo(x+22,y+32);c.lineTo(x+22,y+17);c.moveTo(x,y+44);c.lineTo(x+64,y+44);c.stroke()}};grec(345);grec(638);c.fillStyle="#15100d";for(let k=0;k<8;k++){const x=k*128+64;c.beginPath();c.moveTo(x,610);c.quadraticCurveTo(x-52,520,x,420);c.quadraticCurveTo(x+52,520,x,610);c.fill();for(const s of[-1,1]){c.lineWidth=7;c.beginPath();c.arc(x+s*40,560,20,0,5);c.stroke()}}});const mf=std({s:'vernis',map:figures,roughness:.40});
 vase(AM,-1180,SOL,-520,1,M.terreG,AN);vase(AM,-1420,SOL,-250,1,mf,AN);vase(AM,1230,SOL,-760,1,mf,AN);vase(AM,1450,SOL,-420,.9,M.terreG,AN);
 vase([[0,0],[32,0],[34,8],[22,16],[38,40],[42,105],[38,135],[16,152],[12,185],[24,212],[25,220],[14,220],[9,196],[11,152],[32,132],[36,102],[32,42],[18,22],[0,18]],625,0,-215,1,mf,Object.assign([[12,181],[24,182],[36,172],[37,156],[26,141]],{r:3.2,une:1}));const cp=Object.assign([[54,46,-21],[72,54,-24],[97,62,-20],[107,65,0],[97,62,20],[72,54,24],[54,46,21]],{r:4});vase([[0,0],[36,0],[38,5],[9,14],[9,24],[44,36],[74,54],[79,62],[76,62],[42,41],[0,32]],-330,0,-150,1,M.noir,cp);
 // tabouret, assise à 45 cm
 {const g=new T.Group;g.position.set(560,SOL,860);g.rotation.y=.5;racine.add(g);ob('tabouret',g);boite(440,34,330,M.casier,0,433,0,g);boite(410,24,300,M.cuir,0,460,0,g);for(const x of[-1,1])for(const z of[-1,1]){const p=aj(new T.CylinderGeometry(20,13,418,14),M.casier,x*180,209.6,z*125,g);p.rotation.set(-z*.07,0,x*.07)}}
 // flammes
 const F=[],mf0={uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,vertexShader:`varying vec2 v;uniform vec2 k;void main(){v=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 r=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));float e=length(modelMatrix[1].xyz);vec3 u=normalize(modelMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+(r*position.x*k.x+u*(position.y+.42)*k.y)*e,1.);}`,
 fragmentShader:`varying vec2 v;uniform float t,g;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float b(vec2 p){return .55*n(p)+.3*n(p*2.1+3.)+.15*n(p*4.3+9.);}
 void main(){float y=v.y,T=t*1.7+g*17.;vec2 p=vec2(v.x-.5,y);p.x+=(b(vec2(y*2.6-T*.9,g*5.))-.5)*.42*y;float w=.23*pow(max(0.,sin(3.1416*pow(y*.93+.05,.62))),.8)*(1.-.35*y);float q=b(vec2(p.x*6.,y*3.2-T*2.1));float d=1.-abs(p.x)/max(w,.001);float a=smoothstep(0.,.55,d-.9*q*y*y)*smoothstep(0.,.07,y)*smoothstep(1.,.62,y+.25*q);float c=clamp(a*1.25-.55*y+.1,0.,1.);vec3 col=mix(vec3(1.5,.24,.02),mix(vec3(3.,1.1,.16),vec3(4.2,2.9,1.3),smoothstep(.45,1.,c)),smoothstep(.0,.55,c));col=mix(vec3(.25,.4,1.2),col,smoothstep(.0,.16,y));gl_FragColor=vec4(col*a,a);}`};
 const flamme=(x,y,z,l,h)=>{const m=new T.ShaderMaterial({...mf0,uniforms:{t:{value:0},g:{value:al()},k:{value:new T.Vector2(l,h)}}}),q=new T.Mesh(new T.PlaneGeometry(1,1),m);q.position.set(x,y,z);q.frustumCulled=false;q.renderOrder=5;racine.add(q);F.push(m);return q};
 flamme(l1.x,l1.y,l1.z,24,40);flamme(l2.x,l2.y,l2.z,24,40);
 const pied=(x,z)=>{const g=new T.Group;ob('lampadaire '+x,g);g.position.set(x,SOL,z);racine.add(g);const H=1270;aj(new T.CylinderGeometry(11,15,H-60,16),M.bronzeS,0,H/2+40,0,g);for(let i=0;i<3;i++){const q=aj(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0,120,0),V3(70,95,0),V3(150,32,0),V3(185,13,0)]),16,11,8),M.bronzeS,0,0,0,g);q.rotation.y=i*TAU/3+.4}for(const y of[300,700,1050])aj(tour([[11,-14],[24,0],[11,14]]),M.bronze,0,y,0,g);aj(tour([[0,0],[30,0],[70,34],[92,78],[97,80],[92,86],[64,44],[0,20]]),M.bronze,0,H-20,0,g);flamme(x,SOL+H+36,z,190,300);flamme(x+14,SOL+H+28,z-12,130,210);return V3(x,SOL+H+190,z)};
 const p1=pied(-800,-650),p2=pied(830,-650);
 const torche=(x,y,z,ry)=>{const g=new T.Group;ob('torche '+x+' '+z,g);g.position.set(x,y,z);g.rotation.y=ry;racine.add(g);const b=aj(new T.CylinderGeometry(34,17,430,16),M.casier,0,0,110,g,false);b.rotation.x=.32;for(const k of[-70,60,190]){const o=aj(new T.TorusGeometry(26+k*.03,7,8,24),M.bronzeS,0,k,110+k*.33,g,false);o.rotation.x=Math.PI/2+.32}boite(50,50,110,M.bronzeS,0,-40,45,g,false);g.updateMatrixWorld(true);const p=V3(0,215,185).applyMatrix4(g.matrixWorld);flamme(p.x,p.y,p.z,200,330);return p};
 for(const s of[-1,1]){torche(s*1250,1600,ZF,0);torche(s*LX,1600,300,-s*Math.PI/2);if(!leger)torche(s*850,900,ZA,Math.PI)}
 // lumières
 const LU=[],lum=(l,p,cd,f)=>{l.position.copy(p);l.decay=2;racine.add(l);LU.push([l,cd,f]);return l},cible=new T.Object3D;cible.position.set(0,130,0);racine.add(cible);
 const cle=lum(new T.SpotLight(0xffc896,1,0,.8,.7),V3(-430,640,980),5.6e6,1);cle.target=cible;{cle.castShadow=true;cle.shadow.mapSize.setScalar(leger?1024:2048);cle.shadow.camera.near=250;cle.shadow.camera.far=2600;cle.shadow.bias=-.0006;cle.shadow.normalBias=1.2;cle.shadow.radius=5}
 lum(new T.PointLight(0xffae6a),p1,1.5e6,2);lum(new T.PointLight(0xffae6a),p2,2.1e6,3);lum(new T.PointLight(0xffc07a),V3(l1.x,l1.y+40,l1.z+12),2.3e4,4);lum(new T.PointLight(0xffa562),V3(0,1250,ZF+620),4.2e6,5);lum(new T.PointLight(0xffb070),V3(0,1300,ZA-700),3.6e6,6);
 const am=new T.HemisphereLight(0x9fb2d6,0x5a3c24,.5);racine.add(am);
 const NU=new T.Color(0x9fb2d6),JO=new T.Color(0xe4edf2),CR=new T.Color(0xd8a58a),CLN=new T.Color(0xffc896),CLJ=new T.Color(0xfff0dc),SOH=new T.Color(0xfff1d8),SOB=new T.Color(0xff9a4e);
 const so=new T.SpotLight(0xfff1d8,1,0,.3,.55);so.decay=2;so.target=cible;racine.add(so);
 // braises chaudes limitées près des flammes + poussière d'atelier hors voûte céleste nocturne
 const grains=(n,o,tai,vs,fs,maxPx=9)=>{const g=new T.BufferGeometry,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const q=o(i);p.set([q.x,q.y,q.z],i*3);s[i]=al()}g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("s",new T.BufferAttribute(s,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:1},jour:{value:1}},vertexShader:`attribute float s;varying float a,vK,vS;uniform float t,px,jour;void main(){vec3 p=position;float k=0.;${vs} vK=k;vS=s;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*${tai}*length(modelMatrix[1].xyz)/-m.z,1.,${maxPx.toFixed(1)});}`,fragmentShader:`varying float a,vK,vS;void main(){${fs}}`}),q=new T.Points(g,m);q.frustumCulled=false;racine.add(q);F.push(m);return m};
 const pp=[
  // Braises : petites, irrégulières, ascendantes, orange-cuivre vers rouge sombre, confinées près des deux flammes (jamais dans le ciel)
  grains(leger?32:80,i=>(i%2?p1:p2).clone().add(V3(en(-18,18),-55,en(-18,18))),"2300.",
   "k=fract(t*(.22+.26*s)+s*7.);p.y+=k*(170.+95.*s);p.x+=sin(k*11.+s*40.)*20.*k+(s-.5)*22.*k;p.z+=cos(k*9.+s*60.)*20.*k;a=(1.-k)*(1.-k)*smoothstep(0.,.08,k)*(.55+.45*sin(t*26.*s+s*99.));",
   "vec2 q=gl_PointCoord-.5;float ang=vS*6.283+vK*3.5,ca=cos(ang),sa=sin(ang);q=mat2(ca,-sa,sa,ca)*q;q.x*=1.85;q.y*=.85+.3*fract(vS*13.7);float d=length(q);if(d>.48)discard;vec3 col=mix(vec3(2.3,.78,.12),vec3(1.15,.22,.02),smoothstep(.08,.85,vK));gl_FragColor=vec4(col*a*smoothstep(.48,.06,d),1.);",4.2),
  // Poussière dans les rais de jour uniquement (évite la fenêtre et disparaît la nuit pour ne jamais mimer des étoiles)
  grains(leger?60:220,()=>{let x=en(-900,900),z=en(-320,700);if(Math.abs(x)<520&&z<-160)z=en(-120,680);return V3(x,en(20,760),z)},"2400.",
   "p.x+=sin(t*.11+s*50.)*45.;p.y+=sin(t*.09+s*80.)*38.;p.z+=cos(t*.1+s*30.)*45.;a=.16*smoothstep(.08,.55,jour)*(.5+.5*sin(t*.5+s*60.));",
   "float d=length(gl_PointCoord-.5);if(a<.004||d>.48)discard;gl_FragColor=vec4(vec3(1.,.78,.48)*a*smoothstep(.48,.08,d),1.);",4.5)
 ];
 const vac=(t,f)=>1+.07*Math.sin(t*7.3+f*9)+.05*Math.sin(t*13.7+f*5)+.045*Math.sin(t*23.1+f*3)+.05*Math.sin(t*2.1+f);
 // Dépliage en millimètres dans le repère de la salle (avant l'échelle de réplique).
 // Le périmètre de 19,2 m fait six largeurs de grès. L'embrasure prolonge le mur.
 const uvPierre=(o)=>{
  const {position:p,uv,normal}=o.geometry.attributes,v=V3(),n=V3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   n.fromBufferAttribute(normal,i).transformDirection(o.matrixWorld);
   const {x,y,z}=v;
   let u=z<0?x+LX:3*LX+ZA-ZF-x;
   if(Math.abs(n.x)>.5){
    if(Math.abs(x)>LX-1)u=x>0?2*LX+z-ZF:ZF-z;
    else u+=Math.sign(x)*(z<0?ZF+20-z:z-ZA)
   }
   uv.setXY(i,u/3200+.216,(Math.abs(n.y)>.5?z:y-SOL)/3200+.07)
  }
 };
 // Le fil suit la plus longue dimension. Déplier les chants autour des
 // grandes faces plutôt que comprimer une planche entière sur leur épaisseur.
 const uvChene=(o)=>{
  const g=o.geometry;if(!g.parameters)return;
  const {position:p,uv,normal}=g.attributes,{width:w,height:h,depth:d,radiusTop:r}=g.parameters;
  const {x,y,z}=o.position,a=(x*.27+y*.36+z*.44)/1200,b=(x*.13+y*.37-z*.16)/1200;
  if(g.type==="CylinderGeometry"){
   for(let i=0;i<uv.count;i++)uv.setXY(i,a+p.getY(i)/1200,b+uv.getX(i)*TAU*r/1200);
   return
  }
  if(g.type!=="BoxGeometry")return;
  const dim=[w,h,d],axes=[0,1,2].sort((a,b)=>dim[b]-dim[a]),[l,k,j]=axes;
  for(let i=0;i<p.count;i++){
   const pos=[p.getX(i),p.getY(i),p.getZ(i)],n=[normal.getX(i),normal.getY(i),normal.getZ(i)];
   const u=n[l]?n[l]*(dim[l]/2+dim[j]/2-pos[j]):pos[l];
   const v=n[k]?n[k]*(dim[k]/2+dim[j]/2-pos[j]):pos[k];
   uv.setXY(i,a+u/1400,b+v/1400)
  }
 };
 racine.updateMatrixWorld(true);
 const chene=new Set(habillages.filter(([,nom])=>nom==="chene").map(([m])=>m));
 racine.traverse(o=>{if(o.material===mm)uvPierre(o);else if(chene.has(o.material))uvChene(o)});
 for(const [g,{forme,arrondi}] of chants)g.setAttribute("position",forme).setAttribute("normal",arrondi);
 qualite();
 return{racine,cale,qualite,objets:OB,limites:{x:LX-450,bas:22,haut:HT-240,zf:ZF+120,za:ZA-450,casiers:{x:820,zf:ZF+450},balcon:{x:OU-160,bx:880,zf:ZF-1100,seuilZ:ZF+80}},ombre:cle.shadow,
  maj(t,k,calme,J,lune){uni.el.value=lune??.5;uni.t.value=t;uni.j.value.set(J.jour,J.crep,J.nuit,J.astre);uni.p0.value=J.p;dehors(t,J,lune??.5);const q=(J.p-.25)*TAU;so.position.set(-900*Math.cos(q),900+1500*Math.max(0,J.saison?.sinAlt??Math.sin(q)),ZF-2300);so.color.copy(SOH).lerp(SOB,J.crep);so.intensity=k*k*(7.5e7*J.jour+2.2e7*J.crep*(1-J.nuit));am.intensity=.5+1.5*J.jour+.25*J.crep;am.color.copy(NU).lerp(JO,J.jour).lerp(CR,J.crep*.45);cle.color.copy(CLN).lerp(CLJ,J.jour);const lampe=1-.55*J.jour;for(const m of F)m.uniforms.t.value=t;for(const p of pp){p.uniforms.px.value=innerHeight/900*Math.min(2,devicePixelRatio);p.uniforms.jour.value=J.jour}for(const[l,cd,f]of LU)l.intensity=cd*k*k*(l===cle?1-.15*J.jour:lampe)*(calme?1:vac(t,f))}}}

// Ambiance sonore, entièrement calculée : vent, ressac, mouettes le jour, grillons la nuit, feu, et un tic de bois très doux quand un jour simulé passe lentement.
// Active dans l’atelier sauf choix contraire. Le dehors s'entend mieux près de la baie, et du bon côté.
const SON=(()=>{let A=null,N=null,voulu=false,autorise=true,niveau=.9,prochV=0,prochM=0,jourVu=null,dernier=0;const r=Math.random,BAIE=new THREE.Vector3(0,700,-2000),v=new THREE.Vector3,w=new THREE.Vector3;
 const bruit=(s,f)=>{const b=A.createBuffer(1,A.sampleRate*s|0,A.sampleRate);f(b.getChannelData(0),A.sampleRate);return b},boucle=(b,vit=1)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=vit;s.start(0,r()*b.duration);return s},gain=(x=0)=>{const g=A.createGain();g.gain.value=x;return g},filtre=(t,f,q=.7)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},suite=(...n)=>n.reduce((a,b)=>(a.connect(b),b)),vers=(g,x,d=.4)=>g.gain.setTargetAtTime(x,A.currentTime,d);
 const monter=()=>{A=window.CONTEXTE||new(window.AudioContext||window.webkitAudioContext);N={tout:gain(),an:A.createAnalyser()};suite(N.tout,A.createDynamicsCompressor(),N.an,A.destination);
  const bl=bruit(7,d=>{for(let i=0;i<d.length;i++)d[i]=r()*2-1}),de=N.dehors=gain(.4),pa=N.pan=A.createStereoPanner(),ou=N.ouv=filtre("lowpass",2500);suite(de,ou,pa,N.tout);
  N.vent=gain(.012);N.vf=filtre("bandpass",330,.8);suite(boucle(bl,.8),N.vf,N.vent,de);N.siffle=gain(0);N.sf=filtre("bandpass",820,9);suite(boucle(bl,1.1),N.sf,N.siffle,de);
  N.fond=gain(.043);suite(boucle(bl,.6),filtre("highpass",65),filtre("lowpass",235),N.fond,de);
  N.nuit=gain();suite(boucle(bruit(3.1,(d,f)=>{for(const[o,c,h]of[[0,.62,4300],[.31,.78,4750]])for(let i=0;i<d.length;i++){const t=i/f,k=(t+o)%c;if(k<.17)d[i]+=.3*Math.sin(TAU*h*t)*Math.max(0,Math.sin(TAU*k/.034))*Math.sin(Math.PI*k/.17)}for(let i=0;i<1500;i++){d[i]*=i/1500;d[d.length-1-i]*=i/1500}})),N.nuit,de);
  N.feu=gain();const braises=bruit(9,(d,f)=>{let b=0;for(let i=0;i<d.length;i++){b=.985*b+.015*(r()*2-1);d[i]=b*1.6}for(let k=0;k<70;k++){let i=r()*(d.length-900)|0,a=.15+.7*r()**3,u=.985-.02*r();while(a>.004&&i<d.length){d[i++]+=a*(r()*2-1);a*=u}}});
  // Réflexions proches sur les murs, puis une queue diffuse différente à chaque oreille.
  const re=A.createConvolver(),f=A.sampleRate,ir=A.createBuffer(2,Math.round(.76*f),f);
  for(let c=0;c<2;c++){
   const d=ir.getChannelData(c);
   for(const [ms,a] of (c?[[16,.32],[24,-.21],[39,.14]]:[[12,.34],[29,-.19],[44,.13]]))d[Math.round(ms*f/1000)]=a;
   for(let i=Math.round(.045*f);i<d.length;i++)d[i]=(r()*2-1)*.012*Math.exp(-8*(i/f-.045))
  }
  re.normalize=false;re.buffer=ir;N.piece=gain(1);N.piece.connect(N.tout);
  suite(N.piece,re,filtre("lowpass",3200),gain(.48),N.tout);
  // Deux foyers décalés, sans doubler le tampon ni durcir les crépitements.
  for(const cote of [-1,1]){
   const p=A.createStereoPanner();p.pan.value=cote*.55;
   suite(boucle(braises,1+cote*.073),filtre("highpass",180),filtre("lowpass",4700),p,N.feu)
  }
  N.feu.connect(N.piece);
  const ec=A.createConvolver();ec.buffer=bruit(2.6,(d,f)=>{for(let i=0;i<d.length;i++)d[i]=(r()*2-1)*Math.exp(-i/f*2.4)*.3});N.echo=gain(.5);suite(N.echo,ec,filtre("lowpass",1600),N.dehors)};
 const vague=()=>{const t=A.currentTime+.05,m=2.8+r()*2.2,f=3.6+r()*3.2,a=.058+.063*r(),b=A.createBufferSource(),g=gain(),p=A.createStereoPanner(),l=filtre("lowpass",380);b.buffer=N.vf.b??=bruit(5,d=>{for(let i=0;i<d.length;i++)d[i]=r()*2-1});b.loop=true;p.pan.value=r()*1.4-.7;suite(b,l,g,p,N.dehors);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+m);g.gain.setTargetAtTime(0,t+m,f/3);l.frequency.setValueAtTime(260,t);l.frequency.exponentialRampToValueAtTime(840+710*r(),t+m*1.08);l.frequency.exponentialRampToValueAtTime(420,t+m+f);// L’écume se retire après la crête, avec un léger déplacement latéral.
  const ecume=gain(),rive=A.createStereoPanner();
  rive.pan.setValueAtTime(p.pan.value*.6,t+m);rive.pan.linearRampToValueAtTime(-p.pan.value*.4,t+m+f);
  ecume.gain.setValueAtTime(0,t+m*.9);ecume.gain.linearRampToValueAtTime(a*.16,t+m+.55);
  ecume.gain.setTargetAtTime(0,t+m+.55,f/4);
  suite(b,filtre("bandpass",2150,1.3),ecume,rive,N.dehors);
  b.start(t,r()*b.buffer.duration);b.stop(t+m+f*1.8)};
 const mouette=()=>{let t=A.currentTime+.05;const n=2+r()*5|0,h=.85+.35*r(),p=A.createStereoPanner(),g0=gain(.013+.019*r());p.pan.value=r()*1.8-.9;suite(g0,filtre("lowpass",2100),p,N.dehors);p.connect(N.echo);for(let i=0;i<n;i++){const d=(i?.24:.5)+r()*.12,o=A.createOscillator(),o2=A.createOscillator(),g=gain(),f=filtre("bandpass",1900*h,1.6);o.type="triangle";o2.type="triangle";for(const[q,k]of[[o,1],[o2,2.01]]){q.frequency.setValueAtTime(760*h*k,t);q.frequency.linearRampToValueAtTime(1280*h*k,t+d*.28);q.frequency.exponentialRampToValueAtTime(690*h*k,t+d);q.connect(f);q.start(t);q.stop(t+d+.05)}suite(f,g,g0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1-.09*i,t+.04);g.gain.setValueAtTime(.8-.08*i,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);t+=d+.05+r()*.06}};
 const tic=()=>{const t=A.currentTime+.01,b=A.createBufferSource(),f=filtre("bandpass",520+80*r(),1.4),g=gain();b.buffer=N.bois??=bruit(.09,(d,s)=>{for(let i=0;i<d.length;i++)d[i]=(r()*2-1)*Math.min(1,i/s/.003)*Math.exp(-i/s*70)});suite(b,f,filtre("lowpass",900),g,N.piece);g.gain.value=.042;b.start(t);
  // Petite réponse du bois après la prise de dent.
  const retour=A.createBufferSource();retour.buffer=b.buffer;retour.playbackRate.value=.78;
  suite(retour,filtre("bandpass",340,2),gain(.021),N.piece);retour.start(t+.046)};
 // Un lien direct peut ouvrir l’atelier avant tout geste autorisant le son.
 const reprendre=()=>{if(voulu&&A?.state==="suspended")A.resume().catch(()=>{})};
 for(const evenement of ["click","touchend","keydown"])document.addEventListener(evenement,reprendre,true);
 const bouton=()=>$("#son").setAttribute("aria-pressed",voulu);
 return{get actif(){return voulu},niveau(){if(!A)return 0;const d=new Float32Array(N.an.fftSize);N.an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/d.length)},etat:()=>A?.state,
  basculer(x=!voulu){
   if(x&&!A)try{monter()}catch{A=N=null;x=false}
   voulu=x;if(A){if(x)A.resume().catch(()=>{});vers(N.tout,x?niveau:0,.25);if(!x)setTimeout(()=>{if(!voulu)A.suspend().catch(()=>{})},900)}bouton()
  },
  // Le retour au musée suspend le son sans modifier le choix du visiteur.
  ouvrir(){if(autorise&&!voulu)SON.basculer(true)},
  choisir(){autorise=!voulu;SON.basculer(autorise)},
  // l'ambiance baisse quand le narrateur parle
  baisser(x){const n=x?.32:.9;if(n===niveau)return;niveau=n;if(A&&voulu)vers(N.tout,n,.5)},
  dormir(x){if(!A||!voulu)return;x?A.suspend():A.resume()},
  // appelé à chaque image : position d'écoute, heure simulée, jour simulé
  suivre(cam,racine,J,jours){if(!voulu||!A||A.state!=="running")return;const t=A.currentTime;if(t-dernier>.1){dernier=t;const de=!!racine;if(de){racine.worldToLocal(v.copy(cam.position));w.copy(BAIE).sub(v);const d=w.length()/1000;w.copy(BAIE).applyMatrix4(racine.matrixWorld).sub(cam.position).normalize();const pan=w.dot(v.setFromMatrixColumn(cam.matrixWorld,0));vers(N.dehors,1.25/(1+(d/2.1)**2)+.12);N.ouv.frequency.setTargetAtTime(900+9000/(1+d*d*.45),t,.4);N.pan.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,pan*.8)),t,.3)}else vers(N.dehors,0);
    const ra=.5+.3*Math.sin(t*.21)+.2*Math.sin(t*.53+1);vers(N.vent,.009+.024*ra*ra,1.5);N.vf.frequency.setTargetAtTime(230+260*ra,t,.8);vers(N.siffle,.002*ra**4,1.5);N.sf.frequency.setTargetAtTime(640+420*ra,t,1);vers(N.nuit,.032*J.nuit,1.5);vers(N.feu,de?.048*(1-.5*J.jour):0,1);
    if(de&&t>prochV){vague();prochV=t+3.2+r()*3.6}if(de&&t>prochM){if(prochM&&J.nuit<.4)mouette();prochM=t+(prochM?14+r()*26:5)}}
   const j=Math.floor(jours);if(jourVu!==null&&j!==jourVu){if(t-(N.tt||0)>1.65&&Math.abs(j-jourVu)===1)tic();N.tt=t}jourVu=j}}})();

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

// Visite guidée. Chaque chapitre attend que sa version soit vraiment à l'écran ; texte et modèle changent ensemble.
let visite=null;
// Narration : un fichier par chapitre, chargé au moment de le dire. La voix attend la fin du fondu et laisse un silence avant la scène suivante.
const NARR=(()=>{let voulue=true,bloquee=false,joue=null;const AVANT=1.3,APRES=1.7,la=()=>window.LECTEUR??=new Audio,N=i=>X.narration?.[i],actif=()=>voulue&&!bloquee&&!!X.narration&&typeof Audio==="function"&&!!Audio.prototype.play;
 const taire=()=>{if(joue){joue=null;la().pause()}SON.baisser(false)};
 return{get actif(){return actif()},get joue(){return joue},taire,
  duree:i=>actif()?Math.max(CHAP[i].s,AVANT+N(i)[0]+APRES):CHAP[i].s,
  basculer(x=!actif()){voulue=x;bloquee=false;const v=visite;if(!x)taire();if(v?.i>=0){v.s=NARR.duree(v.i);if(x){v.tt=0;v.dit=false}else v.tt=Math.min(v.tt,v.s-.1)}puces()},
  // appelé à chaque image de la visite
  suivre(v){if(!actif()||v.dit||v.tt<AVANT)return;v.dit=true;const a=la(),j={i:v.i,fini:false};joue=j;a.onended=a.onerror=()=>{j.fini=true;if(joue===j)SON.baisser(false)};a.src=window.ANTI.base+"app/voix/"+X.code+"/"+v.i+".m4a";SON.baisser(true);Promise.resolve(a.play()).catch(e=>{if(joue!==j)return;j.fini=true;SON.baisser(false);if(e.name==="NotAllowedError"){bloquee=true;joue=null;v.s=NARR.duree(v.i);puces()}})},
  pause(x){if(!joue||joue.fini)return;if(x)la().pause();else la().play().catch(()=>{joue&&(joue.fini=true)});SON.baisser(!x)},
  enCours:v=>!!joue&&joue.i===v.i&&!joue.fini,
  phrase:v=>joue&&joue.i===v.i?(joue.fini||la().currentTime>=N(v.i)[1]-.15?1:0):0}})();
document.addEventListener("visibilitychange",()=>{if(visite&&!visite.pause)NARR.pause(document.hidden)});
const BOITE=()=>coins(new THREE.Box3(new THREE.Vector3(-97,-169,-29),new THREE.Vector3(97,149,67)));           // même boîte pour toutes : caméra identique d'une version à l'autre
// Un seul tour, toujours dans le même sens : chaque chapitre part exactement d'où finit le précédent, et la caméra ne revient jamais sur ses pas.
const LOIN={az:-.78,el:.3,m:2.6},FACE={az:-.5,el:.2,m:1.5},DOS={az:2.72,el:.14,m:1.25},CADRAN={az:6.12,el:.07,m:1.06},FACE2={az:6.6,el:.2,m:1.5},OUVERT={az:6.98,el:.24,m:1.08,e:1},FIN={az:7,el:.2,m:1.5};
// tenu : part du chapitre où la caméra ne bouge pas, pour comparer avec le plan précédent
const CHAP=[{v:"original",s:14,c:[LOIN,FACE],tenu:0},{v:"original",s:12,c:[FACE,FACE],tenu:1},{v:"r1",s:12,c:[FACE,DOS],tenu:.3},{v:"r2",s:11,c:[DOS,DOS],tenu:1,diff:1},{v:"r3",s:12,c:[DOS,CADRAN],tenu:0,diff:1},{v:"r4",s:11,c:[CADRAN,CADRAN],tenu:1,diff:1},{v:"r5",s:13,c:[CADRAN,FACE2],tenu:.4,diff:1},{v:"r5",s:13,c:[FACE2,OUVERT],tenu:0,vue:"eclatee",e:[0,1.35]},{v:"r5",s:9,c:[OUVERT,FIN],tenu:0,vue:"eclatee",e:[1.35,0]}];
// rien ne bouge pendant le fondu d'entrée, ni juste avant le suivant
const FONDU=1.5,trajet=v=>{const c=CHAP[v.i];return c.tenu>=1?0:lisse(Math.max(c.tenu,FONDU/v.s),.95,Math.min(1,v.tt/v.s))};
// fenêtre basse : moins de marge autour de la machine, pour qu'elle reste lisible
const pose=p=>({...cadrage(p.az,p.el,p.e?enveloppe(1.35):BOITE(),Math.max(Math.min(p.m,1.06),p.m*Math.min(1,LIBRE.h/480)))});
function recadrerVisite(){const v=visite;if(v?.poses){v.poses=CHAP[v.i].c.map(pose);if(v.pause){const[a,b]=v.poses,s=calme?1:trajet(v),q={};for(const k in C)q[k]=a[k]+(b[k]-a[k])*s;Object.assign(C,q);Object.assign(cible,q)}sale=true}}
function debutVisite(i=0){if(visite)return;const neuf=!vueC;visite={i:-1,tt:0,etat:"charge",pause:false,lent:visiteLente,jeton:0,poses:null,dec:null,garde:neuf?null:{a:ACT[0]?.cle||DEFAUT,b:ACT[1]?.cle||"",vueC,choix:{...choix},suivi,histo,diff,ecartC,cible:{...cible},lumiere,deco:!!deco,marche,logV,t}};
 tiroir(null);choisi=null;fiche();document.body.classList.add("visite");$("#film").hidden=false;lumiere="nuit";logV=Math.log10(8/AN);suivi=null;histo=false;choix={};if(!neuf&&!deco&&!sobre)entrer(true);filtrer(false);pauser(true);textesFilm();return chapitre(i)}
let visiteLente=false;
async function chapitre(i){const v=visite;if(!v)return;if(i>=CHAP.length)return finVisite();i=Math.max(0,i);const j=++v.jeton,c=CHAP[i];v.vise=i;v.etat="charge";NARR.taire();puces();figer();
 try{const ok=await montrer(c.v);if(!ok||visite!==v||j!==v.jeton)return}catch{if(visite===v&&j===v.jeton){fondre();v.etat="erreur";etat(ui("echec",{v:nomV(c.v)}),()=>chapitre(i))}return}
 const avant_={...C};v.i=i;v.tt=0;v.dit=false;v.s=NARR.duree(i);v.etat="joue";vueC=c.vue||"complete";choix={};diff=!!c.diff;ecartC=0;textesFilm();taille();peindre();v.poses=c.c.map(pose);const p0=v.poses[calme?1:0],dec={};avant_.az-=Math.round((avant_.az-p0.az)/TAU)*TAU;for(const k in C)dec[k]=avant_[k]-p0[k];v.dec=!calme&&v.vu&&Math.abs(dec.az)<.06&&Math.abs(dec.d)<p0.d*.06?dec:null;v.vu=true;avancerVisite(0);puces();fondre();for(const q of["#film-titre","#film-modele","#film-dit"])paraitre($(q));prechauffer(CHAP[i+1]?.v)}
// la version suivante est seulement mise en cache réseau : jamais plus d'une version en mémoire graphique pendant la visite
function prechauffer(v){if(!v||MACH.has(v)||leger||navigator.connection?.saveData||(navigator.deviceMemory||8)<4||document.querySelector(`link[data-v="${v}"]`))return;const l=document.createElement("link");l.rel="prefetch";l.as="script";l.href=window.ANTI.base+"modeles/"+v+".js";l.dataset.v=v;document.head.append(l)}
function avancerVisite(dt){const v=visite;if(!v||v.etat!=="joue"||v.pause)return;const c=CHAP[v.i],n=X.film[v.i][1].length;v.tt+=dt*(v.lent?.6:1);NARR.suivre(v);const parle=NARR.enCours(v),u=calme?1:Math.min(1,v.tt/v.s),s=calme?1:trajet(v),[a,b]=v.poses;
 if(v.dec){const k=Math.exp(-dt*3);let r=0;for(const q in v.dec){v.dec[q]*=k;r=Math.max(r,Math.abs(v.dec[q]))}if(r<.001)v.dec=null}
 for(const k in C)C[k]=cible[k]=a[k]+(b[k]-a[k])*s+(v.dec?.[k]||0);ecart=ecartC=c.e?c.e[0]+(c.e[1]-c.e[0])*lisse(Math.max(.05,FONDU/v.s),.85,u):0;const q=calme?-1:NARR.actif?Math.min(n-1,NARR.phrase(v)):Math.min(n-1,Math.floor(u*n));if(q!==v.q)dire(q);$("#film").style.setProperty("--u",u);sale=true;if(u>=1&&!calme&&!parle)chapitre(v.i+1)}
const paraitre=e=>e.animate([{opacity:0},{opacity:1}],{duration:calme?0:700,easing:"ease-out"});
function dire(q){visite.q=q;const L=X.film[visite.i][1],e=$("#film-dit"),s=q<0?L.join(" "):L[q];if(e.textContent!==s){e.textContent=s;paraitre(e)}}
function textesFilm(){const v=visite;if(!v)return;if(v.i>=0){$("#film-titre").textContent=X.film[v.i][0];$("#film-modele").textContent=ui("film_modele",{v:nomV(CHAP[v.i].v)});dire(calme?-1:v.q>=0?Math.min(v.q,X.film[v.i][1].length-1):0)}puces()}
function puces(){const v=visite;if(!v)return;const o=$("#film-puces");if(o.children.length!==CHAP.length)o.replaceChildren(...CHAP.map((_,i)=>{const b=document.createElement("button");b.type="button";b.onclick=()=>chapitre(i);const l=document.createElement("li");l.append(b);return l}));
 [...o.children].forEach(({firstChild:b},i)=>{b.setAttribute("aria-label",ui("chapitre",{i:i+1,n:CHAP.length})+" : "+X.film[i][0]);b.title=X.film[i][0];i===v.i?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current");b.classList.toggle("fait",i<v.i);b.classList.toggle("attend",v.etat==="charge"&&i===v.vise)});
 $("#film-pause").textContent=ui(v.pause?"lecture":"pause");$("#film-pause").hidden=calme;$("#film-lent").hidden=calme;$("#film-voix").hidden=!X.narration;$("#film-voix").setAttribute("aria-pressed",NARR.actif);$("#film-lent").setAttribute("aria-pressed",v.lent);$("#film-prec").disabled=v.vise<=0}
function pauseVisite(){const v=visite;if(!v||v.etat!=="joue")return;v.pause=!v.pause;NARR.pause(v.pause);pauser(!v.pause);if(!v.pause&&v.poses){const[a,b]=v.poses,s=trajet(v);v.dec={};for(const k in C)v.dec[k]=C[k]-(a[k]+(b[k]-a[k])*s)}puces()}
// Sortie : tout ce que la personne avait réglé revient. Une promesse en route ne peut plus rien ajouter (demande et voulus ont changé).
async function finVisite(){const v=visite;if(!v)return;figer();NARR.taire();visite=null;v.jeton++;demande++;voulus=new Set;document.body.classList.remove("visite");$("#film").hidden=true;const g=v.garde;
 lumiere=g?g.lumiere:calme?"nuit":"cycle";logV=g?g.logV:LOG_DEFAUT;diff=g?g.diff:false;histo=g?g.histo:false;suivi=g?g.suivi:null;choix=g?g.choix:{};vueC=g?g.vueC:"complete";ecartC=g?g.ecartC:0;ecart=calme?ecartC:ecart;if(g)placerTemps(g.t);pauser(g?g.marche:true);reglages();etat("");
 if(ACT[0]){if(g&&!g.deco)entrer(false);taille();peindre();viser()}
 await demander(g?g.a:DEFAUT,g?g.b:"");if(visite)return;viser(true);if(g){Object.assign(cible,g.cible);Object.assign(C,cible)}fondre();document.dispatchEvent(new Event("fin-visite"))}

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

// Liaison des commandes, changement de langue sans recharger de modèle, ouverture et fermeture de l'atelier.
let onglet=null;
function tiroir(o){if(o)filtrer(false);onglet=o===onglet?null:o;const ti=$("#tiroir");ti.hidden=!onglet;document.querySelectorAll("[data-o]").forEach(b=>b.setAttribute("aria-expanded",b.dataset.o===onglet));document.querySelectorAll("#tiroir section").forEach(s=>s.hidden=s.id!=="p-"+onglet);document.body.classList.toggle("tiroir-ouvert",!!onglet);if(onglet)deplier(false);Cosmos.panneau();if(ACT[0]&&!visite){ajuster();if(onglet==="cadrans"){avec(ACT[0]);lire(t)}}}
function reglages(){$("#vit").value=logV;$("#tps").value=t;$("#ecl").value=ecartC;document.querySelectorAll("[name=lum]").forEach(r=>r.checked=r.value===lumiere);horloge()}
function construireListes(){for(const s of["#va","#vb"]){const e=$(s),v=e.value;e.replaceChildren(...(s==="#vb"?[new Option(ui("aucune"),"")]:[]),...ORDRE.map(c=>new Option(nomV(c),c)));e.value=v||(s==="#va"?DEFAUT:"")}
 $("#vues").replaceChildren(...GROUPES.map(g=>{const l=document.createElement("label"),i=document.createElement("input"),s=document.createElement("span"),n=document.createElement("small");i.type="checkbox";i.id="g-"+g;i.onchange=()=>{choix[g]=i.checked;peindre()};s.textContent=X.groupes[g];l.append(i,s,n);return l}));
 $("#vue-s").replaceChildren(...Object.keys(CACHE).map(v=>new Option(ui(v),v)));$("#vue-s").value=vueC||"complete";
 $("#f-pieces").replaceChildren(...GROUPES.map(g=>{const b=document.createElement("button");b.type="button";b.dataset.f="g-"+g;b.textContent=X.groupes[g];return b}));
 $("#ind").replaceChildren(...X.indicateurs.map(([n],k)=>{const b=document.createElement("button");b.type="button";b.dataset.k=k;const r=ACT[0]&&Object.values(ACT[0].D.ind)[k].roues.length;b.innerHTML=`${n}<small>${r?ui("roues",{n:r}):""}</small>`;b.onclick=()=>suivre(k);return b}))}
// textes de la page remplacés ; scène, caméra, temps et choix intacts
// filtre : accès rapide aux cases des panneaux. Chaque puce actionne la vraie case, il n'y a donc qu'un seul état
let avantFiltre=null;      // cadrage rendu à la fermeture
function filtrer(x){const f=$("#filtres"),b=$("#filtre");if(f.hidden===!x)return;f.hidden=!x;b.setAttribute("aria-expanded",x);if(x){if(onglet)tiroir(null);deplier(false);majFiltre();f.scrollTop=0;f.querySelector("button:not(:disabled)").focus({preventScroll:true})}else if(f.contains(document.activeElement)||document.activeElement===document.body)b.focus({preventScroll:true});ajuster()}
// petit écran : la barre ne montre que l'essentiel, le reste se déplie
function deplier(x){const b=$("#barre");if(b.classList.contains("deplie")===x)return;if(x){filtrer(false);if(onglet)tiroir(null)}b.classList.toggle("deplie",x);$("#plus").setAttribute("aria-expanded",x);ajuster()}
// la machine reste entière à côté du panneau ouvert, sauf si la personne regarde un détail de près
function ajuster(){if(!ACT[0]||visite)return;taille();const k=({d,x,y,z,f})=>({d,x,y,z,f});if(!$("#filtres").hidden||COMPACT.matches&&(onglet||$("#barre").classList.contains("deplie"))){const n=k(cadrage(cible.az,cible.el,enveloppe(ecartC),1.1));if(!avantFiltre&&cible.d<n.d*.5)return;avantFiltre??=k(cible);Object.assign(cible,n)}else if(avantFiltre){Object.assign(cible,avantFiltre);avantFiltre=null}if(calme)Object.assign(C,cible);sale=true}
function majFiltre(){document.querySelectorAll("[data-f]").forEach(b=>{const i=document.getElementById(b.dataset.f);b.setAttribute("aria-pressed",i.checked);b.disabled=i.disabled});$("#filtre").classList.toggle("actif",Object.keys(choix).length>0);$("#f-defaut").disabled=!Object.keys(choix).length}
function retraduire(){lireTextes();Cosmos.traduire();for(const b of gestes.children)b.title=ui(b.dataset.ta);document.querySelectorAll("#atelier [data-t]").forEach(e=>e.textContent=ui(e.dataset.t));document.querySelectorAll("#atelier [data-ta]").forEach(e=>e.setAttribute("aria-label",ui(e.dataset.ta)));el.setAttribute("aria-label",ui("scene"));construireListes();selecteurs();for(const m of MACH.values())for(const[e]of m.TG)e.textContent=X.astres[e.dataset.a];pauser(marche);if(ACT[0]){avec(ACT[0]);resumer();fiche();detail();peindre();horloge();if(onglet==="cadrans")lire(t)}if(visite?.i>=0){NARR.taire();visite.dit=false;visite.tt=0;visite.s=NARR.duree(visite.i)}textesFilm();etat("");sale=true}
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>vue(b.dataset.v));document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{tiroir(b.dataset.o);if(onglet)$("#tiroir-fermer").focus({preventScroll:true})});
$("#filtre").onclick=()=>filtrer($("#filtres").hidden);$("#filtres").onclick=e=>{const b=e.target.closest("[data-f]");if(b)document.getElementById(b.dataset.f).click();else if(e.target.id==="f-defaut"){choix={};peindre();$("#f-pieces button:not(:disabled)")?.focus()}majFiltre()};document.addEventListener("change",()=>majFiltre());$("#plus").onclick=()=>deplier(!$("#barre").classList.contains("deplie"));$("#vue-s").onchange=e=>vue(e.target.value);
$("#tiroir-fermer").onclick=()=>{const b=$(`[data-o="${onglet}"]`);tiroir(null);(COMPACT.matches?$("#plus"):b)?.focus()};
$("#marche").onclick=()=>{Cosmos.effacer();pauser(!marche)};$("#vit").oninput=e=>{const v=+e.target.value;logV=Math.abs(v-LOGMIN)<.03?LOGMIN:Math.max(v,LOGLENT);horloge();sale=true};$("#tps").oninput=e=>{Cosmos.effacer();placerTemps(+e.target.value);glisse=.35;sale=true};$("#ecl").oninput=e=>{ecartC=+e.target.value;sale=true};$("#ecl").onchange=()=>viser();
$("#reinit").onclick=reinitialiser;$("#certitude").onclick=()=>{histo=!histo;if(histo)diff=false;peindre()};$("#changements").onclick=()=>{diff=!diff;if(diff){histo=false;if(suivi!==null){suivi=null;detail()}}peindre()};
$("#antique").onchange=e=>{regle=true;sobre=!e.target.checked;entrer(e.target.checked)};document.querySelectorAll("[name=qual]").forEach(r=>r.onchange=()=>profiler(r.value));for(const i of["#replique","#cotes","#noms"])$(i).onchange=()=>sale=true;document.querySelectorAll("[name=lum]").forEach(r=>r.onchange=()=>{lumiere=r.value;horloge();sale=true});
$("#fiche-fermer").onclick=()=>choisir(null);$("#va").onchange=$("#vb").onchange=()=>demander($("#va").value,$("#vb").value).then(()=>{if(ACT.length>1)viser()});
$("#son").onclick=()=>SON.choisir();$("#lancer").onclick=()=>location.hash="visite";$("#film-pause").onclick=pauseVisite;$("#film-voix").onclick=()=>NARR.basculer();$("#film-prec").onclick=()=>chapitre((visite?.vise??1)-1);$("#film-suiv").onclick=()=>chapitre((visite?.vise??0)+1);$("#film-fin").onclick=()=>finVisite();$("#film-lent").onclick=()=>{visiteLente=visite.lent=!visite.lent;puces()};
document.addEventListener("keydown",e=>{if(!actif||e.key!=="Escape")return;if(visite)finVisite();else if(!$("#filtres").hidden)filtrer(false);else if(onglet)$("#tiroir-fermer").click();else if($("#barre").classList.contains("deplie")){deplier(false);$("#plus").focus()}else if(choisi)choisir(null)});
if(logiciel()){sobre=true;econome=SURFACE.simple=true}leger=sobre||poche||(navigator.deviceMemory||8)<4||(navigator.hardwareConcurrency||8)<4;      // pas de carte graphique : mode léger d'office
if(calme)lumiere="nuit";
$("#vit").min=LOGLENT;$("#vit").max=.7;$("#ecl").max=ECART_MAX;
// appelée par la page du musée : mode "explorer" ou "visite", version facultative
async function ouvrirAtelier(mode,v){if(!actif){actif=true;SON.ouvrir();avant=0;charge=performance.now();boucleId=requestAnimationFrame(boucle)}taille();if(mode==="visite")return debutVisite();if(visite)await finVisite();if(!ACT.length||v&&ACT[0].cle!==v)await demander(v||DEFAUT,"")}
function fermerAtelier(){gestes.hidden=placeAssise.hidden=true;manivTour=0;NARR.taire();if(onglet==="cosmos")tiroir(null);if(visite){const v=visite;visite=null;v.jeton++;document.body.classList.remove("visite");$("#film").hidden=true;const g=v.garde;lumiere=g?.lumiere??(calme?"nuit":"cycle");logV=g?.logV??LOG_DEFAUT;diff=false;choix=g?.choix||{};vueC=vueC&&"complete";ecart=ecartC=0;reglages()}demande++;voulus=new Set(ACT.map(m=>m.cle));etat("");actif=false;SON.basculer(false);cancelAnimationFrame(boucleId)}
retraduire();reglages();
window.ATELIER={ouvrir:ouvrirAtelier,fermer:fermerAtelier,retraduire};
// accès pour les essais automatiques
window.essai={NARR,R,MACH,get statRendu(){return statRendu},get decor(){return ant},cam:()=>cam,C,cible,CHAP,entrer,montrer,demander,vue,suivre,choisir,pos,avec,ecartLois,local,poser,enveloppe,debutVisite,finVisite,chapitre,pauseVisite,avancerVisite,reinitialiser,pauser,nomPiece,phase,elongation,get lune(){return lune},ciel,cielDe,avancerTemps,boucle,viser,tiroir,get visite(){return visite},get ACT(){return ACT},get choix(){return choix},get t(){return t},set t(x){placerTemps(x);sale=true},get ecart(){return ecart},set ecart(x){ecart=ecartC=x;sale=true},get marche(){return marche},get logV(){return logV},set logV(x){logV=x},get lumiere(){return lumiere},set lumiere(x){lumiere=x;sale=true},get moyenne(){return moyenne},set glisse(x){glisse=x},get vueC(){return vueC},get balade(){return balade},get manivTour(){return manivTour},get suivi(){return suivi},get LIBRE(){return LIBRE},get X(){return X},get demande(){return demande},montre};
