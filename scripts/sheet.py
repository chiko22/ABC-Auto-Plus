from PIL import Image,ImageDraw,ImageOps
import zipfile,io,json
z=zipfile.ZipFile('../abc-study/ABC Auto +.fig')
files=[f for f in z.namelist() if f.startswith('images/') and not f.endswith('/')]
open('/tmp/ab-images.json','w').write(json.dumps(files))
for page in range(3):
 o=Image.new('RGB',(1176,840),'#e5e9eb');d=ImageDraw.Draw(o)
 for n,f in enumerate(files[page*80:page*80+80]):
  x=(n%8)*147;y=(n//8)*84
  i=Image.open(io.BytesIO(z.read(f))).convert('RGBA');i.thumbnail((139,65))
  o.paste(i,(x+(147-i.width)//2,y),i);d.text((x+3,y+66),str(n+page*80),fill='black')
 o.save(f'/tmp/ab-sheet{page}.jpg',quality=90)
