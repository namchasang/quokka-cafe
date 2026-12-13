import json,glob
k=json.load(open('tools/i18n/keys.json'))
L={'zh':{},'ja':{},'ko':{}}
bad=0
for f in sorted(glob.glob('tools/i18n/*.tsv')):
    for line in open(f,encoding='utf-8'):
        line=line.rstrip('\n')
        if not line.strip():continue
        p=line.split('\t')
        if len(p)!=4: print('bad',f,line[:60]);bad+=1;continue
        i=int(p[0]);en=k[i]
        for l,v in zip(('zh','ja','ko'),p[1:]):
            # keep placeholders: count # and *
            if v.count('#')!=en.count('#') or v.count('*')!=en.count('*'):print('ph',l,i,en,'|',v);bad+=1
            L[l][en]=v
for l,d in L.items():
    json.dump(d,open(f'lang/{l}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print({l:len(d) for l,d in L.items()},'bad',bad)
