"""Check real HTTP samples saved by tests/resilience.ts against the frozen RC2."""
import json,sys
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
spec=json.loads(Path('packages/contract/openapi.json').read_text())
values=json.loads(Path(sys.argv[1]).read_text())
expected={'CreateTenantInput','CreateTenantResult','Error'} if sys.argv[2:]==['org'] else {'GetSessionResult','SelectScopeResult','Error'}
if sys.argv[2:]==["iam"]:expected={op+s for op in ["InviteStaff","ChangeRoles","RevokeSession"] for s in ["Input","Result"]}|{"Error","GetSessionResult","SelectScopeResult"}
if sys.argv[2:]==["outlet"]:expected={"CreateOutletInput","CreateOutletResult","ListOutletsResult","ArchiveOutletInput","ArchiveOutletResult","Error"}
if sys.argv[2:]==["audit"]:expected={"ReadAuditResult","AuditItem","Error"}
if sys.argv[2:]==["billing"]:expected={"ChangePlanInput","ChangePlanResult","GetPlanResult","Error"}
if sys.argv[2:]==["terminal"]:expected={op+s for op in ["CreateRegister","IssuePairToken","PairRegister","BlockDevice"] for s in ["Input","Result"]}|{"Error"}
if sys.argv[2:]==["support"]:expected={op+s for op in ["GrantSupport","RevokeGrant"] for s in ["Input","Result"]}|{"Error"}
assert set(values)==expected
for name,sample in values.items():
    schema={'components':spec['components'],'$ref':'#/components/schemas/'+name}
    validator=Draft202012Validator(schema,format_checker=FormatChecker())
    validator.validate(sample)
    for field in spec['components']['schemas'][name]['required']:
        assert not validator.is_valid({k:v for k,v in sample.items() if k!=field})
print('PASS RC2 real responses and missing required fields for',sorted(expected))
