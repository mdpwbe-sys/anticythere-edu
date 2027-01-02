"""Acquisition de recherche uniquement. Aucun accès réseau depuis le musée."""
from pathlib import Path
import urllib.parse,urllib.request,hashlib,time,sys
out=Path(__file__).parent
raw=Path(sys.argv[1])
raw.mkdir(exist_ok=True,parents=True)
for nom,j0 in [(205,1646664.5),(178,1656763.5)]:
 for corps in [10,301]:
  q=dict(format='text',COMMAND=corps,CENTER='500@399',MAKE_EPHEM='YES',EPHEM_TYPE='OBSERVER',START_TIME=f"'JD{j0}'",STOP_TIME=f"'JD{j0+6586}'",STEP_SIZE="'1 d'",QUANTITIES="'31'",CSV_FORMAT='YES',TIME_TYPE='TT',ANG_FORMAT='DEG',CAL_FORMAT='JD',EXTRA_PREC='YES')
  url='https://ssd.jpl.nasa.gov/api/horizons.api?'+urllib.parse.urlencode(q)
  p=raw/f'{nom}-{corps}.txt'
  if not p.exists():
   time.sleep(2)
   p.write_bytes(urllib.request.urlopen(url,timeout=100).read())
  s=p.read_text()
  assert 'DE441' in s and 'JDTT' in s and 'ObsEcLon' in s and '$$EOE' in s,s[:400]+s[-200:]
  r=[l.split(',') for l in s.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()]
  assert len(r)==6587 and all(float(l[0])==j0+i for i,l in enumerate(r))
  print(hashlib.sha256(p.read_bytes()).hexdigest(),p.name,flush=True)
  (out/f'{nom}-{corps}.txt').write_text(''.join(l[3].strip()+'\n' for l in r))
