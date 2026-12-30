"""Jalankan di direktori paket. Python 3.11+ dengan requirements.txt."""
from pathlib import Path
import json,yaml,csv,re,copy
from jsonschema import Draft202012Validator as Validator,FormatChecker
from openapi_spec_validator import validate
base=Path(__file__).resolve().parent
def read(n):return (base/n).read_text(encoding='utf-8-sig')
spec=json.loads(read('openapi.json'));assert yaml.safe_load(read('openapi.yaml'))==spec
validate(spec)
def resolve(x):
 if '$ref' not in x:return x
 v=spec
 for part in x['$ref'].split('/')[1:]:v=v[part]
 return v
def check(schema,data,negative=False):
 root={'components':spec['components'],**schema}
 errs=list(Validator(root,format_checker=FormatChecker()).iter_errors(data))
 if negative:assert errs, data
 elif errs:raise AssertionError((data,errs[0].message))
schema=spec['components']['schemas']
for s in schema.values():Validator.check_schema(s)
ops={};seen=set();examples=0
def test_media(node):
 global examples
 for m in node['content'].values():
  for case in m['examples'].values():
   check(m['schema'],case['value']);examples+=1
for path,ms in spec['paths'].items():
 for m,o in ms.items():
  name=o['operationId'];assert name not in ops
  ops[name]=(m,path,o)
  if m=='post':
   test_media(o['requestBody'])
   if name!='receiveMidtrans':
    assert {'Idempotency-Key','X-CSRF-Token'}<={resolve(z)['name'] for z in o['parameters'] if resolve(z)['required']}
  for status,z in o['responses'].items():
   key=z.get('$ref',name+status)
   if key not in seen:test_media(resolve(z));seen.add(key)
matrix=list(csv.DictReader(read('API_TRACEABILITY_MATRIX.csv').splitlines()))
assert len(set(row['FR'] for row in matrix))==38
assert {int(x) for row in matrix for x in re.findall(r'UAT-(\d+)',row['UAT_PRD_V1'])}==set(range(1,59))
assert set(row['OperationId'] for row in matrix)==set(ops)
for row in matrix:
 m,p,o=ops[row['OperationId']];assert '/api/v1'+p==row['Rute'] and m.upper()==row['Metode'] and row['FR'] in o['x-requirements']
coll=json.loads(read('postman_collection.json'));variables={v['key']:v['value'] for v in coll['variable']}
def expand(s):return re.sub(r'{{([^{}]+)}}',lambda m:variables[m[1]],s)
covered=set();count=0
for j,group in enumerate(coll['item']):
 for item in group['item']:
  count+=1
  req=item['request'];op=item['name'].split()[1] if j else 'payOrder'
  covered.add(op);m,p,o=ops[op]
  assert m.upper()==req['method'] and re.sub(r'{{[^}]+}}','{}','/'+'/'.join(req['url']['path']))==re.sub(r'{[^}]+}','{}',p)
  if 'body'in req:
   h={h['key']:h['value'] for h in req['header']}
   b=json.loads(expand(req['body']['raw']));check(o['requestBody']['content']['application/json']['schema'],b)
   if 'operation_id'in b:assert expand(h['Idempotency-Key'])==b['operation_id']
assert covered==set(ops)
pay=ops['payOrder'][2]['requestBody']['content']['application/json']
cash=pay['examples']['cash']['value'];bad=[dict(cash,amount=42000),dict(cash,tenant_id=cash['operation_id']),dict(cash,channel='qris'),dict(cash,channel='edc'),dict(cash,amount='-1'),dict(cash,amount='0'),dict(cash,operation_id='bad'),dict(cash,currency='USD'),dict(cash,amount='42000.5'),dict(cash,amount='042000'),{k:v for k,v in cash.items() if k!='tendered'}]
for x in bad:check(pay['schema'],x,True)
for x in ['0','1.2345678','NaN','-2','1000000000000000000']:check(schema['Qty'],x,True)
for x in ['409','422']:assert x in ops['payOrder'][2]['responses']
print(f'OpenAPI valid. JSON = YAML. {len(ops)} operasi, {len(schema)} skema, {examples} contoh, {count} request Postman, 16 kasus negatif ditolak. 38 FR dan 58 UAT terpetakan.')
print('Validasi statis saja. Tidak ada koneksi ke server POS atau penyedia pembayaran.')
flow=[json.loads(expand(x['request']['body']['raw'])) for x in coll['item'][0]['item']]
assert flow[0]['operation_id']!=flow[1]['operation_id'] and flow[1]==flow[2]==cash
assert flow[3]['operation_id']==cash['operation_id'] and flow[3]!=cash
assert int(flow[0]['amount'])-int(flow[0]['tendered'])==2000
def response(op,status='201',name='contoh'):
 return ops[op][2]['responses'][status]['content']['application/json']['examples'][name]['value']
paid=response('payOrder','201','lunas')
assert int(cash['tendered'])-int(cash['amount'])==int(paid['change'])==8000
assert int(cash['amount'])==int(paid['amount'])==42000
assert 200000+int(paid['amount'])==242000
cart=response('createOrder','201','baru');discount=response('applyDiscount','200')
assert sum(int(a['unit_price'])*int(a['qty']) for a in cart['lines'])==int(cart['total'])==43000
assert sum(int(a['net']) for a in discount['lines'])==int(discount['total'])==int(cash['amount'])
assert discount['version']==cash['expected_version'] and discount['part_id']==cash['part_id']
assert int(paid['version'])==int(discount['version'])+1
ack=response('syncBatch','200');assert [x['status'] for x in ack['results']]==['duplicate','duplicate','applied'] and ack['ack_through']=='19'
print('Fixture kas, total baris, versi, kunci replay, kembalian dan contoh ACK konsisten.')
# Additional RC2 acceptance tests. All scenarios here exercise schemas, not backend state.
from collections import Counter
review=list(csv.DictReader((base.parent.parent/'docs/Review-RC2.csv').open(encoding='utf-8-sig')))
assert spec['info']['version']=='1.0.0-rc.2'
assert len(review)==len({r['id'] for r in review})==100
assert Counter(r['keputusan'] for r in review)=={'Acuan SDD':39,'Terima':21,'Revisi':24,'Tunda':16}
assert set(ops)=={r['id'] for r in review if r['keputusan']!='Tunda'}
assert set(ops['payOrder'][2]['x-requirements'])=={'FR-CSH','FR-QRP','FR-PAY'}
assert set(ops)==covered and count==91 and len(matrix)==86
def payload(i):
 return copy.deepcopy(next(iter(ops[i][2]['requestBody']['content']['application/json']['examples'].values()))['value'])
mutations=0
for r in review:
 i=r['id']
 if r['keputusan']=='Tunda':
  assert i not in ops and i not in covered
  continue
 m,p,o=ops[i]
 assert m.upper()==r['method'] and '/api/v1'+p==r['path']
 assert o['x-decision']['id']==r['kode'] and o['x-decision']['status']==r['keputusan']
 if r['keputusan']!='Revisi':continue
 assert r['aturan'] in o['description']
 stat,code=r['galat'].split()
 assert o['x-negative-test']=={'scenario':r['uji_penolakan'],'status':int(stat),'code':code}
 assert response(i,stat,r['kode'])['code']==code
 body=payload(i) if m=='post' else copy.deepcopy(response(i,r['http']))
 shape=schema[r['request'] if m=='post' else r['response']]
 check(shape,body)
 for k in shape['required']:
  check(shape,{a:v for a,v in body.items() if a!=k},True)
  mutations+=1
def reject(model, sample):
 global mutations
 check(schema[model],sample,True)
 mutations+=1
key=cash['operation_id']
common=dict(expected_version='6',currency='IDR')
promo=dict(common,promo_id=key)
manual=dict(common,approval_id=key,amount='1000')
for x in [manual,promo]:check(schema['ApplyDiscountInput'],x)
for x in [common,{**promo,**manual},dict(promo,amount='1000'),dict(promo,approval_id=key),dict(manual,amount='0')]:reject('ApplyDiscountInput',x)
reject('InviteStaffInput',dict(payload('inviteStaff'),role='owner'))
for reason in ['   ','a\nb','a'*257]:reject('RevokeSessionInput',{'reason':reason})
damage=payload('claimDamage')
damage['lines'][0].pop('receipt_line_id')
reject('ClaimDamageInput',damage)
reject('ClaimDamageInput',dict(payload('claimDamage'),evidence_ids=[]))
reject('BeginCountInput',dict(payload('beginCount'),variant_ids=[key,key]))
reject('ReprintReceiptResult',dict(response('reprintReceipt'),open_drawer=True))
reject('ReprintReceiptResult',dict(response('reprintReceipt'),is_copy=False))
reject('CancelAttemptResult',dict(response('cancelAttempt','202'),request_state='settled'))
reject('CreateRefundResult',dict(response('createRefund','202'),request_state='paid'))
reject('IssueGrantResult',dict(response('issueGrant'),amount_limit='0'))
reject('IssueGrantInput',dict(payload('issueGrant'),lines=payload('issueGrant')['lines']*2))
x=payload('resolveConflict')
reject('ResolveConflictInput',dict(x,source='sync'))
x.pop('emergency_receipt_no')
reject('ResolveConflictInput',x)
check(schema['ResolveConflictInput'],dict(x,source='sync'))
e=response('getExport','200')
ready=dict(e,status='ready',expires_at='2026-12-28T09:05:00+07:00',download_path='/api/v1/reports/exports/'+e['job_id']+'/download')
check(schema['ExportRow'],ready)
for x in [dict(e,status='ready'),dict(ready,status='failed'),dict(ready,download_path='https://example.invalid/public'),dict(ready,download_path='/api/v1/../admin'),dict(e,expires_at=ready['expires_at'])]:reject('ExportRow',x)
assert response('getRefund','200')['amount']==payload('createRefund')['amount']
assert int(response('updateCart','200')['version'])==int(payload('updateCart')['expected_version'])+1
assert payload('pairRegister')['token']==response('issuePairToken')['token']
print('PASS RC2 • 100 keputusan, 84 aktif, 16 ditunda, 86 relasi. 24 skenario penolakan terdokumentasi.')
print('PASS RC2 •',mutations,'contoh negatif tambahan ditolak oleh skema. Tidak menguji transaksi langsung.')
# Validate the principal response of each operation and every POST request, then break one field.
tested=0
for r in review:
 i=r['id']
 if i not in ops:continue
 m,p,o=ops[i]
 nodes=[z for code,z in o['responses'].items() if code.startswith('2')]
 if m=='post':nodes.append(o['requestBody'])
 for node in nodes:
  media=resolve(node)['content']['application/json']
  shape=media['schema']
  sample=next(iter(media['examples'].values()))['value']
  check(shape,sample)
  if isinstance(sample,dict):
   fields=resolve(shape).get('required',[])
   bad={k:v for k,v in sample.items() if k!=fields[0]} if fields else {}
  else:bad=None
  check(shape,bad,True)
  tested+=1
print('PASS RC2 •',tested,'request/response utama diuji dengan pasangan positif dan negatif pada seluruh 84 operasi.')
