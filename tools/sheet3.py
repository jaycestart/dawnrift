import sys
from PIL import Image
for c in sys.argv[1:]:
    im=[Image.open(f'shots/a_{c}{i}.jpg') for i in range(3)];w,h=im[0].size;cw=int(h*.72)
    o=Image.new('RGB',(cw*3,h))
    for i,x in enumerate(im):o.paste(x.crop(((w-cw)//2,0,(w+cw)//2,h)),(cw*i,0))
    o.save(f'shots/A_{c}.jpg',quality=88)
