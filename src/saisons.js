// Heritage Engine · paramètres illustratifs méditerranéens, aucune météo observée.
// Latitude, longitude, moyenne et amplitude thermiques (°C), réserve hydrique, vent d'été.
const Saisons=(()=>{
 const profil=(lat,lon,moyenne,amplitude,reserve,etesien)=>({lat,lon,moyenne,amplitude,reserve,etesien});
 const profils={
  Rhodes:profil(36.44,28.23,19.5,8,.64,.26),
  Athènes:profil(37.98,23.73,18.5,10,.51,.22),
  Ambracie:profil(39.16,20.99,17,10,.83,.08),
  Alexandrie:profil(31.20,29.92,20.5,6.6,.24,.14),
  Syracuse:profil(37.07,15.29,18.7,8,.60,.09)
 };
 const rad=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x));
 // Longitude solaire apparente approchée de date, jamais utilisée dans les lois R5.
 function soleil(jd,lat,theta){
  const T=(jd-2451545)/36525;
  const M=(357.52911+T*(35999.05029-.0001537*T))*rad;
  const L=280.46646+T*(36000.76983+.0003032*T);
  const C=(1.914602-T*(.004817+.000014*T))*Math.sin(M)+(.019993-.000101*T)*Math.sin(2*M)+.000289*Math.sin(3*M);
  const longitude=((L+C-.00569-.00478*Math.sin((125.04-1934.136*T)*rad))%360+360)%360;
  const l=longitude*rad,e=(23.43929-.013004*T)*rad,p=lat*rad;
  const decl=Math.asin(Math.sin(e)*Math.sin(l)),ad=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l));
  const sinAlt=Math.sin(p)*Math.sin(decl)+Math.cos(p)*Math.cos(decl)*Math.cos(theta*rad-ad);
  const duree=24/Math.PI*Math.acos(Math.max(-1,Math.min(1,-Math.tan(p)*Math.tan(decl))));
  return {longitude,declinaison:decl/rad,duree,sinAlt}
 }
 function climat(p,longitude){
  const l=longitude*rad,ete=Math.sin(l-.51),sec=.5+.5*ete;
  const temperature=p.moyenne+p.amplitude*ete;
  const humidite=clamp(.17+.49*p.reserve+.21*Math.cos(l+.92));
  const secheresse=clamp(.11+.58*sec+.42*(.6-p.reserve)+.22*(.5-humidite));
  const floraison=Math.exp(5*(Math.cos(l-.65)-1))*(1-secheresse)*(.42+p.reserve);
  const nuages=clamp(.12+.46*humidite+.14*(1-sec));
  const vent=.84+.26*(1-sec)+p.etesien*sec*sec;
  return {temperature,humidite,secheresse,floraison,nuages,vent}
 }
 function calcul(i){
  const astro=soleil(i.jd,i.lat,i.theta);
  return {...astro,...climat(profils[i.lieu],astro.longitude)}
 }
 return {profils,soleil,climat,calcul}
})();
