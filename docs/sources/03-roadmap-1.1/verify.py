from pathlib import Path
import csv, json
root=Path(__file__).resolve().parent
D=json.loads((root/'backlog.json').read_text())
tasks=D['tasks']
def check(condition,item):
 if not condition:raise ValueError(item)
seen=set()
for i,t in enumerate(tasks,1):
 check(t['seq']==i and t['id'] not in seen and set(t['depends'])<=seen,t['id'])
 check((root/'tickets'/(t['id']+'.md')).exists(),t['id'])
 check(all(t[k] for k in ['scope','accept','test','done','source','role','uat']),t['id'])
 check(t['next']==[x['id']for x in tasks if t['id']in x['depends']],t['id'])
 seen.add(t['id'])
for k,n,name in zip(['waves','tasks','api','uat','screens'],[10,107,100,58,177],['01-Urutan','02-Backlog','03-Review-API','04-UAT','05-Layar']):
 ids=[a['id']for a in D[k]]
 check(len(ids)==len(set(ids))==n,k)
 with open(root/(name+'.csv'),encoding='utf-8-sig')as file:check([a['id'] for a in csv.DictReader(file)]==ids,name)
 print(k,n)
check(set(a['id']for a in D['api'])=={v for t in tasks for v in t['ops']},'api')
check(set(a['id']for a in D['uat'])=={v for t in tasks for v in t['uat']},'uat')
check(len({t['feature']for t in tasks if t['id'].startswith('API-')})==38,'features')
check(sum(len(a['tasks'])for a in D['api'])==102,'links')
check(sum(a['origin']=='Usulan' for a in D['api'])==61,'origin')
check(sum(a['poc']!='Di luar PoC' for a in D['api'])==9,'PoC')
for a in D['api']+D['uat']:check(set(a['tasks'])<=seen,a['id'])
for a in D['screens']:check(a['task'] in seen,a['id'])
print('OK · 38 FR, 102 hubungan API, 61 usulan, 9 operasi lab, graf tanpa siklus.')
def readcsv(name):
 with (root/name).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
T={t['id']:t for t in tasks}
def parents(targets):
 todo=list(targets)
 result=set()
 while todo:
  t=todo.pop()
  if t in result:continue
  result.add(t)
  todo.extend(T[t]['depends'])
 return result
check(parents(['REL-04'])==seen,'REL-04')
check({x for x in seen if not T[x]['depends']}=={'INI-01','INI-02'},'awal')
check(sum(t['priority']=='P0' and t['id'].startswith('API-') for t in tasks)==31,'P0')
for op in D['api']:check(set(op['tasks'])=={t['id']for t in tasks if t['id'].startswith('API-') and op['id']in t['ops']},op['id'])
for u in D['uat']:check(set(u['tasks'])=={t['id']for t in tasks if u['id']in t['uat']},u['id'])
P=D['profiles']
check(len(P)==40 and sum(bool(x['p1']) for x in P)==16,'profil')
check([x['id'] for x in P]==[f'PR-{n:02d}' for n in range(1,41)],'ID profil')
Q=readcsv('09-QA-Profil.csv')
check(len(Q)==200,'QA')
for a,r in zip(P,readcsv('08-Peta-Profil.csv'),strict=True):
 i=a['id']
 check(a['focus']==['UI-'+x[3:] for x in a['features']],i)
 check(set(a['p1'])=={T[x]['feature'] for x in a['focus'] if T[x]['priority']=='P1'},i)
 check(a['total']==len(a['required']) and set(a['required'])==parents(a['focus']+[a['gate']]),i)
 check(a['required']==r['required'].split(', ') and i==r['id'] and a['example']==r['example'],i)
 check({q['tiket'] for q in Q if q['profil']==i}=={f'QA-0{n}'for n in range(1,6)},i)
check([r['id'] for r in readcsv('10-Bukti-041.csv')]==[t['id']for t in tasks[:10]],'bukti')
check(len(D['baseline'])==10,'bukti build')
print('OK · 40 profil, 16 dengan fitur P1, 200 pemeriksaan perencanaan, 10 catatan lokal.')
