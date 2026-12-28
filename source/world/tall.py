# adds the tall-screen version of the first stretch (MU over KUL) to the site. Run after all.sh; needs the tall world packed in $1
import json,sys,shutil,os
A=sys.argv[1];rd=lambda p:json.loads(open(p).read()[len('window.WORLD='):-1])
w=rd('../../public/world-data.js');t=rd(A+'/site/world-data.js');w['tall']=dict(file=t['files'][0],lights=[[i,l] for i,l in enumerate(t['lights']) if l!=w['lights'][i]])
shutil.copy(A+'/site/w/0.webp','../../public/w/0t.webp');shutil.copy(A+'/site/w/solid.webp','../../public/w/solidt.webp')
open('../../public/world-data.js','w').write('window.WORLD='+json.dumps(w,separators=(',',':'))+';');print(len(w['tall']['lights']),'lights moved')
