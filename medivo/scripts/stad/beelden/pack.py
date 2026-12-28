import json,shutil,os
from PIL import Image
D=os.environ['MEDIVO_ROOT'].rstrip('/')+'/src/lib/city/data/media/';P=os.environ['MEDIVO_ROOT'].rstrip('/')+'/public/images/stad/anatomie/'
os.makedirs(D,exist_ok=True);shutil.rmtree(P,ignore_errors=True);os.makedirs(P)
A=json.load(open('skelet-media.json'))+json.load(open('more-media.json'))
H=next(r for r in A if r['id']=='buik.huid')
if H['width']==900:
    im=Image.open('media/'+H['file']).crop((105,464,795,1125));im.save('media/'+H['file'],quality=84,method=6)
    H['width'],H['height']=im.size;H['title']='Buik, vooraanzicht'
    xs=[0.02,.30,.68,.98];ys=[.02,.38,.76,.98];nm=[['regio.hypochondriaca.R','regio.epigastrica','regio.hypochondriaca.L'],['regio.lumbalis.R','regio.umbilicalis','regio.lumbalis.L'],['regio.inguinalis.R','regio.pubica','regio.inguinalis.L']]
    H['regions']=[{'id':nm[j][i],'area':round((xs[i+1]-xs[i])*(ys[j+1]-ys[j]),4),'polygons':[[[xs[i],ys[j]],[xs[i+1],ys[j]],[xs[i+1],ys[j+1]],[xs[i],ys[j+1]]]]} for j in range(3) for i in range(3)]
    H['orientation']+=' De buik is verdeeld in negen gebieden.'
def simp(p): return [round(v*2000) for q in p for v in q]
packs={}
for r in A:
    k='brein' if r['id'].startswith('brein') else 'spieren' if r['id'].startswith('spier') else 'organen' if r['id'].startswith(('organen','buik')) else 'skelet'
    packs.setdefault(k,[]).append({'id':r['id'],'file':r['file'],'w':r['width'],'h':r['height'],'title':r['title'],'orientation':r['orientation'],
      'r':[[g['id'],g['area'],[simp(p) for p in g['polygons']]] for g in r['regions']]})
    shutil.copy('media/'+r['file'],P)
for k,v in packs.items():
    json.dump(v,open(D+k+'.json','w'),ensure_ascii=False,separators=(',',':'));print(k,len(v),os.path.getsize(D+k+'.json')//1024)
