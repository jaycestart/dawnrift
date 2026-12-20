# 챔피언 확인판 모으기: shots/A_*.jpg → shots/ALL0.jpg, ALL1.jpg
from PIL import Image
L=['bron','ragna','nox','urgan','igna','serena','erin','garrett','lumi','dorgan']
for p in range(2):
    o=Image.new('RGB',(1950,5*452))
    q=L[p*5:p*5+5]
    for i,c in enumerate(q):
        im=Image.open(f'shots/A_{c}.jpg');w,h=im.size;o.paste(im.resize((int(w*450/h),450)),(0 if i%2==0 else 975,(i//2)*452))
    o.crop((0,0,1950,3*452)).save(f'shots/ALL{p}.jpg',quality=88)
