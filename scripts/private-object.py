"""INI-10. No external writes. Staging uses a pre-provisioned private, synthetic canary."""
import os, re, hashlib, urllib.request, urllib.error, secrets
import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
mode=os.environ['OBJECT_CHECK']
cfg=Config(signature_version='s3v4',s3={'addressing_style':'path'},retries={'max_attempts':1})
if mode=='local':
    url='http://127.0.0.1:55080'
    bucket='rekavell-qa-local'
    key='isolated/canary.txt'
    data=secrets.token_bytes(32)
    digest=hashlib.sha256(data).hexdigest()
    s=boto3.client('s3',endpoint_url=url,config=cfg,aws_access_key_id='isolated',aws_secret_access_key='isolated',region_name='us-east-1')
    s.create_bucket(Bucket=bucket)
    s.put_object(Bucket=bucket,Key=key,Body=data,ACL='private')
elif mode=='r2-staging':
    url=os.environ['R2_ENDPOINT']
    bucket=os.environ['R2_BUCKET']
    key='isolated/canary.txt'
    digest=os.environ['CANARY_SHA256']
    assert re.fullmatch(r'https://[a-f0-9]{32}\.r2\.cloudflarestorage\.com',url)
    assert re.fullmatch('rekavell-pos-staging[-a-z0-9]*',bucket)
    s=boto3.client('s3',endpoint_url=url,config=cfg,region_name='auto')
else:
    raise SystemExit("Mode invalid")
assert hashlib.sha256(s.get_object(Bucket=bucket,Key=key)['Body'].read(4096)).hexdigest()==digest
try:
    urllib.request.urlopen(f'{url}/{bucket}/{key}',timeout=5)
except urllib.error.HTTPError as e:
    if e.code not in (401,403): raise
else:
    raise SystemExit("Unexpected anonymous success")
print('PASS',mode,'authorized digest matches, anonymous access denied at API endpoint')
