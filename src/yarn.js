// 털실 구슬 원본 그리기. 구 위에 실타래를 겹겹이 감고, 실마다 꼬임과 섬유 결을 넣은 뒤 보풀을 얹는다
const YARN=(()=>{
const rnd=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
return(ca,cb,seed=7,S=2000)=>{
 const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S),d=im.data,A=hex(ca),B=hex(cb),R=S*.425,M=S/2,pitch=.098;let r=rnd(seed*7919+13);
 const L=[];for(let i=0;i<15;i++){const z=r()*1.5-.75,t=r()*6.283,q=Math.sqrt(1-z*z),u=[q*Math.cos(t),q*Math.sin(t),z];
  let v=Math.abs(u[2])<.9?[-u[1],u[0],0]:[0,-u[2],u[1]];const n=Math.hypot(...v);v=v.map(x=>x/n);const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const o=i>12?r()*.3-.15:r()*.7-.35,h=i<3?1.5:.2+r()*.13;L.push({u,v,w,o,h:i<3?1.5:pitch*Math.max(4,Math.round(h*2/pitch))/2,b:i%5===1||i%5===3,p:r()*6})}
 const N=new Float32Array(65536).map(r),noise=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let f=x-X,e=y-Y;f=f*f*(3-2*f);e=e*e*(3-2*e);const a=(i,j)=>N[((X+i&255)<<8)+(Y+j&255)];return(a(0,0)*(1-f)+a(1,0)*f)*(1-e)+(a(0,1)*(1-f)+a(1,1)*f)*e};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){let X=(x-M)/R,Y=(y-M)/R;X+=(noise(x/S*34,y/S*34)-.5)*.02+(noise(x/S*140,y/S*140)-.5)*.007;Y+=(noise(x/S*34+50,y/S*34)-.5)*.02+(noise(x/S*140,y/S*140+70)-.5)*.007;const rr=X*X+Y*Y;if(rr>1)continue;const Z=Math.sqrt(1-rr);
  let col,sh=1,nx=X,ny=Y,nz=Z;
  for(let i=L.length-1;i>=0;i--){const l=L[i],ca2=X*l.v[0]+Y*l.v[1]+Z*l.v[2],sa=X*l.w[0]+Y*l.w[1]+Z*l.w[2],a=Math.atan2(sa,ca2),t=X*l.u[0]+Y*l.u[1]+Z*l.u[2]-l.o+Math.sin(a*3+l.p)*.012+Math.sin(a*7+l.p*3)*.005;
   if(Math.abs(t)>l.h){const e=(Math.abs(t)-l.h)/.06;if(e<1)sh*=.55+.45*Math.sqrt(e);continue}
   const q=(t+l.h)/pitch,id=Math.floor(q),s=(q-id)*2-1,hgt=Math.sqrt(Math.max(0,1-s*s)),k=id*37+i*91;
   const ph=a*20+s*1.25+N[k&65535]*6,ply=Math.abs(Math.sin(ph)),pn=Math.cos(ph)*Math.sign(Math.sin(ph));
   const along=(s*1.1-a*5)*2.2,f1=noise(ph*7+k,along+k),f2=noise(ph*17+k*3,along*2+k),f3=noise(ph*36+k*5,along*3);
   const bump=s*.62,tw=pn*.2*hgt;nx+=l.u[0]*bump+(l.v[0]*-sa+l.w[0]*ca2)*tw;ny+=l.u[1]*bump+(l.v[1]*-sa+l.w[1]*ca2)*tw;nz+=l.u[2]*bump+(l.v[2]*-sa+l.w[2]*ca2)*tw;
   sh*=(.56+.44*Math.pow(hgt,.75))*(.8+.2*Math.pow(ply,.55))*(.62+.34*f1+.26*f2+.16*f3);
   col=mix(l.b?B:A,l.b?A:B,.04+.07*N[(k*3)&65535]);const tone=N[(id*53+i*17)&65535]-.5;col=col.map(v=>v*(1+tone*.14));break}
  const n=Math.hypot(nx,ny,nz),lit=Math.max(0,(-.45*nx-.6*ny+.66*nz)/n),amb=.44+.66*lit,k2=Math.min(1.12,sh*amb*1.16),j=(y*S+x)*4,rim=Math.pow(1-Z,3)*.14;
  for(let q=0;q<3;q++)d[j+q]=Math.min(255,col[q]*(.2+.8*Math.min(1,k2))*k2+[32,24,40][q]*Math.max(0,1-k2)+[22,18,12][q]*lit+rim*64);d[j+3]=255*Math.min(1,(1-Math.sqrt(rr))*R*.14)}
 g.putImageData(im,0,0);g.lineCap='round';let st=seed*99991+7;r=()=>{st=st+0x6D2B79F5|0;let t=Math.imul(st^st>>>15,1|st);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const at=(x,y)=>{const j=((y|0)*S+(x|0))*4;return[d[j],d[j+1],d[j+2]]};
 const hair=(x,y,b,l,w,C,al)=>{const k=(r()-.5)*1.1;g.strokeStyle=`rgba(${C.map(v=>Math.min(255,v)|0)},${al})`;g.lineWidth=S*w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(b)*l*.55,y+Math.sin(b)*l*.55,x+Math.cos(b+k)*l,y+Math.sin(b+k)*l);g.stroke()};
 for(let i=0;i<34000;i++){const a=r()*6.283,q=Math.sqrt(r())*.975,x=M+Math.cos(a)*R*q,y=M+Math.sin(a)*R*q,C=at(x,y),m=r();hair(x,y,r()*6.283,S*(.008+r()*r()*.034),.00035+r()*.0006,C.map((v,i)=>v*(m<.2?.72:1.12)+(m<.2?0:[26,24,20][i])),.1+r()*.3)}
 for(let i=0;i<7000;i++){const a=r()*6.283,q=.95+r()*.045,x=M+Math.cos(a)*R*q,y=M+Math.sin(a)*R*q,C=at(M+Math.cos(a)*R*.93,M+Math.sin(a)*R*.93),lit=.75+.45*Math.max(0,-.5*Math.cos(a)-.7*Math.sin(a));hair(x,y,a+(r()-.5)*2.7,S*(.007+Math.pow(r(),3)*.045),.0003+r()*.0006,C.map((v,i)=>v*lit+[22,20,22][i]),.1+r()*.32)}
 return c}})();
