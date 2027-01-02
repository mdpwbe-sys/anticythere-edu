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
