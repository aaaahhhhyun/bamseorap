# 털실 구슬을 2배 이상 크게 그린 뒤 줄여서 매끈하게 저장한다
from playwright.sync_api import sync_playwright as P
from PIL import Image
import base64,io,os,pathlib
O=pathlib.Path(__file__).parent.parent/'docs/img/y';Z=pathlib.Path('/tmp/yarn_png');O.mkdir(exist_ok=True);Z.mkdir(exist_ok=True)
E=[('설렘','#f5a962','설레는'),('불안','#7488e6','불안한'),('그리움','#c187dd','그리운'),('평온','#78d0c0','평온한'),('기묘함','#e3de74','기묘한')]
J=[('xx','감정 고르기 전','#cfcac2','#bdb7ae',3)]+[(f'{i}{j}',a[0] if i==j else a[2]+' '+b[0],a[1],b[1],i*5+j+1) for i,a in enumerate(E) for j,b in enumerate(E)]
with P() as p:
    g=p.chromium.launch().new_page();g.set_content('<body></body>');g.add_script_tag(path=str(pathlib.Path(__file__).parent/'yarn.js'))
    for k,n,a,b,s in J:
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate("([a,b,s])=>YARN(a,b,s,2000).toDataURL()",[a,b,s]).split(',')[1]))).convert('RGBa')
        f=lambda z:im.resize((z,z),Image.LANCZOS).convert('RGBA')
        f(800).save(O/f'{k}.webp',quality=84,method=6);f(320).save(O/f'{k}s.webp',quality=88,method=6);f(1000).save(Z/f'{n}.png',optimize=True)
