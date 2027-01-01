/* Anticythère Edu, ATSETOP, CC BY 4.0. Moteur et lois de mouvement d'après taciclei (MIT). Voir LICENCES. */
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

// Dehors, derrière la baie : une calanque imaginaire, à sa vraie taille et à sa vraie distance (en mètres, la mer 38 m sous l'établi).
// L'horizon est donc toujours à hauteur d'œil. Rien n'est téléchargé. Le décor ne représente aucun lieu réel.
function exterieur(racine,leger,uni){
 const T=THREE,MER=-38,G=new T.Group;racine.add(G);G.scale.setScalar(1000);
 // bruit de valeur répétable
 const ha=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},br=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=ha(i,j),b=ha(i+1,j),c=ha(i,j+1),d=ha(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v},fb=(x,y,n)=>{let s=0,a=.5;while(n--){s+=a*br(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
 // s : mètres à l'intérieur des terres (négatif en mer) ; H : altitude du plateau au-dessus de la mer
 let sansPitons=false;const ILOTS=[[-34,-300,13,26],[-52,-322,9,17],[58,-395,15,33],[112,-610,19,38],[-62,-742,160,60],[-330,-1380,300,96],[520,-2500,520,150],[-900,-3300,820,210],[1500,-3800,700,170]];
 const TX=-22,TZ=-738,TR=.62,TY=MER+60,ct=Math.cos(TR),st=Math.sin(TR),esp=(x,z)=>{const a=x-TX,b=z-TZ,u=Math.abs(a*ct-b*st)-17,v=Math.abs(a*st+b*ct-4)-34,q=Math.hypot(Math.max(u,0),Math.max(v,0));return Math.min(1,Math.max(0,1-q/24))};
 const terre=(x,z)=>{const d=-z,w=(1-esp(x,z))*(26*(fb(x/46,z/46,3)-.45)+9*(br(x/11,z/11)-.5)),f=Math.pow(1-Math.abs(2*br(x/38+5,z/38)-1),5)*17;
  let s=z+15,H=34.6+1.2*br(x/9,z/9);const pr=(k,h)=>{if(k>s){s=k;H=h}};
  const g=Math.min(-x-58-.11*d-20*Math.sin(d/85+1),z+455+.5*Math.min(0,x+90))+w-f,r=Math.min(x-54-.085*d-22*Math.sin(d/105+2.6),z+640-.4*Math.max(0,x-160))+w-f,pl=(h,k)=>h+17*fb(x/120,z/120,3)+k*Math.min(190,Math.max(0,s))**.9;
  pr(g,0);if(s===g)H=pl(40,.24);pr(r,0);if(s===r)H=pl(30,.17);
  for(const[a,b,R,h]of ILOTS){if(sansPitons&&R<100)continue;const e=R>100?R*.42:R,q=Math.hypot((x-a)/R,(z-b)/e);if(q<1.6){const k=(1-q)*e*(R>100?1:1.25)+(R>100?w*2.2:w*.16);pr(k,R>100?h*(.35+.65*Math.min(1,Math.max(0,k)/(e*.7)))*(.75+.5*fb(x/170,z/170,3)):h*(.8+.3*br(x/6,z/6)))}}return[s,H]};
 const haut=(x,z)=>{const[s,H]=terre(x,z),k=Math.min(1,Math.max(0,(s+2)/15)),p=k*k*(3-2*k),m=p+.045*Math.sin(p*19+4*br(x/24,z/24))*Math.sin(p*Math.PI);const y=-7+(H+7)*m+(p>.9?1.6*(fb(x/7,z/7,2)-.4):0);let e=esp(x,z);e*=e*(3-2*e);return s>1?y+(60+.5*(br(x/3,z/3)-.5)*(1-e)-y)*e*Math.min(1,(s-1)/5):y};
 // relief : grille en éventail, serrée près de la fenêtre
 sansPitons=true;const NA=leger?230:440,A0=1.36,RD=[4];while(RD.at(-1)<4700){const d=RD.at(-1);RD.push(d+(d>645&&d<850?(leger?7:3.8):d*(leger?.034:d>60&&d<645?.0145:.03)))}const ND=RD.length-1,pos=new Float32Array((NA+1)*(ND+1)*3),idx=[];
 for(let i=0,n=0;i<=ND;i++){const d=RD[i];for(let j=0;j<=NA;j++){const a=-A0+2*A0*j/NA,x=d*Math.sin(a),z=-2-d*Math.cos(a);pos[n++]=x;pos[n++]=MER+haut(x,z);pos[n++]=z}}
 const Y=k=>pos[k*3+1]-MER;for(let i=0;i<ND;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+1,c=a+NA+1,d=c+1;if(Math.max(Y(a),Y(b),Y(c),Y(d))>-1.5)idx.push(a,b,c,b,d,c)}
 const rel=new T.BufferGeometry;rel.setAttribute("position",new T.BufferAttribute(pos,3));rel.setIndex(idx);rel.computeVertexNormals();
 sansPitons=false;
 // distance à la côte, pour l'écume et l'eau claire
 const NC=leger?200:320,co=new Uint8Array(NC*NC);for(let j=0;j<NC;j++)for(let i=0;i<NC;i++)co[j*NC+i]=Math.max(0,Math.min(255,128+3*terre(-450+900*(i+.5)/NC,-1080+1110*(j+.5)/NC)[0]));
 const cote=new T.DataTexture(co,NC,NC,T.RedFormat);cote.minFilter=cote.magFilter=T.LinearFilter;cote.unpackAlignment=1;cote.needsUpdate=true;

 // calcaire fracturé, répétable : facettes à trois échelles et fissures. rouge-vert : pente, bleu : creux, alpha : teinte
 const NT=leger?256:384,hr=new Float32Array(NT*NT),te=new Float32Array(NT*NT);for(const[n,a,fi]of[[6,1,.05],[14,.5,.07],[33,.24,.05]]){const c=[];for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0,q=k=>ha(x+k*57+n*311,y+k*91);c.push([q(1),q(2),(q(3)-.5)*1.5,(q(4)-.5)*.9,q(5),q(6)])}
  for(let j=0;j<NT;j++){for(let i=0;i<NT;i++){const X=i/NT*TAU,Y_=j/NT*TAU,u=((i/NT+.030*Math.sin(2*Y_+1.3*Math.sin(X))+.014*Math.sin(5*Y_+2*X)+.007*Math.sin(11*Y_-3*X)+1)%1)*n,v=((j/NT+.026*Math.sin(3*X+Math.sin(2*Y_))+.012*Math.sin(7*X-Y_)+.006*Math.sin(13*X+4*Y_)+1)%1)*n,I=Math.min(n-1,u|0),J=Math.min(n-1,v|0);let a1=9,a2=9,b=null,bx=0,by=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const k=c[(J+y+n)%n*n+(I+x+n)%n],dx=I+x+k[0]-u,dy=(J+y+k[1]-v),d=dx*dx*1.9+dy*dy*.42;if(d<a1){a2=a1;a1=d;b=k;bx=dx;by=dy}else if(d<a2)a2=d}const f=Math.sqrt(a2)-Math.sqrt(a1),o=j*NT+i;hr[o]+=a*(bx*b[2]+by*b[3]+.55*b[4]-fi*2*Math.max(0,1-f/.13));te[o]+=a*b[5]}}}
 const ro=new Uint8Array(NT*NT*4),bo8=x=>Math.max(0,Math.min(255,x));for(let j=0;j<NT;j++)for(let i=0;i<NT;i++){const o=j*NT+i,g=.13*(ha(i,j)-.5);ro.set([bo8(128+(hr[o]-hr[j*NT+(i+1)%NT]+g*.35)*NT*1.35),bo8(128+(hr[o]-hr[(j+1)%NT*NT+i]+g*.35)*NT*1.35),bo8(128+120*(hr[o]-.35)+g*90),bo8(te[o]/1.59*255+g*120)],o*4)}
 const roche=new T.DataTexture(ro,NT,NT,T.RGBAFormat);roche.wrapS=roche.wrapT=T.RepeatWrapping;roche.minFilter=T.LinearMipmapLinearFilter;roche.magFilter=T.LinearFilter;roche.generateMipmaps=true;roche.anisotropy=8;roche.needsUpdate=true;
 const U={...uni,roche:{value:roche},L:{value:new T.Vector3(0,1,0)},lc:{value:new T.Color},feu:{value:new T.Vector3},nef:{value:new T.Vector4(0,0,1,0)},la:{value:new T.Color},cote:{value:cote}};
 // profondeur à l'infini : même échelle que la pièce, sans plan de coupe lointain
 const VS=`varying vec3 P,O,N,C;void loin(vec3 p){vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float n=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);gl_Position.z=gl_Position.w-2.*n;P=p;O=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;}`;
 const FS=`varying vec3 P,O,N,C;uniform float t,p0,el;uniform vec4 j;uniform vec3 L,lc,la,feu;uniform sampler2D cote;const float mer=1.45,KC=4.4;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float b3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+1.),f.x),f.y),f.z);}
 vec3 lueur(vec3 n){vec3 v=feu-P;float d=length(v);return vec3(1.5,.62,.18)*(j.z+.35*j.y)*(.85+.1*sin(t*9.)+.08*sin(t*14.3))*(.35+.65*max(0.,dot(n,v/d)))*26./(14.+d*d*.16);}
 float nua(vec2 p){return .5*b(p)+.25*b(p*2.1+7.)+.14*b(p*4.3+2.)+.08*b(p*8.7+5.);}
 // voûte sans astres
 vec3 voute(vec3 d){float y=max(d.y,0.)/max(-d.z,.05),y1=smoothstep(0.,1.75,y*KC);vec3 nuit=mix(vec3(.05,.10,.17),vec3(.006,.012,.035),y1),jour=mix(vec3(.50,.64,.74),vec3(.12,.30,.56),y1),crep=mix(vec3(1.1,.44,.12),vec3(.20,.13,.30),smoothstep(0.,.8,y1));return nuit*(1.-j.x)*(1.-.6*j.y)+jour*j.x*(1.-.55*j.y)+crep*j.y*.8;}
 vec2 soleil(){float a=(p0-.25)*6.2832;return vec2(-1.5*cos(a),-.12+2.1*sin(a))/KC;}vec2 lune(){float a=(p0-.25-el)*6.2832;return vec2(-1.5*cos(a),-.12+.56*sin(a))/KC;}
 vec3 brume(vec3 c,float m,float k){vec3 d=normalize(P-O);d.y=.01;return mix(c,voute(d),1.-exp(-m/k));}
 `;
 const mat=(vs,fs,o)=>new T.ShaderMaterial({uniforms:U,fog:false,vertexShader:VS+vs,fragmentShader:FS+fs,...o}),maille=(g,m,o)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;q.userData.dehors=true;G.add(q);return q};
 // lueur du feu de l'autel, la nuit
 // ciel
 const gc=new T.SphereGeometry(6000,48,32);
 maille(gc,mat("void main(){vec3 o=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;loin(position+o);gl_Position.z=gl_Position.w*.999999;}",`
 // mers lunaires à leur place réelle, telles qu'on les voit à l'œil nu (centre x, y ; demi-axes), et cratères à rayons
 float tache(vec2 p,vec4 m){vec2 q=(p-m.xy)/m.zw;return exp(-dot(q,q)*1.05);}
 float mers(vec2 p){vec2 p0=p;p+=.15*(vec2(nua(p*3.1+3.),nua(p*3.1+11.))-.48)+.09*(vec2(nua(p*8.),nua(p*8.+5.))-.48);float m=tache(p,vec4(-.25,.50,.31,.27));m+=(tache(p,vec4(.25,.45,.19,.17)));m+=(tache(p,vec4(.42,.15,.25,.20)));m+=(tache(p,vec4(.77,.30,.09,.13)));m+=(tache(p,vec4(.71,-.08,.12,.20)));m+=(tache(p,vec4(.53,-.27,.11,.10)));m+=(.9*tache(p,vec4(-.64,.20,.26,.46)));m+=(tache(p,vec4(-.60,-.42,.12,.12)));m+=(.85*tache(p,vec4(-.24,-.34,.26,.18)));return smoothstep(.30,.82,m+(.6*tache(p,vec4(.0,.85,.50,.07)))+.55*(nua(p0*6.+2.)-.5)+.35*(nua(p0*17.)-.5));}
 float rayons(vec2 p,vec2 c,float R,float n){vec2 q=p-c;float l=length(q),a=atan(q.y,q.x);return exp(-l/(R*.22))*.9+smoothstep(.55,.95,b(vec2(a*n,3.+c.x*9.)))*smoothstep(R,0.,l)*.75;}
 // cratères : pente (xy) et fond (z)
 vec3 crateres(vec2 p,float n,float s){vec2 g=floor(p*n),f=fract(p*n);vec3 o=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=vec2(x,y),c=g+k+s;float t_=h(c+4.);if(t_<.45)continue;vec2 q=f-k-vec2(h(c),h(c+9.))*.8-.1;float R=.16+.30*t_*t_,l=length(q)/R;if(l<1.5){float pe=l<1.?l*1.2:-(1.5-l)*1.6;o+=vec3(-q/max(length(q),1e-3)*pe,l<.8?-.5:.35)*(1.-smoothstep(1.2,1.5,l));}}return o;}
 void main(){vec3 d=normalize(P-O);float pz=max(-d.z,.05);vec2 q=d.xy/pz,p=vec2(3.,mer)+KC*q;vec3 c=voute(d);
 if(d.y>0.){float cl=smoothstep(.44,.80,nua(vec2(atan(d.x,pz)*3.+t*.0025,log(d.y/pz+.05)*2.6+3.)))*smoothstep(0.,.05,d.y);
 vec2 g=floor(p*38.),f=fract(p*38.)-.5;float s=h(g);vec2 o=vec2(h(g+3.),h(g+7.))*.6-.3;c+=j.z*(1.-.8*cl)*step(.955,s)*smoothstep(.13,.0,length(f-o))*(.5+.5*sin(t*(1.+3.*s)+s*90.))*vec3(.9,.95,1.)*1.1;
 // la Lune suit le Soleil avec le retard de son élongation el (0 nouvelle, .5 pleine) : même course, côté éclairé tourné vers lui
 float eps=el*6.2832,am=(p0-.25-el)*6.2832;vec2 M=KC*(q-lune());float dl=length(M),pl=.5-.5*cos(eps),lu=j.w*mix(.3,1.,j.z);vec2 w=M/.125,u=normalize(vec2(1.5*sin(am),.56*cos(am))+1e-4);float r2=dot(w,w);if(r2<1.){float z=sqrt(1.-r2);c=mix(c,voute(d),smoothstep(1.,.97,r2)*j.z);vec2 pl2=w/(.45+.55*z);vec3 k1=crateres(pl2,4.2,0.),k2=crateres(pl2,9.5,31.),k3=crateres(pl2,21.,77.);float ma=mers(w);
  vec3 so3=vec3(u*sin(eps),-cos(eps)),nm=vec3(w,z);float gr=mix(1.,.35,ma);nm.xy+=gr*(k1.xy*.20+k2.xy*.22+k3.xy*.18)+.12*(vec2(nua(w*14.),nua(w*14.+7.))-.45);nm=normalize(nm);float mu=dot(nm,so3),m0=dot(vec3(w,z),so3),ec=smoothstep(-.03,.10,m0)*clamp(1.55*max(mu,0.)/(max(mu,0.)+.55*z+.12),0.,1.25);
  float ra=rayons(w,vec2(-.12,-.68),1.05,3.4)+.7*rayons(w,vec2(-.33,.16),.34,3.)+.5*rayons(w,vec2(-.60,.14),.24,3.)+.7*rayons(w,vec2(-.67,.40),.15,2.);
  vec3 alb=mix(vec3(.66,.63,.56),vec3(.20,.205,.215),ma*.92)*(.66+.70*nua(w*7.+4.))*(.86+.28*nua(w*23.))*(1.+gr*(.22*k1.z+.26*k2.z+.22*k3.z));alb=mix(alb,vec3(.98,.96,.88),clamp(ra,0.,1.)*.62);
  c+=lu*smoothstep(1.,.93,r2)*alb*(ec*vec3(1.06,1.03,.94)+vec3(.016,.021,.030)*(1.-pl));}c+=lu*j.z*pl*vec3(.055,.072,.10)*(exp(-dl*2.2)+.9*exp(-dl*9.))*smoothstep(.7,1.15,r2);
 vec2 Z=soleil();float e=KC*length(q-Z),so=j.w*(1.-j.z);vec3 hal=so*mix(vec3(.9,.38,.1),vec3(.35,.33,.28),j.x)*exp(-e*1.9);// Soleil : bord assombri, granulation et taches visibles quand il est bas ; couronne et rayons
 vec2 zs=KC*(q-Z)/.145;float rs=dot(zs,zs),an=atan(zs.y,zs.x);float ray=pow(.5+.5*b(vec2(an*5.+20.,t*.12)),3.)*.6+pow(abs(cos(an*3.+.4)),26.)*.7+pow(abs(cos(an*4.+1.1)),60.)*.5;c+=hal+so*(exp(-max(e-.14,0.)*13.)*mix(vec3(.80,.72,.55),vec3(1.1,.42,.12),j.y)*.75+ray*exp(-max(e-.13,0.)*4.2)*mix(vec3(.34,.31,.24),vec3(.55,.20,.05),j.y));
 if(rs<1.){float mu=sqrt(1.-rs),gr=.90+.20*nua(zs*9.+t*.05);gr*=1.-.55*smoothstep(.09,.03,length(zs-vec2(.32,.20)))-.45*smoothstep(.06,.02,length(zs-vec2(.43,.14)))-.4*smoothstep(.05,.02,length(zs+vec2(.35,.28)));c=mix(c,mix(mix(vec3(2.1,1.5,.75),vec3(2.9,2.6,2.0),mu),mix(vec3(1.0,.20,.03),vec3(1.75,.82,.24),pow(mu,.7)),smoothstep(.15,.8,j.y))*gr,min(1.,so)*smoothstep(1.,.90,rs));}
 c=mix(c,j.x*(1.-.5*j.y)*vec3(.92,.94,.95)+j.y*vec3(.95,.42,.30)*(.5+.6*exp(-e*.8))+j.z*vec3(.035,.05,.08)+hal*.6,cl*mix(.62,.5,j.z));}gl_FragColor=vec4(c,1.);}`,{side:T.BackSide}),4);
 // reflet d'objectif : seulement quand le Soleil est vraiment en vue (par la baie, et pas derrière la machine)
 {const u={...U,vis:{value:0},ec:{value:new T.Vector2},asp:{value:1}},ff=new T.ShaderMaterial({uniforms:u,fog:false,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`varying vec2 v;uniform float vis,asp,t;uniform vec2 ec;uniform vec4 j;
  float rond(vec2 p,vec2 c,float r,float f){return smoothstep(r,r*(1.-f),length(p-c));}
  void main(){vec2 k=vec2(asp,1.),p=v*k,s=ec*k,q=p-s;float l=length(q),a=atan(q.y,q.x);vec3 c=vec3(0.);
  c+=vec3(1.,.82,.55)*(.16*exp(-l*4.5)+.05*exp(-l*1.3));float et=pow(abs(cos(a*3.+.4)),90.)+.6*pow(abs(cos(a*3.+.95)),160.);c+=vec3(1.,.86,.62)*et*exp(-l*3.6)*.28;c+=vec3(.45,.62,1.)*exp(-abs(q.y)*70.)*exp(-abs(q.x)*1.7)*.10;
  c+=vec3(1.,.45,.16)*rond(p,s*.52,.055,.35)*.07+vec3(.25,.9,.55)*rond(p,s*.28,.030,.4)*.08+vec3(.35,.55,1.)*rond(p,-s*.22,.085,.2)*.045+vec3(.95,.55,.25)*rond(p,-s*.48,.040,.5)*.07+vec3(.55,.35,.95)*rond(p,-s*.85,.15,.12)*.035;
  float R=length(p+s*.62),an=smoothstep(.05,.0,abs(R-.34));c+=vec3(smoothstep(.37,.33,R),smoothstep(.05,0.,abs(R-.34)),smoothstep(.31,.35,R))*an*.045;gl_FragColor=vec4(c*vis*mix(vec3(1.),vec3(1.,.62,.36),j.y),1.);}`}),m=maille(new T.PlaneGeometry(2,2),ff,9),I=new T.Matrix4,o=new T.Vector3,v=new T.Vector3;
  m.onBeforeRender=(R,S_,cam)=>{const a=(U.p0.value-.25)*TAU,J=U.j.value,dx=-1.5*Math.cos(a)/4.4,dy=(-.12+2.1*Math.sin(a))/4.4;o.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I.copy(racine.matrixWorld).invert());let k=J.w*(1-J.z)*Math.min(1,Math.max(0,(dy-.045)*40));const n=(-2000-o.z)/-1,x=o.x+dx*n,y=o.y+dy*n,d=(z)=>Math.min(1,Math.max(0,z/70));
   if(n<=0||cam.isOrthographicCamera||Math.abs(cam.fov)===90)k=0;else{k*=d(620-Math.abs(x))*d(y+80)*d(1500-y);let t0=0,t1=1e9;for(const[p,q,l,h]of[[o.x,dx,-100,100],[o.y,dy,0,336],[o.z,-1,-45,62]]){const e=1/(Math.abs(q)<1e-6?1e-6:q),A=(l-p)*e,B=(h-p)*e;t0=Math.max(t0,Math.min(A,B));t1=Math.min(t1,Math.max(A,B))}if(t1>t0)k=0}
   v.set(o.x+dx*1e6,o.y+dy*1e6,o.z-1e6).applyMatrix4(racine.matrixWorld).applyMatrix4(cam.matrixWorldInverse);if(v.z>0)k=0;v.applyMatrix4(cam.projectionMatrix);const bo=Math.max(Math.abs(v.x),Math.abs(v.y));k*=Math.min(1,Math.max(0,(1.15-bo)*6));u.vis.value+=(k-u.vis.value)*.25;u.ec.value.set(v.x,v.y);u.asp.value=cam.projectionMatrix.elements[5]/cam.projectionMatrix.elements[0];ff.uniformsNeedUpdate=true}}
 // mer : houle additionnée, pentes trop fines pour l'écran rendues comme de la rugosité
 const gm=new T.PlaneGeometry(90000,16000);gm.rotateX(-Math.PI/2);gm.translate(0,MER,-7990);
 maille(gm,mat("void main(){loin(position);}",`uniform vec4 nef;void main(){vec3 d=P-O;float m=length(d);d/=m;vec2 x=P.xz;float fp=length(fwidth(x))*.7;vec2 pe=vec2(0.);float va=.0012,k=.16,a=.055;vec2 xw=x+16.*vec2(b(x*.03),b(x*.03+9.))+3.*vec2(b(x*.16),b(x*.16+5.));
 for(int i=0;i<8;i++){float an=1.35+1.5*sin(float(i)*2.4),w=exp(-pow(k*fp,2.)*.35)*(.3+1.3*b(x*k*.16+float(i)*7.+t*.05));vec2 di=vec2(cos(an),sin(an));float ph=dot(di,xw)*k+t*sqrt(9.8*k)*.8+float(i)*1.7;pe+=di*cos(ph)*a*w;va+=a*a*.5*max(0.,1.-w*w);k*=1.63;a*=.93;}
 float raf=b(x*.006+t*.02);pe*=.55+.8*raf;vec3 n=normalize(vec3(-pe.x,1.,-pe.y)),r=reflect(d,n);r.y=abs(r.y)+.02;r.z=min(r.z,-.05);r=normalize(r);float F=.02+.98*pow(1.-clamp(dot(n,-d),.13,1.),5.);
 vec2 uc=(x-vec2(-450.,-1080.))/vec2(900.,1110.);float s=all(lessThan(abs(uc-.5),vec2(.5)))?(texture2D(cote,uc).r*255.-128.)/3.:-42.;float pres=smoothstep(-38.,-1.,s);
 vec3 fond=mix(vec3(.010,.085,.155),vec3(.05,.33,.34),pres*pres)*(.85+.4*pe.y*4.)*(j.x*(1.-.45*j.y)+.22*j.y+.05*j.z);vec3 c=mix(fond,voute(r)*mix(1.,.62,pres),F);
 vec2 A=j.z>.5?lune():soleil();vec3 l=normalize(vec3(A.x,A.y,-1.)),H=l-d;vec2 sl=-H.xz/max(H.y,1e-3)-pe;float s2=va+.0035,g=exp(-dot(sl,sl)/(2.*s2))/(6.28*s2)*j.w*smoothstep(-.03,.04,A.y);g=min(g,14.)*F;g*=.35+1.5*smoothstep(.42,.72,b(xw*vec2(1.1,2.3)+t*.5)*.6+b(x*vec2(3.1,5.)-t*.8)*.4)*exp(-fp*.35)+.5*(1.-exp(-fp*.35));c+=g/(1.+.8*g)*mix(mix(vec3(1.1,1.,.85),vec3(1.3,.55,.2),j.y),vec3(.20,.24,.30)*(.5-.5*cos(el*6.2832)),j.z)*.5;
 float va2=b(x*.35+t*.15)*.6+b(x*1.1-t*.2)*.4,ec=smoothstep(-5.-3.*sin(t*.55+b(x*.03)*9.),0.,s)*smoothstep(.34,.72,va2);ec=max(ec,smoothstep(.80,.93,b(xw*vec2(.09,.25)+vec2(0.,t*.22))*.7+raf*.38)*smoothstep(.4,.75,va2)*.55*exp(-fp*.5));vec2 rn=x-nef.xy,rb=vec2(dot(rn,nef.zw),rn.x*-nef.w+rn.y*nef.z);float ar=12.-rb.x,la_=abs(rb.y),si=step(0.,ar)*exp(-max(ar-20.,0.)/38.);ec=max(ec,si*(smoothstep(1.6+ar*.03,0.,abs(la_-.6-ar*.20))*smoothstep(.25,.6,va2)+.8*smoothstep(3.2,.5,la_)*smoothstep(20.,26.,ar)*smoothstep(.3,.65,va2)));c*=1.-.45*smoothstep(13.,8.,abs(rb.x))*smoothstep(5.5,2.5,la_);c=mix(c,(lc*.55+la)*.9,ec*.85);
 gl_FragColor=vec4(brume(c,m,7000.),1.);}`),3);
 // calcaire : strates, coulures d'ocre, garrigue sur les replats, ligne de marée
 const mr=mat("void main(){N=normal;loin(position);}",`uniform sampler2D roche;
 // projection sur les trois axes ; rend la pente (xyz), le creux et la teinte
 void pierre(vec3 q,vec3 n,out vec3 pe,out vec2 v){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec4 a=texture2D(roche,q.zy),b=texture2D(roche,q.xy+.37),c=texture2D(roche,q.xz+.71);pe=w.x*vec3(0.,a.g-.5,a.r-.5)+w.z*vec3(b.r-.5,b.g-.5,0.)+w.y*vec3(c.r-.5,0.,c.g-.5);v=w.x*a.ba+w.z*b.ba+w.y*c.ba;}
 void main(){float m=length(P-O),y=P.y+38.;vec3 n0=normalize(N),q=P;q.xz+=2.5*vec2(b3(P*.06),b3(P*.06+20.));vec3 p1,p2;vec2 v1,v2;pierre(q/vec3(46.,58.,46.),n0,p1,v1);pierre(q/vec3(11.,13.,11.)+.19,n0,p2,v2);float g1=b3(P*.028),g2=b3(P*.12),l=clamp(420./m,.25,1.);
 vec3 n=normalize(n0+p1*1.9+p2*1.7*l);
 // bancs de calcaire épais, légèrement pendants, un banc sur deux plus tendre
 float st=(y+.11*P.x+15.*g1+3.*g2+2.2*v1.x+.8*v2.x)/(9.+5.*b3(vec3(y*.03,1.,P.x*.004))),pj=smoothstep(.46,.66,b3(vec3(P.x*.045,y*.13,P.z*.045)+31.)),bi=floor(st),bf=fract(st),ban=h(vec2(bi,3.)),joint=1.-pj*(1.-smoothstep(.0,.05+.10*v2.x,bf)*smoothstep(1.,.97,bf)),cote_=1.-smoothstep(.55,.85,n0.y);n.y-=(1.-joint)*.35*cote_;
 vec3 c=mix(vec3(.62,.52,.39),vec3(.90,.82,.68),.25+.5*v1.y+.16*ban+.3*(g2-.5));c*=.72+.56*v2.y*l+.28*(1.-l);
 float coul=b3(vec3(P.x*.16,P.y*.018,P.z*.16)),fer=smoothstep(.56,.80,coul*.72+.28*v1.y);c=mix(c,vec3(.68,.38,.19),fer*.62*cote_);float eau=smoothstep(.60,.82,b3(vec3(P.x*.33+50.,P.y*.022,P.z*.33)));c=mix(c,c*vec3(.42,.43,.45),eau*.6*cote_);
 float cr=smoothstep(.12,.58,v1.x)*mix(1.,.35+.65*smoothstep(.15,.55,v2.x),l)*mix(1.,.62+.38*joint,cote_);c*=.50+.50*cr;c*=.80+.4*b3(vec3(P.x*.05,P.y*.03,P.z*.05)+70.);
 float pla=smoothstep(.52,.80,n0.y+.5*(v1.x-.5)+.35*(g2-.5)),ve=smoothstep(.36,.60,v2.y*.45+g2*.55);vec3 herbe=mix(vec3(.47,.39,.24),mix(vec3(.07,.12,.035),vec3(.22,.26,.09),v2.y),ve)*(.6+.55*v2.x);c=mix(c,herbe,pla*smoothstep(6.,14.,y));
 // buissons accrochés aux vires
 float bu=smoothstep(.62,.70,b3(P*.30+9.)*.6+v2.y*.25+.22*(1.-joint))*smoothstep(8.,18.,y)*cote_;c=mix(c,vec3(.09,.13,.045)*(.6+.9*v2.y),bu*.85);
 c=mix(c,vec3(.10,.095,.07),smoothstep(2.8,1.,y+2.*(v2.x-.5))*.85);c=mix(c,vec3(.62,.60,.52),smoothstep(.5,.0,abs(y-3.3+1.2*(v2.y-.5)))*.3);
 vec2 tp=mat2(.813878,.581035,-.581035,.813878)*(P.xz-vec2(-22.,-738.));float om=length(max(abs(tp)-vec2(13.5,26.),0.));c=mix(c,vec3(.60,.49,.33)*(.6+.6*v2.y),(1.-smoothstep(4.,22.,om))*smoothstep(50.,57.,y)*.8);cr*=mix(.45,1.,smoothstep(0.,5.,om+step(y,54.)*9.));
 float di=max(0.,dot(n,L))*(.35+.65*smoothstep(-.25,.35,dot(n0,L)));vec3 f=c*(lueur(n)+1.15*lc*di*(.45+.55*cr)+la*(.55+.45*n.y)*(.3+.7*cr)+la*vec3(.10,.22,.24)*(1.-smoothstep(0.,16.,y)));gl_FragColor=vec4(brume(f,m,4200.),1.);}`);maille(rel,mr,2);
 // pitons : colonnes de roche à pans cassés, vires et sommet brisé
 for(const[x0,z0,R,H]of ILOTS)if(R<100){const na=leger?48:110,nh=leger?36:84,p=[],ix=[],se=x0*.37;for(let i=0;i<=nh;i++)for(let j=0;j<=na;j++){const e=i/nh,a=j%na/na*TAU,ca=Math.cos(a),sa=Math.sin(a);let k=Math.min(1,e/.9),Yp=-5+(H+5)*k;const pan=fb(ca*1.5+se+Yp*.035,sa*1.5+Yp*.05+se,4),arete=Math.abs(2*br(ca*2.6+se*2,sa*2.6+Yp*.02)-1),ba=(Yp+2.2*br(ca+se,sa))/4.6,bf=ba-Math.floor(ba),vi=ha(Math.floor(ba),x0|0);let q=R*(1.02-.60*k**1.25)*(.62+.72*pan)*(.82+.30*arete)+R*.10*(vi-.5)-R*.07*Math.max(0,1-bf/.18)+.9*(br(a*9+se,Yp*.7)-.5);if(e>.9)q*=Math.cos((e-.9)/.1*Math.PI/2);const sm=(k>.8?(k-.8)*5:0)*H*.16*(br(ca*1.3+se,sa*1.3)-.6);p.push(x0+q*ca+k*k*R*.22*Math.sin(se),MER+Yp+sm+(e>.9?1.6*Math.sin((e-.9)/.1*1.57):0),z0+q*sa)}
  for(let i=0;i<nh;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();maille(g,mr,2)}
 // temple, cyprès, pins et barque : formes simples fondues en un seul maillage
 const fondre=L=>{const Q=L.map(([g,m,k])=>{const q=g.index?g.toNonIndexed():g;q.applyMatrix4(m);return[q,k]}),n=Q.reduce((a,[q])=>a+q.attributes.position.count,0),p=new Float32Array(n*3),o=new Float32Array(n*3),c=new Float32Array(n*3);let i=0;for(const[q,k]of Q){p.set(q.attributes.position.array,i);o.set(q.attributes.normal.array,i);for(const f=i+q.attributes.position.array.length;i<f;i+=3)c.set(k,i)}const g=new T.BufferGeometry;[["position",p],["normal",o],["couleur",c]].forEach(([a,v])=>g.setAttribute(a,new T.BufferAttribute(v,3)));return g};
 const M=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(sx,sy,sz)),bati=mat("attribute vec3 couleur;void main(){N=mat3(modelMatrix)*normal;C=couleur;loin(position);}",`uniform sampler2D roche;void main(){vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 q=P/5.;vec4 a=texture2D(roche,q.zy),b2=texture2D(roche,q.xy),e=texture2D(roche,q.xz);n=normalize(n+.8*(w.x*vec3(0.,a.g-.5,a.r-.5)+w.z*vec3(b2.r-.5,b2.g-.5,0.)+w.y*vec3(e.r-.5,0.,e.g-.5)));vec2 v=w.x*a.ba+w.z*b2.ba+w.y*e.ba;vec3 c=(.72+.3*v.x+.3*v.y)*C*(.86+.28*b3(P*.8))*(lc*max(0.,dot(n,L))+la*(.62+.38*n.y)+lueur(n));gl_FragColor=vec4(brume(c,length(P-O),4200.),1.);}`,{side:T.DoubleSide});
 // temple dorique à six colonnes de front, sur trois degrés et des assises taillées dans le même calcaire que la falaise
 const MB=[.86,.78,.62],RO=[.66,.56,.42],LT=[],gt=M(TX,TY,TZ,TR,1.35,1.35,1.35),ot=(ge,m,c=MB)=>LT.push([ge,gt.clone().multiply(m),c]),bo=(a,b,c)=>new T.BoxGeometry(a,b,c),feuT=new T.Vector3(0,3.1,25.5).applyMatrix4(gt);
 {ot(bo(20.6,5,40.4),M(0,-2.1,0),RO);for(let k=0;k<3;k++)ot(bo(19.4-k*1.1,.5,38.6-k*1.1),M(0,.65+k*.5,0));const Y0=1.9,HC=7.3;
  ot(bo(8.6,HC,23),M(0,Y0+HC/2,0),[.60,.52,.39]);ot(bo(3.2,5.4,.3),M(0,Y0+2.7,11.55),[.10,.07,.05]);for(const e of[-1,1])ot(bo(.7,6,.5),M(e*2,Y0+3,11.6));
  for(let i=0;i<6;i++)for(let k=0;k<13;k++)if(i%5===0||k%12===0){const x=-7.6+i*3.04,z=-17.2+k*2.867;ot(new T.CylinderGeometry(.52,.7,HC-.75,12,1,true),M(x,Y0+(HC-.75)/2,z));ot(new T.CylinderGeometry(.95,.52,.4,12),M(x,Y0+HC-.55,z));ot(bo(1.9,.35,1.9),M(x,Y0+HC-.175,z))}
  const Y1=Y0+HC;ot(bo(17.2,1.05,36.2),M(0,Y1+.52,0));ot(bo(16.9,1.1,35.9),M(0,Y1+1.6,0),[.60,.30,.20]);const tg=[];for(let i=0;i<11;i++)for(const e of[-1,1])tg.push([-7.9+i*1.58,e*17.95,0]);for(let k=0;k<24;k++)for(const e of[-1,1])tg.push([e*8.45,-17.2+k*1.496,1]);for(const[x,z,c]of tg)ot(bo(c?.25:.72,1.1,c?.72:.25),M(x,Y1+1.6,z),[.88,.80,.64]);
  ot(bo(18.6,.42,37.6),M(0,Y1+2.35,0));const Y2=Y1+2.56,HF=3.3,tri=(l,h,d)=>new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-l,0),new T.Vector2(l,0),new T.Vector2(0,h)]),{depth:d,bevelEnabled:false});ot(tri(8.9,HF-.3,35.6),M(0,Y2,-17.8),[.70,.60,.46]);
  const pen=Math.hypot(9.5,HF),an=Math.atan2(HF,9.5);for(const e of[-1,1]){const ro=(g,x,y,z,c)=>{g.rotateZ(-e*an);ot(g,M(x,y,z),c)};ro(bo(pen,.34,37.9),e*4.72,Y2+HF/2+.15,0,[.52,.25,.14]);for(const z of[-18.7,18.7])ro(bo(pen,.55,.45),e*4.72,Y2+HF/2+.12,z,MB);for(let k=0;k<19;k++)ro(bo(pen,.16,.3),e*4.72,Y2+HF/2+.38,-18+k*2,[.60,.30,.17]);for(const z of[-18.6,18.6])ot(new T.ConeGeometry(.45,1.1,8),M(e*9.1,Y2+.9,z))}for(const z of[-18.6,18.6])ot(new T.ConeGeometry(.6,1.8,8),M(0,Y2+HF+1.1,z));
  // rampe, autel, mur d'enceinte ruiné et blocs tombés : le bâtiment et le rocher se répondent
  const rp=tri(3.4,1.55,3.2);rp.rotateY(Math.PI/2);ot(rp,M(-1.6,.3,20.2));ot(bo(4.6,.5,3.4),M(0,.4,25.5));ot(bo(3.2,1.7,2),M(0,1.4,25.5));ot(bo(3.7,.3,2.5),M(0,2.35,25.5));let q0=5;const a1=()=>(q0=q0*16807%2147483647)/2147483647;
  for(const[x0,z0,x1,z1]of[[-16,-25,16,-25],[-16,-25,-16,31],[16,-25,16,31],[-16,31,-5,31],[5,31,16,31]]){const n=Math.hypot(x1-x0,z1-z0)/2.2|0;for(let i=0;i<=n;i++){const h=.5+1.5*a1();if(a1()<.14)continue;ot(bo(2.1,h+1.4,2.1),M(x0+(x1-x0)*i/n,h/2-.7,z0+(z1-z0)*i/n,a1()*.12),[RO[0]*(.85+.3*a1()),RO[1]*(.85+.25*a1()),RO[2]*.95])}}
  for(let i=0;i<26;i++){const a=a1()*TAU,d=1+.5*a1(),k=.5+1.1*a1();ot(new T.IcosahedronGeometry(k,0),M(Math.cos(a)*17*d,k*.25,3+Math.sin(a)*30*d,a1()*6,1,.7,1.1),RO)}
  for(const[x,z,k]of[[-13.4,20,1],[13.2,22,.9],[13.6,-8,1.1],[-13.6,-14,.95],[-13.5,4,.8]])LT.push([new T.ConeGeometry(1.25,11,9),gt.clone().multiply(M(x,5.4*k,z,0,k*.9,k,k*.9)),[.07,.11,.05]])}
 let gr=11;const al=()=>(gr=gr*16807%2147483647)/2147483647;for(let i=0,n=0;i<4000&&n<(leger?90:230);i++){const c=al()<.5?-1:1,x=c*(60+al()*190),z=-(60+al()*720),[s]=terre(x,z);if(s<17||esp(x,z)>.35||br(x/30,z/30)<.42)continue;n++;const y=MER+haut(x,z),k=.7+.6*al(),v=.8+.4*al();if(al()<.42)LT.push([new T.ConeGeometry(1.15,10,7),M(x,y+4.6*k,z,al()*6,k,k,k),[.07*v,.11*v,.05*v]]);else{LT.push([new T.CylinderGeometry(.2,.35,4,5),M(x,y+1.6*k,z,0,k,k,k),[.25,.17,.11]]);for(let q=0;q<3;q++)LT.push([new T.IcosahedronGeometry(2.1,1),M(x+(al()-.5)*3*k,y+(4+al()*1.3)*k,z+(al()-.5)*3*k,al()*6,k*1.15,k*.55,k*1.15),[.12*v,.18*v,.07*v]])}}
 maille(fondre(LT),bati,2);U.feu.value.copy(feuT).y+=1.5;
 // flamme de l'autel : même dessin que les lampes de l'atelier, tournée vers le regard
 const gf=new T.PlaneGeometry(5,8);gf.translate(0,3.4,0);const ff=mat("varying vec2 w;void main(){w=uv;vec3 e=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-feu;vec3 r=normalize(vec3(e.z,0.,-e.x));loin(feu+vec3(0.,-1.5,0.)+r*position.x+vec3(0.,position.y,0.));}",`varying vec2 w;void main(){float y=w.y,T=t*1.5;vec2 p=vec2(w.x-.5,y);p.x+=(nua(vec2(y*2.4-T*.9,3.))-.5)*.5*y;float l=.24*pow(max(0.,sin(3.1416*pow(y*.93+.05,.6))),.8)*(1.-.35*y),q=nua(vec2(p.x*6.,y*3.2-T*2.1)),a=smoothstep(0.,.55,1.-abs(p.x)/max(l,.001)-.9*q*y*y)*smoothstep(0.,.06,y)*smoothstep(1.,.6,y+.25*q);vec3 k=mix(vec3(1.5,.28,.03),vec3(3.6,2.1,.7),smoothstep(.35,1.,a*1.2-.5*y));gl_FragColor=vec4(k*a*(j.z+.7*j.y+.35*j.x),1.);}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});ff.vertexShader=ff.vertexShader.replace("void loin","uniform vec3 feu;void loin");maille(gf,ff,6);
 // navire marchand rond, du type des épaves de l'époque : coque ventrue, poupe relevée, deux rames de gouverne, voile carrée à cargues
 const LB=[],BOIS=[.30,.17,.09],BOF=[.17,.10,.06],COR=[.34,.27,.17],o3=(g,c,m=M(0,0,0))=>LB.push([g,m,c]),V=(x,y,z)=>new T.Vector3(x,y,z);
 const bau=u=>2.9*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.92))),.55)+.06,liv=u=>{const e=2*u-1;return 1.75+(e<0?3.1:1.9)*Math.abs(e)**3.2},qui=u=>-1.3+2.2*Math.abs(2*u-1)**6,pt=(u,v)=>V(-9+18*u-(u<.5?1:-1)*-.9*Math.abs(2*u-1)**5*v,qui(u)+(liv(u)-qui(u))*v**1.5,bau(u)*Math.pow(v,.5));
 const nappe=(f,a,b)=>{const g=new T.PlaneGeometry(1,1,a,b),q=g.attributes.position,w=g.attributes.uv;for(let i=0;i<q.count;i++){const k=f(w.getX(i),w.getY(i));q.setXYZ(i,k.x,k.y,k.z)}g.computeVertexNormals();return g},tube=(P,e,c,n=12)=>o3(new T.TubeGeometry(new T.CatmullRomCurve3(P),n,e,6),c);
 // bordé : carène au goudron, virures de bois, lisse peinte
 for(const e of[-1,1]){const cote=(a,b,c,k=1)=>o3(nappe((u,v)=>{const q=pt(u,a+(b-a)*v);return V(q.x,q.y,e*q.z*k)},36,3),c);cote(0,.46,[.085,.065,.05]);cote(.46,.60,BOIS);cote(.60,.72,[.38,.23,.12]);cote(.72,.84,BOIS);cote(.84,.94,[.60,.17,.08]);cote(.94,1,[.80,.66,.36]);
  for(const v of[.58,.72,.84,1])tube([...Array(13)].map((_,i)=>{const q=pt(.02+.96*i/12,v);return V(q.x,q.y,e*(q.z+.05))}),v===1?.13:.085,v===1?[.44,.27,.14]:BOF,40);
  // œil peint à la proue
  const q=pt(.90,.86),q2=pt(.94,.86),a=Math.atan2(q.z-q2.z,q2.x-q.x);for(const[R,c,d]of[[.52,[.92,.88,.76],.10],[.27,[.06,.10,.16],.13]]){const g=new T.CircleGeometry(R,18);g.scale(1.45,1,1);if(e<0)g.rotateY(Math.PI);o3(g,c,M(q.x+.1,q.y,e*(q.z+d),e*a))}
  // rame de gouverne
  tube([V(-7.0,4.6,e*1.3),V(-7.9,1.6,e*2.7),V(-8.6,-.9,e*3.1)],.09,COR);const pa=new T.BoxGeometry(.9,2.3,.09);pa.rotateZ(-.25);o3(pa,BOIS,M(-8.5,-.5,e*3.08));
  // haubans
  for(const x of[-1.6,-.2,2.6])tube([V(.7,11.2,0),V(x,liv((x+9)/18),e*bau((x+9)/18))],.035,COR,1)}
 o3(nappe((u,v)=>{const k=.07+.86*u,q=pt(k,.72);return V(q.x,q.y,(v*2-1)*q.z*.93)},24,2),[.46,.31,.18]);
 // étrave, poupe en col de cygne, roufle, panneau de cale, amphores
 tube([V(8.1,-.6,0),V(9.2,1.6,0),V(9.9,3.9,0),V(9.7,4.9,0)],.17,BOF,16);tube([V(-8.2,-.5,0),V(-9.4,2,0),V(-10.3,4.9,0),V(-10,6.6,0),V(-8.9,7,0),V(-8.3,6.3,0)],.2,BOF,24);const bec=new T.ConeGeometry(.24,.9,8);bec.rotateZ(-2.3);o3(bec,[.80,.62,.25],M(-8.0,5.95,0));
 o3(new T.BoxGeometry(2.6,1.5,2.6),[.42,.28,.16],M(-5.2,2.2,0));const tr=new T.CylinderGeometry(1.55,1.55,3,14,1,false,-.95,1.9);tr.rotateX(-Math.PI/2);tr.rotateY(Math.PI/2);o3(tr,[.66,.52,.34],M(-5.2,1.95,0));o3(new T.BoxGeometry(2.4,.35,2),BOF,M(3.6,1.35,0));
 for(let i=0;i<12;i++){const g=new T.LatheGeometry([[0,0],[.1,.02],[.24,.45],[.22,.68],[.09,.82],[.08,1.02],[.12,1.05]].map(a=>new T.Vector2(...a)),9);o3(g,[.62+.06*(i%3),.32,.17],M(-2.6+.56*(i%6),1.0,(i<6?-.34:.3)))}
 // équipage
 for(const[x,z,c]of[[-6.9,1.1,[.80,.74,.60]],[-1.0,-1.35,[.58,.22,.13]],[6.2,.2,[.72,.62,.42]]]){const y=pt((x+9)/18,.72).y;o3(new T.CylinderGeometry(.17,.30,1.15,8),c,M(x,y+.6,z));o3(new T.SphereGeometry(.16,10,8),[.42,.25,.16],M(x,y+1.36,z));for(const e of[-1,1])tube([V(x,y+1.1,z+e*.16),V(x+.35,y+.85,z+e*.32),V(x+.6,y+1.0,z+e*.15)],.06,[.42,.25,.16],3)}
 // mât, vergue, voile gonflée par le vent : laizes cousues, bande rouge, cargues
 o3(new T.CylinderGeometry(.13,.23,12.2,10),BOIS,M(.6,6.6,0));const vg=.62,cg=Math.cos(vg),sg=Math.sin(vg),vo=(a,b)=>{const gal=1-b,f=(1-.55*(2*a-1)**2)*Math.sin(Math.PI*(.06+.80*gal)),z=(2*a-1)*(5.2+.35*gal),x=.35+2.3*f,y=11.1-gal*(7.3-.7*Math.sin(Math.PI*a));return V(.6+x*cg+z*sg,y+.10*Math.sin(a*Math.PI*8)*gal,-x*sg+z*cg)};
 tube([V(.9+5.7*sg,11.15,5.7*cg),V(.95,11.35,0),V(.9-5.7*sg,11.15,-5.7*cg)],.12,BOIS);for(let k=0;k<8;k++)for(const[b0,b1,c]of[[0,.20,[1.12,1.03,0.82]],[.20,.34,[.62,.20,.11]],[.34,1,[1.17,1.09,0.88]]])o3(nappe((a,b)=>vo((k+a)/8,b0+(b1-b0)*b),3,b1-b0>.3?10:3),c.map(x=>x*(k%2?1:.94)));
 for(let k=0;k<=8;k++)tube([...Array(7)].map((_,i)=>{const q=vo(k/8,i/6);q.x+=.06;return q}),k%8?.03:.06,COR,10);
 for(const a of[0,1]){const q=vo(a,0);tube([q,V(-5.5,3.2,q.z>0?2.1:-2.1)],.035,COR,1);tube([vo(a,1),V(-7,3.9,q.z>0?1.2:-1.2)],.03,COR,1)}tube([V(.7,12.3,0),V(9.7,4.6,0)],.04,COR,1);tube([V(.5,12.3,0),V(-8.6,5,0)],.04,COR,1);const fl=nappe((a,b)=>V(.6-1.7*a,12.75+.5*b*(1-.7*a),.25*Math.sin(a*5)*a),8,2);o3(fl,[.68,.18,.09]);
 const barque=maille(fondre(LB),bati,2);barque.scale.setScalar(1.35);
 // mouettes : deux ailes, vol en rond calculé par la carte graphique
 const gm2=new T.BufferGeometry,pm=[],qm=[];for(let i=0;i<9;i++)for(const s of[-1,1])for(const v of[[0,0,-.16],[s*.38,.0,-.17],[0,0,.24],[s*.38,0,-.17],[s*.34,0,.07],[0,0,.24],[s*.38,0,-.17],[s*.82,0,.10],[s*.34,0,.07],[0,.05,-.46],[s*.09,0,0],[0,-.05,0],[0,.03,.40],[s*.09,0,0],[0,-.05,0]]){pm.push(...v);qm.push(i,al()*0+i*.618%1,i*.377%1)}gm2.setAttribute("position",new T.Float32BufferAttribute(pm,3));gm2.setAttribute("q",new T.Float32BufferAttribute(qm,3));
 maille(gm2,mat("attribute vec3 q;uniform float t;uniform vec4 j;void main(){float v=.16+.1*q.y,a=(q.z>.5?1.:-1.)*t*v+q.x*2.1,R=9.+22.*q.z;vec3 c=vec3(-14.+34.*q.y,-3.+13.*q.z+2.*sin(t*.3+q.x),-48.-60.*q.y)+vec3(cos(a)*R,0.,sin(a)*R*.7);float nu=smoothstep(.55*q.y,.55*q.y+.45,j.z);c=mix(c,vec3(-34.+5.*(q.y-.5),-10.2+.5*q.z,-300.+6.*(q.z-.3)),nu);float s=q.z>.5?1.:-1.,f=sin(t*(5.5+2.*q.y)+q.x*4.)*smoothstep(-.3,.5,sin(t*.37+q.x*1.9));vec3 p=position*2.;p.x*=1.-.8*smoothstep(.85,1.,nu);f*=1.-smoothstep(.9,1.,nu);float e=abs(p.x);p.y+=e*(.16+.55*f)-step(.6,e)*.22*e;p.y+=p.x*-.35*s;vec2 w=s*vec2(-sin(a),cos(a)*.7);w=normalize(w);vec3 av=vec3(w.x,0.,w.y),dr=vec3(-w.y,0.,w.x);C=vec3(step(.75,abs(position.x)));p=c+dr*p.x+vec3(0.,p.y,0.)+av*p.z;loin(p);}",`void main(){vec3 c=mix(vec3(.86,.87,.86),vec3(.16),C.x)*(la*.9+lc*.35);gl_FragColor=vec4(brume(c,length(P-O),1500.),1.);}`,{side:T.DoubleSide}),2);
 const BL=new T.Color,CO=new T.Color(1.5,.66,.30),JR=new T.Color(1.06,.95,.77),LN=new T.Color(.10,.13,.19),AJ=new T.Color(.30,.35,.41),AC=new T.Color(.42,.25,.27),AN_=new T.Color(.030,.042,.066);
 return(t,J,el)=>{const a=(J.p-.25)*TAU,pl=.5-.5*Math.cos(el*TAU);// lumière rasante et latérale : le relief se lit même quand l'astre est en face
  U.L.value.set(-1.1*Math.cos(a),.55+.7*Math.max(0,Math.sin(a)),.62).normalize();U.lc.value.setRGB(0,0,0).add(BL.copy(JR).multiplyScalar(J.jour*(1-.6*J.crep))).add(BL.copy(CO).multiplyScalar(.75*J.crep)).add(BL.copy(LN).multiplyScalar(J.nuit*(.25+pl)));
  U.la.value.setRGB(0,0,0).add(BL.copy(AJ).multiplyScalar(J.jour*(1-.5*J.crep))).add(BL.copy(AC).multiplyScalar(.7*J.crep)).add(BL.copy(AN_).multiplyScalar(J.nuit));
  const q=t*.012+.1,vx=48*Math.cos(q),vz=-24*Math.sin(q),n=Math.hypot(vx,vz);barque.position.set(20+48*Math.sin(q),MER+.22*Math.sin(t*.7),-500+24*Math.cos(q));barque.rotation.set(.045*Math.sin(t*.8),Math.atan2(-vz,vx),.03*Math.sin(t*.63+1));U.nef.value.set(barque.position.x,barque.position.z,vx/n,vz/n)}}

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
    "#include <roughnessmap_fragment>\n roughnessFactor=clamp(.39+.43*roughnessFactor,.5,.87);")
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
 const OU=620,OH=1500,y0=-80;                                // baie ouverte sur la nuit
 for(const s of[-1,1])pose(plan(LX-OU,HT-SOL,mm,1500),s*(LX+OU)/2,(HT+SOL)/2,ZF);pose(plan(2*OU,HT-OH,mm,1500),0,(HT+OH)/2,ZF);pose(plan(2*OU,y0-SOL,mm,1500),0,(y0+SOL)/2,ZF);
 pose(plan(ZA-ZF,HT-SOL,mm,1500),-LX,(HT+SOL)/2,(ZA+ZF)/2,Math.PI/2);pose(plan(ZA-ZF,HT-SOL,mm,1500),LX,(HT+SOL)/2,(ZA+ZF)/2,-Math.PI/2);const PO=490,PT=SOL+2140;for(const s of[-1,1])pose(plan(LX-PO,HT-SOL,mm,1500),s*(LX+PO)/2,(HT+SOL)/2,ZA,Math.PI);pose(plan(2*PO,HT-PT,mm,1500),0,(HT+PT)/2,ZA,Math.PI); // baie de porte
 pose(plan(2*LX,ZA-ZF,menuiserie(0x766353,1.8),1400),0,HT,(ZA+ZF)/2,0,Math.PI/2);for(let z=ZF+250;z<ZA;z+=620)boite(2*LX,190,150,M.casier,0,HT-95,z,racine,false);
 boite(2*OU+160,60,260,M.marbre,0,y0-30,ZF+40,racine,false);
 const uni={t:{value:0},j:{value:new T.Vector4(0,0,1,1)},p0:{value:0},el:{value:.5}},dehors=exterieur(racine,leger,uni);
 for(const s of[-1,1]){boite(70,OH-y0+40,250,mm,s*(OU+36),(OH+y0)/2-20,ZF-105,racine,false);pose(plan(250,OH-y0,mm,1500),s*OU,(OH+y0)/2,ZF-105,-s*Math.PI/2)}boite(2*OU+300,110,300,M.casier,0,OH+55,ZF-70,racine,false);
 // plinthe et frise de grecques
 const gre=toile(256,128,(c,w,h)=>{c.fillStyle="#b99a63";c.fillRect(0,0,w,h);c.fillStyle="#7c2f1c";c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);c.strokeStyle="#7c2f1c";c.lineWidth=9;for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x,100);c.lineTo(x,30);c.lineTo(x+48,30);c.lineTo(x+48,78);c.lineTo(x+24,78);c.lineTo(x+24,54);c.moveTo(x,100);c.lineTo(x+64,100);c.stroke()}taches(c,w,h,8,.1,60);grain(c,w,h,1500,.16)}),fr=(l,x,z,ry)=>{const m=plan(l,130,std({s:'pierre',map:rep(gre,1,1),roughness:.95}),1),u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)/260,u.getY(i)/130);pose(m,x,2060,z,ry)};
 fr(2*LX,0,ZF+3,0);fr(2*LX,0,ZA-3,Math.PI);fr(ZA-ZF,-LX+3,(ZA+ZF)/2,Math.PI/2);fr(ZA-ZF,LX-3,(ZA+ZF)/2,-Math.PI/2);
 // porte à deux vantaux, au fond d'une embrasure de pierre de 30 cm : 90 cm × 2,05 m, panneaux, clous, anneaux et pivots de bronze
 {const g=new T.Group;g.position.set(0,SOL,ZA);g.rotation.y=Math.PI;racine.add(g);ob("porte",g);g0=70629105;const vp=menuiserie(0xd0b89b,1.3),vs=menuiserie(0xaa907c,1.5),LP=445,HP=2040,E=-262,X0=490,HB=2140;
  const bo=(w,h,d,x,y,z,m=vp)=>{al();al();return boite(w,h,d,m,x,y,z,g,false)};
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
 // casiers à rouleaux : rouleau de 24 cm de haut, 4 à 6 cm de diamètre
 const bout=toile(128,128,(c)=>{c.fillStyle="#b08c55";c.fillRect(0,0,128,128);c.strokeStyle="rgba(58,32,10,.75)";c.lineWidth=1.7;c.beginPath();for(let a=0;a<TAU*9;a+=.1){const r=7+a*.98;c.lineTo(64+r*Math.cos(a),64+r*Math.sin(a))}c.stroke();c.fillStyle="#3b2210";c.beginPath();c.arc(64,64,7,0,7);c.fill()}),pap=toile(256,256,fibre);
 const gr=new T.CylinderGeometry(.5,.5,1,leger?10:16,1);gr.rotateX(Math.PI/2);const mr=[std({s:'papier',map:pap}),std({s:'papier',map:bout}),std({s:'papier',map:bout})],L=[],ET=[];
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
  g.updateMatrixWorld(true);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if(al()<.07)continue;const X=-W/2+(i+.5)*cw,Y=90+j*ch+8,A=[[-44,0],[0,0],[44,0],[-22,1],[22,1],[0,2]],k=2+Math.floor(al()*4.9);for(let n=0;n<k;n++){const d=en(36,43),o=new T.Object3D;o.position.set(X+A[n][0]+en(-1,1),Y+d/2+A[n][1]*37,en(-4,34));o.rotation.set(0,en(-.03,.03),en(0,6.3),"ZYX");o.rotation.set(0,en(-.04,.04),0);o.scale.set(d,d,240);o.updateMatrix();L.push([g.matrixWorld.clone().multiply(o.matrix),en(.66,1.08)]);if(al()<.28){o.position.z+=121;o.position.y-=12;o.scale.set(13,en(28,42),1);o.updateMatrix();ET.push([g.matrixWorld.clone().multiply(o.matrix),al()])}}}};
 for(const s of[-1,1]){casier(s*1690,ZF+190,0);casier(s*(LX-190),-600,-s*Math.PI/2,11);if(!leger){casier(s*1860,ZA-190,Math.PI,9);casier(s*(LX-190),1150,-s*Math.PI/2,11)}}
 const inst=new T.InstancedMesh(gr,mr,L.length),c0=new T.Color;L.forEach(([m,v],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c0.setRGB(v,v*.97,v*.9))});inst.receiveShadow=true;inst.frustumCulled=false;racine.add(inst);
 const ie=new T.InstancedMesh(new T.PlaneGeometry(1,1),std({side:T.DoubleSide}),ET.length);ET.forEach(([m,v],i)=>{ie.setMatrixAt(i,m);ie.setColorAt(i,c0.set(v<.5?0x8d2a1b:v<.75?0xd8c08c:0x31504f))});ie.frustumCulled=false;racine.add(ie);
 // Établi de 2 m × 90 cm.
 {
  const q=[madrier(2000,64,900,0,-32,40,true)];
  for(const x of[-1,1]){
   for(const z of[-1,1])q.push(madrier(96,-SOL-64,96,x*880,(SOL-64)/2,40+z*370));
   q.push(madrier(60,90,680,x*880,-560,40))
  }
  q.push(madrier(1720,70,50,0,-560,40));ob('établi',...q)
 }
 // berceau de bois sous la machine, machine posée à y = 14
 const cale=new T.Group;racine.add(cale);boite(236,14,150,M.casier,0,7,19,cale);ob('berceau',cale);
 // papyrus : texte du couvercle arrière, et figure d'un épicycle
 const encre=(c,w,h,f)=>{fibre(c,w,h);c.fillStyle="rgba(28,15,7,.88)";c.strokeStyle="rgba(28,15,7,.8)";f(c,w,h);grain(c,w,h,5000,.12)},TX=(D.papyrus||["ΤΟ ΣΦΑΙΡΙΟΝ ΦΕΡΕ","ΗΛΙΟΥ ΑΚΤΙΝ"]).filter(x=>x.length>6);
 const texte=toile(2048,800,(c,w,h)=>encre(c,w,h,()=>{for(let k=0;k<4;k++){c.font="27px Georgia,'DejaVu Serif',serif";for(let i=0;i<17;i++){const s=(TX[(k*17+i)%TX.length]||"").replace(/ /g,"");c.fillText(s.slice(0,23),70+k*490+en(-2,2),82+i*40)}}})),
 figure=toile(1600,800,(c,w,h)=>encre(c,w,h,()=>{c.lineWidth=3;const cer=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.stroke()};cer(440,400,300);cer(440,400,6);cer(640,176,96);cer(640,176,5);cer(560,123,15);c.beginPath();c.moveTo(440,400);c.lineTo(640,176);c.lineTo(560,123);c.moveTo(120,400);c.lineTo(760,400);c.stroke();c.font="38px Georgia,'DejaVu Serif',serif";[["Α",420,446],["Β",655,166],["Γ",520,104],["Δ",88,412],["Ε",772,412]].forEach(a=>c.fillText(...a));c.lineWidth=2;for(let n=0;n<2;n++){const x=1120+n*270,y=250+n*280,r=n?96:150,z=n?24:38;c.beginPath();for(let i=0;i<=z*2;i++){const a=i/(z*2)*TAU,q=i%2?r:r-13;c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}c.stroke();cer(x,y,14)}c.font="27px Georgia,'DejaVu Serif',serif";for(let i=0;i<5;i++)c.fillText((TX[i+4]||"").replace(/ /g,"").slice(0,20),900,560+i*40)}));
 const feuille=(t,w,x,z,r)=>{const g=new T.Group;g.position.set(x,0,z);g.rotation.y=r;racine.add(g);ob('papyrus '+w,g);const q=new T.PlaneGeometry(w,240,60,8);q.rotateX(-Math.PI/2);const P=q.attributes.position;for(let i=0;i<P.count;i++){const a=Math.abs(P.getX(i))/(w/2);P.setY(i,1.5+2.5*Math.sin(P.getX(i)*.021)**2+9*Math.max(0,a-.86)/.14)}q.computeVertexNormals();aj(q,std({s:'papier',map:t,side:T.DoubleSide,roughness:.9}),0,0,0,g);for(const s of[-1,1]){const d=s<0?44:30,o=new T.Mesh(gr,mr);o.scale.set(d,d,240);o.position.set(s*(w/2+d*.28),d/2,0);o.castShadow=o.receiveShadow=true;g.add(o);const b=aj(new T.CylinderGeometry(5,5,272,12),M.casier,s*(w/2+d*.28),d/2,0,g);b.rotation.x=Math.PI/2}};
 feuille(texte,560,-470,205,.2);feuille(figure,430,455,-40,-.36);
 for(const[x,z,y]of[[-640,-170,21],[-601.4,-191.1,21],[-620.7,-180.5,57]]){const o=new T.Mesh(gr,mr);o.scale.set(42,42,240);o.position.set(x,y,z);o.rotation.y=.5;ob('rouleau '+x,o);o.castShadow=o.receiveShadow=true;racine.add(o)}
 // objets à taille connue : tétradrachmes 26 mm, lampe 10 cm, stylet 13 cm, tablette 14 × 10 cm, coupe, lécythe 22 cm, amphore 78 cm
 const face=toile(128,128,(c)=>{c.fillStyle="#808080";c.fillRect(0,0,128,128);c.fillStyle="#d8d8d8";c.beginPath();c.ellipse(64,70,27,32,0,0,7);c.fill();c.fillStyle="#808080";for(const s of[-1,1]){c.beginPath();c.arc(64+s*11,60,8,0,7);c.fill()}c.fillStyle="#eee";for(let i=0;i<40;i++){const a=i/40*TAU;c.beginPath();c.arc(64+55*Math.cos(a),64+55*Math.sin(a),2.4,0,7);c.fill()}},false),ma=std({s:'argent',color:0xd2d0c8,metalness:.95,roughness:.36,bumpMap:face,bumpScale:6});
 for(const[x,y,z]of[[150,0,150],[178,0,171],[139,0,183],[176,4.2,166],[205,0,148]]){const o=aj(new T.CylinderGeometry(13,13,4,40),[M.argent,ma,ma],x,2+y,z);o.rotation.y=en(0,6);ob('monnaie '+x,o)}
 const lampe=(x,z,r)=>{const g=new T.Group;ob('lampe '+x,g);g.position.set(x,0,z);g.rotation.y=r;racine.add(g);aj(tour([[0,0],[24,0],[26,4],[37,16],[36,27],[25,34],[12,35],[9,31],[0,31]]),M.terre,0,0,0,g);const b=aj(new T.CylinderGeometry(9,15,44,20),M.terre,46,21,0,g);b.rotation.z=-1.35;const bec=aj(new T.CylinderGeometry(6.2,6.2,1.6,20),M.cire,67.6,25.8,0,g);bec.rotation.z=-1.35;const me=aj(new T.CylinderGeometry(1.8,2.2,12,10),M.cuir,66,30,0,g);me.rotation.z=-.5;const a=aj(new T.TorusGeometry(14,4,10,24),M.terre,-42,22,0,g);a.scale.z=.7;return V3(x+68*Math.cos(r),35,z-68*Math.sin(r))};
 const l1=lampe(-190,-45,2.5),l2=lampe(225,75,-.3);
 {const g=new T.Group;g.position.set(330,0,235);g.rotation.y=-.3;racine.add(g);ob('tablette',g);boite(140,9,100,M.casier,0,4.5,0,g);boite(118,2,78,M.cire,0,9.4,0,g);const s=aj(new T.CylinderGeometry(2.4,1,130,12),M.bronze,18,13,8,g);s.rotation.set(0,.5,Math.PI/2)}
 {const g=new T.Group;g.position.set(-60,0,215);g.rotation.y=.5;racine.add(g);ob('compas',g);for(const s of[-1,1]){const j=new T.Group;j.position.set(0,5.5,-74);j.rotation.set(-.028,s*.17,0,'YXZ');g.add(j);const b=aj(new T.CylinderGeometry(3.4,.9,150,14),M.bronze,0,0,75,j);b.rotation.x=-Math.PI/2}aj(new T.CylinderGeometry(6.5,6.5,9,24),M.bronze,0,5.5,-74,g)}
 const vase=(p,x,y,z,k,m,an)=>{const g=new T.Group;ob('vase '+x,g);g.position.set(x,y,z);g.scale.setScalar(k);racine.add(g);aj(tour(p,56),m,0,0,0,g);for(const s of an?an.une?[1]:[-1,1]:[])aj(new T.TubeGeometry(new T.CatmullRomCurve3(an.map(a=>V3(s*a[0],a[1],a[2]||0))),40,an.r||11,12),m,0,0,0,g).userData.anse=true;return g};
 const AM=[[0,0],[46,0],[52,18],[40,42],[88,150],[142,290],[162,420],[146,530],[92,604],[56,634],[50,720],[66,752],[72,778],[56,780],[42,740]],AN=[[150,520],[168,600],[140,690],[52,726]];
 const figures=toile(1024,1024,(c,w,h)=>{c.fillStyle="#a8512a";c.fillRect(0,0,w,h);c.fillStyle="#15100d";c.fillRect(0,0,w,330);c.fillRect(0,700,w,324);const grec=y=>{c.strokeStyle="#15100d";c.lineWidth=7;for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x,y+44);c.lineTo(x,y);c.lineTo(x+50,y);c.lineTo(x+50,y+32);c.lineTo(x+22,y+32);c.lineTo(x+22,y+17);c.moveTo(x,y+44);c.lineTo(x+64,y+44);c.stroke()}};grec(345);grec(638);c.fillStyle="#15100d";for(let k=0;k<8;k++){const x=k*128+64;c.beginPath();c.moveTo(x,610);c.quadraticCurveTo(x-52,520,x,420);c.quadraticCurveTo(x+52,520,x,610);c.fill();for(const s of[-1,1]){c.lineWidth=7;c.beginPath();c.arc(x+s*40,560,20,0,5);c.stroke()}}});const mf=std({s:'vernis',map:figures,roughness:.40});
 vase(AM,-1180,SOL,-520,1,M.terreG,AN);vase(AM,-1420,SOL,-250,1,mf,AN);vase(AM,1230,SOL,-760,1,mf,AN);vase(AM,1450,SOL,-420,.9,M.terreG,AN);
 vase([[0,0],[32,0],[34,8],[22,16],[38,40],[42,105],[38,135],[16,152],[12,185],[24,212],[25,220],[14,220],[9,196]],625,0,-215,1,mf,Object.assign([[12,181],[24,182],[36,172],[37,156],[26,141]],{r:3.2,une:1}));const cp=Object.assign([[54,46,-21],[72,54,-24],[97,62,-20],[107,65,0],[97,62,20],[72,54,24],[54,46,21]],{r:4});vase([[0,0],[36,0],[38,5],[9,14],[9,24],[44,36],[74,54],[79,62],[76,62],[42,41],[0,32]],-330,0,-150,1,M.noir,cp);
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
 // étincelles et poussière dans la lumière
 const grains=(n,o,coul,tai,vs)=>{const g=new T.BufferGeometry,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const q=o(i);p.set([q.x,q.y,q.z],i*3);s[i]=al()}g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("s",new T.BufferAttribute(s,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:1}},vertexShader:`attribute float s;varying float a;uniform float t,px;void main(){vec3 p=position;${vs} vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*${tai}*length(modelMatrix[1].xyz)/-m.z,1.,9.);}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(${coul}*a*smoothstep(.5,.05,d),1.);}`}),q=new T.Points(g,m);q.frustumCulled=false;racine.add(q);F.push(m);return m};
 const pp=[grains(leger?40:110,i=>(i%2?p1:p2).clone().add(V3(en(-40,40),-90,en(-40,40))),"vec3(3.,1.1,.25)","5200.","float k=fract(t*(.12+.16*s)+s*7.);p.y+=k*620.;p.x+=sin(k*9.+s*40.)*50.*k+k*40.*(s-.5)*4.;p.z+=cos(k*7.+s*60.)*50.*k;a=(1.-k)*smoothstep(0.,.05,k)*(.5+.5*sin(t*20.*s+s*99.));"),
  grains(leger?90:340,()=>V3(en(-900,900),en(10,800),en(-700,700)),"vec3(1.,.72,.42)","3400.","p.x+=sin(t*.11+s*50.)*60.;p.y+=sin(t*.09+s*80.)*50.;p.z+=cos(t*.1+s*30.)*60.;a=.2*(.5+.5*sin(t*.5+s*60.));")];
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
  const g=o.geometry,{position:p,uv,normal}=g.attributes,{width:w,height:h,depth:d,radiusTop:r}=g.parameters;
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
 return{racine,cale,qualite,objets:OB,limites:{x:LX-450,bas:22,haut:HT-240,zf:ZF+120,za:ZA-450,casiers:{x:820,zf:ZF+450}},ombre:cle.shadow,
  maj(t,k,calme,J,lune){uni.el.value=lune??.5;uni.t.value=t;uni.j.value.set(J.jour,J.crep,J.nuit,J.astre);uni.p0.value=J.p;dehors(t,J,lune??.5);const q=(J.p-.25)*TAU;so.position.set(-900*Math.cos(q),900+1500*Math.max(0,Math.sin(q)),ZF-2300);so.color.copy(SOH).lerp(SOB,J.crep);so.intensity=k*k*(7.5e7*J.jour+2.2e7*J.crep*(1-J.nuit));am.intensity=.5+1.5*J.jour+.25*J.crep;am.color.copy(NU).lerp(JO,J.jour).lerp(CR,J.crep*.45);cle.color.copy(CLN).lerp(CLJ,J.jour);const lampe=1-.55*J.jour;for(const m of F)m.uniforms.t.value=t;for(const p of pp)p.uniforms.px.value=innerHeight/900*Math.min(2,devicePixelRatio);for(const[l,cd,f]of LU)l.intensity=cd*k*k*(l===cle?1-.15*J.jour:lampe)*(calme?1:vac(t,f))}}}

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
 for(const m of M){const p=m.userData,sp=D.spirales[p.nom],e=ecart*p.zm*AXIAL,h=p.corps;m.position.set(0,0,0);const c=COTE[p.nom];if(c){m.position.set(c[0]*ecart*COFFRE,c[1]*ecart*COFFRE,0);continue}
  if(p.nom.startsWith("case_corner")){const b=m.geometry.boundingSphere.center;m.position.set(Math.sign(b.x)*ecart*COFFRE,Math.sign(b.y+10)*ecart*COFFRE,-ecart*75);continue}if(p.nom==="case_cover_back"||p.nom==="case_cover_front"){m.position.z=e*1.3;continue}
  if(sp){const n=sp[2]*TAU;m.position.y=rho(mod(-TAU*taux[h]*t,n),sp[0],sp[1])}
  if(h==="a"||h==="q"){const a=A[h];m.position.y+=e*Math.sin(a);m.position.z+=e*Math.cos(a);if(h==="a")m.position.x+=ecart*90}else m.position.z+=e}return A}

// ---- temps. t, en années simulées de 365 jours, est la seule horloge : la lumière du décor en est déduite, jamais l'inverse.
const AN=365,CYCLE=76,VMIN=1/AN,LOGMIN=Math.log10(VMIN),LOG_DEFAUT=Math.log10(VMIN/2),LOGLENT=Math.log10(VMIN/24),DECALAGE=.3,SEUIL=1.5;        // à t = 0 il est 7 h 12 ; 76 × 365 jours = nombre entier, le retour à zéro est continu
let t=0,marche=true,logV=LOG_DEFAUT,lumiere="cycle",moyenne=0,glisse=0;const vitesse=()=>Math.abs(logV-LOGMIN)<1e-9?VMIN:10**logV,phase=x=>mod(x*AN+DECALAGE,1);
// Onglet caché ou ordinateur en veille : pas de rattrapage. Image lente : le temps reste juste, jusqu'à une seconde par image.
const avancerTemps=dt=>{t=mod(t+Math.min(dt,1)*vitesse(),CYCLE)};
const cielDe=p=>{const h=-Math.cos(TAU*p);return{p,jour:lisse(-.15,.4,h),crep:Math.exp(-(((h-.02)/.3)**2)),nuit:1-lisse(-.4,.05,h),astre:1}},FIXE={jour:{p:.43,jour:1,crep:0,nuit:0,astre:1},nuit:{p:0,jour:0,crep:0,nuit:1,astre:1}},MOY={jour:.5,crep:.2,nuit:.12,astre:0};
function ciel(dt){if(FIXE[lumiere])return FIXE[lumiere];const v=(glisse>0||marche&&vitesse()*AN>SEUIL)?1:0;moyenne+=(v-moyenne)*Math.min(1,dt*6);if(Math.abs(v-moyenne)<.002)moyenne=v;const c=cielDe(phase(t));for(const k in MOY)c[k]+=(MOY[k]-c[k])*moyenne;return c}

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
function caler(){cam.fov=C.f;const c=C,[u]=axes(c.az,c.el),p=[c.x+c.d*u.x,c.y+c.d*u.y,c.z+c.d*u.z];if(deco){const L=limites();p.forEach((v,i)=>p[i]=borne(v,...L[i]));const k=ant.limites.casiers;if(Math.abs(p[0])>k.x*eMin)p[2]=Math.max(p[2],k.zf*eMin)}cam.up.set(0,debout()?1:0,debout()?0:1);cam.position.set(...p);cam.lookAt(c.x,c.y,c.z);l1.position.copy(cam.position);if(!deco)l1.position.add(debout()?new THREE.Vector3(-150,220,120*Math.sign(Math.cos(c.az))):new THREE.Vector3(-150,120,220*Math.sign(c.el||1)));l1.target.position.set(c.x,c.y,c.z);cam.updateProjectionMatrix()}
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
function viser(sec){if(!ACT.length||!vueC)return;const a=ANGLES[vueC],i=debout()?0:2;Object.assign(cible,cadrage(a[i],a[i+1],enveloppe(ecartC),vueC==="complete"||vueC==="transparente"?(LIBRE.h<330?1.3:1.16):1.08));avantFiltre=null;C.az-=Math.round((C.az-cible.az)/TAU)*TAU;if(sec||calme)Object.assign(C,cible);sale=true}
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
function etiquettes(z,pris){const v=new THREE.Vector3,I=suivi!==null&&Object.values(D.ind)[suivi],ok=!visite&&$("#noms").checked&&(debout()?Math.cos(C.az)*Math.cos(C.el)>.1:C.el>.1)&&ecart<.02&&vueC!=="eclatee"&&C.d<1750&&!etroit(z)&&(montre("planetes")||I);for(const[e,o,k]of TG){let vu=ok&&(!I||I.corps===k);if(vu){o.getWorldPosition(v).project(cam);const x=z.x+(v.x+1)/2*z.w,y=z.y+(1-v.y)/2*z.h;vu=dans(x,y,z);e.style.display="";const w=e.offsetWidth,h=e.offsetHeight,X=Math.min(x+9,z.x+z.w-w-2),Y=y-22;vu=Y+h<z.y+z.h;      // toujours au même endroit près de son astre : deux noms peuvent se couvrir, aucun ne saute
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
 const j=Math.floor(mod(Q.b-D.decal,360)*365/360),mo=Math.floor(mod(t*235/19,235)),sa=Math.floor(mod(t*235/19,223))+1,eg=D.egypte[Math.floor(j/30)],ec=D.ecl[sa];L.push([T.jour,`${j%30+1} ${grc(eg)}${X.code==="el"||!LATIN[eg]?"":` <small>${LATIN[eg]}</small>`}`],[T.mois,`${grc(D.mois[mo][1])}, ${tx(T.an,{n:D.mois[mo][0]})}`],[T.jeux,grc(D.jeux[Math.floor(mod(t+8/90,4))].slice(1).join(" "))],[T.callippe,tx(T.periode,{n:Math.floor(mod(t/19,4))+1})],[T.saros,tx(T.mois_n,{n:sa})],[T.eclipse,ec?T[{Lune:"L",Soleil:"S"}[ec]||"LS"]:T.aucune],[T.exeligmos,tx(T.heures,{n:[0,8,16][Math.floor(mod(t*235/19/223,3))]})]);$("#lec").innerHTML=L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}
function horloge(){const v=vitesse()*AN,a=Math.floor(t),j=Math.min(365,Math.floor((t-a)*AN+1e-6)+1);const n=v<9.95&&v%1>.04?nf(v):String(Math.round(v));$("#vit-o").textContent=v<.99?ui("s_jour",{n:Math.round(1/v)}):ui(n==="1"?"jour_s":"jours_s",{n});$("#an").textContent=ui("an_jour",{a,j});$("#vit").setAttribute("aria-valuetext",$("#vit-o").textContent);$("#tps").setAttribute("aria-valuetext",$("#an").textContent);$("#l-moy").hidden=!(lumiere==="cycle"&&moyenne>.5)}
const pauser=x=>{marche=x;const b=$("#marche");b.textContent=ui(x?"pause":"lecture");b.dataset.marche=x;sale=true};

// ---- atelier antique : même machine, debout sur un établi
function ambiance(){const pm=new THREE.PMREMGenerator(R);S.background.setHex(0x0b0705);hemi.visible=l1.visible=false;ant.env=pm.fromScene(S,.02,20,9000,{position:new THREE.Vector3(0,40,20)}).texture;pm.dispose();}
function entrer(x){document.body.classList.toggle("antique",x);$("#antique").checked=x;if(x&&!ant&&ACT[0]){avec(ACT[0]);ant=decorAntique(D,leger);S.add(ant.racine);ant.racine.position.y=D.cote[0][1]-14;
  for(const m of MACH.values())m.racine.visible=false;ant.maj(0,1,true,FIXE.nuit);ambiance();
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:0});comp=new THREE.EffectComposer(R,rt);comp.addPass(new THREE.RenderPass(S,cam));comp.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(4,4),.3,.55,1.15));comp.addPass(new THREE.OutputPass)}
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

// ---- gestes
const el=R.domElement;let g0=null,bouge=0;const pts=new Map;el.oncontextmenu=e=>e.preventDefault();
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)bouge=0;g0=e.button};
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||visite&&!visite.pause)return;const dx=e.clientX-p[0],dy=e.clientY-p[1],ec=()=>{const[a,b]=[...pts.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))},d0=pts.size===2?ec():0;p[0]=e.clientX;p[1]=e.clientY;bouge+=Math.abs(dx)+Math.abs(dy);
 if(pts.size===2)zoomer(d0/ec());
 else if(g0===2||e.shiftKey){avantFiltre=null;const k=C.d*.0008,r=new THREE.Vector3().setFromMatrixColumn(cam.matrix,0),u=new THREE.Vector3().setFromMatrixColumn(cam.matrix,1);cible.x-=(r.x*dx-u.x*dy)*k;cible.y-=(r.y*dx-u.y*dy)*k;cible.z-=(r.z*dx-u.z*dy)*k}
 else tourner(-dx*.006,dy*.006)};
const tourner=(a,b)=>{cible.az+=a;cible.el=borne(cible.el+b,-1.55,1.55);sale=true},zoomer=k=>{avantFiltre=null;cible.d=borne(cible.d*k,40,3000);sale=true};
el.onpointerup=e=>{pts.delete(e.pointerId);if(bouge<5&&e.button===0&&!visite){const i=ZONES.findIndex(z=>e.clientX>=z.x&&e.clientX<z.x+z.w&&e.clientY>=z.y&&e.clientY<z.y+z.h);if(i<0||!ACT[i])return;const z=ZONES[i],r=new THREE.Raycaster;cadrer(z);caler();cam.updateMatrixWorld();r.setFromCamera(new THREE.Vector2((e.clientX-z.x)/z.w*2-1,1-(e.clientY-z.y)/z.h*2),cam);ACT[i].racine.updateMatrixWorld(true);const h=r.intersectObjects(ACT[i].M.filter(m=>m.visible&&m.material[0].opacity>.2),false)[0];choisir(h?h.object:null)}};el.onpointercancel=e=>pts.delete(e.pointerId);
el.addEventListener("wheel",e=>{e.preventDefault();if(!visite||visite.pause)zoomer(Math.exp(e.deltaY*.0011))},{passive:false});
el.addEventListener("keydown",e=>{const f={ArrowLeft:()=>tourner(.12,0),ArrowRight:()=>tourner(-.12,0),ArrowUp:()=>tourner(0,.1),ArrowDown:()=>tourner(0,-.1),"+":()=>zoomer(.88),"=":()=>zoomer(.88),"-":()=>zoomer(1.14)," ":()=>visite?pauseVisite():pauser(!marche)}[e.key];if(f){e.preventDefault();f()}});

// ---- images
let avant=0,nb=0,tl=0,hor=0,imp=0,actif=false,boucleId=0;
function boucle(n){boucleId=requestAnimationFrame(boucle);if(econome&&n-avant<30)return;const brut=avant?Math.max(0,(n-avant)/1000):0,dt=Math.min(.1,brut);avant=n;if(!ACT.length)return;
 if(marche&&!glisse){avancerTemps(brut);$("#tps").value=t;sale=true}if(glisse>0)glisse=Math.max(0,glisse-brut);
 for(const k in C){const d=cible[k]-C[k];if(!visite&&Math.abs(d)>1e-4){C[k]+=d*Math.min(1,dt*9);sale=true}}
 if(visite)avancerVisite(dt);else if(Math.abs(ecartC-ecart)>1e-4){ecart+=(ecartC-ecart)*Math.min(1,dt*7);if(Math.abs(ecartC-ecart)<.002)ecart=ecartC;sale=true}
 const bougeait=sale,c=ciel(dt);if(moyenne>0&&moyenne<1)sale=true;
 if(deco){if(!calme)hor+=dt;const k=calme?1:Math.min(1,dt*5);for(const m of ACT){const v=$("#replique").checked?1/m.D.E:1;if(Math.abs(v-m.e)>1e-4){m.e+=(v-m.e)*k;sale=true}}if(!sale&&!calme&&++imp%(econome?4:2)===0)sale=true;}
 mesurer(n,brut,pts.size>0||glisse>0||visite&&!visite.pause||Math.abs(ecartC-ecart)>1e-3||Math.abs(cible.az-C.az)+Math.abs(cible.el-C.el)>.004||Math.abs(cible.d-C.d)>C.d*.004);
 if(sale)dessiner(n,c,bougeait);window.images=nb}
// mode léger, boîtier fermé : ce que les façades cachent n'est pas dessiné. L'état des pièces, lui, ne change pas
const CACHES=new Set(["arriere","train"]);
function dessinerLeger(){const ferme=ecart===0&&suivi===null&&vueC!=="transparente"&&cam.position.z>D.cote[0][2]+40&&["avant","boitier"].every(g=>M.some(q=>q.visible&&q.userData.groupe===g))&&M.every(q=>q.visible||!["avant","boitier"].includes(q.userData.groupe)),L=ferme?M.filter(q=>q.visible&&CACHES.has(q.userData.groupe)):[];for(const q of L)q.visible=false;R.render(S,cam);for(const q of L)q.visible=true}
function dessiner(n,c,bougeait){sale=false;const deux=ACT.length>1;R.setScissorTest(deux);for(const m of MACH.values())m.racine.visible=false;
  ACT.forEach((m,i)=>{avec(m);const z=ZONES[i],h=ecart*ETABLI;m.racine.visible=true;poser(t);if(deco){eMin=Math.min(...ACT.map(a=>a.e));ant.racine.scale.setScalar(SURFACE.E.value=m.e);ant.racine.position.y=D.cote[0][1]-14*m.e-h;yHaut=Math.max(...ACT.map(a=>a.D.cote[0][1]-14*a.e-h));ant.maj(hor,m.e,calme,c,lune=elongation(t));S.environmentIntensity=.95+.5*c.jour;if(ombres()&&(deux?!cranNet||bougeait:bougeait&&nb%(poche?6:3)===0||nb<4))R.shadowMap.needsUpdate=true}
   cadrer(z);caler();R.setViewport(z.x,innerHeight-z.y-z.h,z.w,z.h);R.setScissor(z.x,innerHeight-z.y-z.h,z.w,z.h);econome?dessinerLeger():deco?comp.render():R.render(S,cam);const pris=[];coter(m,z,pris);etiquettes(z,pris);m.racine.visible=false});avec(ACT[0]);SON.suivre(cam,deco&&ant.racine,c,t*365);if(n-tl>140||!marche){tl=n;horloge();if($("#p-cadrans").offsetParent)lire(t)}nb++}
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
 lumiere=g?g.lumiere:calme?"nuit":"cycle";logV=g?g.logV:LOG_DEFAUT;diff=g?g.diff:false;histo=g?g.histo:false;suivi=g?g.suivi:null;choix=g?g.choix:{};vueC=g?g.vueC:"complete";ecartC=g?g.ecartC:0;ecart=calme?ecartC:ecart;if(g)t=g.t;pauser(g?g.marche:true);reglages();etat("");
 if(ACT[0]){if(g&&!g.deco)entrer(false);taille();peindre();viser()}
 await demander(g?g.a:DEFAUT,g?g.b:"");if(visite)return;viser(true);if(g){Object.assign(cible,g.cible);Object.assign(C,cible)}fondre();document.dispatchEvent(new Event("fin-visite"))}

// Liaison des commandes, changement de langue sans recharger de modèle, ouverture et fermeture de l'atelier.
let onglet=null;
function tiroir(o){if(o)filtrer(false);onglet=o===onglet?null:o;const ti=$("#tiroir");ti.hidden=!onglet;document.querySelectorAll("[data-o]").forEach(b=>b.setAttribute("aria-expanded",b.dataset.o===onglet));document.querySelectorAll("#tiroir section").forEach(s=>s.hidden=s.id!=="p-"+onglet);document.body.classList.toggle("tiroir-ouvert",!!onglet);if(onglet)deplier(false);if(ACT[0]&&!visite){ajuster();if(onglet==="cadrans"){avec(ACT[0]);lire(t)}}}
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
function retraduire(){lireTextes();document.querySelectorAll("#atelier [data-t]").forEach(e=>e.textContent=ui(e.dataset.t));document.querySelectorAll("#atelier [data-ta]").forEach(e=>e.setAttribute("aria-label",ui(e.dataset.ta)));el.setAttribute("aria-label",ui("scene"));construireListes();selecteurs();for(const m of MACH.values())for(const[e]of m.TG)e.textContent=X.astres[e.dataset.a];pauser(marche);if(ACT[0]){avec(ACT[0]);resumer();fiche();detail();peindre();horloge();if(onglet==="cadrans")lire(t)}if(visite?.i>=0){NARR.taire();visite.dit=false;visite.tt=0;visite.s=NARR.duree(visite.i)}textesFilm();etat("");sale=true}
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>vue(b.dataset.v));document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{tiroir(b.dataset.o);if(onglet)$("#tiroir-fermer").focus({preventScroll:true})});
$("#filtre").onclick=()=>filtrer($("#filtres").hidden);$("#filtres").onclick=e=>{const b=e.target.closest("[data-f]");if(b)document.getElementById(b.dataset.f).click();else if(e.target.id==="f-defaut"){choix={};peindre();$("#f-pieces button:not(:disabled)")?.focus()}majFiltre()};document.addEventListener("change",()=>majFiltre());$("#plus").onclick=()=>deplier(!$("#barre").classList.contains("deplie"));$("#vue-s").onchange=e=>vue(e.target.value);
$("#tiroir-fermer").onclick=()=>{const b=$(`[data-o="${onglet}"]`);tiroir(null);(COMPACT.matches?$("#plus"):b)?.focus()};
$("#marche").onclick=()=>pauser(!marche);$("#vit").oninput=e=>{const v=+e.target.value;logV=Math.abs(v-LOGMIN)<.03?LOGMIN:Math.max(v,LOGLENT);horloge();sale=true};$("#tps").oninput=e=>{t=mod(+e.target.value,CYCLE);glisse=.35;sale=true};$("#ecl").oninput=e=>{ecartC=+e.target.value;sale=true};$("#ecl").onchange=()=>viser();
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
function fermerAtelier(){NARR.taire();if(visite){const v=visite;visite=null;v.jeton++;document.body.classList.remove("visite");$("#film").hidden=true;const g=v.garde;lumiere=g?.lumiere??(calme?"nuit":"cycle");logV=g?.logV??LOG_DEFAUT;diff=false;choix=g?.choix||{};vueC=vueC&&"complete";ecart=ecartC=0;reglages()}demande++;voulus=new Set(ACT.map(m=>m.cle));etat("");actif=false;SON.basculer(false);cancelAnimationFrame(boucleId)}
retraduire();reglages();
window.ATELIER={ouvrir:ouvrirAtelier,fermer:fermerAtelier,retraduire};
// accès pour les essais automatiques
window.essai={NARR,R,MACH,get decor(){return ant},cam:()=>cam,C,cible,CHAP,entrer,montrer,demander,vue,suivre,choisir,pos,avec,ecartLois,local,poser,enveloppe,debutVisite,finVisite,chapitre,pauseVisite,avancerVisite,reinitialiser,pauser,nomPiece,phase,elongation,get lune(){return lune},ciel,cielDe,avancerTemps,boucle,viser,tiroir,get visite(){return visite},get ACT(){return ACT},get choix(){return choix},get t(){return t},set t(x){t=mod(x,CYCLE);sale=true},get ecart(){return ecart},set ecart(x){ecart=ecartC=x;sale=true},get marche(){return marche},get logV(){return logV},set logV(x){logV=x},get lumiere(){return lumiere},set lumiere(x){lumiere=x;sale=true},get moyenne(){return moyenne},set glisse(x){glisse=x},get vueC(){return vueC},get suivi(){return suivi},get LIBRE(){return LIBRE},get X(){return X},get demande(){return demande},montre};
