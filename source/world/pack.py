# faces.bin -> site/w/*.webp : one picture per stretch of the world, one byte per value, sorted so it packs small
import numpy as np,json,os,io
from PIL import Image
a=np.fromfile('faces.bin',np.uint8).reshape(-1,32)[:,:24].astype(np.uint8);y=a[:,1]+256*a[:,2].astype(int)
m=json.load(open('meta.json'));SITE=os.environ.get('SITE','../../public');OUT=SITE+'/w/';os.makedirs(OUT,exist_ok=True)
q=a[:,8:].astype(int);a[:,8:]=np.minimum(255,((q+3)//6)*6) # 43 steps of light each is plenty
SP=16;REG=[-1,12,22,30,40,51,66] # chunks of 16 blocks, files of several chunks
idx=[];tot=0
for r in range(len(REG)-1):
    sel=np.nonzero((y//SP>=max(0,REG[r]))&(y//SP<REG[r+1]))[0];b=a[sel];yy=y[sel];o=np.lexsort((b[:,3],b[:,0],yy,b[:,4],yy//SP));b=b[o];yy=yy[o]
    parts=[];k=(yy//SP)*8+b[:,4];u,st=np.unique(k,return_index=True);en=list(st[1:])+[len(b)]
    parts=[[int(kk//8),int(kk%8),int(s),int(e-s)] for kk,s,e in zip(u,st,en)]
    f=b.T.copy();f[1]=(yy%SP).astype(np.uint8);f=np.delete(f,2,0).reshape(-1) # 23 planes
    W=1536;n=-(-len(f)//(3*W));im=np.zeros((n*W*3),np.uint8);im[:len(f)]=f;Image.fromarray(im.reshape(n,W,3)).save(f'{OUT}{r}.webp',lossless=True,quality=100,method=6,exact=True);sz=os.path.getsize(f'{OUT}{r}.webp');tot+=sz;idx.append(dict(n=len(b),p=parts));print(r,len(b),sz)
print('total',tot/1e6)
m2={k:m[k] for k in('o','at','win','tops','posts','lib','mlamps','road','mat','fire')};m2['lights']=[[l['p'],l['k']] for l in m['lights']];m2['files']=idx;m2['span']=SP;m2['wall']=''.join(''.join(map(str,c)) for c in m['wall'])
open(SITE+'/world-data.js','w').write('window.WORLD='+json.dumps(m2,separators=(',',':'))+';');print(os.path.getsize(SITE+'/world-data.js'))
# which cells are solid, one bit each, so blocks can be taken out and the rock behind them shown
g=np.fromfile('grid.bin',np.uint8)!=0;b=np.packbits(g);W=1050;n=-(-len(b)//(3*W));im=np.zeros(n*W*3,np.uint8);im[:len(b)]=b;Image.fromarray(im.reshape(n,W,3)).save(OUT+'solid.webp',lossless=True,quality=100,method=6,exact=True);print('solid',os.path.getsize(OUT+'solid.webp'))
