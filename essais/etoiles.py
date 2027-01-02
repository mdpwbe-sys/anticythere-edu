"""Reconstruction hors ligne, uv run --with pyerfa==2.0.1.5 essais/etoiles.py hygdata_v41.csv"""
import csv, hashlib, json, math, sys, struct
from pathlib import Path
import erfa
import numpy as np
chemin=Path(sys.argv[1])
assert hashlib.sha256(chemin.read_bytes()).hexdigest()=='d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd'
base=Path(__file__).resolve().parents[1]/'src'
jd=1646664.5
def direction(etoile,annee):
    # Propagation 3D rectiligne dans les axes J2000, puis précession à long terme.
    ep=erfa.epj(jd,365*annee)
    p=np.array([float(etoile[c])+(ep-2000)*float(etoile['v'+c]) for c in 'xyz'])
    return erfa.ltp(ep) @ (p/np.linalg.norm(p))
def entier(v,maximum):
    return min(max(round(v*maximum),0),maximum)
def paquet(r):
    # Cinq repères séparés de 19 années de la machine, dans le repère moyen de chaque date.
    valeurs=[]
    for a in range(0,77,19):
        x,y,z=direction(r,a)
        valeurs.extend([entier(math.atan2(y,x)/math.tau%1,65535),entier(.5+math.asin(z)/math.pi,65535)])
    return struct.pack('<10HBB',*valeurs,entier((float(r['mag'])+2)/8,255),entier((float(r['ci'] or .65)+.5)/3,255))
with chemin.open() as f:
    lignes=sorted((r for r in csv.DictReader(f) if int(r['id']) and float(r['mag'])<=5.5),key=lambda r:float(r['mag']))
assert len(lignes)==2865
(base/'etoiles.bin').write_bytes(b''.join(map(paquet,lignes)))
print(lignes[0]['proper'],direction(lignes[0],0),direction(lignes[0],76))
# Contrôle hors échantillon aux quatre milieux sur toutes les étoiles.
def vecteur(ra,dec):
    h=ra*math.tau/65535
    d=(dec/65535-.5)*math.pi
    return np.array([math.cos(h)*math.cos(d),math.sin(h)*math.cos(d),math.sin(d)])
erreur=0
for r in lignes:
    codes=struct.unpack('<10HBB',paquet(r))
    v=[vecteur(*codes[i:i+2]) for i in range(0,10,2)]
    for j in range(4):
        milieu=v[j]+v[j+1]
        erreur=max(erreur,np.linalg.norm(milieu/np.linalg.norm(milieu)-direction(r,19*(j+.5))))
print("Erreur angulaire maximale sur 11460 milieux (°)",math.degrees(2*math.asin(erreur/2)))
assert erreur<math.radians(.004)
