# 지도 사진 여섯 장을 한 장으로
import sys
from PIL import Image
L=sys.argv[2:];a=Image.new('RGB',(2000,564*((len(L)+1)//2)))
for i,n in enumerate(L):a.paste(Image.open(f'shots/w_{n}.jpg').resize((1000,563)),((i%2)*1000,(i//2)*564))
a.save(sys.argv[1],quality=90)
