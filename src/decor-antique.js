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
