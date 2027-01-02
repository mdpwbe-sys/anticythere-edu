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
