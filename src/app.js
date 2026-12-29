const $=i=>document.getElementById(i),KEY='bamseorap.v1',HOST=location.hostname,INCLAUDE=/claude/.test(HOST),NL=/netlify\.app$/.test(HOST);
// 화면을 GitHub에서 열어도 그림은 Netlify 함수가 그린다
const API=(/github\.io$/.test(HOST)?'https://bamseorap.netlify.app':'')+'/api/scene';document.body.classList.toggle('nl',NL);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// [이름, 색, 꾸미는 말]
const E=[['설렘','#f5a962','설레는'],['불안','#7488e6','불안한'],['그리움','#c187dd','그리운'],['평온','#78d0c0','평온한'],['기묘함','#e3de74','기묘한']];
const STYLE=[['felt','펠트 인형'],['water','수채화'],['clay','클레이']],ASPECT=['빛','장소','사람','분위기','색','시점'],LIKE=['거의 같아요','조금 달라요','전혀 달라요'];
const FOLK=['엄마','아빠','어머니','아버지','언니','오빠','누나','형','동생','할머니','할아버지','친구','남자친구','여자친구','선생님','교수님','남편','아내','이모','삼촌','고모'];
const HEAVY=/자살|자해|죽고\s*싶|목숨을\s*끊|극단적\s*선택|스스로\s*목숨/;
const nameOf=(a,b)=>b==null||b===a?E[a][0]:E[a][2]+' '+E[b][0];

const ico=n=>`<svg class="ico" viewBox="0 0 256 256" aria-hidden="true">${ICON[n]}</svg>`;

/* 구슬 자리 → 한 프레임에 하나씩 그려 넣기 */
const bead=(a,b,s,st='')=>`<i class="bead ${st}" data-a="${a??''}" data-b="${b??''}" data-s="${s}">${st==='lock'?ico('lock-key-fill'):''}</i>`;
// 서랍 한 칸. op 열림, dim 살짝 열림, lk 잠김
const drawer=(st,inner='')=>`<i class="dw ${st}"><i class="in"></i>${inner}<i class="fr"></i></i>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const yarn=(a,b,big)=>`img/y/${a===''||a==null?'xx':`${a}${b===''||b==null?a:b}`}${big?'':'s'}.webp`;
const knit=root=>{for(const el of root.querySelectorAll('.bead:not(:has(img))')){const i=new Image;i.alt='';i.decoding='async';i.src=yarn(el.dataset.a,el.dataset.b,+el.dataset.s>100);el.prepend(i)}};

/* 저장 */
let mine=[],demo=null,cur=new Date(),D={},V='',seen=null,tab=0;
try{mine=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
let tm;const say=(t,ms=2800)=>{$('msg').textContent=t;$('msg').className='on';clearTimeout(tm);tm=setTimeout(()=>$('msg').className='',ms)};
const save=()=>{if(demo)return true;try{localStorage.setItem(KEY,JSON.stringify(mine));return true}catch{say('이 브라우저에는 저장할 수 없어요');return false}};
const pics={};let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('bamseorap',1);r.onupgradeneeded=()=>r.result.createObjectStore('scene');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const r=f(d.transaction('scene',m).objectStore('scene'));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})};
const putPic=async(id,u)=>{pics[id]=u;try{await tx('readwrite',s=>s.put(u,id))}catch{say('그림을 저장할 공간이 없어요. 지금만 볼 수 있어요')}};
const pic=async s=>s.src||(pics[s.id]??=await tx('readonly',o=>o.get(s.id)).catch(()=>null));
const all=()=>demo||mine,locked=x=>x.way==='seal'&&Date.now()<x.until,WAY=x=>x.way==='flow'?'흘려보냄':x.way==='seal'?(locked(x)?'봉인':'봉인 풀림'):'간직';
const pad=n=>String(n).padStart(2,'0'),dot=t=>{const d=new Date(t);return pad(d.getMonth()+1)+'.'+pad(d.getDate())},clock=t=>{const d=new Date(t);return`${d.getHours()<12?'오전':'오후'} ${d.getHours()%12||12}:${pad(d.getMinutes())}`},nice=t=>{const d=new Date(t);return`${d.getMonth()+1}월 ${d.getDate()}일 ${clock(t)}`};

const PARENT={write:'home',people:'write',feel:()=>D.folk?.length&&!HEAVY.test(D.text)?'people':'write',born:'feel',look:'home',redraw:'look',share:'look',info:'home',land:'home',home:'home',melt:'feel',start:'home'};
const go=(v,keep)=>{stopMic();const ch=v!==V;V=v;for(const s of document.querySelectorAll('section'))s.hidden=s.id!==v;document.body.dataset.v=v;for(const b of $('nav').children)b.toggleAttribute('aria-current',b.dataset.go===v),b.dataset.go===v&&b.setAttribute('aria-current','page');if(!keep)scrollTo(0,0);
 if(ch&&v!=='home'&&v!=='start'&&history.state?.k!==1)try{history.pushState({k:1},'')}catch{}({home,feel,born,look,redraw,share,land,people,info}[v]||(()=>{}))();knit($(v));if(ch)$(v).focus({preventScroll:true})};
const back=()=>{const p=PARENT[V]||'home';go(typeof p==='function'?p():p)};
addEventListener('popstate',()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();if(V!=='home')back()});
const month=()=>all().filter(x=>{const d=new Date(x.t);return d.getFullYear()===cur.getFullYear()&&d.getMonth()===cur.getMonth()});
const weigh=xs=>{const w=E.map(()=>0);xs.filter(x=>!locked(x)).forEach(x=>{w[x.a]+=x.b==null?2:1;if(x.b!=null)w[x.b]++});return w};

let cols=0,fresh=null;addEventListener('resize',()=>{if(V==='home'&&getComputedStyle($('tray')).gridTemplateColumns.split(' ').length!==cols){home();knit($('home'))}});
const monthly=xs=>{const n=new Date();for(const e of document.querySelectorAll('.mon'))e.textContent=`${cur.getFullYear()===n.getFullYear()?'':cur.getFullYear()+'년 '}${cur.getMonth()+1}월${V==='home'?'의 서랍':'의 감정 풍경'}`;for(const b of document.querySelectorAll('[data-mv="1"]'))b.disabled=cur.getFullYear()===n.getFullYear()&&cur.getMonth()===n.getMonth()};
// 같은 감정끼리 모아 비율만큼 길게, 비슷한 색끼리 나란히 두고 경계만 부드럽게 섞는다
const HUE=[4,0,2,1,3],flow=xs=>{const w=weigh(xs),sum=w.reduce((a,b)=>a+b,0),L=HUE.filter(i=>w[i]).map(i=>[E[i][1],w[i]/sum*100]);let at=0;const st=[];L.forEach(([c,v],i)=>{const soft=k=>L[k]?Math.min(v,L[k][1])*.42:0;st.push(`${c} ${(at+soft(i-1)).toFixed(2)}%`,`${c} ${(at+v-soft(i+1)).toFixed(2)}%`);at+=v});return`linear-gradient(90deg,${st.join()})`};
function home(){const now=new Date(),xs=month().sort((a,b)=>a.t-b.t);monthly();$('demo').hidden=!demo;$('cntm').textContent=xs.length?`구슬 ${xs.length}개를 모았어요`:'아직 넣어둔 꿈이 없어요';
 const due=all().find(x=>x.way==='seal'&&!locked(x)&&!x.seen);$('due').hidden=!due;if(due){$('due').innerHTML=bead(due.a,due.b,48).replace('class="bead ','style="width:48px" class="bead ')+`<span><small class="t13">30일 전에 봉인한 꿈이 열렸어요</small><b>${esc(due.title)}</b></span>${ico('caret-right')}`;$('due').onclick=()=>look1(due)}
 const today=mine.some(x=>new Date(x.t).toDateString()===now.toDateString()),dr=draft();$('hero').hidden=!!demo;$('herot').innerHTML=dr.text?'적다 만 꿈이<br>기다리고 있어요':today?'오늘 꿈은<br>잘 넣어뒀어요':'어젯밤 꿈,<br>아직 기억나요?';$('herob').innerHTML=(dr.text?'이어서 적기':today?'하나 더 넣기':'지금 적기');
 const vis=xs.filter(x=>!locked(x));$('strip').hidden=!vis.length;$('bar').style.background=vis.length?flow(vis):'';
 cols=getComputedStyle($('tray')).gridTemplateColumns.split(' ').length;const fill=Math.max(cols*2,Math.ceil(xs.length/cols)*cols)-xs.length;$('tray').innerHTML=xs.map((x,i)=>`<button${x===fresh?' class="new"':''}>${locked(x)?drawer('lk'):drawer(x.way==='flow'?'dim':'op',bead(x.a,x.b,120))}<b>${locked(x)?'봉인된 꿈':esc(x.title)}</b><small>${new Date(x.t).getDate()}일 · ${WAY(x)}</small></button>`).join('')+`<div aria-hidden="true">${drawer('')}</div>`.repeat(fill);fresh=null;[...$('tray').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{if(b.classList.contains('pull'))return;b.classList.remove('new');b.classList.add('pull');setTimeout(()=>V==='home'&&look1(xs[i]),calm?0:380)})}
for(const b of document.querySelectorAll('[data-mv]'))b.onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+ +b.dataset.mv,1);go(V,1)};
$('strip').onclick=()=>go('land');for(const b of [$('herob'),...document.querySelectorAll('[data-new]')])b.onclick=()=>$('new').click();$('logo').onclick=()=>go('start');// 외투 서랍: 한 번 누르면 열리고, 열린 서랍을 누르면 그 꿈으로 간다
for(const b of document.querySelectorAll('[data-pick]'))b.onclick=()=>{if(b.getAttribute('aria-expanded')!=='true'){for(const k of $('dws').children)k.setAttribute('aria-expanded',k===b);return}showDemo();look1(demo[+b.dataset.pick]);tab=1;look()};
function info(){const n=mine.length;$('men').textContent=n?`서랍지기가 구슬 ${n}개를 맡아두고 있어요.`:'꿈의 뜻은 꿈을 꾼 사람의 것이에요.'}

/* 1. 적기 */
const DK='bamseorap.draft',draft=()=>{try{return JSON.parse(localStorage.getItem(DK))||{}}catch{return{}}},keepDraft=()=>{try{const d={text:$('text').value,title:$('title').value,tags:D.tags||[]};d.text.trim()?localStorage.setItem(DK,JSON.stringify(d)):localStorage.removeItem(DK)}catch{}};
const chips=()=>{$('tags').innerHTML=D.tags.map(t=>`<button class="chip" aria-label="${esc(t)} 지우기">${esc(t)}${ico('x')}</button>`).join('')+(D.tags.length<8?'<input id="tagin" maxlength="12" aria-label="떠오른 상징 추가" placeholder="+ 바다, 계단" enterkeyhint="done">':'');[...$('tags').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{D.tags.splice(i,1);chips();keepDraft()});const t=$('tagin');if(t){t.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();addTag();$('tagin')?.focus()}};t.onblur=()=>t.value.trim()&&addTag()}};
const count=()=>$('cnt').textContent=$('text').value.length>1200?`${$('text').value.length} / 1500`:'';
$('text').oninput=()=>{keepDraft();count();const b=$('text');b.style.height='auto';b.style.height=b.scrollHeight+'px'};$('title').oninput=keepDraft;
$('new').onclick=()=>{demo=null;cur=new Date();const d=draft();const h=V==='start'?H:{};D={a:h.a??null,b:h.b??null,tags:d.tags||[],scenes:[],who:0,style:0};$('text').value=d.text||'';$('title').value=d.title||'';chips();count();$('wt').textContent=nice(Date.now());go('write');$('text').focus({preventScroll:true})};
const addTag=()=>{const i=$('tagin');if(!i)return;const t=i.value.trim().slice(0,12);i.value='';if(t&&!D.tags.includes(t))D.tags.push(t);i.onblur=null;chips();keepDraft()};
const cutWord=t=>{t=t.trim();if(t.length<=14)return t;const c=t.slice(0,15),i=c.lastIndexOf(' ');return i>4?c.slice(0,i):t.slice(0,14)};
$('toMood').onclick=()=>{const t=$('text').value.trim();if(!t){say('장면 하나만 적어주세요');$('text').focus();return}addTag();if(D.text!==t)D.scenes=[],D.pick=null;D.text=t;D.title=($('title').value.trim()||cutWord(t.split(/[.\n!?]/)[0])).slice(0,20);D.folk=FOLK.filter(f=>new RegExp(`(^|[^가-힣])(내 |우리 )?${f}(이|가|는|은|랑|와|과|의|를|을|도|한테|에게|하고|님|네|께서|들|[^가-힣]|$)`).test(t)).slice(0,3);go(D.folk.length&&!HEAVY.test(t)?'people':'feel')};
function people(){const f=D.folk[0];$('pt').innerHTML=`꿈속 ${esc(D.folk.join(', '))}의 얼굴은<br>그리지 않을게요`;$('pq').textContent=(D.folk.length>1?'실제 사람을':f+((f.charCodeAt(f.length-1)-44032)%28?'을':'를'))+' 어떻게 그릴까요?';[...$('who').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===D.who))}
$('who').onclick=e=>{const b=e.target.closest('button');if(b){D.who=[...$('who').children].indexOf(b);people()}};$('toFeel').onclick=()=>go('feel');

/* 2. 감정 */
const EMOS=E.map((e,i)=>`<button data-i="${i}" style="--c:${e[1]}">${bead(i,i,60)}${e[0]}</button>`).join('');$('emos').innerHTML=$('temos').innerHTML=EMOS;
const choose=(o,i)=>{if(o.a===i){o.a=o.b;o.b=null}else if(o.b===i)o.b=null;else if(o.a==null)o.a=i;else o.b=i},mark=(el,o)=>[...el.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===o.a||i===o.b));
// 첫 화면 체험: 고른 색의 실이 날아가 구슬에 감긴다
const H={a:null,b:null};let wt;
function tryName(){const ok=H.a!=null;mark($('temos'),H);$('tname').textContent=!ok?'':H.b==null?`${E[H.a][0]} 실을 감았어요. 하나 더 섞어볼까요?`:`${nameOf(H.a,H.b)} 구슬이 됐어요`;$('tgo').textContent=ok?'이 구슬에 꿈 담기':'꿈 넣기'}
$('temos').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,add=H.a!==i&&H.b!==i,ball=$('ball');choose(H,i);tryName();navigator.vibrate?.(8);clearTimeout(wt);const old=[...ball.children].at(-1);old.classList.remove('on');for(const k of [...ball.children])if(k!==old)k.remove();ball.insertAdjacentHTML('beforeend',bead(H.a,H.b,340,'on'));knit(ball);ball.classList.remove('go');void ball.offsetWidth;ball.classList.add('go');
 const o=$('intro').getBoundingClientRect(),p=b.querySelector('.bead').getBoundingClientRect(),q=ball.getBoundingClientRect(),x1=p.x+p.width/2-o.x,y1=p.y+p.height/2-o.y,x2=q.x+q.width/2-o.x,y2=q.y+q.height*.35-o.y,mx=(x1+x2)/2,sag=Math.max(y1,y2)+46,tall=y1>q.bottom-o.y,d=tall?`M${x1} ${y1}C${x1+50} ${(y1+y2)/2+20} ${x2-70} ${(y1+y2)/2+60} ${x2} ${y2}`:`M${x1} ${y1}C${x1+30} ${sag} ${mx} ${sag} ${mx+(x2-x1)*.12} ${(y1+y2)/2}S${x2-20} ${y2-60} ${x2} ${y2}`;
 $('yarn').innerHTML=add&&!calm?`<path pathLength="1" d="${d}" stroke="#0006" stroke-width="9"/><path pathLength="1" d="${d}" stroke="${E[i][1]}" stroke-width="6"/>`:'';wt=setTimeout(()=>{ball.classList.remove('go');while(ball.children.length>1)ball.firstChild.remove();ball.firstChild.classList.remove('on');$('yarn').innerHTML=''},1350)};
function feel(){const ok=D.a!=null;$('orbb').innerHTML=bead(D.a,D.b,340);$('oname').textContent=ok?nameOf(D.a,D.b):'아직 색이 없는 털실이에요';$('oname').style.color=ok?'':'var(--t3)';$('make').disabled=!ok;mark($('emos'),D);knit($('feel'))}
$('emos').onclick=e=>{const b=e.target.closest('button');if(b){choose(D,+b.dataset.i);feel()}};
$('make').onclick=()=>{navigator.vibrate?.(12);$('spin').innerHTML=bead(D.a,D.b,220);$('mt').textContent=D.b==null?`${E[D.a][0]}을 감는 중…`:`${E[D.a][0]}과 ${E[D.b][0]}이 섞이는 중…`;go('melt');setTimeout(()=>{if(V==='melt')go('born')},2600)};

/* 3. 오늘의 구슬 + AI 장면 */
let AI={on:false,left:0},busy=null;
const askAI=async()=>{try{const r=await fetch(API,{headers:{accept:'application/json'}});if(!r.ok||!/json/.test(r.headers.get('content-type')))throw 0;const j=await r.json();AI={on:!!j.on,left:j.left|0,by:j.by,why:j.why}}catch{AI={on:false,left:0}}for(const e of document.querySelectorAll('.by'))e.textContent=who2();if(V==='born'||V==='look')paintFrames();if(V==='redraw')redraw()};
const who2=()=>AI.by==='both'?'Cloudflare나 Google의 AI':'Google의 그림 AI';
const offWhy=()=>INCLAUDE?'이 미리보기에서는 AI 그리기가 꺼져 있어요. 공개 사이트에서 열려요.':AI.on?AI.why==='me'?'오늘 그릴 수 있는 장면을 모두 그렸어요. 내일 다시 그릴 수 있어요.':'오늘 준비한 그림이 모두 나갔어요. 꿈을 넣어두면 다음에 이어서 그릴 수 있어요.':'지금은 AI가 쉬고 있어요. 꿈을 넣어두면 나중에 그릴 수 있어요.';
async function frame(el,x,btn){const s=x.scenes[x.pick??x.scenes.length-1];if(busy===x){el.className='frame wait';el.innerHTML=`<div class="orbit">${bead(x.a,x.b,88)}<u></u><u></u><u></u></div><p><b class="t17">서랍지기가 장면을 만들고 있어요</b><br><span class="c2">10초쯤 걸려요</span></p>`;knit(el);return}
 if(s){const u=await pic(s);el.className='frame';el.innerHTML=u?`<img src="${u}" alt="AI가 그린 꿈의 장면"><em>AI 재현 · ${STYLE.find(k=>k[0]===s.style)?.[1]||''}</em>`:'<p>그림을 찾지 못했어요</p>';return}
 el.className='frame empty';if(HEAVY.test(x.text)){el.innerHTML='<p>이 꿈은 그림으로 그리지 않고 글로만 지킬게요.<br><span class="c2 t13">깨어난 뒤에도 마음이 무겁다면 혼자 두지 말고 자살예방상담전화 109에 말해보세요. 24시간 열려 있어요.</span></p>';return}
 if(!AI.on||AI.left<1){el.innerHTML=`<p class="c2">${offWhy()}</p>`;return}
 el.innerHTML=`<h3 class="t17">이 꿈을 장면으로 그려볼까요?</h3><div class="styles">${STYLE.map((k,i)=>`<button data-k="${i}" aria-pressed="${i===(x.style||0)}">${k[1]}</button>`).join('')}</div><button class="btn y" data-draw>AI로 장면 그리기</button><p class="t13 c3">누르면 꿈 글이 ${who2()}로 전송돼요.<br>오늘 ${AI.left}번 더 그릴 수 있어요.</p>`;
 el.onclick=e=>{const k=e.target.closest('[data-k]');if(k){x.style=+k.dataset.k;for(const b of el.querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',b===k)}else if(e.target.closest('[data-draw]'))draw(x,{})}}
const shrink=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const s=Math.min(i.width,i.height);c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,1024,1024);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.9))};i.onerror=no;i.src=u});
// 끝까지 받았는지 크기를 확인하고, 끊겼으면 다시 받는다
const take=async id=>{for(let n=0;n<5;n++){if(n)await new Promise(r=>setTimeout(r,700*n));try{const r=await fetch(`${API}?id=${id}`),b=await r.blob();if(r.ok&&b.size===+r.headers.get('x-size')){fetch(`${API}?id=${id}`,{method:'DELETE'}).catch(()=>{});return URL.createObjectURL(b)}}catch{}}throw Error('그림을 받는 중에 연결이 끊겼어요. 다시 눌러주세요')};
async function draw(x,{aspect=[],note=''}){if(busy)return say('지금 그리는 장면이 끝나면 다시 눌러주세요');busy=x;paintFrames();
 try{const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:x.text.slice(0,1500),title:x.title,mood:nameOf(x.a,x.b),style:STYLE[x.style||0][0],who:x.who||0,aspect,note})}),j=await r.json().catch(()=>({}));if(typeof j.left==='number')AI.left=j.left;if(!r.ok)throw Error(j.error||'장면을 그리지 못했어요. 잠시 뒤 다시 눌러주세요');
  const got=await take(j.id),u=await shrink(got),id=Date.now().toString(36);await putPic(id,u);const style=STYLE[x.style||0][0];x=x.saved||x;x.scenes.push({id,style});x.pick=x.scenes.length-1;x.like=null;if(mine.includes(x))save();if(V!=='born'&&V!=='look')say('꿈의 장면이 완성됐어요')}
 catch(e){say(e instanceof TypeError?'연결이 끊겼어요. 다시 눌러주세요':e.message||'그림을 열지 못했어요',4500)}busy=null;paintFrames()}
const paintFrames=()=>{if(V==='born')frame($('bscene'),D);if(V==='look'&&seen)look()};
function born(){$('bbead').innerHTML=bead(D.a,D.b,148);$('bname').textContent=nameOf(D.a,D.b);frame($('bscene'),D)}
const put=way=>{const x={id:Date.now().toString(36),t:Date.now(),title:D.title,text:D.text,tags:D.tags,a:D.a,b:D.b,way,who:D.who,style:D.style,scenes:D.scenes,pick:D.pick,memos:[]};if(way==='seal')x.until=x.t+30*864e5;D.saved=x;if(busy===D)busy=x;mine.push(x);const ok=save();fresh=x;if(ok)try{localStorage.removeItem(DK)}catch{}go('home');if(ok)say(way==='keep'?'서랍에 넣었어요':way==='seal'?'30일 뒤에 서랍이 먼저 열려요':'어두운 구슬로 조용히 두었어요')};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d)d.close()};
$('seal').onclick=()=>$('ask').showModal();$('sealok').onclick=()=>{$('ask').close();put('seal')};$('flow').onclick=()=>put('flow');$('keep').onclick=()=>put('keep');

/* 꿈 열어보기 */
const look1=x=>{seen=x;tab=0;x.peek=0;if(x.way==='seal'&&!locked(x)&&!x.seen){x.seen=1;save()}go('look')};
function look(){const x=seen,L=locked(x),hide=x.way==='flow'&&!x.peek;$('lh').className=L?'big':'';$('lb').innerHTML=L?drawer('lk'):bead(x.a,x.b,116,x.way==='flow'?'dimmed':'');$('lt').textContent=L?'봉인된 꿈':x.title;$('lm').textContent=L?'':nameOf(x.a,x.b);$('ld').textContent=`${nice(x.t)} · ${WAY(x)}`;$('look').dataset.tab=tab;$('shareb').hidden=L;$('del').hidden=!!demo;$('segs').hidden=$('lb2').hidden=L||hide;$('t0').setAttribute('aria-pressed',!tab);$('t1').setAttribute('aria-pressed',!!tab);
 $('shut').hidden=!L;if(L)$('shut').innerHTML=`<b class="t17" style="color:var(--y)">${Math.ceil((x.until-Date.now())/864e5)}일 뒤에 열려요</b><br>그때까지는 나도 볼 수 없어요.`;
 $('turnw').hidden=L||!hide;$('orig').textContent=x.text;$('fix').textContent='처음 쓴 그대로 보관돼요';$('ltag').hidden=!x.tags?.length;$('ltag').innerHTML=(x.tags||[]).map(t=>`<span class="chip">${esc(t)}</span>`).join('');
 $('memos').innerHTML=x.memos.map(m=>`<p class="memo">${esc(m.s)}<small>${nice(m.t)}</small></p>`).join('');
 if(!L&&!hide){frame($('lscene'),x);const has=x.scenes.length>0&&busy!==x;$('after').hidden=!has;$('hist').innerHTML='';if(x.scenes.length>1&&busy!==x)x.scenes.forEach(async(s,i)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',i===(x.pick??x.scenes.length-1));b.setAttribute('aria-label',`${i+1}번째 장면`);b.onclick=()=>{x.pick=i;save();look()};$('hist').append(b);const u=await pic(s);if(u)b.innerHTML=`<img src="${u}" alt="">`});$('like').innerHTML=LIKE.map((t,i)=>`<button class="chip" aria-pressed="${x.like===i}">${t}</button>`).join('');[...$('like').children].forEach((b,i)=>b.onclick=()=>{x.like=i;save();look();if(i)say('달랐던 점을 알려주면 다시 그려요')})}
 knit($('look'))}
$('t0').onclick=()=>{tab=0;look()};$('t1').onclick=()=>{tab=1;look()};$('peek').onclick=()=>{seen.peek=1;look()};
const addMemo=()=>{const s=$('memo').value.trim();if(!s)return $('memo').focus();seen.memos.push({t:Date.now(),s});save();$('memo').value='';look()};$('addmemo').onclick=addMemo;
$('memo').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)addMemo()};$('del').onclick=()=>$('sure').showModal();
$('delok').onclick=()=>{$('sure').close();const x=seen;mine=mine.filter(k=>k!==x);save();go('home');say('꿈을 지웠어요');for(const s of x.scenes)tx('readwrite',o=>o.delete(s.id)).catch(()=>{})};

/* 다시 그리기 */
let R={};$('tore').onclick=()=>{R={a:[],n:''};$('note').value='';go('redraw')};
async function redraw(){const x=seen;$('rthumb').src=await pic(x.scenes[x.pick??x.scenes.length-1])||'';$('asp').innerHTML=ASPECT.map(t=>`<button class="chip" aria-pressed="${R.a.includes(t)}">${t}</button>`).join('');[...$('asp').children].forEach((b,i)=>b.onclick=()=>{const t=ASPECT[i];R.a=R.a.includes(t)?R.a.filter(k=>k!==t):[...R.a,t];redraw()});
 $('rst').innerHTML=STYLE.map((k,i)=>`<button aria-pressed="${i===(x.style||0)}">${k[1]}</button>`).join('');[...$('rst').children].forEach((b,i)=>b.onclick=()=>{x.style=i;redraw()});const ok=AI.on&&AI.left>0&&!demo;$('rgo').disabled=!ok;$('rleft').textContent=demo?'예시 꿈이에요. 내 꿈을 넣으면 직접 그려볼 수 있어요.':ok?`이전 장면도 보관돼요 · 오늘 ${AI.left}번 더 그릴 수 있어요`:offWhy()}
$('rgo').onclick=()=>{const n=$('note').value.trim();if(!n&&!R.a.length){say('달랐던 점을 하나만 골라주세요');return}const x=seen;tab=1;go('look');draw(x,{aspect:R.a,note:n})};

/* 감정 풍경 */
function land(){const xs=month().filter(x=>!locked(x)),w=weigh(xs),s=w.reduce((a,b)=>a+b,0)||1;monthly();const top=w.indexOf(Math.max(...w));$('landa').hidden=!xs.length;$('landn').textContent=xs.length?`${E[top][0]}이 가장 자주 찾아왔어요`:'아직 모은 색이 없어요';$('band').style.background=xs.length?flow(xs):'';
 $('rate').innerHTML=w.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).map(([v,i])=>`<li>${bead(i,i,32)}<b>${E[i][0]}</b><span><i style="width:${v/s*100}%;background:${E[i][1]}"></i></span><em>${Math.round(v/s*100)}%</em></li>`).join('');
 const got=new Set(xs.map(x=>x.a+'-'+(x.b??x.a)));$('mat').innerHTML='<b></b>'+E.map(e=>`<b>${e[0]}</b>`).join('')+E.map((e,i)=>`<b>${e[0]}</b>`+E.map((f,j)=>bead(i,j,46,got.has(i+'-'+j)?'got':'off')).join('')).join('');$('matn').textContent=`두 감정이 섞여 만드는 25가지 중 ${got.size}가지`}

/* 나누기: 색과 제목만 */
async function card(x){const c=$('cv'),g=c.getContext('2d'),W=1080,H=1480;c.width=W;c.height=H;try{await Promise.race([document.fonts.load('700 60px "Pretendard Variable"',x.title),new Promise(r=>setTimeout(r,1500))])}catch{}
 const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#1d1f4a');b.addColorStop(1,'#0d0f22');g.fillStyle=b;g.fillRect(0,0,W,H);const h=g.createRadialGradient(540,620,80,540,620,520);h.addColorStop(0,'#f2d49b44');h.addColorStop(1,'#f2d49b00');g.fillStyle=h;g.fillRect(0,0,W,H);
 g.save();g.translate(76,76);g.scale(1.2,1.2);g.fillStyle='#f2d49b';g.fill(new Path2D(WORD),'evenodd');g.restore();const F='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';const d=new Date(x.t);g.fillStyle='#b9b6d2';g.font='400 36px '+F;g.textAlign='right';g.fillText(`${d.getFullYear()}.${dot(x.t)}`,1004,126);
 const im=new Image;im.src=yarn(x.a,x.b,1);try{await im.decode();g.drawImage(im,160,240,760,760)}catch{}g.textAlign='center';let z=86;do g.font=`700 ${z}px ${F}`;while(g.measureText(x.title).width>900&&(z-=2)>30);g.fillStyle='#fff';g.fillText(x.title,540,1140);g.font='500 42px '+F;g.fillStyle='#cfcce4';g.fillText(nameOf(x.a,x.b),540,1216);g.font='400 34px '+F;g.fillStyle='#a5a2c0';g.fillText('해석 없이, 색과 제목만.',540,1390)}
const share=()=>card(seen);$('shareb').onclick=()=>go('share');
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
const blob=()=>new Promise(r=>$('cv').toBlob(r,'image/png')),FN='밤서랍_구슬.png';
$('sv').onclick=async()=>{const b=await blob();if(dl){try{await dl.save({filename:FN,data:b});say('카드를 저장했어요')}catch(e){if(e?.code!=='declined')say('저장하지 못했어요')}return}if(INCLAUDE)return say('지금 화면에서는 저장할 수 없어요');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=FN;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);say('카드를 저장했어요')};
$('sd').hidden=INCLAUDE||!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]});$('sd').onclick=async()=>{try{await navigator.share({files:[new File([await blob()],FN,{type:'image/png'})]})}catch(e){if(e.name!=='AbortError')say('공유하지 못했어요')}};
$('ln').hidden=INCLAUDE;$('ln').onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);say('밤서랍 주소를 복사했어요')}catch{say('복사하지 못했어요')}};

/* 안내 */
const CODE='BSR1:',HEAD='아래 줄은 꿈을 다시 넣을 때 필요해요. 지우지 마세요.';
const pack=xs=>{const b=new TextEncoder().encode(JSON.stringify(xs.map(({id,t,title,text,tags,a,b,way,until,memos,seen,who,style})=>({id,t,title,text,tags,a,b,way,until,memos,seen,who,style}))));let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return CODE+btoa(r)};
$('all').onclick=async()=>{if(!mine.length)return say('아직 복사할 꿈이 없어요');const hid=mine.filter(locked).length,s=mine.filter(x=>!locked(x)).map(x=>`${new Date(x.t).getFullYear()}년 ${nice(x.t)}\n${x.title} (${nameOf(x.a,x.b)})\n${x.text}${x.memos.map(m=>'\n+ '+m.s).join('')}`).join('\n\n');try{await navigator.clipboard.writeText(`${s}${hid?`\n\n봉인된 꿈 ${hid}개도 내용을 가린 채 함께 담겨 있어요.`:''}\n\n${HEAD}\n${pack(mine)}`);say(`꿈 ${mine.length}개를 복사했어요. 메모 앱에 붙여두세요`)}catch{say('복사하지 못했어요')}};
/* 복사한 꿈 넣기: 데이터 줄이 있으면 그대로, 없으면 글만 읽어서 되살린다 */
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=v=>Number.isFinite(v)&&Math.abs(v)<864e13,emo=v=>Number.isInteger(v)&&v>=0&&v<5;
const clean=x=>{if(!x||!num(x.t)||!emo(x.a)||!str(x.text,1500).trim())return null;const way=['keep','seal','flow'].includes(x.way)?x.way:'keep';return{id:/^[a-z0-9]{1,16}$/.test(x.id)?x.id:Math.trunc(x.t).toString(36),t:x.t,title:str(x.title,20)||str(x.text,14),text:str(x.text,1500),tags:Array.isArray(x.tags)?x.tags.filter(t=>typeof t==='string').slice(0,8).map(t=>t.slice(0,12)):[],a:x.a,b:emo(x.b)&&x.b!==x.a?x.b:null,way,...(way==='seal'?{until:num(x.until)?x.until:x.t+30*864e5}:{}),...(x.seen?{seen:1}:{}),who:[0,1,2].includes(x.who)?x.who:0,style:[0,1,2].includes(x.style)?x.style:0,scenes:[],memos:Array.isArray(x.memos)?x.memos.filter(m=>m&&typeof m.s==='string'&&num(m.t)).map(m=>({t:m.t,s:m.s.slice(0,300)})):[]}};
const unpack=raw=>{const k=raw.lastIndexOf(CODE);if(k>=0)try{const r=atob(raw.slice(k+CODE.length).replace(/\s+/g,'').match(/^[A-Za-z0-9+/]*={0,2}/)[0]),d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(r,c=>c.charCodeAt(0))));if(Array.isArray(d))return d.map(clean).filter(Boolean)}catch{}
 const names={};E.forEach((_,a)=>E.forEach((_,b)=>names[nameOf(a,a===b?null:b)]=[a,a===b?null:b]));const out=[],re=/^(?:(\d{4})년 )?(\d{1,2})월 (\d{1,2})일 (오전|오후) (\d{1,2}):(\d\d)[ \t]*$/gm,txt=(k>=0?raw.slice(0,k):raw).replace(/\r/g,'').split(HEAD)[0].replace(/\n+봉인된 꿈 \d+개도 내용을 가린 채.*$/m,'').trim(),hits=[...txt.matchAll(re)];
 hits.forEach((m,i)=>{const L=txt.slice(m.index+m[0].length,hits[i+1]?.index).trim().split('\n'),h=L.shift()?.match(/^(.*) \(([^()]+)\)\s*$/),e=h&&names[h[2]];if(!e)return;const now=new Date();let y=+m[1]||now.getFullYear();const mk=()=>+new Date(y,m[2]-1,+m[3],m[5]%12+(m[4]==='오후'?12:0),+m[6]);if(!m[1]&&mk()>+now+864e5)y--;const t=mk(),memos=[];while(L.length&&L.at(-1).startsWith('+ '))memos.unshift({t,s:L.pop().slice(2)});out.push(clean({t,title:h[1],text:L.join('\n').trim(),a:e[0],b:e[1],memos}))});return out.filter(Boolean)};
$('imp').onclick=async()=>{$('ptext').value='';$('perr').textContent='';$('paste').showModal();if(!INCLAUDE)try{const c=await navigator.clipboard.readText();if($('paste').open&&!$('ptext').value&&unpack(c).length)$('ptext').value=c}catch{}};
$('pgo').onclick=()=>{const v=$('ptext').value;if(!v.trim()){$('perr').textContent='복사한 글을 먼저 붙여 넣어주세요.';return $('ptext').focus()}const got=unpack(v);if(!got.length){$('perr').textContent='밤서랍에서 복사한 꿈을 찾지 못했어요. 처음부터 끝까지 모두 복사했는지 확인해 주세요.';return}
 const min=t=>Math.floor(t/6e4),has=x=>mine.some(k=>min(k.t)===min(x.t)&&k.text.trim()===x.text.trim()),old=mine,add=[];mine=[...mine];for(const x of got)if(!has(x)){while(mine.some(k=>k.id===x.id))x.id+='a';mine.push(x);add.push(x)}
 if(!add.length){mine=old;$('perr').textContent=`꿈 ${got.length}개가 이미 모두 서랍에 있어요.`;return}demo=null;mine.sort((a,b)=>a.t-b.t);if(!save()){mine=old;$('perr').textContent='이 브라우저에 저장할 공간이 없어요.';return}
 $('paste').close();cur=new Date(Math.max(...add.map(x=>x.t)));go('home');say(`꿈 ${add.length}개를 서랍에 넣었어요${got.length>add.length?`. ${got.length-add.length}개는 이미 있어요`:''}`,4000)};
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);for(const b of document.querySelectorAll('[data-back]'))b.onclick=back;

/* 예시 서랍 (저장되지 않음) */
const showDemo=()=>{const n=new Date(),base=n.getDate()>9?new Date(n.getFullYear(),n.getMonth(),1):new Date(n.getFullYear(),n.getMonth()-1,1),Y=base.getFullYear(),M=base.getMonth(),x=(d,title,text,a,b,way='keep',tags=[],src)=>{const t=+new Date(Y,M,d,7,12);return{id:'x'+d,t,title,text,tags,a,b,way,until:way==='seal'?Date.now()+20*864e5:0,memos:[],style:0,scenes:src?[{src:`img/${src}.webp`,style:'felt'}]:[]}};cur=base;
const old=x(1,'선착순 신청','친구와 같은 고등학교에 다니고 있었다. 수강신청이 선착순이라 하고 있는데 갑자기 사람들이 좀비처럼 몰려왔다. 도망치다가 화장실 칸에 숨어서 신청했다.',1,2,'seal',['화장실','수강신청'],'signup');old.t=+n-31*864e5;old.until=old.t+30*864e5;
 demo=[old,x(1,'사과 광고','광고디자인 수업에서 주제를 정해야 했는데 처음엔 사과였다. 총으로 사과를 쏘면 되겠다 했는데, 친구가 사과 껍질을 벗기고 있길래 겹치기 싫었다. 뭐 하지 고민하다가 결국 할 게 없어서 그냥 사과했다.',4,null,'keep',['사과','수업'],'apple'),x(2,'악어 호수','호수 위로 출렁다리가 이어져 있었고 건널 때마다 신발이 다 젖었다. 장난감인 줄 알았던 악어가 진짜였다. 현지 사람들이 온몸에 희귀한 밀가루를 바르면 안 물린다고 알려줬다. 다 같이 바르는 걸 보다가 깼다.',4,1,'flow',['악어','출렁다리','카메라'],'lake'),x(3,'팝콘 대란','밤늦은 가게에서 커다란 팝콘 봉지를 샀다. 봉지가 등불처럼 환했다.',0,4,'keep',['팝콘','가족'],'popcorn'),x(4,'옥상 총싸움','친구와 옥상에서 결투를 하게 됐는데 아무리 쏴도 거의 안 맞았다. 둘 다 현타가 와서 옥상에 나란히 누워 구급차를 불렀다.',1,2,'flow',['옥상','친구'],'roof'),x(5,'얼굴 문신','얼굴 한가운데에 커다란 문신이 있었다. 예쁘다고 하고 살았는데 언제부턴가 거울을 볼 때마다 이상했다. 언제 했는지 기억도 안 났다. 어떤 기계를 사서 얼굴에 문댔더니 지워졌다.',3,4,'keep',['거울','문신'],'tattoo'),x(6,'설날과 틴트','눈 오는 설날 거리에서 무언가에 쫓겨 뛰었다. 문을 열고 들어가니 갑자기 따뜻한 화장품 가게였다.',0,1,'keep',['눈','등불','틴트'],'tint'),x(7,'편지 책','',2,3,'seal'),x(8,'음악방송 1위','음악방송을 보는데 아이돌과 짜장 트로트가 1위 후보였다. 진행자가 너무 피곤해 보여서 마음이 아팠다. 말하는 동안 꼬인 마이크 선을 옆에서 누가 풀어줬는데, 너무 착해서 내가 다 감동받았다.',0,2,'keep',['무대','마이크'],'stage'),x(9,'카시트','기숙학원 기숙사에 들어가게 됐는데 엄마가 카시트에서 자야 잠이 잘 온다며 가져가라고 했다. 나는 싫다고 난리를 쳤다.',4,2,'keep',['기숙사','카시트','엄마'],'seat')];go('home')};
for(const b of document.querySelectorAll('[data-demo]'))b.onclick=showDemo;$('undemo').onclick=()=>{demo=null;cur=new Date();go('home')};

/* 30초 말로 남기기 */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,mt;function stopMic(){clearTimeout(mt);try{rec?.stop()}catch{}}
if(SR&&!INCLAUDE){$('mic').hidden=$('micnote').hidden=false;$('mic').innerHTML=ico('microphone')+'30초 말로 남기기';$('mic').onclick=()=>{if(rec)return stopMic();const base=$('text').value;try{rec=new SR;rec.lang='ko-KR';rec.continuous=rec.interimResults=true;rec.onresult=e=>{$('text').value=((base?base+' ':'')+[...e.results].map(r=>r[0].transcript).join(' ')).slice(0,1500)};rec.onerror=()=>say('목소리를 듣지 못했어요. 글로 적어주세요');rec.onend=()=>{rec=null;clearTimeout(mt);$('mic').classList.remove('on');$('mic').innerHTML=ico('microphone')+'30초 말로 남기기';$('text').oninput()};rec.start();$('mic').classList.add('on');$('mic').innerHTML=ico('stop-fill')+'그만 듣기';say('듣고 있어요. 30초 동안 말해주세요');mt=setTimeout(stopMic,3e4)}catch{rec=null;say('이 브라우저에서는 녹음할 수 없어요')}}}
for(const p of document.querySelectorAll('.word'))p.innerHTML=`<svg viewBox="0 0 190 62" role="img" aria-label="밤서랍"><path fill-rule="evenodd" d="${WORD}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e=>{const n=e.dataset.i;if(ICON[n])e.innerHTML=ico(n)+e.innerHTML});

tryName();go(mine.length?'home':'start');
askAI();
