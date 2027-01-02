'use strict';
const $=id=>document.getElementById(id),C=Ciel,temps=C.horloge();
const noms=['Soleil','Lune','Mercure','Vénus','Mars','Jupiter','Saturne'];
const textes=['Le pointeur du Soleil vrai diffère de la rotation régulière du Soleil moyen.',
 'La bille utilise le Soleil moyen. La latitude lunaire compte aussi pour les éclipses.',
 'Cherchez Mercure près du Soleil. Le crépuscule peut la masquer.',
 'Suivez le pointeur, puis passez au ciel de référence pour chercher Vénus.',
 'Mars semble parfois repartir en arrière quand la Terre la dépasse.',
 'Un tour de Jupiter autour du Soleil prend près de douze ans.',
 'Le rapport reconstitué donne 427 cycles synodiques en 442 années.'];
const mois=['','','','','avril','mai','juin','','août','','','nov.','déc.'];
const deg=n=>n.toFixed(1).replace('.',',')+'°';
const hh=h=>[Math.floor(Math.round(h*60)/60),Math.round(h*60)%60].map(n=>String(n).padStart(2,'0')).join('∶');
const appui=(b,oui)=>b.setAttribute('aria-pressed',oui);
let jour,site,axe,agenda,bilan,choix=3,reference=false,frame,avant;
JOURS.forEach(({date:[y,m,d],eclipse},i)=>$('date').add(new Option(d+' '+mois[m]+' '+(1-y)+' av. J.-C.'+(eclipse?' ◐':''),i)));
Object.keys(C.sites).forEach(n=>$('lieu').add(new Option(n,n)));
const boutons=noms.map((n,k)=>{
 const b=document.createElement('button');b.textContent=n;
 b.onclick=()=>{choix=k;dessiner()};$('astres').append(b);return b
});
const points=noms.map((n,k)=>{
 const b=document.createElement('button');b.title=n;b.setAttribute('aria-label',n);
 b.onclick=boutons[k].onclick;$('points').append(b);return b
});
$('graduations').innerHTML=Array.from({length:120},(_,i)=>`<path transform="rotate(${i*3})" d="M101 0H${i%10?i%5?97:93:71}"/>`).join('');
$('crete').setAttribute('d','M0 395 '+Array.from({length:311},(_,i)=>'L'+i+' '+395*C.relief(i/310)).join(' ')+'V395Z');
function config(date=false){
 jour=JOURS[+$('date').value];site=$('lieu').value;axe=+$('axe').value;
 $('origine').options[1].disabled=jour.j<C.origines[1];
 if($('origine').options[1].disabled)$('origine').value='0';
 temps.placer(date?(jour.eclipse?.heure??(jour===JOURS[0]?19:12)):temps.h);
 bilan=C.bilan(jour,site);agenda=C.agenda(jour,site,axe);
 $('liens').replaceChildren();
 for(const e of agenda){
   const b=document.createElement('button');
   b.textContent=hh(e.h)+' · '+e.type+' · '+noms[e.k];
   b.onclick=()=>{temps.placer(e.h);choix=e.k;dessiner()};
   $('liens').append(b)
 }
 const e=jour.eclipse;
 if(date)choix=e?.astre??(jour===JOURS[0]?3:1);
 $('eclipse').textContent='';
 if(e){
   const nature=({A:'annulaire',T:'totale',P:'partielle',N:'pénombrale'})[e.type[0]];
   const condition='Dans les scénarios ΔT testés (−330, 0, +330 s), ';
   const local=condition+(bilan.incertain?'la visibilité reste indéterminée près de l’horizon.':
     e.astre?'la Lune est '+(bilan.visible?'au-dessus':'au-dessous')+' de l’horizon au maximum mondial ('+deg(bilan.alt)+' au scénario nominal).':
     bilan.visible?'un chevauchement est possible au-dessus de l’horizon.':'aucun chevauchement n’est détecté au-dessus de l’horizon.');
   const signale=R5.ecl[e.cellule]?.includes(noms[e.astre]);
   const caseLue=e.cellule?' Case '+e.cellule+' du test 205 · '+(signale?'signal':'aucun signal')+(e.astre?' lunaire':' solaire')+' R5.':' Hors du premier Saros testé.';
   $('eclipse').textContent='Éclipse '+(e.astre?'lunaire':'solaire')+' '+nature+' · maximum mondial à '+hh(e.heure)+' TT. '+site+' — '+local+caseLue
 }
 dessiner()
}
function dessiner(){
 const h=temps.h,k=choix,{r,lignes,objets,phase}=C.etat(jour,h,site,axe,+$('origine').value);
 const o=objets[k],soleil=objets[0];
 appui($('a'),!reference);appui($('b'),reference);
 $('legende').textContent=reference?'Directions apparentes · JPL DE441. Cercles vides si luminosité inconnue.':'Selon le modèle mécanique reconstitué · les losanges projettent des graduations, sans prédire la visibilité.';
 $('orientation').textContent=site+'　·　'+axe+'°';
 const f=Math.max(0,Math.min(1,(soleil.alt+16)/32));
 $('baie').style.background=`linear-gradient(hsl(222,47%,${10+43*f}%),hsl(205,55%,${17+60*f}%) 40%,hsl(30,62%,${28+52*f}%) 69%)`;
 const emplacements=objets.map((a,i)=>{
   appui(boutons[i],k===i);
   const p=points[i],guide=C.repere(jour,h,site,r.longitudes[i]);
   const xy=reference?a.xy:C.fenetre(guide,axe);
   const masque=reference&&(i===0&&jour.eclipse?.astre===0&&C.separation(a,objets[1])<1||i===1&&C.separation(a,soleil)<12||i>1&&!a.candidat);
   p.hidden=!xy||masque;
   if(!p.hidden){
     p.className='point'+(reference?a.mag===null?' vide':'':' rep')+(k===i?' choix':'');
     p.style.left=100*xy.x+'%';p.style.top=100*xy.y+'%'
   }
   return xy
 });
 $('titre').textContent=noms[k];$('description').textContent=textes[k];
 $('angle').textContent='R5 · '+deg(r.longitudes[k]);
 $('aiguille').setAttribute('transform','rotate('+-r.longitudes[k]+')');
 $('mesures').innerHTML=[['Longitude R5',r.longitudes[k]],['DE441',lignes[k][0]],['R5 − DE441',o.residu]].map(([n,v])=>'<span>'+n+'<b>'+deg(v)+'</b></span>').join('');
 const champ=!emplacements[k]?'Hors champ':points[k].hidden?'Masqué par prudence':!reference?'Graduation dans la baie':o.mag===null?'Direction seule':'Dans la baie';
 $('champ').textContent=champ+' · Référence à '+site+' — azimut '+deg(o.az)+', hauteur '+deg(o.alt)+'.';
 const angle=(reference?phase:r.phase)*Math.PI/180;
 const demi=angle<Math.PI?1:0;
 const rayon=14*Math.abs(Math.cos(angle));
 $('lumiere').setAttribute('d','M16 2 A14 14 0 0 '+demi+' 16 30 A'+rayon+' 14 0 0 '+(Math.cos(angle)>0?1-demi:demi)+' 16 2');
 $('phase').textContent='Élongation lunaire · R5 '+deg(r.phase)+' (Soleil moyen) · DE441 '+deg(phase)+'.';
 $('saros').textContent='Cadran à cet instant · case '+r.cellule+' / 223 · '+(r.signal||'aucun signal')+'.';
 $('detail').textContent='JD TT '+(jour.j+h/24).toFixed(5)+' · UT1 ≈ TT − '+Math.round(jour.dt)+' s · '+C.sites[site].join('° N, ')+'° E · Soleil moyen R5 '+deg(r.q.b)+' · Soleil vrai R5 '+deg(r.q.t_trueSun)+'.';
 $('heure').textContent=hh(h)+' TT';$('temps').value=h*60;$('temps').setAttribute('aria-valuetext',hh(h)+' TT');
 $('jouer').textContent=temps.lecture?'Pause':h===24?'Début':temps.alerte?'Reprendre':'Lire';
 $('avis').textContent=temps.alerte?temps.alerte.type+' · '+noms[temps.alerte.k]+' · lecture suspendue':h===24?'Fin de la journée échantillonnée.':''
}
function tick(t){
 if(!temps.lecture)return;
 if(t-avant>=50){
   temps.avancer((t-avant)/1000,agenda);avant=t;
   if(temps.alerte)choix=temps.alerte.k;
   dessiner()
 }
 if(temps.lecture)frame=requestAnimationFrame(tick)
}
$('jouer').onclick=()=>{
 cancelAnimationFrame(frame);
 if(temps.lecture)temps.lecture=false;
 else if(temps.h===24)temps.placer(0);
 else{temps.jouer();avant=performance.now();frame=requestAnimationFrame(tick)}
 dessiner()
};
$('date').onchange=()=>config(true);
for(const id of ['lieu','axe','origine'])$(id).onchange=()=>config();
$('temps').oninput=()=>{temps.placer(+$('temps').value/60);dessiner()};
$('vitesse').onchange=()=>temps.vitesse=+$('vitesse').value;
$('pause').onchange=()=>{temps.actif=$('pause').checked;temps.alerte=null;dessiner()};
$('a').onclick=()=>{reference=false;dessiner()};
$('b').onclick=()=>{reference=true;dessiner()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){temps.lecture=false;dessiner()}});
temps.vitesse=+$('vitesse').value;
config(true);
