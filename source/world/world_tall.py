# One world for the whole site, made of blocks: sea, city, lake, wall, forest road, library, bay.
# x is across, y is the way you fly, z is up. The water sits at z = -.5. python3 world.py -> grid.bin, meta.json
import numpy as np,json,math
X0,Y0,Z0=-120,-130,-3;NX,NY,NZ=240,1050,70
G=np.zeros((NX,NY,NZ),np.uint8);L=np.zeros((NX,NY,NZ),np.uint8) # material, and which light a glowing block belongs to
MAT=['air','rock','moss','stone','gate','leaf','city','pale','roof','ta','tb','tc','td','road','trunk','wood','shelf','b0','b1','b2','b3','b4','b5','page','wall','glow','sand','leaf2','slab']
I={m:i for i,m in enumerate(MAT)}
def vn(x,y,s):
    def h(i,j): v=np.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-np.floor(v)
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));i,j=np.floor(x),np.floor(y);f,g=x-i,y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g
def put(x,y,z,m,l=0):
    x,y,z=int(x)-X0,int(y)-Y0,int(z)-Z0
    if 0<=x<NX and 0<=y<NY and 0<=z<NZ: G[x,y,z]=I[m] if isinstance(m,str) else m;L[x,y,z]=l
def box(x0,x1,y0,y1,z0,z1,m): G[max(0,x0-X0):max(0,x1-X0),max(0,y0-Y0):max(0,y1-Y0),max(0,z0-Z0):max(0,z1-Z0)]=I[m]
lights=[] # every light: position, colour group, reach
def light(p,kind,power,r): lights.append(dict(p=[float(v) for v in p],k=kind,w=power,r=r));return len(lights) # ids start at 1
x=np.arange(NX)[:,None]+X0+0.;y=np.arange(NY)[None]+Y0+0.
def ss(a,b,v): t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
OB=(0,130);OT=(4,292);OC=(0,366);ON=(0,404);OL=(0,652);OM=(-17,782)
# ---- the ground: one height for every column
n=vn(x/16.,y/16.,3)*.62+vn(x/6.,y/6.,8)*.28+vn(x/36.,y/36.,5)*.6
fine=vn(x/2.1,y/2.1,2)*2.2
bay=lambda e,w,h:np.where(np.abs(x+5*np.sin(y/25.))-e>0,n*h*np.clip((np.abs(x+5*np.sin(y/25.))-e)/w,0,1.5)**.8+fine-1.2,-2)
sea=bay(80+.0*y,30,40);sea=np.where(sea>0,sea*(.35+.65*ss(-60,40,y)),sea)
# a few far islands the canal hides
city=np.where(np.abs(x)<13,-2,np.where(np.abs(x)<82,-1,(np.abs(x)-82)*.9*n+fine))
lake=bay(58-34*ss(330,362,y),24,46)
cx=22*np.sin((y-ON[1])/27.)*(.35+(y-ON[1])/160.);cx=cx*ss(384,424,y)*(1-ss(580,622,y));d=np.abs(x-cx)
forest=(vn(x/18.,y/18.,3)*.65+vn(x/6.,y/6.,9)*.35)*np.clip((d-7)/36.,0,1.6)**.8*34-.2;forest=np.where(d<7,0,forest)
lib=np.where(np.abs(x)<24,0,(np.abs(x)-24)*.55*n+fine)
far=np.clip((y-(OM[1]+84))/20,0,1);lx=np.where(x<OM[0],np.clip((OM[0]-x-17-.10*(y-OM[1]))/9,0,1),np.clip((x-OM[0]-25-.16*(y-OM[1]))/9,0,1))
n2=vn(x/9.,y/9.,3)*.6+vn(x/4.,y/4.,8)*.28+vn(x/21.,y/21.,5)*.7
mbay=(n2*22+vn(x/2.3,y/2.3,2)*2.5)*np.maximum(lx,far*.9)*(.45+.55*np.clip((y-OM[1])/50,0,1))-3
def mixat(a,b,p,w): k=ss(p-w,p+w,y);return a*(1-k)+b*k
H=mixat(sea,city,72,8);H=mixat(H,lake,230,7);H=mixat(H,forest,376,3);H=mixat(H,lib,624,8);H=mixat(H,mbay,722,8)
# cliffs that carry the wall
cl=(ss(352,366,y)*(1-ss(372,392,y)))*ss(32,46,np.abs(x));H=np.where(cl>.02,np.maximum(H,cl*(38+12*n)),H)
H=np.where(H>4,np.round(H/3)*3+np.round(vn(x/3.,y/3.,11)*1.4),np.round(H));inwater=((y<74)&(np.abs(x)<200))|(y>=228)&(y<366)|(y>720)
H=np.where((np.abs(x)<13)&(y>66)&(y<236),-2,H);H=np.clip(H,-3,60)
for k in range(NZ): G[:,:,k]=np.where(H>=k+Z0,I['rock'],0)
top=vn(x*.12,y*.12,21)*2.4+.75-1.2+vn(x*.5,y*.5,9)*.5
zz=np.clip(H-Z0,0,NZ-1).astype(int);ii,jj=np.nonzero((H>=1)&(top>.42)&(y>-200));G[ii,jj,zz[ii,jj]]=I['moss']
r=np.random.default_rng(4)
def pine(x,y,z,h):
    x,y,z=int(x),int(y),int(z);lf=I['leaf'] if r.random()<.7 else I['leaf2']
    for i in range(1,3): put(x,y,z+i,'trunk')
    for i in range(2,h):
        w=(h-i)*.23*(1 if i%3 else .62)+.3;R=int(w)
        for a in range(-R,R+1):
            for b in range(-R,R+1):
                if a*a+b*b<=w*w+.3 and (a==b==0 or r.random()>.06): put(x+a,y+b,z+i,lf)
    put(x,y,z+h,lf)
def trees(cnt,y0,y1,ok,lo=8,hi=17):
    for _ in range(cnt):
        i=int(r.integers(4,NX-4));j=int(r.integers(y0-Y0,y1-Y0));z=H[i,j]
        if z<1 or abs(H[i+1,j]-z)>1 or abs(H[i,j-1]-z)>1 or z>44 or not ok(i+X0,j+Y0): continue
        pine(i+X0,j+Y0,z,int(r.integers(lo,hi)))
trees(1500,-60,74,lambda a,b:abs(a)>70);trees(700,236,352,lambda a,b:abs(a)>40);trees(2300,384,640,lambda a,b:abs(a-cx[0,b-Y0])>13 and not(abs(a)<30 and b>610),7,15);trees(600,628,900,lambda a,b:abs(a)>34 or b>880,7,14);trees(400,90,230,lambda a,b:abs(a)>84)
# ---- MUKUL, in stone, standing in the sea
q=np.random.default_rng(3);HT=25;s=5;D=8
def letter(c,x0,y0):
    W={'M':23,'U':19,'K':20,'L':15}[c]
    for i in range(W):
        for z in range(-2,HT):
            t=HT-1-z
            if c=='M': k=min(i,W-1-i);v=k<s or (HT-1-(k-s+1)*1.75-7.5<z<=HT-1-(k-s+1)*1.75)
            if c=='U': v=(i<s or i>=W-s or z<7) and not(z<1 and (i<1 or i>=W-1))
            if c=='L': v=i<s or z<6
            if c=='K': m=HT/2.;e=abs(z-m)*.92+3.2;v=i<s or (e-3.4<=i-1<=e+3.4 and i<W)
            if not v: continue
            for d_ in range(D):
                if z>=HT-2 and q.random()<.14+.22*(z==HT-1): continue
                put(x0+i,y0+d_,z,'stone')
    # the rocks it stands on
    for a in range(x0-3,x0+W+3):
        for b in range(y0-4,y0+D+3):
            if q.random()>.45 and G[a-X0,b-Y0,-1-Z0]==0: put(a,b,-1,'stone')
    return W
def lamp(p,kind,w=1.,rr=42,face=(0,-1,0)): # one glowing block, its light just in front of it
    i=light((p[0]+face[0]*1.05,p[1]+face[1]*1.05,p[2]+face[2]*1.05),kind,w,rr);put(*p,'glow',i);return i
M1={}
UP=29 # tall screens: MU stands on a shelf over KUL
def letter_up(c,x0,y0):
    global put,G
    before=G.copy();p0=put
    def put(x,y,z,m,l=0): p0(x,y,z+UP,m,l) if z>=0 else None
    globals()['put']=put;W=letter(c,x0,y0);globals()['put']=p0;return W
def one(t,c,cur,z0):
    W=letter(c,cur,0) if not z0 else letter_up(c,cur,0)
    P={'M':[(cur+2,0,4),(cur+W-3,0,4),(cur+W//2,0,HT-13)],'U':[(cur+2,0,9),(cur+W//2,0,2),(cur+W-3,0,9)],'K':[(cur+2,0,5),(cur+W-5,0,3)],'L':[(cur+2,0,12),(cur+W-3,0,2)]}[c]
    M1[t]=[lamp((p[0],p[1],p[2]+z0),'word') for p in P]
X=dict(M=-30,U=2,K=-31,u=-4,L=22)
one(0,'M',X['M'],UP);one(1,'U',X['U'],UP);one(2,'K',X['K'],0);one(3,'U',X['u'],0);one(4,'L',X['L'],0);cur=43
box(-33,38,-1,9,25,29,'pale')
r2=r;r=np.random.default_rng(8);pine(32,4,28,15);r=r2
print('word ends',cur-6)
# ---- ReferrAI: a city on a canal, 68 windows
g=np.random.default_rng(12);oy=OB[1];k=0;win=[];BL=[]
def shell(x0,x1,y0,y1,z0,z1,m,skip=()):
    for a in range(x0,x1):
        for b in range(y0,y1):
            for z in range(z0,z1): put(a,b+oy,z,m)
    for e in skip: put(e[0],e[1]+oy,e[2],0)
for sd in(-1,1):
    for a in range(13,82):
        for b in range(-62,98):
            put(sd*a,b+oy,0,'pale' if a<17 or (a*7+b*3)%5<3 else 'city');put(sd*a,b+oy,-1,'pale')
            if a==13 and b%7==0: put(sd*a,b+oy,1,'pale')
HH=[24,17,30,21,36,26,31,40, 20,33,18,27,23,38,29,34];need=[4,4,4,4,5,4,4,4, 4,5,4,4,5,4,4,5]
for sd in(-1,1):
    b=-20
    for q_ in range(8):
        w=int(g.integers(6,9));dd=int(g.integers(7,10));h=HH[k];a0=18+int(g.integers(0,3));x0,x1=(a0,a0+w) if sd>0 else (-a0-w+1,-a0+1);fx=x0 if sd>0 else x1-1;n_=need[k];c=0;m='city' if (k*7)%3 else 'pale';BL.append((sd,x0,x1,b,dd,h))
        shell(x0,x1,b,b+dd,0,h,m);zs=[z for z in range(h-5,3,-5)];cols=[b+2,b+dd-4];W=[]
        for z in zs:
            for e in cols:
                if c>=n_: break
                if g.random()<.30 and (len(zs)*2-c)>n_: continue
                W.append(('x',fx,e,z,sd));c+=1
        while c<n_: z=h-4-4*(n_-c-1);W.append(('y',x0+2,b,z,sd));c+=1
        for (ax,u,v,z,s_) in W:
            pos=[(u,v+e,z+f) for e in(0,1) for f in(0,1)] if ax=='x' else [(u+e,v,z+f) for e in(0,1) for f in(0,1)]
            cxyz=np.mean(pos,0);nrm=(-s_,0,0) if ax=='x' else (0,-1,0);i=light((cxyz[0]+nrm[0]*1.2,cxyz[1]+oy+nrm[1]*1.2,cxyz[2]),'win',.55,20)
            for p in pos: put(p[0],p[1]+oy,p[2],'glow',i)
            lo=np.min(pos,0)-.5;hi=np.max(pos,0)+.5;win.append(dict(i=i,a=[float(t) for t in lo],b=[float(t) for t in hi],n=nrm))
        shell(x0+1,x1-1,b+1,b+dd-1,h,h+2,m)
        if k%2: shell(x0+2,x1-2,b+2,b+dd-2,h+2,h+int(g.integers(4,8)),'roof')
        for z in(int(h*.5),h-1):
            for a in range(x0-1,x1+1):
                for bb in(b-1,b+dd): put(a,bb+oy,z,'pale') if G[a-X0,bb+oy-Y0,z-Z0]!=I['glow'] else 0
            for bb in range(b-1,b+dd+1): put(x0-1 if sd>0 else x1,bb+oy,z,'pale')
        e=b+dd;gg=int(g.integers(4,7));hh=int(g.integers(5,10));xa,xb=(19,26) if sd>0 else (-25,-18);shell(xa,xb,e,e+gg,0,hh,'city');shell(xa,xb,e,e+gg,hh,hh+1,'roof');shell(xa+1,xb-1,e+1,e+gg-1,hh+1,hh+2,'roof') if gg>3 else None
        b=e+gg;k+=1
for _ in range(60):
    sd=g.choice([-1,1]);a=int(g.integers(31,72))*sd;b=int(g.integers(-6,88));w=int(g.integers(5,10));h=int(g.integers(10,34)*(1.25-abs(a)/140));shell(a,a+w,b,b+w,0,h,'city' if g.random()<.6 else 'pale');shell(a+1,a+w-1,b+1,b+w-1,h,h+2,'roof')
for _ in range(26): sd=g.choice([-1,1]);pine(sd*15,int(g.integers(-58,84))+oy,0,int(g.integers(6,11)))
def gate(y,w,h,s_,d_,x0=0):
    a=w/2
    for i in range(int(w+2*s_)):
        for j in range(-2,int(h+2*s_)):
            if s_<=i<w+s_ and j<h+s_: continue
            for k_ in range(d_): put(i-a-s_+x0,y+k_,j,'gate')
gate(88+oy,16,20,2,3)
for a in list(range(-20,-7))+list(range(8,21)):
    for b in range(82,96): put(a,b+oy,0,'pale')
# ---- Tiered: four towers in the lake
rt=np.random.default_rng(7);tops=[];ox,oy=OT
for i,((s_,h),xx) in enumerate(zip([(5,9),(7,17),(9,28),(12,44)],[-33,-19,-1,22])):
    A=xx-s_//2+ox;F=i*4+oy;m='t'+'abcd'[i];box(A,A+s_,F,F+s_,-2,h,m);box(A-1,A+s_+1,F-1,F+s_+1,h,h+1,m)
    for a in range(A-1,A+s_+1):
        for b in range(F-1,F+s_+1):
            if (a in(A-1,A+s_) or b in(F-1,F+s_)) and (a+b)%2==0: put(a,b,h+1,m)
    n_=1+i;C=lambda j:(A+s_//2-(n_-j),A+s_//2+(n_-j)+s_%2,F+s_//2-(n_-j),F+s_//2+(n_-j)+s_%2)
    for j in range(n_): box(*C(j),h+1+j*2,h+3+j*2,m)
    for z in range(4,h-2,6): box(A-1 if z%12==4 else A,A+s_+(1 if z%12==4 else 0),F-1,F+1,z,z+1,m)
    li=light((A+s_//2,F+s_//2-2,h+4+n_*2),'t%d'%i,2.2+.5*i,60);wl=light((A+s_//2,F-2.2,h*.5),'t%d'%i,.9,26)
    for z in range(6,h-2,6):
        for q_ in range(1,s_-1,3):
            for e in(0,1): put(A+q_,F,z+e,'glow',wl)
    if i==0: put(A+2,F,h-3,'glow',wl);put(A+2,F,h-4,'glow',wl)
    tx,ty,tz=A+s_//2-(0 if s_%2 else 1),F+s_//2-(0 if s_%2 else 1),h+1+n_*2
    for a in range(tx,tx+1+(s_%2==0)):
        for b in range(ty,ty+1+(s_%2==0)): put(a,b,tz,'glow',li);put(a,b,tz+1,'glow',li)
    tops.append([tx+(.5 if s_%2==0 else 0)-ox,ty+(.5 if s_%2==0 else 0)-oy,tz+.5])
    for a in range(A-4,A+s_+4):
        for b in range(F-4,F+s_+3):
            dd=max(abs(a-xx-ox)/(s_/2+3.),abs(b-F-s_/2)/(s_/2+3.))+rt.random()*.35
            if dd<1.12 and G[a-X0,b-Y0,-Z0]==0: put(a,b,0,'slab');put(a,b,-1,'slab')
# ---- Vulnerability Triage: the wall. Every block stands out by a different amount
rw=np.random.default_rng(5);ox,oy=OC;depth=np.zeros((72,46),int)
for a in range(-36,36):
    for z in range(0,46):
        v=vn(a/5.,z/5.,31)*.5+vn(a/2.,z/2.,17)*.35+rw.random()*.35;depth[a+36,z]=int(np.clip(v*5-1.2,0,4))
for _ in range(120):
    a,z=rw.integers(0,70),rw.integers(0,44);w,h=rw.integers(1,4),rw.integers(1,4);depth[a:a+w,z:z+h]=rw.integers(0,5)
for a in range(-36,36):
    for z in range(-2,46):
        for q_ in range(depth[a+36,max(0,z)]+1): put(a+ox,oy-q_,z,'wall')
        for q_ in range(1,3): put(a+ox,oy+q_,z,0)
# a frame for it
box(-39,-36,oy-5,oy+4,-2,49,'gate');box(36,39,oy-5,oy+4,-2,49,'gate');box(-39,39,oy-5,oy+4,46,49,'gate')
# ---- TrustGraph: a road through the forest, lamps are servers
ox,oy=ON
for j in range(382,628):
    c=cx[0,j-Y0]
    for a in range(int(c)-7,int(c)+8):
        if abs(a-c)<5:
            for z in range(1,9): put(a,j,z,0)
            put(a,j,0,'road')
posts=[]
for n_,b in enumerate(range(-6,214,17)):
    sd=1 if n_%2 else -1;a=int(round(cx[0,b+oy-Y0]+sd*7.5));z0=int(max(0,H[a-X0,b+oy-Y0]))
    for z in range(z0,z0+9): put(a,b+oy,z,'gate')
    for q_ in range(1,3): put(a-sd*q_,b+oy,z0+8,'gate')
    p=(a-sd*2,b+oy,z0+7);i=light((p[0],p[1],p[2]-1.1),'road%d'%min(6,n_),1.5,46);put(*p,'glow',i);posts.append([p[0]-ox,p[1]-oy,p[2]])
# ---- Content Analyzer: a library you fly into
ox,oy=OL;rl=np.random.default_rng(7);BY0,BY1=-24,60
box(-20,21,BY0+oy-1,BY1+oy+2,1,62,'air');box(-20,21,BY0+oy-1,BY1+oy+2,0,1,'wood')
for a in range(-21,22):
    for b in range(BY0-3,BY1+3):
        for z in range(0,60):
            side=abs(a)>=17;front=b<=BY0-1;back=b>=BY1;roof=z>=52-max(0,(abs(a)-8))*.45
            if not(side or front or back or roof): continue
            if z>56-abs(a)*.55 and not(front or back) : 
                if z>57-abs(a)*.5: continue
            if (front or back) and z>58-abs(a)*.5: continue
            door=front and abs(a)<8 and z<24-max(0,abs(a)-3)*1.2;w_=back and abs(a)<6 and 10<z<40-abs(a);sw=a>=17 and (b+24)%12 not in(0,1,2,11) and 36<z<45
            if door or w_ or sw: put(a+ox,b+oy,z,0 if z>0 else 'pale');continue
            put(a+ox,b+oy,z,'roof' if z>=55-abs(a)*.5 and not(front and z<50) else 'city' if (front or back) or side and abs(a)>18 else 'pale')
for sd in(-1,1):
    for b in range(BY0,BY1):
        k_=(b+24)%12
        for z in range(1,44):
            if k_ in(0,1):
                for q_ in(0,1,2,3): put(sd*(13+q_)+ox,b+oy,z,'pale')
            elif z<31: put(sd*16+ox,b+oy,z,'shelf');put(sd*15+ox,b+oy,z,'shelf' if z%5==0 else 'b%d'%rl.integers(6)) if (z%5==0 or rl.random()<.95) else None;put(sd*14+ox,b+oy,z,'shelf') if z%5==0 else None
            elif z<33: put(sd*15+ox,b+oy,z,'pale');put(sd*16+ox,b+oy,z,'pale')
for b in range(BY0,BY1,12):
    for a in range(-16,17):
        z=int(round(44+6*math.sqrt(max(0,1-(a/16.)**2))))
        for q_ in(0,1):
            for u in range(3): put(a+ox,b+q_+oy,min(z+u,53),'pale')
box(-2,3,16+oy,19+oy,1,2,'wood');box(-1,2,17+oy,18+oy,2,5,'wood');box(-2,3,16+oy,18+oy,5,6,'wood')
for a in range(-2,3): put(a,17+oy,6,'page');put(a,16+oy,6,'page')
libl=[]
for i,b in enumerate((1,13,25,37)):
    for sd in(-1,1): j=light((sd*10.6+ox,b+oy,12),'lib%d'%i,1.25,40);put(sd*12+ox,b+oy,12,'glow',j);put(sd*12+ox,b+oy,13,'glow',j);libl.append([sd*12,b,12.5])
light((ox,14.4+oy,14),'desk',.8,26)
# steps up from the road
# ---- the bay, and the M
ox,oy=OM;mx,my=5,46;q=np.random.default_rng(3);W=letter('M',mx+ox,my+oy)
LP=[(mx+2,my,4),(mx+W-3,my,4),(mx+W//2,my,HT-13)];ids=[lamp((p[0]+ox,p[1]+oy,p[2]),'m%d'%i,1.5,60) for i,p in enumerate(LP)]
for(a,b,z) in [(9,2,0),(10,2,0),(9,3,0),(10,3,0),(11,8,0),(12,8,0),(11,9,0),(10,14,0),(11,14,0),(11,15,0),(13,20,0),(14,20,0),(13,21,0),(14,21,1),(14,27,0),(15,27,0),(15,34,0),(16,34,0),(16,35,0),(16,40,0),(17,41,0)]: put(a+ox,b+oy,z-1,'stone')
exec(open('decor.py').read())
exec(open('more.py').read())
kinds=[l['k'] for l in lights];print(len(lights),'lights',len(win),'windows')
G.tofile('grid.bin');L.tofile('light.bin')
json.dump(dict(o=[X0,Y0,Z0],n=[NX,NY,NZ],mat=MAT,lights=lights,at=dict(P=OB,T=OT,C=OC,N=ON,L=OL,M=OM,B=OK,Q=OQ,S=OS),win=[[w['a'],w['b'],w['i'],w['n']] for w in win],tops=tops,posts=posts[:8],lib=libl,mlamps=LP,road=[round(float(v),2) for v in cx[0,ON[1]-20-Y0:ON[1]+222-Y0:4]],fire=FIRE,wall=depth.tolist()),open('meta.json','w'))
print('filled',int((G>0).sum()))
