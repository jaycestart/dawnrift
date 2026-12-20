# 전장 확인판: shots/w_*.jpg → shots/W.jpg
from PIL import Image
o=Image.new('RGB',(1920,1600))
for i,k in enumerate(['mid','lane','riv','jung','red','wide','base','close']):
    im=Image.open(f'shots/w_{k}.jpg');w,h=im.size;im=im.resize((960,960*h//w));t=(im.size[1]-400)//2;o.paste(im.crop((0,t,960,t+400)),(i%2*960,i//2*400))
o.save('shots/W.jpg',quality=88)
