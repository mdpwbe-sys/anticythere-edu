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
