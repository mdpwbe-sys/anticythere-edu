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
