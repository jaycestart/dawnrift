# 스킬 사진을 한 장으로: python tools/vsheet.py 나올파일 챔피언...
import sys
from PIL import Image
L=sys.argv[2:];a=Image.new('RGB',(2000,250*len(L)))
for r,c in enumerate(L):
    for j,k in enumerate('QWER'):
        for t in range(2):
            try:im=Image.open(f'shots/v_{c}{k}{t}.jpg')
            except Exception:continue
            w,h=im.size;s=min(w,h);a.paste(im.crop(((w-s)//2,(h-s)//2,(w+s)//2,(h+s)//2)).resize((250,250)),((j*2+t)*250,r*250))
a.save(sys.argv[1],quality=92)
