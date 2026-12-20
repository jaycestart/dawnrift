from PIL import Image
n=['bron','ragna','nox','urgan','igna','serena','erin','garrett','lumi','dorgan'];g=Image.new('RGB',(2000,1480))
for i,k in enumerate(n): g.paste(Image.open(f'shots/h_{k}.jpg').crop((500,30,1100,1000)).resize((400,647)).crop((0,0,400,740)),((i%5)*400,(i//5)*740))
g.save('shots/W.jpg',quality=90)
