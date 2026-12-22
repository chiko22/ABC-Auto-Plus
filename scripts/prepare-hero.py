"""Extract the original Figma hero image layers, retaining transparent canvas padding."""
from PIL import Image
from pathlib import Path
import io,sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); files=[n for n in z.namelist() if n.startswith('images/') and not n.endswith('/')]
for name,i in [('hero-city',11),('hero-rio',69),('hero-rav4',3),('hero-rapid',74)]:
 im=Image.open(io.BytesIO(z.read(files[i]))).convert('RGBA')
 if name=='hero-city': im=im.convert('L').convert('RGB')
 im.save(Path('public/assets')/(name+'.webp'),quality=92,method=6)
 print(name,files[i],im.size)
