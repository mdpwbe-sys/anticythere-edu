// Adaptateur expérimental. Toutes les durées civiles sont exprimées en jours juliens TT.
const Ciel=(()=>{
 const rad=Math.PI/180, tour=x=>((x%360)+360)%360, ecart=x=>tour(x+180)-180;
 const cles=['t_trueSun','moon','t_mercury','t_venus','t_mars','t_jupiter','t_saturn'];
 const sites={Rhodes:[36.44,28.23],Athènes:[37.98,23.73],Ambracie:[39.16,20.99]};
 function jj(y,m,d){
   const a=Math.floor((14-m)/12), an=y+4800-a;
   return d+Math.floor((153*(m+12*a-3)+2)/5)+365*an+Math.floor(an/4)-32083.5
 }
 const origines=[jj(-204,4,28),jj(-177,12,22)];
 function machine(j,origine=0,annee=365){
   const t=(j-origines[origine])/annee;
   if(!(t>=0&&t<76))return null;
   const q=R5.pos(t),cellule=Math.floor(t*235/19%223)+1;
   return {t,q,cellule,signal:R5.ecl[cellule]||'',phase:tour(q.moon-q.b),longitudes:cles.map(k=>q[k])}
 }
 function interpoler(jour,h){
   if(!(h>=0&&h<=24))return null;
   const i=Math.min(11,Math.floor(h/2)),p=h/2-i;
   return jour.lignes[i].map((a,k)=>a.map((v,n)=>{
     const b=jour.lignes[i+1][k][n];
     if(v===null||b===null)return null;
     return n===0||n===2?tour(v+p*ecart(b-v)):v+p*(b-v)
   }))
 }
 // Équateur et équinoxe apparents de la date déjà fournis par Horizons.
 // Ellipsoïde WGS84, altitude nulle. Pas de réfraction ni de correction météo.
 function horizon(jour,h,site,ligne,delta=0){
   const [, ,ra,dec,ua,mag]=ligne,[lat,lon]=sites[site],p=lat*rad;
   const H=(jour.ts+lon-sites.Rhodes[1]+(h-12-delta/3600)*360.98564736629/24-ra)*rad;
   const c=Math.cos(p),s=Math.sin(p),e2=.00669437999,N=ua===null?0:6378.137/Math.sqrt(1-e2*s*s);
   const d=(ua??1)*149597870.7,x=d*Math.cos(dec*rad)*Math.cos(H)-N*c;
   const est=-d*Math.cos(dec*rad)*Math.sin(H),z=d*Math.sin(dec*rad)-N*(1-e2)*s;
   const nord=z*c-x*s,haut=x*c+z*s,distance=Math.hypot(nord,est,haut);
   return {az:tour(Math.atan2(est,nord)/rad),alt:Math.asin(haut/distance)/rad,distance,mag}
 }
 function separation(a,b){
   const k=Math.sin((a.alt-b.alt)*rad/2)**2+Math.cos(a.alt*rad)*Math.cos(b.alt*rad)*Math.sin((a.az-b.az)*rad/2)**2;
   return 2*Math.asin(Math.sqrt(Math.min(1,k)))/rad
 }
 // Œil fixe (0,400,-1150) en mm dans le repère du décor, paroi z=-2000.
 // Limites extérieures à -2230, fûts à ±750 et z=-1810. Horizon paysager indicatif.
 function fenetre({az,alt},axe){
   const a=ecart(az-axe)*rad;
   if(Math.cos(a)<=0||alt<=0||alt>=90)return null;
   const u=Math.tan(a),v=Math.tan(alt*rad)/Math.cos(a);
   if(Math.abs(u)*1080>=620||400+1080*v>=1500)return null;
   if(Math.abs(u)*660>=750-178)return null;
   const x=.5+u*850/1240,y=(1100-850*v)/1580;
   if(y>=relief(x))return null;
   return {x,y}
 }
 const relief=x=>.662-.044*Math.exp(-(((x-.26)/.095)**2))-.013*Math.cos(14*x);
 function etat(jour,h,site,axe,origine=0,delta=0,annee=365){
   const lignes=interpoler(jour,h);if(!lignes)return null;
   const r=machine(jour.j+h/24,origine,annee);
   const objets=lignes.map(l=>horizon(jour,h,site,l,delta));
   objets.forEach((a,i)=>{
     a.xy=fenetre(a,axe);
     a.candidat=!!a.xy&&i>=2&&a.alt>=8&&objets[0].alt<=-9&&separation(a,objets[0])>=15&&(a.mag===null||a.mag<=4);
     a.residu=r?ecart(r.longitudes[i]-lignes[i][0]):null
   });
   return {lignes,r,objets,phase:tour(lignes[1][0]-lignes[0][0])}
 }
 function eclipse(jour,site,delta=0){
   const e=jour.eclipse;if(!e)return null;
   const corps=(h,i)=>horizon(jour,h,site,interpoler(jour,h)[i],delta);
   if(e.astre===1){
     const lune=corps(e.heure,1);
     return {h:e.heure,alt:lune.alt,visible:lune.alt>0}
   }
   // Minimum de séparation bord à bord, en degrés. Observation locale distincte du maximum mondial.
   let meilleur={marge:Infinity},journee={marge:Infinity},sommet=-90;
   for(let minute=0;minute<=1440;minute+=2){
     const h=minute/60,soleil=corps(h,0),lune=corps(h,1);
     const marge=separation(soleil,lune)-(Math.asin(695700/soleil.distance)+Math.asin(1737.4/lune.distance))/rad;
     if(marge<meilleur.marge)meilleur={h,marge,alt:soleil.alt};
     if(soleil.alt>0&&marge<journee.marge)journee={h,marge,alt:soleil.alt};
     if(marge<0)sommet=Math.max(sommet,soleil.alt)
   }
   return {...meilleur,journee,sommet,visible:sommet>0}
 }
 // Une pause n'altère pas la vitesse. Aucun rattrapage après manipulation.
 function horloge(){
   return {h:0,vitesse:1,lecture:false,alerte:null,actif:false,
    placer(h){this.h=Math.min(24,Math.max(0,h));this.lecture=false;this.alerte=null},
    jouer(){if(this.h<24){this.alerte=null;this.lecture=true}},
    avancer(dt,evenements){
      if(!this.lecture)return;
      const fin=Math.min(24,this.h+Math.min(dt,.25)*this.vitesse);
      const e=this.actif&&evenements.find(e=>e.h>this.h&&e.h<=fin);
      this.h=e?e.h:fin;
      if(e||fin===24){this.lecture=false;this.alerte=e||null}
    }}
 }
 // Repère sur l'écliptique uniquement. L'obliquité est illustrative.
 function repere(jour,h,site,longitude,delta=0){
   const l=longitude*rad,e=23.72*rad;
   return horizon(jour,h,site,[null,null,Math.atan2(Math.sin(l)*Math.cos(e),Math.cos(l))/rad,Math.asin(Math.sin(l)*Math.sin(e))/rad,null],delta)
 }
 function bilan(jour,site){
   if(!jour.eclipse)return null;
   const essais=[-330,0,330].map(d=>eclipse(jour,site,d));
   return {...essais[1],essais,incertain:essais.some(v=>v.visible!==essais[1].visible||Math.abs(v.sommet??v.alt)<1)}
 }
 function agenda(jour,site,axe){
   const liste=[],vus=new Set();
   if(jour.eclipse)liste.push({h:jour.eclipse.heure,k:jour.eclipse.astre,type:'Maximum mondial'});
   for(let p=0;p<288;p++){
     const a=etat(jour,p/12,site,axe);
     for(const [k,o] of a.objets.entries()){
       if(o.candidat&&o.mag!==null&&!vus.has(k)){
         liste.push({h:p/12,k,type:'Passage possible'});vus.add(k)
       }
     }
   }
   // Croisements de longitude apparente Lune–planète dans la table linéaire.
   for(let i=0;i<12;i++)for(let k=2;k<7;k++){
     const diff=l=>ecart(l[1][0]-l[k][0]);
     const a=diff(jour.lignes[i]),b=diff(jour.lignes[i+1]);
     if(a<0&&b>=0&&b-a<10)liste.push({h:2*(i-a/(b-a)),k,type:'Même longitude que la Lune'})
   }
   return liste.sort((a,b)=>a.h-b.h).filter((e,i,t)=>!i||e.h-t[i-1].h>.25||e.type==='Maximum mondial')
 }
 return {agenda,bilan,repere,jj,origines,cles,sites,ecart,tour,machine,interpoler,horizon,fenetre,relief,separation,etat,eclipse,horloge}
})();
