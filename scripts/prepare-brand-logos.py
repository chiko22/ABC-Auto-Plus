"""Crop the 37 original brand marks from a native-size render of Figma home 1565:19356."""
from pathlib import Path
import sys
from PIL import Image,ImageChops
im=Image.open(sys.argv[1]).convert('RGB')
assert im.width==1920 and im.height==9756
out=Path('public/assets/brands');out.mkdir(exist_ok=True,parents=True)
for col,x in enumerate((293,460,627,794,961)):
 for row in range(8 if col<2 else 7):
  y=858+41*row
  logo=im.crop((x,y,x+38,y+38)); assert logo.size==(38,38)
  bg=Image.new('RGB',logo.size,im.getpixel((282,y)))
  delta=ImageChops.difference(logo,bg)
  assert delta.getbbox(),(col,row)
  logo.save(out/f'brand-{col}-{row}.png',optimize=True)
print(37,'marks; panel color:',im.getpixel((282,858)))
im.crop((260,830,1670,1210)).resize((846,228)).save('/tmp/abc-brand-figma-comparison.png')
