"""Relevés de recherche uniquement. Aucun accès réseau depuis le prototype."""
from pathlib import Path
import math,sys,time,urllib.request,urllib.parse

DATES=[(-204,5,12),(-204,6,11),(-204,6,25),(-204,8,23),(-204,12,5),(-204,12,20),(-203,5,17),(-203,11,25),(-177,12,22),(-177,12,23)]
CIBLES=[10,301,199,299,4,5,6]
def jj(y,m,d):
    a=(14-m)//12
    return d+(153*(m+12*a-3)+2)//5+365*(y+4800-a)+(y+4800-a)//4-32083.5
def requete(cible,dates,site=None):
    q=dict(format='text',COMMAND=cible,CENTER='500@399',MAKE_EPHEM='YES',EPHEM_TYPE='OBSERVER',TLIST="'"+','.join(f'{j:.8f}' for j in dates)+"'",QUANTITIES="'31,2,9,20'",CSV_FORMAT='YES',TIME_TYPE='TT',ANG_FORMAT='DEG',CAL_FORMAT='JD',EXTRA_PREC='YES')
    if site:q.update(CENTER='coord@399',COORD_TYPE='GEODETIC',SITE_COORD="'"+site+"'",QUANTITIES="'4,7,9,13,20,30'",APPARENT='AIRLESS')
    return 'https://ssd.jpl.nasa.gov/api/horizons.api?'+urllib.parse.urlencode(q)
if __name__=='__main__':
    DOSSIER=Path(sys.argv[1])
    DOSSIER.mkdir(exist_ok=True,parents=True)
    dates=sorted(set(jj(*date)+i/24 for date in DATES for i in range(25)))
    for k in (0,83,166,249):
      for c in CIBLES:
        p=DOSSIER/f'{c}-{k}.txt'
        if p.exists():continue
        lot=dates[k:k+80] if k<249 else [dates[i] for i in range(len(dates)) if i%83>=80]
        with urllib.request.urlopen(requete(c,lot),timeout=45) as f:s=f.read().decode()
        if '$$SOE' not in s:raise ValueError(s[:250]+s[-300:])
        p.write_text(s);print(c,len(s),flush=True);time.sleep(1)
    p=DOSSIER/'topo.txt'
    if not p.exists():
        url=requete(301,[jj(*d)+.5 for d in DATES],'28.23,36.44,0')
        p.write_bytes(urllib.request.urlopen(url,timeout=45).read())
    for nom in ['SE','LE']:
        for ext,intervalle in [('', '-0299--0200'),('2','-0199--0100')]:
            p=DOSSIER/(nom+ext)
            if not p.exists():
                url=f'https://eclipse.gsfc.nasa.gov/{nom}cat5/{nom}{intervalle}.html'
                p.write_bytes(urllib.request.urlopen(url,timeout=45).read())
