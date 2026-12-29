# 남색 칠을 한 서랍 앞판, 서랍 속, 샴페인 금색 손잡이와 열쇠 구멍을 그린다
import numpy as np,pathlib
from PIL import Image
from scipy.ndimage import gaussian_filter as G
O=pathlib.Path(__file__).parent.parent/'docs/img/d';O.mkdir(exist_ok=True)
def rbox(h,w,x0,y0,x1,y1,rad):
    y,x=np.mgrid[0:h,0:w]+.5;qx=np.abs(x-(x0+x1)/2)-(x1-x0)/2+rad;qy=np.abs(y-(y0+y1)/2)-(y1-y0)/2+rad
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad
step=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def normal(H):gy,gx=np.gradient(H);n=np.sqrt(gx*gx+gy*gy+1);return -gx/n,-gy/n,1/n
def save(n,rgb,a,size):Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype('uint8'),'RGBA').resize(size,Image.LANCZOS).save(O/f'{n}.webp',quality=93,method=6)
h,w=880,1240;r=np.random.default_rng(4);y,x=np.mgrid[0:h,0:w].astype(float);u,v=x/w,y/h
d=rbox(h,w,6,6,w-6,h-6,46);p=rbox(h,w,112,104,w-112,h-104,30)
H=20*np.sqrt(np.clip(1-np.clip(1+d/30,0,1)**2,0,1))-10*step(.5-p/46) # 둥근 모서리, 얕게 파인 가운데
H=G(H,5)+G(r.random((h,w)),1.2)*.7+G(r.random((h,w)),[5,40])*4      # 붓 자국처럼 아주 옅은 결
nx,ny,nz=normal(H);dif=np.clip(-.34*nx-.66*ny+.67*nz,0,1)/.67
hx,hy,hz=np.array([-.22,-.52,.83])/np.linalg.norm([-.22,-.52,.83]);spec=np.clip(nx*hx+ny*hy+nz*hz,0,1)
base=np.array([40,43,78])[None,None]*(1-v[...,None])+np.array([27,29,57])[None,None]*v[...,None]
inside=step(.5-p/40);c=base*(1-.10*inside[...,None])*(dif**1.25)[...,None]
sheen=np.exp(-(((u-.30)/.42)**2+((v-.10)/.34)**2))                    # 왼쪽 위 달빛
c+=np.array([40,42,70])*(.34*sheen)[...,None]+np.array([150,152,200])*(spec**20*np.clip(np.hypot(nx,ny)*3,0,1)*.24)[...,None]
c*=(1-.26*np.exp(-(np.clip(p+10,-90,90)/26)**2)*np.clip(1.15-v*1.1,0,1))[...,None] # 파인 곳 위쪽 그늘
save('front',c,.5-d/2.2,(620,440))
# 서랍 속: 안쪽으로 좁아지는 벽과 벨벳 바닥
h,w=520,1160;y,x=np.mgrid[0:h,0:w].astype(float);u,v=x/w,y/h;t=np.clip(v/1.0,0,1);ins=.10*(1-t)
wall=step((ins+.012-np.minimum(u,1-u))/.012);back=step((.34-v)/.02)*(1-wall)
floor=np.array([36,26,58])*(.35+.75*t[...,None])*(1+(G(r.random((h,w)),1)-.5)[...,None]*.5)
c=floor*(1-back[...,None])+np.array([19,20,44])*(1.15-v[...,None]*1.5)*back[...,None];c=c*(1-wall[...,None])+np.array([34,37,80])*(.35+.55*t[...,None]+.10*(u[...,None]>.5))*wall[...,None]
c*=(1-.72*np.exp(-(v/.10)**2))[...,None];save('in',c,.5-rbox(h,w,0,0,w,h+60,34)/2,(580,260))
# 금속
def metal(H):
    nx,ny,nz=normal(G(H,2));dif=np.clip(-.36*nx-.60*ny+.71*nz,0,1);env=.5+.5*np.sin(ny*4.2-nx*1.2+.8);s=np.clip(-.30*nx-.50*ny+.81*nz,0,1)
    return np.array([196,158,98])*(.24+.86*dif)[...,None]+np.array([58,46,34])*(env*.55)[...,None]+np.array([255,244,216])*(s**30*.62+s**8*.10)[...,None]
S=800;y,x=np.mgrid[0:S,0:S]+.5;C=S*.44;R=np.hypot(x-C,y-C)
def put(n,H,mask,shade,sh):c=metal(H)*shade[...,None];a=np.maximum(mask,sh*(1-mask));save(n,c*(mask/np.maximum(a,1e-3))[...,None],a,(200,200))
sh=lambda q,b,k:G((np.hypot(x-C-b*.6,y-C-b)<q)*1.,b*.42)*k
H=np.where(R<210,40+np.sqrt(np.clip(210**2-R**2,0,None))*.62,0);put('knob',H,np.clip(210-R,0,1),.62+.38*np.clip((210-R)/60,0,1),sh(205,74,.72))
key=np.minimum(np.hypot(x-C,y-C+44)-46,np.maximum(np.abs(x-C)-(17+(y-C+44)*.16),np.maximum(C-44-y,y-C-104)))
H=20*np.sqrt(np.clip(1-(np.clip(R-222,0,28)/28)**2,0,1))*(R<250)-9*step(.5-(R-196)/12)-14*np.clip(-key/9,0,1);put('lock',H,np.clip(250-R,0,1),1-.94*np.clip(-key/5,0,1),sh(246,40,.6))
