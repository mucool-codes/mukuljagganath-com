# collects the scene notes into one script: pdata.py <dir with json> <out.js>
import sys,json,glob,os
D={os.path.basename(f)[:-5]:json.load(open(f)) for f in sorted(glob.glob(sys.argv[1]+'/*.json'))}
for d in D.values(): d.pop('f',None);d.pop('road',None) if False else None
json.dump
open(sys.argv[2],'w').write('window.PLACES='+json.dumps(D,separators=(',',':'))+';')
