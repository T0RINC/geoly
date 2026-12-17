import json, pathlib
root = pathlib.Path(__file__).parent
src = root
bank = (src / 'bank.json').read_text(encoding='utf-8')
json.loads(bank)  # fails loudly if the bank is not valid JSON
tpl = (src / 'template.html').read_text(encoding='utf-8')
engine = '\n'.join([
    (src / 'maps-data.js').read_text(encoding='utf-8'),
    (src / 'maps-draw.js').read_text(encoding='utf-8'),
    (src / 'engine.js').read_text(encoding='utf-8'),
])
html = tpl.replace('<!--SEED-->', bank.strip()).replace('<!--ENGINE-->', engine)
(root / 'index.html').write_text(html, encoding='utf-8')
# Apps Script: the same bank is written into the Sheet by setupSheets(), then served back to the page.
code = (root / 'Code.gs.template').read_text(encoding='utf-8')
(root / 'Code.gs').write_text(code.replace('/*BANK*/', bank.strip()), encoding='utf-8')
print('built', len(html), 'bytes')
