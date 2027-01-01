# three more places: a balance on the lake (Ledgerpay), ten years of prices (QuantEdge), a watchtower by the road (SignalForge).
# Read by world.py and world_tall.py after decor.py, with their own dice and their lights last, so nothing else moves
e_=np.random.default_rng(33);OK=(36,254);OQ=(-46,236);OS=(16,590)
def rocks(x0,x1,y0,y1): # broken stone in the water around whatever stands there
    for a in range(x0-3,x1+3):
        for b in range(y0-3,y1+3):
            dd=max(x0-a,a-x1+1,y0-b,b-y1+1,0)
            if dd==0 or e_.random()<.72-.24*dd: put(a,b,-1,'slab');put(a,b,-2,'slab');put(a,b,0,'slab') if dd==0 or dd==1 and e_.random()<.5 else None
def ring(x0,x1,y0,y1,z,m):
    for a in range(x0,x1):
        for b in range(y0,y1):
            if a in(x0,x1-1) or b in(y0,y1-1): put(a,b,z,m)
# ---- the balance: a pillar with nothing on it. The beam and the pans move, so they are drawn live (acts.js)
ox,oy=OK;rocks(ox-6,ox+7,oy-6,oy+7)
box(ox-6,ox+7,oy-6,oy+7,1,2,'pale');box(ox-5,ox+6,oy-5,oy+6,2,4,'city');box(ox-4,ox+5,oy-4,oy+5,4,5,'pale')
box(ox-2,ox+3,oy-2,oy+3,5,29,'pale');box(ox-3,ox+4,oy-3,oy+4,5,7,'pale')
for z in(12,20): box(ox-3,ox+4,oy-3,oy+4,z,z+1,'gate')
box(ox-3,ox+4,oy-3,oy+4,28,29,'gate');box(ox-2,ox+3,oy-2,oy+3,29,30,'tc');box(ox-1,ox+2,oy-1,oy+2,30,31,'tc')
for n_,zs in enumerate(((8,9,10),(15,16,17))): # lit slots up the side that faces the lake
    i=light((ox-4.2,oy,zs[1]),'b%d'%n_,1.1,34)
    for z in zs: put(ox-2,oy,z,'glow',i)
# ---- ten years of SPY, one column for each half year, ending on 24 December 2026. Gold where it rose, brick where it fell
ox,oy=OQ;PRICE=[191,209,233,239,222,263,292,282,345,398,444,356,364,425,459,529,573,608,674,742,740];top=lambda v:int(round(2+(v-PRICE[0])/(PRICE[-1]-PRICE[0])*27))
rocks(ox-1,ox+5,oy-2,oy+47);box(ox-1,ox+5,oy-2,oy+47,0,1,'pale')
for n_ in range(1,len(PRICE)):
    b=oy+(n_-1)*2;h=top(PRICE[n_]);box(ox,ox+3,b,b+2,1,h+1,'tc' if PRICE[n_]>=PRICE[n_-1] else 'ta');box(ox,ox+3,b,b+2,h+1,h+2,'pale')
    if n_%2: box(ox+3,ox+4,b,b+1,1,2,'gate')
b=oy+42;box(ox-1,ox+4,b-1,b+4,1,2,'gate');box(ox,ox+3,b,b+3,2,3,'pale') # the next column isn't there yet
for n_,(a,b,z) in enumerate(((ox+4,oy-1,1),(ox+4,oy+20,1),(ox+4,oy+45,1))): i=light((a+1.1,b,z+.4),'q%d'%n_,1.0,34);put(a,b,z,'glow',i)
# ---- the watchtower: seven windows, one for each agent, and a fire on top
ox,oy=OS;z0=max(1,int(np.max([surf(a,b) for a in range(ox-4,ox+5) for b in range(oy-4,oy+5)])))
for a in range(ox-13,ox+14):
    for b in range(oy-13,oy+14):
        if (a-ox)**2+(b-oy)**2<150:
            for z in range(0,NZ+Z0):
                if at(a,b,z) in GREEN[:3]: put(a,b,z,0)
box(ox-5,ox+6,oy-5,oy+6,-1,z0+1,'rock');box(ox-5,ox+6,oy-5,oy+6,z0+1,z0+2,'pale');box(ox-4,ox+5,oy-4,oy+5,z0+2,z0+4,'stone')
ZT=z0+30;box(ox-3,ox+4,oy-3,oy+4,z0+4,ZT,'city')
for z in range(z0+10,ZT-2,8): ring(ox-4,ox+5,oy-4,oy+5,z,'pale')
for a in(-3,3):
    for b in(-3,3): box(ox+a,ox+a+1,oy+b,oy+b+1,z0+4,ZT,'pale')
for n_ in range(7):
    z=z0+6+n_*3+(n_*3+6)//11;i=light((ox-(0 if n_%2==0 else 4.4),oy-(4.4 if n_%2==0 else 0),z+.5),'g%d'%n_,.8,24)
    for q_ in(0,1):
        for f_ in(0,1): put(*((ox-f_,oy-3,z+q_) if n_%2==0 else (ox-3,oy-f_,z+q_)),'glow',i)
box(ox-5,ox+6,oy-5,oy+6,ZT,ZT+1,'wood');ring(ox-5,ox+6,oy-5,oy+6,ZT+1,'wood')
box(ox-2,ox+3,oy-2,oy+3,ZT+1,ZT+2,'gate')
for a in(-4,4):
    for b in(-4,4): box(ox+a,ox+a+1,oy+b,oy+b+1,ZT+1,ZT+7,'trunk')
i=light((ox-1.5,oy-2.6,ZT+3.5),'g7',2.6,64);box(ox-1,ox+2,oy-1,oy+2,ZT+2,ZT+4,'glow')
for a in range(ox-1,ox+2):
    for b in range(oy-1,oy+2):
        for z in(ZT+2,ZT+3): put(a,b,z,'glow',i)
put(ox,oy,ZT+4,'glow',i)
for q_ in range(6): box(ox-5+q_,ox+6-q_,oy-5+q_,oy+6-q_,ZT+7+q_,ZT+8+q_,'roof')
FIRE=ZT+3;print('tower stands at',z0,'fire at',FIRE,len(lights),'lights')
