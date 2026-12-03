"""Copy the official 1.11.2 Helm templates (manual installation path, no Nx tooling).
Run npm pack @spartan-ng/cli@1.11.2 --pack-destination .setup and extract first.
Only import aliases and the shipped Nova style tokens are expanded. App changes stay local.
"""
from pathlib import Path
import json, re

root = Path(__file__).resolve().parents[1] / 'test-spartan'
source = root / '.setup/package/src/generators/ui'
css = (source / 'style-nova.css').read_text(encoding='utf-8')
# The official style sheet has one @apply declaration per primitive rule.
styles = dict(re.findall(r'\.([\w-]+)\s*\{\s*@apply\s+([^;]+);\s*\}', css))
components = ['utils', 'button', 'input', 'field', 'label', 'native-select', 'checkbox', 'switch', 'table', 'dialog', 'dropdown-menu', 'tooltip', 'tabs']
copied = []
for component in components:
    base = source / 'libs' / component / 'files'
    for template in base.rglob('*.template'):
        text = template.read_text(encoding='utf-8').replace('<%- importAlias %>', '@spartan-ng/helm')
        if '<%' in text: raise RuntimeError(f'Unresolved template: {template}')
        # Match the CLI's literal escaping when a utility contains an attribute quote.
        text = re.sub(r'\bspartan-[\w-]+\b', lambda m: styles[m.group()].replace("'", "\\'") if m.group() in styles else m.group(), text)
        for dependency in re.findall(r'@spartan-ng/helm/([\w-]+)', text):
            if dependency not in components: components.append(dependency)
        relative = template.relative_to(base)
        target = root / 'src/app/ui' / component / str(relative).removesuffix('.template')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text('// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership\n' + text, encoding='utf-8')
        copied.append(str(target.relative_to(root)))
config = json.loads((root / 'tsconfig.json').read_text(encoding='utf-8-sig').replace('/* To learn more about Typescript configuration file: https://www.typescriptlang.org/tsconfig. */', '')) if False else None
# Existing Angular-generated JSONC is handled without stripping meaningful settings.
tsconfig = (root / 'tsconfig.json').read_text(encoding='utf-8')
if '"@spartan-ng/helm/*"' not in tsconfig:
    tsconfig = tsconfig.replace('"compilerOptions": {', '"compilerOptions": {\n    "paths": { "@spartan-ng/helm/*": ["./src/app/ui/*/index.ts"] },')
    (root / 'tsconfig.json').write_text(tsconfig, encoding='utf-8')
(root / 'components.json').write_text(json.dumps({'componentsPath':'src/app/ui','importAlias':'@spartan-ng/helm','style':'nova'}, indent=2), encoding='utf-8')
(root / 'HELM-PROVENANCE.json').write_text(json.dumps({'source':'@spartan-ng/cli','version':'1.11.2','license':'MIT','method':'Manual copy of official npm package templates; Nova styles expanded; import alias resolved.','components':components,'localModifications':[], 'files':copied}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Copied {len(copied)} official Helm source files.')
