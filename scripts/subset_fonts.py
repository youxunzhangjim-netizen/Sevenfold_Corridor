from pathlib import Path
import sys
root=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'.tools/python'))
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
source=root.parent.parent/'_shared-assets/sevenfold-materials/NotoSerifTC.ttf'
text=''.join(x.read_text(encoding='utf8') for x in (root/'src').rglob('*') if x.suffix in ['.ts','.html'])+''.join(chr(i) for i in range(32,127))
font=TTFont(source);font=instantiateVariableFont(font,{'wght':450},inplace=True)
options=subset.Options();options.flavor='woff2';s=subset.Subsetter(options=options);s.populate(text=text);s.subset(font);font.flavor='woff2';font.save(root/'src/assets/fonts/noto.woff2')
print('Subset Chinese font:',(root/'src/assets/fonts/noto.woff2').stat().st_size)

import json,hashlib
manifest=root/'src/assets/manifest.json'
rows=json.loads(manifest.read_text(encoding='utf8'))
for row in rows:
 if row['file']=='fonts/noto.woff2':
  b=(root/'src/assets/fonts/noto.woff2').read_bytes();row['bytes']=len(b);row['sha256']=hashlib.sha256(b).hexdigest()
manifest.write_text(json.dumps(rows,indent=2),encoding='utf8')
