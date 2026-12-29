# 서랍 앞판, 서랍 속, 황동 손잡이, 자물쇠, 펠트 천을 그린다 (인형 외투의 서랍과 같은 나무 다섯 가지)
import numpy as np,pathlib
from PIL import Image,ImageFilter
O=pathlib.Path(__file__).parent.parent/'docs/img/d';O.mkdir(exist_ok=True)
def noise(h,w,fy,fx,r,wrap=False):
    g=r.random((int(fy),int(fx))) if wrap else r.random((int(fy)+2,int(fx)+2))
    y=np.linspace(0,fy,h,endpoint=False);x=np.linspace(0,fx,w,endpoint=False);a=y.astype(int);b=x.astype(int);u=y-a;v=x-b;u=(u*u*(3-2*u))[:,None];v=(v*v*(3-2*v))[None]
    A,B=a+1,b+1
    if wrap:A=A%int(fy);B=B%int(fx)
    return (g[a][:,b]*(1-v)+g[a][:,B]*v)*(1-u)+(g[A][:,b]*(1-v)+g[A][:,B]*v)*u
from scipy.ndimage import gaussian_filter
blur=lambda a,s:gaussian_filter(np.asarray(a,float),s)
def grain(h,w,col,seed,k=1.):
    r=np.random.default_rng(seed);y=np.linspace(0,1,h)[:,None];x=np.linspace(0,1,w)[None];asp=h/w
    bend=(noise(h,w,2,1.6,r)-.5)*.34+(noise(h,w,5,3,r)-.5)*.07
    v=(y*asp+bend*asp)+.05*np.sin(x*3+seed)
    ring=v*17+noise(h,w,3,2,r)*1.4;f=ring%1;ring=np.where(f<.78,f/.78,(1-f)/.22)**1.8
    fine=noise(h,w,h/2.2,w/90,r)*.5+noise(h,w,h/5,w/170,r)*.5
    pore=(noise(h,w,h/2.6,w/34,r)>.83)*noise(h,w,14,9,r)
    t=1-.20*k*ring+.20*(fine-.5)+.16*(noise(h,w,4,2,r)-.5)-.26*blur(pore,.9)
    out=np.array(col,float)[None,None]*t[...,None];out[...,2]*=(1-.10*ring);return out
def light(H):
    gy,gx=np.gradient(H);n=np.sqrt(gx*gx+gy*gy+1);return (gx*.42+gy*.72+.62)/n/.62 # 왼쪽 위에서 오는 빛
def rbox(h,w,x0,y0,x1,y1,rad):
    y,x=np.mgrid[0:h,0:w]+.5;qx=np.abs(x-(x0+x1)/2)-(x1-x0)/2+rad;qy=np.abs(y-(y0+y1)/2)-(y1-y0)/2+rad
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad
sm=lambda d,e:np.clip(.5-d/e,0,1)
def front(name,col,seed,w=1240,h=880):
    wood=grain(h,w,col,seed);inn=grain(h,w,[c*1.06 for c in col],seed+50)
    d=rbox(h,w,10,10,w-10,h-10,30);p=rbox(h,w,128,122,w-128,h-122,14)
    # 가장자리는 둥글고, 가운데 판은 살짝 솟고, 둘레에 홈이 있다
    H=18*np.sqrt(np.clip(1-np.clip(1+d/26,0,1)**2,0,1))+20*np.clip(-p/20,0,1)-15*np.exp(-(p/9)**2)
    r=np.random.default_rng(seed);H=H+(noise(h,w,h/3,w/80,r)-.5)*.9
    L=np.clip(light(blur(H,1.6)),.25,1.75);m=sm(p,3)[...,None];c=wood*(1-m)+inn*m
    ao=1-.5*np.exp(-(p/13)**2)-.22*np.exp(-(np.clip(p,0,99)/34)**2)*(p>0)
    y,x=np.mgrid[0:h,0:w];c=c*(L*ao*(1.10-.30*(y/h)-.08*(x/w)))[...,None]+np.clip(L-1.18,0,1)[...,None]*np.array([120,98,70])
    Image.fromarray(np.dstack([np.clip(c,0,255),sm(d,2.4)*255]).astype('uint8'),'RGBA').resize((620,440),Image.LANCZOS).save(O/f'{name}.webp',quality=86,method=6)
for n,c,s in [('w0',(150,84,58),3),('w1',(196,152,108),11),('w2',(112,78,62),23),('w3',(178,118,72),37),('w4',(128,112,106),41)]:front(n,c,s)
# 서랍 속: 뒤로 좁아지는 나무 상자
h,w=700,1240;y,x=np.mgrid[0:h,0:w].astype(float);u=x/w;v=y/h;ins=.075*(1-v)
g=grain(h,w,(96,66,50),77);wall=(ins+.045-np.minimum(u,1-u))>0;back=v<.20
sh=np.where(back,.46-.9*v,.34+.42*v);sh=np.where(wall,.30+.36*v+.12*(u>.5),sh)*(1-.65*np.exp(-(v/.035)**2))
Image.fromarray(np.clip(g*sh[...,None],0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)).resize((620,350),Image.LANCZOS).save(O/'in.webp',quality=84,method=6)
# 황동 손잡이와 열쇠판
def brass(H):
    H=blur(H,2);gy,gx=np.gradient(H);n=np.sqrt(gx*gx+gy*gy+1);nx,ny,nz=-gx/n,-gy/n,1/n
    dif=np.clip(-.45*nx-.62*ny+.64*nz,0,1);env=.5+.5*np.sin(ny*5.2-nx*1.4+.9);rx=np.clip(-.40*nx-.56*ny+.73*nz,0,1)
    c=np.array([176,130,58])*(.22+.95*dif)[...,None]+np.array([92,70,34])*(env*.62)[...,None]+np.array([255,236,190])*(rx**46)[...,None]*.95+np.array([255,220,150])*(rx**9)[...,None]*.16
    return c*(.5+.5*np.clip(nz*1.6,0,1))[...,None]
def sprite(name,c,m,sh,out):
    a=np.maximum(m,sh*(1-m));rgb=c*(m/np.maximum(a,1e-3))[...,None]
    Image.fromarray(np.dstack([np.clip(rgb,0,255),a*255]).astype('uint8'),'RGBA').resize(out,Image.LANCZOS).save(O/f'{name}.webp',quality=92,method=6)
S=880;y,x=np.mgrid[0:S,0:S]+.5;C=S*.44;R=np.hypot(x-C,y-C);ba,kn=250,196
H=22*np.sqrt(np.clip(1-(np.clip(R-ba+34,0,34)/34)**2,0,1))*(R<ba)-12*np.exp(-((R-kn-10)/9)**2);H=np.where(R<kn,30+np.sqrt(np.clip(kn**2-R**2,0,None))*.86,H)
c=brass(H)*(1-.5*np.exp(-((R-kn-6)/16)**2)*(R>kn))[...,None];sprite('knob',c,np.clip(ba-R,0,1),blur((np.hypot(x-C-44,y-C-66)<ba-12)*1.,30)*.72,(220,220))
w,h=700,880;y,x=np.mgrid[0:h,0:w]+.5;d=((np.abs(x-320)/225)**2.4+(np.abs(y-390)/320)**2.4)**(1/2.4)*270-270
H=26*np.sqrt(np.clip(1-np.clip(1+d/30,0,1)**2,0,1))
key=np.minimum(np.hypot(x-320,y-330)-66,np.maximum(np.abs(x-320)-(22+(y-330)*.17),np.maximum(330-y,y-520)));H=H-22*np.clip(-key/10,0,1)
for sy in(140,640):q=np.hypot(x-320,y-sy);H=H+np.where(q<32,np.sqrt(np.clip(32**2-q**2,0,None))*.6,0)
sprite('lock',brass(H)*(1-.93*np.clip(-key/5,0,1))[...,None],np.clip(-d,0,1),blur(((np.abs(x-352)/218)**2.4+(np.abs(y-440)/312)**2.4<1)*1.,26)*.7,(210,264))
# 남색 펠트: 이어 붙여도 티 나지 않는 천
S=768;r=np.random.default_rng(5);b=sum(noise(S,S,f,f,r,True)*k for f,k in((5,.16),(14,.2),(42,.22),(128,.26)))/.84
fib=np.zeros((S,S))
for i in range(60000):
    x0,y0=r.random(2)*S;l=int(r.integers(12,54));a=r.random()*6.283+(r.random()-.5)*.13*np.arange(l)
    fib[(y0+np.cumsum(np.sin(a))).astype(int)%S,(x0+np.cumsum(np.cos(a))).astype(int)%S]+=(r.random()-.45)*np.sin(np.linspace(0,np.pi,l))
fib=gaussian_filter(fib,.7,mode='wrap');gy=np.roll(fib,1,0)-np.roll(fib,-1,0)
t=.60+.44*b+.42*np.clip(fib,-1,1.3)+.20*np.clip(gy,-1,1);c=np.array([31,42,84])[None,None]*t[...,None]
Image.fromarray(np.clip(c,0,255).astype('uint8')).save(O/'felt.webp',quality=84,method=6)
