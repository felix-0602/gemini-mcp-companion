"""Build a reproducible, allowlisted Chrome release. Uses the Python standard library."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / 'extension'
manifest = json.loads((EXT / 'manifest.json').read_text(encoding='utf-8'))
version = manifest['version']
files = ['manifest.json', 'queries.js', 'insert.js', 'router.js', 'protocol.txt']
assert manifest['manifest_version'] == 3
assert manifest['permissions'] == ['storage']
assert manifest['content_scripts'][0]['matches'] == ['https://gemini.google.com/*']
assert manifest['background']['service_worker'] == 'router.js'
script = (EXT / 'insert.js').read_text(encoding='utf-8')
protocol = script.split('const protocol = ', 1)[1].splitlines()[0].removesuffix(';')
assert json.loads(protocol) == (EXT / 'protocol.txt').read_text(encoding='utf-8')
out = ROOT / 'dist'
out.mkdir(exist_ok=True)
archive = out / f'gemini-mcp-companion-v{version}.zip'
with ZipFile(archive, 'w') as package:
    for name in files + ['LICENSE']:
        src = (ROOT if name == 'LICENSE' else EXT) / name
        info = ZipInfo('GeminiInsert/' + name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        package.writestr(info, src.read_bytes())
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
line = f'{digest}  {archive.name}\n'
(out / 'SHA256SUMS').write_bytes(line.encode('ascii'))
print(line, end='')
