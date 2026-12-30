from pathlib import Path
import csv,json
base=Path('docs')
spec=json.loads(Path('docs/sources/01-api/openapi.json').read_text())
routes={o['operationId']:(m.upper(),'/api/v1'+p,o) for p,ms in spec['paths'].items() for m,o in ms.items()}
reviews=list(csv.DictReader((base/'Review-RC1.csv').open(encoding='utf-8-sig')))
assert len(reviews)==len(routes)==100 and set(routes)=={row['id'] for row in reviews}
assert sum(r['origin']=='SDD' for r in reviews)==39
for row in reviews:
    method,path,op=routes[row['id']]
    assert (row['method'],row['path'],row['origin'])==(method,path,op['x-origin'])
    assert row['keputusan'] in ['Terima','Revisi','Tunda','Acuan SDD']
    assert all(row[x] for x in ['alasan','alternatif','pemilik','bukti','versi_target'])
    assert row['http'].split(' ')[0] in op['responses']
    assert row['aktif_042']==('Ya' if row['id'] in {'getSession','selectScope'} else 'Tidak')
    if row['id']=='payOrder':assert set(op['x-requirements'])=={'FR-CSH','FR-QRP','FR-PAY'}
for path in [*Path('apps').glob('*/**/*.ts'),*Path('apps/web/app').rglob('*.tsx'),*Path('packages/db').glob('*.ts')]:
    if set(path.parts)&{'.next','node_modules','.turbo'}:continue
    data=path.read_text()
    for forbidden in ('/lab/','rk_lab','LAB_TEST','mockQR','local_lab_only','/tests/'):
        assert forbidden not in data,(path,forbidden)
print('PASS RC1 39 SDD + 61 proposals, owner and alternative, routes and responses, one payOrder. No lab markers.')
