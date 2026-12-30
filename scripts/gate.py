"""Local exception and independent pilot evidence check. No deployment."""
from pathlib import Path
import argparse, json

parser = argparse.ArgumentParser()
parser.add_argument('--local-org', action='store_true')
parser.add_argument('--local-iam', action='store_true')
args = parser.parse_args()
docs = Path('docs')
gate = json.loads((docs / 'G01.json').read_text())
tickets = gate['tickets']
if set(tickets) != {f'INI-{i:02}' for i in range(1, 11)} or gate['build'] != json.loads(Path('package.json').read_text())['version']:
    raise SystemExit('Invalid decision register')

def ready(row):
    return row['status'] in {'Lulus lokal', 'Disahkan'} and row['evidence'] and all(
        (docs / x).is_file() and (docs / x).stat().st_size for x in row['evidence'])

pending = [k for k, row in tickets.items() if not ready(row)]
if args.local_org or args.local_iam:
    local = gate['local_exception']
    if local['work'] != ['API-ORG', 'UI-ORG'] or not ready(local) or set(pending) - {'INI-02', 'INI-03', 'INI-04', 'INI-10'}:
        raise SystemExit('Bukti lokal belum lengkap')
    log = (docs / 'evidence/050/clean.log').read_text()
    for key in ['PASS 4 concurrent submissions', 'response aborted after 201', 'PASS ORG local restore', 'PASS-ALL']:
        if key not in log:
            raise SystemExit('Missing test result ' + key)
    for width in (360, 768, 1024, 1440):
        for name in ('profile', 'dark', 'modules', 'practice', 'complete'):
            if not (docs / f'evidence/050/shots/{width}-{name}.png').is_file():
                raise SystemExit('Missing browser evidence')
    if args.local_iam:
        iam = gate['iam_local']
        if iam['work'] != ['API-IAM','UI-IAM'] or not ready(iam):
            raise SystemExit('Bukti IAM belum lengkap')
        run = (docs / 'evidence/051/clean.log').read_text()
        for key in ['PASS IAM MFA enrollment','PASS IAM same SKU','PASS IAM concurrent writes',
                    'PASS IAM two simultaneous','PASS IAM independent outlet','PASS IAM browser 2 accounts',
                    '23 tables identical','ChangeRolesResult','InviteStaffResult','RevokeSessionResult','PASS-ALL']:
            if key not in run:
                raise SystemExit('Missing test result ' + key)
        print('Bukti lokal API-IAM dan UI-IAM tersedia. Pilot tetap ditahan.')
    else:
        print('Bukti lokal API-ORG dan UI-ORG tersedia. Pilot tetap ditahan.')
elif pending or not ready(gate['staging']) or not gate['approved_by'] or not gate['approval_date']:
    print('PILOT DITAHAN', *pending, '• staging INI-10B dan persetujuan G01 perlu diperiksa')
    raise SystemExit(1)
else:
    print('Evidence registered. Manual release review required.')
