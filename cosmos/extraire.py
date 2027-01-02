"""Construit des artefacts isolés, uniquement à partir de relevés déjà téléchargés."""
import calendar,hashlib,json,re,sys
from collecte import jj,DATES,CIBLES,Path
ici=Path(__file__).resolve().parent
brut=Path(sys.argv[1])
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def empreinte(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def lire(f):
    texte=f.read_text()
    assert 'DE441' in texte and 'JDTT' in texte and 'AIRLESS' in texte.upper()
    for ligne in texte.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines():
        champs=[x.strip() for x in ligne.split(',')]
        yield [float(x) if x and x!='n.a.' else None for x in [champs[0],*champs[3:-1]]]
sources=[brut/n for n in ('SE','LE','SE2','LE2','topo.txt')]
tables=[]
for c in CIBLES:
    fs=[brut/f'{c}-{k}.txt' for k in (0,83,166,249)]
    sources.extend(fs)
    table={}
    for f in fs:
        assert re.search(r'Target body name: .*\('+str(c)+r'\).*DE441',f.read_text())
        for j,l,b,ra,dec,mag,bril,d,v in lire(f):
            assert round(j*24) not in table and abs(j*24-round(j*24))<1e-5
            table[round(j*24)]=[round(x,7) for x in (l,b,ra,dec)]+[round(d,10),mag]
    assert set(table)=={round(jj(*date)*24)+i for date in DATES for i in range(25)},(c,len(table),sorted(table)[:2])
    tables.append(table)
topo={j:r for j,*r in lire(sources[4])}
eclipses=[]
for f in sources[:4]:
    for ligne in re.sub('<[^>]*>','',f.read_text()).splitlines():
        if not re.match(r'^\s*\d{5}\s+-0\d{3} ',ligne):continue
        num,y,m,d,h,dt,lun,serie,genre,*q=ligne.split()
        date=(int(y),list(calendar.month_abbr).index(m),int(d))
        solaire=f.name.startswith('S')
        cellule=int(lun)+27256+int(not solaire)
        if not (1<=cellule<=223 or date in DATES):continue
        H,M,S=map(int,h.split(':'))
        eclipses.append(dict(date=date,numero=num,astre=int(not solaire),type=genre,serie=int(serie),lunaison=int(lun),cellule=cellule if 1<=cellule<=223 else None,
            heure=round(H+M/60+S/3600,6),dt=int(dt),durees=[] if solaire else [float(x) if x!='-' else 0 for x in q[4:7]]))
eclipses.sort(key=lambda e:e['date'])
jours=[]
controles=[]
for date in DATES:
    j=jj(*date)
    az,alt,sid,mag,bril,diam,dist,v,dt=topo[j+.5]
    lignes=[[t[round(j*24)+u] for t in tables] for u in range(25)]
    jours.append(dict(date=date,j=j,ts=round(sid*15,8),dt=round(dt,2),lignes=lignes[::2],
                      eclipse=next((e for e in eclipses if e['date']==date),None)))
    controles.append(dict(az=az,alt=alt,lignes=lignes[1::2]))
(ici/'horizons.js').write_text('const JOURS='+dump(jours)+';\n')
(ici/'verification.json').write_text(dump(controles))
(ici/'catalogue.json').write_text(json.dumps(eclipses,indent=1))
(ici/'sources.sha256').write_text(''.join(f'{empreinte(f)}  {f.name}\n' for f in sources))
# Extraire littéralement les fonctions pures et les seules constantes nécessaires.
base=ici.parent
s=(base/'docs/modeles/r5.js').read_text()
D,_=json.JSONDecoder().raw_decode(s[s.index(',')+1:])
D={k:D[k] for k in ['corps','manivelle','ps','fol','sortie','bille','ecl']}
D['corps']=[{k:l.get(k) for k in ['id','parent','taux']} for l in D['corps']]
m=(base/'src/moteur.js').read_text()
lois=m[m.index('function local(t)'):m.index('const ecartLois=')]
lois+='\n'.join(l for l in m.splitlines() if l.startswith(('const lon=', 'const pos=')))
lois+='\nconst elongation='+m.split('const elongation=')[1].splitlines()[0]
(ici/'r5.js').write_text('// Extrait de b561a0b. Lois taciclei MIT, voir ../LICENCES. Aucune géométrie.\nconst R5=(()=>{\nconst TAU=2*Math.PI,DEG=180/Math.PI,mod=(a,n)=>((a%n)+n)%n;\nconst D='+dump(D)+';\n'+lois+'\nreturn {local,pos,elongation,ecl:D.ecl};})();\n')
print(len(eclipses),[(e['date'],e['cellule'],e['durees']) for e in eclipses if e['date'] in DATES])
