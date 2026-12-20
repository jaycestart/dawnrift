import sys
from PIL import Image
L=sys.argv[1].split(',');W=Image.new('RGB',(4*480,len(L)*2*330))
for i,c in enumerate(L):
    for s,k in enumerate('QWER'):
        for j,a in enumerate('ab'):
            im=Image.open(f'shots/k_{c}{k}{a}.jpg');w,h=im.size;im=im.crop((w//2-400,h//2-290,w//2+400,h//2+260)).resize((480,330));W.paste(im,(s*480,(i*2+j)*330))
W.save(f'shots/sk_{sys.argv[2]}.jpg',quality=86)
