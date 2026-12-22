"""Copy selected original Figma photos byte-for-byte to the slider asset directory."""
import csv, io, sys, zipfile
from pathlib import Path
from PIL import Image
with zipfile.ZipFile(sys.argv[1]) as z:
 parts=[x for x in z.namelist() if x.startswith('images/') and not x.endswith('/')]
 roles={'skyline':11,'rio':69,'rav4':3,'rapid-side':74,'rapid-front':203,'camry':216,'karoq':178,'mazda3':218}
 path=Path('public/assets/hero-originals')
 path.mkdir(parents=True,exist_ok=True)
 with open('hero-assets.tsv','w',encoding='utf8',newline='') as f:
  writer=csv.writer(f,delimiter='\t')
  writer.writerow(['website path','Figma member','original width','original height','format'])
  for role,i in roles.items():
   member=parts[i]; data=z.read(member); im=Image.open(io.BytesIO(data))
   assert im.format in ('JPEG','PNG')
   dst=path/(role+('.jpg' if im.format=='JPEG' else '.png'))
   dst.write_bytes(data)
   writer.writerow([dst,member,im.width,im.height,im.format])
   print(role,dst.suffix,f'{im.width}×{im.height}',im.convert('RGBA').getchannel('A').getbbox())
