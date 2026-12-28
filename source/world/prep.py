import json
m=json.load(open('meta.json'));A=dict(rock=.35,moss=.13,stone=.42,gate=.06,leaf=.08,leaf2=.10,city=.48,pale=.62,roof=.17,ta=.22,tb=.36,tc=.55,td=.42,road=.22,trunk=.12,wood=.20,shelf=.16,b0=.16,b1=.3,b2=.13,b3=.4,b4=.15,b5=.12,page=.85,wall=.50,glow=.4,sand=.7,slab=.3,air=0,)
with open('lights.txt','w') as f:
    f.write(f"{len(m['lights'])}\n");[f.write(' '.join(map(str,l['p']+[l['w'],l['r']]))+'\n') for l in m['lights']];f.write(f"{len(m['mat'])+2}\n"+' '.join(str(A[k]) for k in m['mat'])+' .5 .4')
