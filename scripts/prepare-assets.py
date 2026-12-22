"""Export chosen original Figma fills to appropriately sized preview assets."""
from PIL import Image
from pathlib import Path
import zipfile,io,sys
z=zipfile.ZipFile(sys.argv[1])
files=[f for f in z.namelist() if f.startswith('images/') and not f.endswith('/')]
items={'city':(11,1500),'rio':(69,990),'rav4':(3,920),'octavia':(35,720),'camry':(166,1050),'mazda3':(218,920),
       'family':(147,775),'roadtrip':(98,775),'urban':(81,775),'dealer':(188,900),'karoq':(178,900),'promo-budget':(175,1140),'promo-cross':(200,1140),'learn-budget':(181,720),'learn-body':(211,720),'learn-trim':(157,720),'toyota':(20,100),'skoda':(31,100),'mazda':(72,100)}
out=Path('public/assets');out.mkdir(parents=True,exist_ok=True)
for name,(index,width) in items.items():
 data=z.read(files[index]); i=Image.open(io.BytesIO(data)).convert('RGBA')
 if name not in ('city','family','roadtrip','urban','dealer','promo-budget','promo-cross','learn-budget','learn-body','learn-trim'):i=i.crop(i.getchannel('A').getbbox())
 i.thumbnail((width,width),Image.Resampling.LANCZOS)
 i.save(out/(name+'.webp'),quality=86,method=6)
 print(name,files[index],i.size)
