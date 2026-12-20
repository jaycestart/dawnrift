import glob,os
from PIL import Image
for f in glob.glob('art/out/*.ppm'):
    Image.open(f).save(f[:-3]+'webp',quality=86,method=5);os.remove(f)
