"""Construction : reproductible, --public correct, écriture de droite à gauche, rien de privé. python3 essais/construction.py"""
import hashlib,json,pathlib,re,shutil,subprocess,sys,tempfile
I=pathlib.Path(__file__).resolve().parent.parent;E=0
def ok(n,v,d=''):
    global E;E+=not v;print('  ok   ' if v else '  ÉCHEC',n,'' if v else str(d)[:400])
def arbre(d):return{str(p.relative_to(d)):hashlib.sha256(p.read_bytes()).hexdigest()for p in sorted(pathlib.Path(d).rglob('*'))if p.is_file()}
def faire(src,*a):
    r=subprocess.run([sys.executable,'construire.py',*a],cwd=src,capture_output=True,text=True);return r.returncode,r.stdout+r.stderr
with tempfile.TemporaryDirectory(prefix='anti-c-')as T:
    T=pathlib.Path(T);c=faire(I,'--sortie',str(T/'a'));d=faire(I,'--sortie',str(T/'b'));ok('deux constructions réussies',c[0]==d[0]==0,c[1]+d[1]);A=arbre(T/'a');ok('identiques à l\'octet',A==arbre(T/'b'));pub=(I/'docs/sitemap.xml').exists();D=arbre(I/'docs');faire(I,'--public','--sortie',str(T/'q'))if pub else 0;A=arbre(T/'q')if pub else A;ok('docs/ correspond aux sources',all(D.get(k)==v for k,v in A.items()),[k for k in A if D.get(k)!=A[k]]);print('   fichiers sans source :',sorted(set(D)-set(A)))
    c=faire(I,'--public','--sortie',str(T/'p'));ok('construction publique',c[0]==0,c[1]);P=lambda l:(T/'p'/l/'index.html').read_text()
    ok('publique : français indexable','noindex'not in P('fr'));ok('publique : langues non relues en noindex',all('noindex'in P(l)for l in('en','el','nl','de','es')));ok('publique : hreflang sans langue non relue',not re.search(r'rel="?alternate"?[^>]*hreflang="?(en|el|nl|de|es)\b',P('fr')));m=(T/'p/sitemap.xml').read_text();ok('publique : plan du site',re.findall(r'<loc>([^<]+)',m)==['https://anticythere.atsetop.be/fr/','https://anticythere.atsetop.be/science/'],m)
    S=T/'src';shutil.copytree(I,S,ignore=shutil.ignore_patterns('.git','__pycache__','sortie'));L=json.loads((S/'src/i18n/langues.json').read_text());liste=L if isinstance(L,list)else L.get('langues',L)
    for x in liste:
        if x['code']=='ar':x['statut']='ia'
    (S/'src/i18n/langues.json').write_text(json.dumps(L,ensure_ascii=False));F=(S/'src/i18n/fr.json').read_text();J=json.loads(F)
    def ps(v):return{k:ps(x)for k,x in v.items()}if isinstance(v,dict)else[ps(x)for x in v]if isinstance(v,list)else 'تجربة '+v
    (S/'src/i18n/ar.json').write_text(json.dumps(ps(J),ensure_ascii=False));subprocess.run([sys.executable,'i18n.py','sceller','ar'],cwd=S,capture_output=True);c=faire(S);ok('langue de droite à gauche : construction',c[0]==0,c[1]);h=(S/'docs/ar/index.html').read_text()if c[0]==0 else'';ok('dir=rtl',re.search(r'dir="?rtl',h));
    J['musee']['d1']+=' Modifié.';(S/'src/i18n/fr.json').write_text(json.dumps(J,ensure_ascii=False));c=faire(S);ok('traduction périmée : la construction s\'arrête',c[0]!=0,c[1]);(S/'src/i18n/fr.json').write_text(F)
    b=bytearray((S/'docs/modeles/r5.js').read_bytes());b[-50]^=1;(S/'docs/modeles/r5.js').write_bytes(b);c=faire(S);ok('modèle modifié : la construction s\'arrête',c[0]!=0,c[1])
    if h:
        (S/'docs/modeles/r5.js').write_bytes((I/'docs/modeles/r5.js').read_bytes());r=subprocess.run(['node',str(I/'essais/rtl.mjs'),str(S/'docs')],capture_output=True,text=True);print(r.stdout.rstrip());ok('mise en page de droite à gauche',r.returncode==0,r.stderr)
mot=re.compile(rb'/home/[a-z]+|ghp_|github_pat_|sk-ant|AKIA[0-9A-Z]{16}|BEGIN (RSA|OPENSSH)|password\s*[:=]|@gmail|192\.168\.',re.I);mal=[]
for f in subprocess.run(['git','ls-files','-co','--exclude-standard'],cwd=I,capture_output=True,text=True).stdout.split('\n'):
    p=I/f
    if f and p.is_file()and f!='essais/construction.py'and not f.endswith(('.jpg','.woff2'))and'modeles/'not in f:
        g=mot.search(p.read_bytes())
        if g:mal.append((f,g[0]))
ok('aucun secret ni chemin privé',not mal,mal);sys.exit(E>0)
