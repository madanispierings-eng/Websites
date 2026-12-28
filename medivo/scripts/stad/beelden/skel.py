from r3d import *
from PIL import Image
import hashlib,sys,concurrent.futures as cf
m=json.load(open(ROOT+'map.json'));B=(233,222,196)
OUT='media/';ALL=list(m)
bones={b['id']:b for b in json.load(open(os.environ['MEDIVO_ROOT'].rstrip('/')+'/src/lib/city/data/skelet-206.json'))['bones']}
CUT=817.
def clipmaker(extra=None):
    def f(c,oid):
        k=np.ones(len(c),bool)
        if oid=='sacrum': k&=c[:,2]>=CUT
        if oid=='coccyx': k&=c[:,2]<CUT
        if extra: k&=extra(c,oid)
        return k
    return f
m['coccyx']=m['sacrum']
def reg(*r): return [i for i in ALL+['coccyx'] if bones[i]['region'] in r]
def part(*r): return [i for i in ALL+['coccyx'] if bones[i]['part'] in r]
skull=part('hersenschedel','aangezicht')
def side(l,s): return [i for i in l if i.endswith('.'+s)]
def no(l,*x): return [i for i in l if not any(i==y or i.startswith(y+'.') for y in x)]
ANT=((0,1,0),(0,0,1));POST=((0,-1,0),(0,0,1));FL=((-1,0,0),(0,0,1));FR=((1,0,0),(0,0,1))
SUP=((0,0,-1),(0,-1,0));INF=((0,0,1),(0,-1,0))
AO='Vooraanzicht. De rechterkant van de persoon staat links in beeld.'
PO='Achteraanzicht. De linkerkant van de persoon staat links in beeld.'
LL='Zijaanzicht van links. De voorkant van de persoon wijst naar links.'
RR='Zijaanzicht van rechts. De voorkant van de persoon wijst naar rechts.'
cerv=part('hals');thor=part('borst');lum=part('lendenen');arm=reg('arm')
ex=['malleus.L']
spine=reg('wervelkolom');ribs=part('ribben')
V=[]
def v(id,title,ids,cam,ori,w=1000,view='',**k): V.append(dict(id=id,title=title,ids=[i for i in dict.fromkeys(ids) if i in m],cam=cam,ori=ori,w=w,**k))
v('skelet.voor','Skelet, vooraanzicht',ALL+['coccyx'],ANT,AO,900)
v('skelet.achter','Skelet, achteraanzicht',ALL+['coccyx'],POST,PO,900)
v('schedel.voor','Schedel, vooraanzicht',skull,ANT,AO)
v('schedel.links','Schedel, zijaanzicht',skull,FL,LL,1100)
v('schedel.rechts','Schedel, zijaanzicht',skull,FR,RR,1100)
v('schedel.achter','Schedel, achteraanzicht',skull,POST,PO,900)
v('schedel.onder','Schedel van onderen, zonder onderkaak',no(skull,'mandibula'),INF,'Van onderen gezien, voorkant boven. De linkerkant van de persoon staat rechts in beeld.',1000)
v('schedel.helft.R','Schedelhelft, middenvlak',skull,FL,'Rechterhelft van het hoofd, vanaf het midden bekeken. De voorkant wijst naar links.',1100,clip=lambda c,o:(c[:,0]<1.0)|(o in('vomer',)))
v('schedel.helft.L','Schedelhelft, middenvlak',skull,FR,'Linkerhelft van het hoofd, vanaf het midden bekeken. De voorkant wijst naar rechts.',1100,clip=lambda c,o:(c[:,0]>-1.0)|(o in('vomer',)))
deep=['sphenoidale','ethmoidale','vomer','os.palatinum.L','os.palatinum.R','concha.nasalis.inferior.L','concha.nasalis.inferior.R','os.lacrimale.L','os.lacrimale.R']
v('aangezicht.diep','Diepe botten van het aangezicht, vooraanzicht',deep,ANT,AO+' De voorste gezichtsbotten zijn weggelaten.',1100)
v('neus.voor','Neusholte, vooraanzicht zonder kaken',['vomer','ethmoidale','os.palatinum.L','os.palatinum.R','concha.nasalis.inferior.L','concha.nasalis.inferior.R','os.lacrimale.L','os.lacrimale.R','os.nasale.L','os.nasale.R'],ANT,AO+' Kaken en jukbeenderen zijn weggelaten.',1000)
v('neus.onder','Gehemelte en neusholte van onderen',['os.palatinum.L','os.palatinum.R','maxilla.L','maxilla.R','vomer','sphenoidale','os.zygomaticum.L','os.zygomaticum.R'],INF,'Van onderen gezien, voorkant boven. De linkerkant van de persoon staat rechts in beeld.',1000)
for s,t,x in(('L','links',-1),('R','rechts',1)):
    v(f'oogkas.{s}','Oogkas, schuin van voren',skull,((x*.62,.78,0),(0,0,1)),f'Schuin van voren op de {"linker" if s=="L" else "rechter"}oogkas van de persoon.',1000,bounds=[f'os.lacrimale.{s}',f'os.zygomaticum.{s}',f'os.nasale.{s}'],pad=.04)
v('tongbeen.voor','Hals en onderkaak, vooraanzicht',cerv+['mandibula','hyoid'],ANT,AO,800)
v('tongbeen.links','Hals en onderkaak, zijaanzicht',cerv+['mandibula','hyoid','occipitale'],FL,LL,1000)
v('tongbeen.schuin','Tongbeen en halswervels, schuin van voren',cerv+['hyoid'],((-.6,.8,0),(0,0,1)),'Schuin van links voor. De onderkaak is weggelaten.',800)
v('tongbeen.hals','Tongbeen en halswervels, vooraanzicht',cerv+['hyoid'],ANT,AO+' De onderkaak is weggelaten.',800)
v('hals.links','Halswervels, zijaanzicht',cerv+['T1','occipitale'],FL,LL+' De bovenste wervel is C1.',900,bounds=cerv+['T1'],pad=.1)
v('hals.achter','Halswervels, achteraanzicht',cerv+['T1','T2'],POST,PO+' De bovenste wervel is C1.',800)
v('kolom.links','Wervelkolom, zijaanzicht',spine,FL,LL+' De bovenste wervel is C1.',620)
v('kolom.voor','Wervelkolom, vooraanzicht',spine,ANT,AO+' De bovenste wervel is C1.',620)
v('kolom.achter','Wervelkolom, achteraanzicht',spine,POST,PO+' De bovenste wervel is C1.',620)
v('borstwervels.rechts','Borstwervels, zijaanzicht',['C7']+thor+['L1'],FR,RR+' De bovenste getekende wervel is C7.',620)
v('lenden.links','Lendenwervels tot staartbeen, zijaanzicht',['T12']+lum+['sacrum','coccyx'],FL,LL+' De bovenste getekende wervel is T12.',760)
v('lenden.achter','Lendenwervels tot staartbeen, achteraanzicht',['T12']+lum+['sacrum','coccyx'],POST,PO+' De bovenste getekende wervel is T12.',760)
v('borstkas.voor','Borstkas, vooraanzicht',ribs+thor+['sternum'],ANT,AO+' De eerste rib is de bovenste. Het ribkraakbeen is weggelaten.',1100)
v('borstkas.achter','Borstkas, achteraanzicht',ribs+thor,POST,PO+' De eerste rib is de bovenste.',1100)
v('borstkas.links','Borstkas, zijaanzicht',ribs+thor+['sternum'],FL,LL+' De eerste rib is de bovenste.',1000)
v('borstkas.rechts','Borstkas, zijaanzicht',ribs+thor+['sternum'],FR,RR+' De eerste rib is de bovenste.',1000)
girdle=['scapula.L','scapula.R','clavicula.L','clavicula.R','humerus.L','humerus.R']
v('schouders.voor','Schoudergordel, vooraanzicht',girdle+ribs+thor+cerv+['sternum'],ANT,AO,1200,bounds=girdle)
v('schouders.achter','Schoudergordel, achteraanzicht',girdle+ribs+thor+cerv,POST,PO,1200,bounds=girdle)
for s,t in(('L','linker'),('R','rechter')):
    a=side(arm,s);h=[i for i in a if bones[i]['part'].startswith('hand')]
    v(f'arm.voor.{s}','Arm, vooraanzicht',a,ANT,f'Vooraanzicht van de {t}arm, handpalm naar voren.',700)
    v(f'arm.achter.{s}','Arm, achteraanzicht',a,POST,f'Achteraanzicht van de {t}arm.',700)
    v(f'hand.palm.{s}','Hand, palmzijde',h+[f'radius.{s}',f'ulna.{s}'],ANT,f'Palmzijde van de {t}hand.',900,bounds=h,pad=.05)
    v(f'hand.rug.{s}','Hand, rugzijde',h+[f'radius.{s}',f'ulna.{s}'],POST,f'Rugzijde van de {t}hand.',900,bounds=h,pad=.05)
    w=part('hand.wortel');w=side(w,s)
    v(f'pols.palm.{s}','Handwortel, palmzijde',h+[f'radius.{s}',f'ulna.{s}'],ANT,f'Palmzijde van de {t}pols.',900,bounds=w,pad=.22)
    v(f'pols.rug.{s}','Handwortel, rugzijde',h+[f'radius.{s}',f'ulna.{s}'],POST,f'Rugzijde van de {t}pols.',900,bounds=w,pad=.22)
    f=side(reg('been'),s);ft=[i for i in f if bones[i]['part'].startswith('voet')]
    v(f'voet.boven.{s}','Voet, bovenaanzicht',ft,SUP,f'{t.capitalize()}voet van boven, tenen naar boven.',800)
    v(f'voet.onder.{s}','Voet, voetzool',ft,INF,f'Voetzool van de {t}voet, tenen naar boven.',800)
    v(f'voet.binnen.{s}','Voet, binnenzijde',ft+[f'tibia.{s}',f'fibula.{s}'],FR if s=='L' else FL,f'Binnenzijde (mediaal) van de {t}voet.',1100,bounds=ft)
    v(f'voet.buiten.{s}','Voet, buitenzijde',ft+[f'tibia.{s}',f'fibula.{s}'],FL if s=='L' else FR,f'Buitenzijde (lateraal) van de {t}voet.',1100,bounds=ft)
    v(f'knie.zij.{s}','Knie, zijaanzicht',[f'femur.{s}',f'patella.{s}',f'tibia.{s}',f'fibula.{s}'],FL if s=='L' else FR,f'Buitenzijde van de {t}knie.',800,bounds=[f'patella.{s}'],pad=1.6)
leg=['femur.L','femur.R','patella.L','patella.R','tibia.L','tibia.R','fibula.L','fibula.R']
v('benen.voor','Benen, vooraanzicht',leg+reg('been','bekken')+['sacrum','coccyx'],ANT,AO,800)
v('benen.achter','Benen, achteraanzicht',leg+reg('been','bekken')+['sacrum','coccyx'],POST,PO,800)
v('knieen.voor','Knieën, vooraanzicht',leg,ANT,AO,1100,bounds=['patella.L','patella.R'],pad=.25)
v('bekken.voor','Bekken, vooraanzicht',['coxae.L','coxae.R','sacrum','coccyx','L4','L5','femur.L','femur.R'],ANT,AO,1100,bounds=['coxae.L','coxae.R','sacrum'],pad=.08)
v('bekken.achter','Bekken, achteraanzicht',['coxae.L','coxae.R','sacrum','coccyx','L4','L5','femur.L','femur.R'],POST,PO,1100,bounds=['coxae.L','coxae.R','sacrum'],pad=.08)
v('bekken.boven','Bekken, van boven',['coxae.L','coxae.R','sacrum','coccyx'],((0,.35,-1),(0,-1,0)),'Schuin van boven, voorkant boven. De linkerkant van de persoon staat links in beeld.',1000)
def fid(id): return hashlib.sha1(('city:'+id).encode()).hexdigest()[:10]
def do(x):
    objs=[(i,m[i],B) for i in x['ids']]
    out,O,ids=render(objs,*x['cam'],x['w'],pad=x.get('pad',.04),bounds=x.get('bounds'),clip=clipmaker(x.get('clip')))
    # clipped views: also cut by the frame; keep as is
    Image.fromarray(out).save(OUT+fid(x['id'])+'.webp',quality=84,method=6,alpha_quality=80)
    r=regions(O,ids)
    side_note=None
    return {'id':x['id'],'file':fid(x['id'])+'.webp','width':out.shape[1],'height':out.shape[0],'title':x['title'],'orientation':x['ori'],'regions':r}
def doi(i): return do(V[i])
if __name__=='__main__':
    do(V[2])
    with cf.ProcessPoolExecutor(4,mp_context=__import__("multiprocessing").get_context("fork")) as p: R=list(p.map(doi,range(len(V))))
    json.dump(R,open('skelet-media.json','w'),ensure_ascii=False)
    seen={}
    for r in R:
        for g in r['regions']:
            xs=[p[0] for q in g['polygons'] for p in q];ys=[p[1] for q in g['polygons'] for p in q]
            w=(max(xs)-min(xs))*r['width'];h=(max(ys)-min(ys))*r['height']
            if g['area']*r['width']*r['height']>=350 and min(w,h)>=14: seen.setdefault(g['id'],[]).append(r['id'])
    for b in bones:
        if len(seen.get(b,[]))<3: print(b,seen.get(b))
    import os;print(len(R),sum(os.path.getsize(OUT+r['file']) for r in R)//1024,'kB',os.path.getsize('skelet-media.json')//1024)
