import json,sys,subprocess
L=[json.loads(l) for l in subprocess.check_output(['git','show',sys.argv[1]+':log.jsonl'],text=True).splitlines()]
last=None
for t,v,tag,k,ms,o in L:
    if len(sys.argv)>2 and sys.argv[2]!=v+'-'+tag: continue
    if k=='t':
        s=' | '.join(o['a']); key=(v,o['h'],tuple((a.split()[0], float(a.split()[1])>.2, float(a.split()[3])>.002) for a in o['a']))
        if key==last: continue
        last=key; print(t,v,tag,'hid' if o['h'] else 'vis',s,o['as'])
    else: print(t,v,tag,'  *',k,json.dumps(o))
