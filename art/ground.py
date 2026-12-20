# 이어지는 손그림풍 바닥 텍스처: 돌길 / 풀·흙(회색조) / 바위
import numpy as np, os
from scipy.ndimage import gaussian_filter as gf, zoom
from PIL import Image
rs=np.random.default_rng(7);N=1024;out=os.path.join(os.path.dirname(__file__),'out');Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def gn(s,seed):
    r=np.random.default_rng(seed).standard_normal((N,N)).astype(np.float32);g=gf(r,s,mode='wrap');return g/g.std()
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def fb(s,seed): return (gn(s,seed)+.5*gn(s/2,seed+1)+.25*gn(s/4,seed+2))/1.15
def warp(x,y,a,s,seed): return x+gn(s,seed)*a,y+gn(s,seed+9)*a
# ---- 돌길: 어긋난 격자 보로노이, 돌마다 높이·색·깎인 모서리
def vor(G,j,seed,wx,wy,asp=1.0):
    r=np.random.default_rng(seed);px=r.uniform(-j,j,(G,G));py=r.uniform(-j,j,(G,G));c=N/G;gx=np.floor(wx/c).astype(int);gy=np.floor(wy/c).astype(int)
    f1=np.full((N,N),1e9,np.float32);f2=f1.copy();idd=np.zeros((N,N),int);dx1=np.zeros((N,N),np.float32);dy1=dx1.copy()
    for a in range(-2,3):
        for b in range(-2,3):
            cx=gx+a;cy=gy+b;ox=(cx+.5+px[cy%G,cx%G]+(cy%2)*.5)*c;oy=(cy+.5+py[cy%G,cx%G])*c
            dx=wx-ox;dy=(wy-oy);d=(np.abs(dx)**2.6+np.abs(dy*asp)**2.6)**(1/2.6)
            m=d<f1;f2=np.where(m,f1,np.minimum(f2,d));idd=np.where(m,(cy%G)*G+cx%G,idd);dx1=np.where(m,dx,dx1);dy1=np.where(m,dy,dy1);f1=np.where(m,d,f1)
    return f1,f2,idd,dx1,dy1
wx,wy=warp(X,Y,2.2,9,3)
f1,f2,i1,dx,dy=vor(8,.24,5,wx,wy);e=(f2-f1)
R=np.random.default_rng(2);tone=R.uniform(0,1,64)[i1];hue=R.uniform(0,1,64)[i1];tx=R.uniform(-1,1,64)[i1];ty=R.uniform(-1,1,64)[i1];sink=R.uniform(0,1,64)[i1]
h=sm(-2,26,e+gn(9,30)*1.5)*(1+.06*tone)+.0006*(tx*dx+ty*dy)
# 갈라진 금
cr=np.abs(fb(26,40));crk=sm(.05,.0,cr)*sm(.9,1.5,gn(60,44))*.7;crk*=.0
def shade(h,k): # 빛은 -x,+z(=+y) 쪽
    gx=np.roll(h,-1,1)-np.roll(h,1,1);gy=np.roll(h,-1,0)-np.roll(h,1,0);return np.clip((gx*.84-gy*.54)*-k*-1,-1,1)
s=gf(shade(h,9.),.7,mode='wrap')
brush=fb(30,50)*.6+0*gf(np.random.default_rng(9).standard_normal((N,N)).astype(np.float32),(1.2,7),mode='wrap')*1.6
base=np.stack([.50+.0*tone,.515+.0*tone,.53+.0*tone],-1)
warm=np.stack([.56*np.ones_like(X),.50*np.ones_like(X),.43*np.ones_like(X)],-1)
col=base*(1-(sm(.6,.95,hue)*.75)[...,None])+warm*(sm(.6,.95,hue)*.75)[...,None]
cool=np.array([.40,.48,.52]);k=(sm(.35,.05,hue)*.6)[...,None];col=col*(1-k)+cool*k
v=(.92+.22*tone)*(1+.035*brush)+.16*s
col=col*v[...,None]
edge=sm(18,6,e)*sm(1.5,6,e);col+=np.clip(s,0,1)[...,None]*edge[...,None]*np.array([.09,.085,.07])
joint=sm(9,1,e+gn(6,60)*1.2);moss=sm(-.1,.9,fb(45,61));jc=np.array([.33,.31,.27])*(1-moss[...,None])+np.array([.30,.40,.19])*moss[...,None];jc=jc*(1+.06*gn(4,62))[...,None]
col=col*(1-joint[...,None])+jc*joint[...,None];col*=(1-.5*crk)[...,None]
mz=sm(1.0,2.0,fb(48,64)+.5*joint)*.6;col=col*(1-mz[...,None])+(np.array([.34,.45,.21])*(1+.08*gn(5,65))[...,None])*mz[...,None]
Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).save(out+'/gpave.webp',quality=88,method=5)
# ---- 풀: 붓질을 겹겹이 (이어지게)
def strokes(img,n,L,w,seed,val,ang=None,al=.75):
    r=np.random.default_rng(seed);M=int(L+6);yy,xx=np.mgrid[-M:M+1,-M:M+1].astype(np.float32)
    A=24;masks=[]
    for a in range(A):
        t=a/A*2*np.pi;u=xx*np.cos(t)+yy*np.sin(t);q=-xx*np.sin(t)+yy*np.cos(t)+.012*u*u;k=np.clip((u+L*.5)/L,0,1);ww=w*np.sin(np.pi*np.clip(k*.9+.1,0,1))**.7+.01;masks.append((sm(1.1,.5,np.abs(q)/ww)*((u>-L*.5)&(u<L*.5)),k))
    for _ in range(n):
        x=r.integers(0,N);y=r.integers(0,N);a=r.integers(0,A) if ang is None else int((ang[y,x]+r.normal(0,1.6))%A);m,k=masks[a];iy=(np.arange(y-M,y+M+1))%N;ix=(np.arange(x-M,x+M+1))%N;g=np.ix_(iy,ix);v=val(r,y,x);vv=v*(.72+.5*k);img[g]=img[g]*(1-m*al)+vv*m*al
    return img
big=fb(70,70);mid=fb(22,74)
g=np.clip(.36+.09*big,0,1).astype(np.float32);ang=(gn(50,77)*5+12)
g=strokes(g,9000,30,5.5,1,lambda r,y,x:np.clip(.27+.07*big[y,x]+.05*mid[y,x]+r.normal(0,.045),.08,.9),ang)
g=strokes(g,11000,22,3.6,2,lambda r,y,x:np.clip(.40+.10*big[y,x]+.07*mid[y,x]+r.normal(0,.06),.1,.95),ang)
g=strokes(g,7000,15,2.4,3,lambda r,y,x:np.clip(.55+.12*big[y,x]+.10*mid[y,x]+r.normal(0,.08),.15,1),ang,.8)
hue=np.clip(.5+.22*fb(90,80)+.12*fb(14,83),0,1)
# 흙: 부드러운 붓질 + 자갈
d=np.clip(.46+.06*fb(60,90),0,1).astype(np.float32);an2=(gn(80,91)*4)
d=strokes(d,6000,46,9,5,lambda r,y,x:np.clip(.46+.07*mid[(y+300)%N,(x+90)%N]+r.normal(0,.045),.1,.9),an2,.45);d=strokes(d,5000,20,3,6,lambda r,y,x:np.clip(.47+r.normal(0,.09),.1,.95),an2,.45)
ph=np.zeros((N,N),np.float32);rr=np.random.default_rng(12)
for _ in range(560):
    x=rr.integers(0,N);y=rr.integers(0,N);r=rr.uniform(3,11);M=14;yy,xx=np.mgrid[-M:M+1,-M:M+1];t=rr.uniform(0,3.1);u=(xx*np.cos(t)+yy*np.sin(t))/r;q=(-xx*np.sin(t)+yy*np.cos(t))/(r*.72);k=np.clip(1-u*u-q*q,0,1)**.5;g2=np.ix_(np.arange(y-M,y+M+1)%N,np.arange(x-M,x+M+1)%N);c=rr.uniform(.42,.75);lit=c*(.8+.45*(-u*.0+(-xx*.8+yy*.5)/r*.6));m=k>.05;d[g2]=np.where(m,np.clip(lit,.1,1),d[g2]*(1-.3*np.clip(1-(u-.35)**2-(q+.2)**2,0,1)))
g=gf(g,1.3,mode='wrap');d=gf(d,1.2,mode='wrap')
Image.fromarray((np.clip(np.stack([g,hue,d],-1),0,1)*255).astype(np.uint8)).save(out+'/ggrass.webp',quality=86,method=5)
# ---- 벼랑 바위
wx,wy=warp(X,Y,14,40,100);f1,f2,i1,dx,dy=vor(6,.36,21,wx,wy,1.5);e=f2-f1;R=np.random.default_rng(4);tone=R.uniform(0,1,36)[i1];tx=R.uniform(-1,1,36)[i1];ty=R.uniform(-1,1,36)[i1]
h=sm(0,24,e)+.006*(tx*dx+ty*dy)+.05*fb(30,101);s=gf(shade(h,7.),.9,mode='wrap');v=(.52+.12*tone)*(1+.05*fb(24,110))+.16*s;v*=1-.28*sm(14,0,e)
c=np.stack([v*1.0,v*.985,v*.97],-1);Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(out+'/grock.webp',quality=84,method=5)
