import numpy as np, os, json, cv2
from numba import njit
ROOT=os.environ['BP3D_ROOT'].rstrip('/')+'/'
_c={}
def load(f):
    if f in _c: return _c[f]
    p=ROOT+'x/'+f+'.obj'
    if not os.path.exists(p): p=ROOT+'y/'+f+'.obj'
    V=[];F=[]
    for l in open(p):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('f '):
            a=[int(t.split('/')[0])-1 for t in l.split()[1:]]
            for k in range(1,len(a)-1): F.append((a[0],a[k],a[k+1]))
    V=np.array(V);F=np.array(F)
    # weld + smooth normals
    q=np.round(V,3);u,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.reshape(-1);F=inv[F]
    n=np.cross(u[F[:,1]]-u[F[:,0]],u[F[:,2]]-u[F[:,0]]);N=np.zeros_like(u)
    for k in range(3): np.add.at(N,F[:,k],n)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    _c[f]=(u,F,N);return _c[f]
@njit(cache=True)
def raster(P,F,N,oid,W,H,Z,I,NB):
    for t in range(F.shape[0]):
        a,b,c=F[t]
        x0,y0,z0=P[a];x1,y1,z1=P[b];x2,y2,z2=P[c]
        d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12: continue
        for y in range(max(0,int(np.floor(min(y0,y1,y2)))),min(H-1,int(np.ceil(max(y0,y1,y2))))+1):
            for x in range(max(0,int(np.floor(min(x0,x1,x2)))),min(W-1,int(np.ceil(max(x0,x1,x2))))+1):
                w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d; w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d; w0=1-w1-w2
                if w0<-1e-6 or w1<-1e-6 or w2<-1e-6: continue
                z=w0*z0+w1*z1+w2*z2
                if z<Z[y,x]:
                    Z[y,x]=z;I[y,x]=oid
                    for k in range(3): NB[y,x,k]=w0*N[a,k]+w1*N[b,k]+w2*N[c,k]
def render(objs,look,up,width,pad=.04,bounds=None,ss=2,clip=None,rot=None):
    """objs: [(id,[files],(r,g,b))]; look = view direction (camera -> subject). Returns rgb, idbuffer(size), scale."""
    look=np.array(look,float);look/=np.linalg.norm(look);up=np.array(up,float);up-=look*up.dot(look);up/=np.linalg.norm(up)
    right=np.cross(look,up); R=np.stack([right,-up,look]) # screen x, y(down), depth
    M=[]
    for oid,files,col in objs:
        for f in files:
            V,F,N=load(f)
            if clip is not None:
                keep=clip(V[F].mean(1),oid)
                if not keep.any(): continue
                F=F[keep]
            if rot: V,N=rot(oid,V,N)
            M.append((oid,V@R.T,F,N@R.T,col))
    if bounds is None:
        A=np.concatenate([m[1][np.unique(m[2])] for m in M]);lo=A.min(0)[:2];hi=A.max(0)[:2]
    else:
        ids=set(bounds);A=np.concatenate([m[1][np.unique(m[2])] for m in M if m[0] in ids]);lo=A.min(0)[:2];hi=A.max(0)[:2]
    m=pad*max(hi-lo);lo=lo-m;hi=hi+m
    s=width*ss/(hi[0]-lo[0]);W=width*ss;H=int(round((hi[1]-lo[1])*s));H+=(-H)%ss
    Z=np.full((H,W),1e18);I=np.full((H,W),-1,np.int32);NB=np.zeros((H,W,3))
    ids=[];cols=[]
    for k,(oid,P,F,N,col) in enumerate(M):
        Q=P.copy();Q[:,0]=(P[:,0]-lo[0])*s;Q[:,1]=(P[:,1]-lo[1])*s
        raster(Q,F.astype(np.int64),N,k,W,H,Z,I,NB);ids.append(oid);cols.append(col)
    n=NB/(np.linalg.norm(NB,axis=2,keepdims=True)+1e-9); n[n[:,:,2]>0]*=-1
    L=np.array([-.45,-.65,-.75]);L/=np.linalg.norm(L);lam=np.clip((n@L),0,1);rim=np.clip(-n[:,:,2],0,1)
    shade=.34+.5*lam+.2*rim
    # screen-space occlusion: pixels lying deeper than their surroundings get darker
    zz=np.where(I>=0,Z,np.nan);far=np.nanmax(zz);zf=np.where(I>=0,Z,far)
    for rad,st in((3*ss,.30),(12*ss,.42)):
        bl=cv2.GaussianBlur(zf.astype(np.float32),(0,0),rad);diff=np.clip((zf-bl)/(rad/s*2.2),0,1);shade*=1-st*diff
    base=np.array([(0,0,0)]+[tuple(c) for c in cols],float)[I+1]
    img=base*np.clip(shade,0,1.12)[:,:,None]
    # contour lines between objects and at depth jumps
    oid_idx={o:i for i,o in enumerate(dict.fromkeys(ids))};mp=np.array([oid_idx[o] for o in ids]+[-1]);O=mp[I]
    e=np.zeros((H,W),bool);e[:,1:]|=O[:,1:]!=O[:,:-1];e[1:]|=O[1:]!=O[:-1]
    e=cv2.dilate(e.astype(np.uint8),np.ones((ss,ss),np.uint8))>0
    img[e]=img[e]*.25+np.array([44,50,62])*.75
    bgmask=(I<0)&~e; a=np.where(bgmask,0,255).astype(np.uint8)
    img=np.clip(img,0,255).astype(np.uint8);img[bgmask]=(44,50,62)
    out=cv2.resize(np.dstack([img,a]),(width,H//ss),interpolation=cv2.INTER_AREA)
    return out,O[::ss,::ss],list(oid_idx)
def regions(O,ids,only=None,minpx=30,eps=1.3):
    H,W=O.shape;res=[]
    for i,o in enumerate(ids):
        if only is not None and o not in only: continue
        m=(O==i).astype(np.uint8);area=int(m.sum())
        if area<minpx: continue
        cs,_=cv2.findContours(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        ps=[]
        for c in sorted(cs,key=cv2.contourArea,reverse=True)[:6]:
            if cv2.contourArea(c)<max(10,area*.03): continue
            p=cv2.approxPolyDP(c,eps,True).reshape(-1,2)
            if len(p)>=3: ps.append([[round((x+.5)/W,4),round((y+.5)/H,4)] for x,y in p.tolist()])
        if ps: res.append({'id':o,'polygons':ps,'area':round(area/(W*H),5)})
    return res
