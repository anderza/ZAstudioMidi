"""Assemble the offline Studio page with the embedded sample banks and icons."""
from pathlib import Path
import json
web = Path(__file__).resolve().parent
page = (web/'studio.html').read_text()
instruments = b''.join(p.read_bytes() for p in sorted(web.glob('instruments.part*'))).decode()
assert {'bass_pick','gtr_dist','gtr_clean','str_ens','key_piano'} <= json.loads(instruments).keys()
for marker, data in [('INSTDATA', instruments), ('KITDATA',(web/'kitdata.json').read_text()), ('ART',(web/'icons.b64').read_text())]:
    token = '/*__'+marker+'__*/'
    assert page.count(token)==1 and data
    page = page.replace(token,data)
for name in ('guitar','bass'):
    bank = (web/(name+'.json')).read_text()
    assert json.loads(bank)
    page = page.replace('/*__'+name+'__*/', bank)
archive = ''.join(p.read_text() for p in sorted(web.glob('steel-source.part*')))
assert archive and '/*__STEEL__*/' in page
page = page.replace('/*__STEEL__*/', archive)
dest = web.parent/'app/src/main/assets/index.html'
dest.parent.mkdir(exist_ok=True,parents=True)
dest.write_text(page)
