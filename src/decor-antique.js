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
