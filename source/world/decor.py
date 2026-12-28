# the small things that make the place lived in: waterfalls, awnings, flower boxes, a bridge, flowers. Read by world.py and world_tall.py
# after everything else is placed, with its own dice, so nothing else moves
d_=np.random.default_rng(21);I['bloom']=30;at=lambda x,y,z:G[int(x)-X0,int(y)-Y0,int(z)-Z0] if 0<=int(x)-X0<NX and 0<=int(y)-Y0<NY and 0<=int(z)-Z0<NZ else 1
def add(x,y,z,m):
    if at(x,y,z)==0: put(x,y,z,m);return True
GREEN=(I['leaf'],I['leaf2'],I['trunk'],I['moss'])
def surf(x,y):
    c=G[int(x)-X0,int(y)-Y0];k=np.nonzero((c>0)&(c!=I['leaf'])&(c!=I['leaf2'])&(c!=I['trunk']))[0];return int(k[-1])+Z0 if len(k) else Z0
def fall(sd,y0,w,x0,reach=34,top=30): # a stream that comes down the steps of a hillside into the water
    for b in range(y0,y0+w):
        a=x0
        while abs(a)<118 and surf(a,b)<0: a+=sd
        prev=-1;s0=a
        while abs(a-s0)<reach and abs(a)<118:
            wob=int(round(1.6*math.sin((a-s0)*.21)));y=b+wob;h=surf(a,y)
            if h>top: break
            for z in range(max(h,0)+1,NZ+Z0):
                if at(a,y,z) in GREEN: put(a,y,z,0)
            for z in range(min(prev+1,h),h+1): put(a,y,z,'sand')
            prev=h;a+=sd
        # stones where it lands
    for _ in range(9): u=s0-sd*int(d_.integers(0,4));v=y0+int(d_.integers(-3,w+3));add(u,v,-1,'stone')
fall(1,8,6,60,44,44);fall(-1,300,5,-24);fall(1,322,5,24);fall(-1,806,5,-30);fall(1,848,6,18,40)
# ---- the city: awnings over the quay, flowers under the windows, a bridge
oy=OB[1]
for i,(sd,x0,x1,b,dd,h) in enumerate(BL):
    fx=x0 if sd>0 else x1-1
    if i%3!=1:
        for v in range(b+1,b+dd-1):
            m='roof' if (v-b)//1%2 else 'page'
            for u in(1,2): add(fx-sd*u,v+oy,5,m) if h>12 else 0
    for v in(b,b+dd-1):
        if d_.random()<.6: add(fx-sd*2,v+oy,1,'wood') and add(fx-sd*2,v+oy,2,'leaf2')
for w_ in win:
    n=w_['n'];lo=w_['a']
    for e in(0,1):
        x=lo[0]+.5+(n[0]*1.0 if n[0] else e);y=lo[1]+.5+(n[1]*1.0 if n[1] else e);z=lo[2]+.5-1
        add(math.floor(x),math.floor(y)+oy,z,'bloom' if d_.random()<.55 else 'leaf2')
for a in range(-17,18): # an arch from quay to quay
    z=int(round(17.5-(a/17.)**2*11))
    for v in range(4):
        for k in(0,1): put(a,186+v,z-k,'pale' if k==0 or v in(0,3) else 'city')
        if v in(0,3): put(a,186+v,z+1,'pale' if a%4==0 else 'stone')
        if abs(a)>12:
            for k in range(1,z-1): put(a,186+v,k,'city')
# ---- flowers and low bushes: along the road, on the hills
f1=vn((np.arange(NX)[:,None]+X0)*.35,(np.arange(NY)[None]+Y0)*.35,31)
for _ in range(5200):
    i=int(d_.integers(3,NX-3));j=int(d_.integers(270,NY-60));a,b=i+X0,j+Y0
    if 374<b<628:
        dd=abs(a-cx[0,j])
        if not 8<dd<34: continue
    elif not 720<b<930: continue
    z=surf(a,b)
    if z<0 or z>30 or at(a,b,z)!=I['moss'] or f1[i,j]<.56: continue
    add(a,b,z+1,'bloom' if d_.random()<.6 else 'leaf2')
for _ in range(900):
    i=int(d_.integers(170,NX-3));j=int(d_.integers(90,200));a,b=i+X0,j+Y0;z=surf(a,b)
    if z>0 and at(a,b,z)==I['moss'] and f1[i,j]>.55: add(a,b,z+1,'bloom' if d_.random()<.5 else 'leaf2')
