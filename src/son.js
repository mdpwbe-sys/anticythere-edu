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
