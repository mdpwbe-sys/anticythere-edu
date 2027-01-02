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
