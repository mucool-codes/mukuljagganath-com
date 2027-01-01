import os
from html import escape as E
from PIL import Image
from demos import D
K=dict(referrai='P',tiered='T',triage='C',trustgraph='N',analyzer='L',ledgerpay='B',quantedge='Q',signalforge='S')
CROP={'admin_overview':.85,'fraud_alerts':.70,'partner_dashboard':.70,'payouts':.74,'network':.93,'results':.90,'controller':.93}
# data-x, data-y, data-z: where the camera looks and how close it is. FOCUS is what it walks up to in each place.
FOCUS={'referrai':(.66,.40),'tiered':(.68,.36),'triage':(.40,.40),'trustgraph':(.57,.46),'analyzer':(.50,.46),'ledgerpay':(.60,.40),'quantedge':(.50,.44),'signalforge':(.60,.40)}
cam=lambda x,y,z:f'data-x="{x:.2f}" data-y="{y:.2f}" data-z="{z}"'
# data-h: the hour behind this section (0 dusk, 1 night, 2 dawn). data-d: how far the scene is dimmed. data-b: how soft it is.
def case(p):
    o=[];fx,fy=FOCUS[p['id']]
    o.append(f'<section class="sec" data-k="ov" aria-label="Overview"><p class="lead rise">{p["problem"]}</p><dl class="facts rise">'+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in p['facts'])+(f'<div><dt>Code</dt><dd><a href="{p["repo"]}" target="_blank" rel="noopener">Read it on GitHub</a></dd></div>' if p.get('repo') else '')+'</dl></section>')
    o.append(f'<section class="act" id="try" data-act="{K[p["id"]]}"><div class="stick">{D[p["id"]]}</div></section>')
    a,b=p['stats'][0]
    o.append(f'<section class="band" aria-label="Results"><div class="first rise"><b class="len{min(6,len(a))}">{a}</b><p>{b}</p></div><div class="others rise">'+''.join(f'<div><b>{x}</b><p>{y}</p></div>' for x,y in p['stats'][1:])+'</div></section>')
    n=len(p['how'])
    o.append(f'<section class="tour" data-how style="--n:{n}"><div class="ride"><h2>How it works</h2><ol>'+''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in p['how'])+f'</ol><div class="ticks" role="group" aria-label="Steps">'+''.join(f'<button type="button" aria-label="Step {i+1}: {E(a)}"></button>' for i,(a,b) in enumerate(p['how']))+'</div></div></section>')
    o.append(f'<section class="sec" data-k="built"><h2 class="rise">What I built</h2><div class="three rise">'+''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a,b in p['built'])+'</div></section>')
    if p['shots']:
        o.append(f'<section class="sec shots" aria-label="Screens">')
        for i,(f,c) in enumerate(p['shots']):
            n=f.split('/')[1];w,h=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','work',n+'.webp')).size
            half=' half' if i in(1,2) and len(p['shots'])>2 else ''
            o.append(f'<figure class="shot{half} rise"><button aria-label="View larger: {E(c)}"><img src="./work/{n}.webp" width="{w}" height="{h}" loading="lazy" style="aspect-ratio:{w}/{int(h*CROP.get(n,1))}" alt="{E(c)}"></button><figcaption>{c}</figcaption></figure>')
        o.append(f'<p class="note">{p["shotnote"]}</p></section>')
    o.append(f'<section class="sec" data-k="hard"><h2 class="rise">The hard parts</h2><ul class="three hard">'+''.join(f'<li class="rise"><h3>{a}</h3><p>{b}</p></li>' for a,b in p['hard'])+'</ul></section>')
    o.append(f'<section class="dawn"><div class="fix"><p class="rise">{p["hownote"]}</p><div class="go rise">'+(f'<a class="main" href="{p["repo"]}" target="_blank" rel="noopener">Read the code</a><a class="link" href="./index.html#contact">Talk to Mukul</a>' if p.get('repo') else '<a class="main" href="./index.html#contact">Talk to Mukul</a>')+'</div></div></section>')
    return '\n'.join(o)

SHORT=dict(referrai='117 automated tests',tiered='403 signals read per message',triage='184,000 functions searched, tested on 341',trustgraph='92.1% of tasks on time, up from 87.1%',analyzer='140 tests, about 93% of the code',ledgerpay='0 duplicate charges, 10,000 clients retrying',quantedge='0 of 4 models beat a simple guess',signalforge='28 of 30 incidents caught, 1 false alarm')
def index(P,img,bg):
    return '<h2 class="rise">All eight projects</h2><ul class="all">'+''.join(f'<li class="rise"><a href="./{p["id"]}.html" data-t="{p["id"]}" data-img="{img(p["id"])}" data-bg="{bg(p["id"])}"><b>{p["name"]}</b><span>{p["kind"]}</span><span>{SHORT[p["id"]]}</span></a></li>' for p in P)+'</ul>'
