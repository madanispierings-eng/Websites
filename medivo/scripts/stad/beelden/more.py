import skel; from skel import *
E1={}
for f in('isa_element_parts.txt','partof_element_parts.txt'):
    for l in open(ROOT+f).read().splitlines()[1:]:
        a=l.split('\t');E1.setdefault(a[1].lower(),set()).add(a[2])
def el(*names):
    s=set()
    for n in names:
        if n not in E1: print('MIST',n);continue
        s|=E1[n]
    return sorted(s)
RED=(196,98,84);RED2=(180,84,74)
MUS={ # id: names (S = side)
'deltoideus':['clavicular part of S deltoid','acromial part of S deltoid','spinal part of S deltoid'],
'pectoralis.major':['clavicular part of S pectoralis major','abdominal part of S pectoralis major','sternocostal part of S pectoralis major'],
'trapezius':['ascending part of S trapezius','descending part of S trapezius','transverse part of S trapezius'],
'biceps.brachii':['long head of S biceps brachii','short head of S biceps brachii'],
'triceps.brachii':['long head of S triceps brachii','lateral head of S triceps brachii','medial head of S triceps brachii'],
'brachialis':['S brachialis'],'coracobrachialis':['S coracobrachialis'],'brachioradialis':['S brachioradialis'],
'infraspinatus':['S infraspinatus muscle'],'supraspinatus':['S supraspinatus'],'teres.major':['S teres major'],'teres.minor':['S teres minor'],'subscapularis':['S subscapularis'],
'serratus.anterior':['S serratus anterior'],'sternocleidomastoideus':['S sternocleidomastoid'],'levator.scapulae':['S levator scapulae'],
'rhomboideus.major':['S rhomboid major'],'rhomboideus.minor':['S rhomboid minor'],'obliquus.externus':['S external oblique'],
'flexor.carpi.radialis':['S flexor carpi radialis'],'palmaris.longus':['S palmaris longus'],'flexor.digitorum.superficialis':['S flexor digitorum superficialis'],
'extensor.digitorum':['S extensor digitorum'],'extensor.carpi.ulnaris':['S extensor carpi ulnaris'],'extensor.carpi.radialis.longus':['S extensor carpi radialis longus'],'extensor.carpi.radialis.brevis':['S extensor carpi radialis brevis'],'pronator.quadratus':['S pronator quadratus'],'supinator':['S supinator'],'anconeus':['S anconeus'],
'gluteus.maximus':['S gluteus maximus'],'gluteus.medius':['S gluteus medius'],'gluteus.minimus':['S gluteus minimus'],'piriformis':['S piriformis'],'tensor.fasciae.latae':['S tensor fasciae latae'],
'psoas.major':['S psoas major'],'iliacus':['S iliacus'],'sartorius':['S sartorius'],'rectus.femoris':['S rectus femoris'],'vastus.lateralis':['S vastus lateralis'],'vastus.medialis':['S vastus medialis'],'vastus.intermedius':['S vastus intermedius'],
'pectineus':['S pectineus'],'adductor.longus':['S adductor longus'],'adductor.brevis':['S adductor brevis'],'adductor.magnus':['S adductor magnus','S adductor minimus'],'gracilis':['S gracilis'],
'biceps.femoris':['long head of S biceps femoris','short head of S biceps femoris'],'semitendinosus':['S semitendinosus'],'semimembranosus':['S semimembranosus'],
'gastrocnemius':['lateral head of S gastrocnemius','medial head of S gastrocnemius'],'soleus':['S soleus'],'popliteus':['S popliteus'],
'tibialis.anterior':['S tibialis anterior'],'tibialis.posterior':['S tibialis posterior'],'extensor.digitorum.longus':['S extensor digitorum longus'],'extensor.hallucis.longus':['S extensor hallucis longus'],'fibularis.longus':['S fibularis longus'],'fibularis.brevis':['S fibularis brevis'],'flexor.digitorum.longus':['S flexor digitorum longus'],'flexor.hallucis.longus':['S flexor hallucis longus'],
}
M={}
for k,ns in MUS.items():
    for s,t in(('L','left'),('R','right')):
        # 'M' files are mirrored duplicates of the same muscle; the plain file set is complete
        f=el(*[n.replace('S ',t+' ',1) for n in ns]);b=[x for x in f if not x.endswith('M')];M[f'm.{k}.{s}']=b or f
# side check
for k,f in M.items():
    c=np.mean([load(x)[0][:,0].mean() for x in f]);
    if (c>0)!=(k.endswith('.L')): print('ZIJDE?',k,round(c))
json.dump({k:v for k,v in M.items()},open('muscles.json','w'))
def mm(*ks,sides='LR'): return [f'm.{k}.{s}' for k in ks for s in sides]
col={}
G={'gyrus.frontalis.superior':'S superior frontal gyrus','gyrus.frontalis.medius':'S middle frontal gyrus','gyrus.frontalis.inferior':'S inferior frontal gyrus','gyrus.precentralis':'S precentral gyrus','gyrus.postcentralis':'S postcentral gyrus','gyrus.supramarginalis':'S supramarginal gyrus','gyrus.angularis':'S angular gyrus','gyrus.temporalis.medius':'S middle temporal gyrus','gyrus.temporalis.inferior':'S inferior temporal gyrus','gyrus.fusiformis':'S fusiform gyrus','gyrus.parahippocampalis':'S parahippocampal gyrus','gyrus.cinguli':'S cingulate gyrus','insula':'S insula','lobus.occipitalis':'S occipital lobe','hippocampus':'S hippocampus','amygdala':'S amygdala','nucleus.caudatus':'S caudate nucleus','putamen':'S putamen','globus.pallidus':'S globus pallidus','thalamus':'S thalamus','ventriculus.lateralis':'S lateral ventricle'}
BR={}
for k,n in G.items():
    for s,t in(('L','left'),('R','right')): BR[f'b.{k}.{s}']=el(n.replace('S ',t+' ',1))
for s,t in(('L','left'),('R','right')):
    BR[f'b.lobulus.parietalis.superior.{s}']=['FJ1835' if s=='L' else 'FJ1836']
    BR[f'b.gyrus.temporalis.superior.{s}']=el(f'anterior part of {t} superior temporal gyrus',f'posterior part of {t} superior temporal gyrus')
    used={x for k,v in BR.items() if k.endswith('.'+s) for x in v}
    par=set(el(f'{t} parietal lobe'))-used; fro=set(el(f'{t} frontal lobe'))-used;tem=set(el(f'{t} temporal lobe'))-used
    print(t,'rest',par,fro,tem)
for k,n in {'cerebellum':['cerebellum'],'pons':['pons'],'medulla.oblongata':['medulla oblongata'],'mesencephalon':['midbrain'],'corpus.callosum':['corpus callosum'],'ventriculus.tertius':['third ventricle'],'ventriculus.quartus':['fourth ventricle'],'hypothalamus':['hypothalamus'],'fornix':['fornix of forebrain'],'corpus.pineale':['pineal body'],'hypofyse':['pituitary gland'],'chiasma.opticum':['optic chiasm']}.items(): BR['b.'+k]=el(*n)
used={x for v in BR.values() for x in v}
print('brein rest',sorted(E1['brain']-used),[ [n for n in E1 if x in E1[n]][-3:] for x in sorted(E1['brain']-used)])
CX=(222,176,164);DP=(205,160,120);VT=(120,168,196);ST=(214,190,150)
def bcol(i):
    if 'ventriculus' in i: return VT
    if any(x in i for x in('thalamus','caudatus','putamen','pallidus','hippocampus','amygdala')): return DP
    if any(x in i for x in('cerebellum','pons','medulla','mesenc','callosum','fornix','pineale','hypofyse','chiasma')): return ST
    return CX
OR={}
print({n:len(E1[n]) for n in E1 if n in('liver','stomach','spleen','pancreas','duodenum','jejunum','ileum','cecum','ascending colon','transverse colon','descending colon','sigmoid colon','rectum','gallbladder','urinary bladder','left kidney','right kidney','heart','left lung','right lung','trachea','esophagus','appendix','skin','left ureter','right ureter','diaphragm','aorta','thyroid gland','uterus','prostate','left adrenal gland','right adrenal gland','inferior vena cava','abdominal aorta','larynx')})
OG={'hepar':['liver'],'gaster':['stomach'],'lien':['spleen'],'pancreas':['pancreas'],'duodenum':['duodenum'],'jejunum':['jejunum'],'ileum':['ileum'],'ileocaecaal':['cecum'],'appendix':['appendix'],'colon.ascendens':['ascending colon'],'colon.transversum':['transverse colon'],'colon.descendens':['descending colon'],'colon.sigmoideum':['sigmoid colon'],'rectum':['rectum'],'vesica.fellea':['gallbladder'],'vesica.urinaria':['urinary bladder'],'ren.L':['left kidney'],'ren.R':['right kidney'],'cor':['heart'],'bronchi.L':['left lung'],'bronchi.R':['right lung'],'trachea':['trachea'],'oesophagus':['esophagus'],'ureter.L':['left ureter'],'ureter.R':['right ureter'],'gl.suprarenalis.L':['left adrenal gland'],'gl.suprarenalis.R':['right adrenal gland'],'aorta.abdominalis':['abdominal aorta'],'gl.thyroidea':['thyroid gland']}
seen=set()
for k,n in OG.items():
    f=[x for x in el(*n) if x not in seen]; OR['o.'+k]=f
OR={k:v for k,v in OR.items() if v}
OC={'hepar':(150,78,62),'gaster':(206,140,126),'lien':(126,62,84),'pancreas':(222,184,120),'vesica.fellea':(110,140,84),'ren':(150,72,66),'cor':(176,66,62),'bronchi':(224,170,166),'trachea':(214,206,190),'oesophagus':(190,120,108),'ureter':(226,200,120),'gl':(222,170,90),'aorta':(196,52,48),'vesica.urinaria':(216,196,140),'duodenum':(214,156,118),'jejunum':(222,170,146),'ileum':(210,150,132),'ileocaecaal':(196,128,100),'appendix':(170,84,70),'colon':(204,148,112),'rectum':(184,116,96)}
def ocol(i):
    k=i[2:]
    return next(c for p,c in OC.items() if k.startswith(p))
FILES={**m,**M,**BR,**OR,'huid':el('skin')}
def color(i): return bcol(i) if i.startswith('b.') else ocol(i) if i.startswith('o.') else RED if i.startswith('m.') else (226,196,172) if i=='huid' else B
V=[]
def v(id,title,ids,cam,ori,w=1000,**k): V.append(dict(id=id,title=title,ids=[i for i in dict.fromkeys(ids) if FILES.get(i)],cam=cam,ori=ori,w=w,**k))
legb=leg+reg('been','bekken')+['sacrum','coccyx','T12']+lum
thigh=mm('gluteus.medius','tensor.fasciae.latae','psoas.major','iliacus','sartorius','rectus.femoris','vastus.lateralis','vastus.medialis','pectineus','adductor.longus','adductor.magnus','gracilis')
shank=mm('gastrocnemius','soleus','tibialis.anterior','extensor.digitorum.longus','extensor.hallucis.longus','fibularis.longus','fibularis.brevis','popliteus','tibialis.posterior','flexor.digitorum.longus','flexor.hallucis.longus')
post=mm('gluteus.maximus','biceps.femoris','semitendinosus','semimembranosus','vastus.intermedius','adductor.brevis')
v('spier.been.voor','Spieren van heup en been, vooraanzicht',legb+thigh+shank+post,ANT,AO,800)
v('spier.been.achter','Spieren van heup en been, achteraanzicht',legb+thigh+shank+post,POST,PO,800)
v('spier.dij.voor','Spieren van het bovenbeen, vooraanzicht',legb+thigh+post+mm('gastrocnemius'),ANT,AO,1000,bounds=['femur.L','femur.R','patella.L','patella.R'],pad=.08)
v('spier.dij.diep','Diepere spieren van het bovenbeen, vooraanzicht',legb+mm('vastus.intermedius','vastus.lateralis','vastus.medialis','adductor.brevis','adductor.magnus','iliacus','psoas.major','gluteus.minimus'),ANT,AO+' De oppervlakkige spieren zijn weggelaten.',1000,bounds=['femur.L','femur.R','patella.L','patella.R'],pad=.08)
v('spier.dij.achter','Spieren van heup en bovenbeen, achteraanzicht',legb+thigh+post+mm('gastrocnemius'),POST,PO,1000,bounds=['femur.L','femur.R','coxae.L','coxae.R'],pad=.05)
v('spier.heup.diep','Diepe heupspieren, achteraanzicht',legb+mm('gluteus.medius','gluteus.minimus','piriformis','adductor.magnus','biceps.femoris','semimembranosus'),POST,PO+' De grootste bilspier is weggelaten.',1000,bounds=['coxae.L','coxae.R'],pad=.14)
for s,t in(('L','linker'),('R','rechter')):
    sh=[x for x in shank if x.endswith('.'+s)];bb=[f'tibia.{s}',f'fibula.{s}',f'femur.{s}',f'patella.{s}']+side(reg('been'),s)
    v(f'spier.kuit.voor.{s}','Spieren van het onderbeen, vooraanzicht',bb+sh,ANT,f'Vooraanzicht van het {t}onderbeen.',560,bounds=[f'tibia.{s}'],pad=.09)
    v(f'spier.kuit.buiten.{s}','Spieren van het onderbeen, buitenzijde',bb+sh,FL if s=='L' else FR,f'Buitenzijde van het {t}onderbeen.',560,bounds=[f'tibia.{s}'],pad=.09)
    v(f'spier.kuit.achter.{s}','Spieren van het onderbeen, achteraanzicht',bb+sh,POST,f'Achteraanzicht van het {t}onderbeen.',560,bounds=[f'tibia.{s}'],pad=.09)
    aa=side(arm,s);am=[x for x in mm('deltoideus','biceps.brachii','triceps.brachii','brachialis','coracobrachialis','brachioradialis','flexor.carpi.radialis','palmaris.longus','flexor.digitorum.superficialis','extensor.digitorum','extensor.carpi.ulnaris','extensor.carpi.radialis.longus','extensor.carpi.radialis.brevis','anconeus','supinator','pronator.quadratus','infraspinatus','teres.major','teres.minor','supraspinatus','subscapularis',sides=s)]
    v(f'spier.arm.voor.{s}','Spieren van de arm, vooraanzicht',aa+am,ANT,f'Vooraanzicht van de {t}arm, handpalm naar voren.',720)
    v(f'spier.arm.achter.{s}','Spieren van de arm, achteraanzicht',aa+am,POST,f'Achteraanzicht van de {t}arm.',720)
trunk=ribs+thor+cerv+lum+['sternum','scapula.L','scapula.R','clavicula.L','clavicula.R','humerus.L','humerus.R','coxae.L','coxae.R','sacrum']+skull
v('spier.romp.voor','Spieren van hals, borst en schouder, vooraanzicht',trunk+mm('pectoralis.major','deltoideus','sternocleidomastoideus','trapezius','serratus.anterior','biceps.brachii','brachialis','subscapularis'),ANT,AO,1100,bounds=['scapula.L','scapula.R','humerus.L','humerus.R','C2'],pad=.02)
v('spier.schouder.achter','Spieren van de schouder, achteraanzicht',trunk+mm('trapezius','deltoideus','infraspinatus','teres.major','teres.minor','triceps.brachii'),POST,PO+' De brede rugspier is niet afgebeeld.',1100,bounds=['scapula.L','scapula.R','humerus.L','humerus.R','C2'],pad=.02)
v('spier.schouder.diep','Diepe schouderspieren, achteraanzicht',trunk+mm('supraspinatus','infraspinatus','teres.major','teres.minor','rhomboideus.major','rhomboideus.minor','levator.scapulae','triceps.brachii'),POST,PO+' De oppervlakkige rugspieren en de deltaspier zijn weggelaten.',1100,bounds=['scapula.L','scapula.R','C2'],pad=.06)
cort=[k for k in BR if not any(x in k for x in('nucleus','putamen','pallidus','hippocampus','amygdala','ventriculus','.thalamus'))]
v('brein.links','Hersenen, zijaanzicht',cort,FL,LL,1100)
v('brein.rechts','Hersenen, zijaanzicht',cort,FR,RR,1100)
v('brein.boven','Hersenen, van boven',cort,SUP,'Van boven gezien, voorkant boven. De linkerkant van de persoon staat links in beeld.',900)
v('brein.onder','Hersenen, van onderen',cort,INF,'Van onderen gezien, voorkant boven. De linkerkant van de persoon staat rechts in beeld.',900)
def half(s): return lambda c,o:(c[:,0]<.5) if s=='R' else (c[:,0]>-.5)
hem=[k for k in BR if not any(x in k for x in('nucleus','putamen','pallidus','hippocampus','amygdala','ventriculus.lat'))]
v('brein.midden.R','Hersenen, binnenzijde',[k for k in hem if not k.endswith('.L')],FL,'Rechterhelft van de hersenen, vanaf het midden bekeken. De voorkant wijst naar links.',1100,clip=half('R'))
if 0: v('brein.midden.L','Hersenen, binnenzijde',[k for k in hem if not k.endswith('.R')],FR,'Linkerhelft van de hersenen, vanaf het midden bekeken. De voorkant wijst naar rechts.',1100,clip=half('L'))
dp=[k for k in BR if any(x in k for x in('nucleus','putamen','pallidus','hippocampus','amygdala','.thalamus'))]
st=['b.pons','b.medulla.oblongata','b.mesencephalon']
v('brein.kernen.links','Diepe kernen en hersenstam, zijaanzicht',dp+st,FL,LL+' De hersenschors is weggelaten.',1000)
v('brein.kernen.rechts','Diepe kernen en hersenstam, zijaanzicht',dp+st,FR,RR+' De hersenschors is weggelaten.',1000)
v('brein.kernen.voor','Diepe kernen en hersenstam, vooraanzicht',dp+st,ANT,AO+' De hersenschors is weggelaten.',1000)
v('brein.kernen.boven','Diepe kernen, van boven',dp,SUP,'Van boven gezien, voorkant boven. De linkerkant van de persoon staat links in beeld.',900)
vt=[k for k in BR if 'ventriculus' in k]
v('brein.ventrikels.links','Hersenventrikels, zijaanzicht',vt,FL,LL,1000)
v('brein.ventrikels.voor','Hersenventrikels, schuin van voren',vt,((-.5,.8,-.15),(0,0,1)),'Schuin van links voor.',900)
v('brein.stam.links','Hersenstam en kleine hersenen, zijaanzicht',st+['b.cerebellum'],FL,LL,900)
v('brein.schedel.voor','Hoofd, vooraanzicht',skull,ANT,AO,900)
v('brein.schedel.open','Hoofd met geopende schedel, zijaanzicht',skull+cort,FL,LL+' De linkerhelft van het schedeldak is weggelaten.',1100,clip=lambda c,o: np.ones(len(c),bool) if o.startswith('b.') else ((c[:,0]<2)|(c[:,2]<1500)))
v('brein.schedel.links','Hoofd, zijaanzicht',skull,FL,LL,1100)
tor=ribs+thor+lum+['sacrum','coccyx','coxae.L','coxae.R']
org=list(OR)
v('organen.voor','Organen van borst en buik, vooraanzicht',tor+[o for o in org if o not in('o.ureter.L','o.ureter.R')],ANT,AO+' De ribben en het borstbeen zijn weggelaten.',900)
V[-1]['ids']=[i for i in V[-1]['ids'] if not i.startswith('rib')]
v('organen.ribben','Borstkas met organen, vooraanzicht',tor+['sternum']+org,ANT,AO,900)
bk=[o for o in org if not any(x in o for x in('bronchi','cor','trachea','thyro'))]
v('buik.voor','Buikorganen, vooraanzicht',lum+['sacrum','coxae.L','coxae.R']+bk,ANT,AO,1000)
v('buik.dikkedarm','Dikke darm, vooraanzicht',lum+['sacrum','coxae.L','coxae.R']+[o for o in bk if any(x in o for x in('colon','ileocaecaal','appendix','rectum'))],ANT,AO+' De andere buikorganen zijn weggelaten.',900)
v('buik.diep','Diepe buikorganen, vooraanzicht',lum+['sacrum','coxae.L','coxae.R','T12']+[o for o in bk if any(x in o for x in('pancreas','duodenum','ren','ureter','supra','aorta','urinaria','lien','rectum'))],ANT,AO+' Lever, maag en darmen zijn weggelaten.',900)
v('buik.achter','Organen, achteraanzicht',ribs+thor+lum+['sacrum','coxae.L','coxae.R']+[o for o in org if any(x in o for x in('ren','supra','bronchi','lien','ureter'))],POST,PO,900)
v('buik.links','Organen, zijaanzicht',lum+thor+['sacrum','coxae.R']+[o for o in org if o not in('o.bronchi.R','o.ren.R')],FL,LL,900)
v('buik.huid','Romp, vooraanzicht',['huid'],ANT,AO,900,clip=lambda c,o:(c[:,2]>815)&(c[:,2]<1330)&(abs(c[:,0])<185))
def one(i):
    x=V[i];out,O,ids=render([(k,FILES[k],color(k)) for k in x['ids']],*x['cam'],x['w'],pad=x.get('pad',.04),bounds=x.get('bounds'),clip=clipmaker(x.get('clip')))
    Image.fromarray(out).save(OUT+fid(x['id'])+'.webp',quality=84,method=6,alpha_quality=80)
    return {'id':x['id'],'file':fid(x['id'])+'.webp','width':out.shape[1],'height':out.shape[0],'title':x['title'],'orientation':x['ori'],'regions':regions(O,ids)}
if __name__=='__main__':
    with cf.ProcessPoolExecutor(4,mp_context=__import__("multiprocessing").get_context("fork")) as p: R=list(p.map(one,range(len(V))))
    json.dump(R,open('more-media.json','w'),ensure_ascii=False)
    seen={}
    for r in R:
        for g in r['regions']:
            xs=[p[0] for q in g['polygons'] for p in q];ys=[p[1] for q in g['polygons'] for p in q]
            if g['id'][1]=='.' and g['area']*r['width']*r['height']>=350 and min((max(xs)-min(xs))*r['width'],(max(ys)-min(ys))*r['height'])>=14: seen.setdefault(g['id'],[]).append(r['id'])
    json.dump(seen,open('more-seen.json','w'),indent=0)
    print(len(R),sum(os.path.getsize(OUT+r['file']) for r in R)//1024,'kB')
