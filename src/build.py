p=open('page.html').read();st='<circle cx="600" cy="380" r="420" fill="url(#gl)"/>'+''.join(f'<circle cx="{i*197%1200}" cy="{i*131%900}" r="{1.3 if i%5 else 2.8}" fill="#f2d49b" opacity="{.25+i%4*.15:.2f}"/>' for i in range(46))
js=open('app.js').read()
p=p.replace('<!--STARS-->',st).replace('/*WORD*/',open('word.txt').read()).replace('/*JS*/',js)
import re,json
D='/home/claude/ic/node_modules/@phosphor-icons/core/assets/'
G=lambda f,n:re.search(r'<svg[^>]*>(.*)</svg>',open(D+f+'/'+n+'.svg').read(),re.S)[1]
R='caret-left caret-right gear-six microphone lock-key download-simple link-simple export x dots-three trash plus archive palette wind copy clipboard-text sparkle pencil-simple-line eye shield-check user-focus moon-stars'.split()
I={n:G('regular',n) for n in R};I.update({n+'-fill':G('fill',n+'-fill') for n in('archive','palette','lock-key','stop')});I['plus']=G('bold','plus-bold')
p=p.replace('/*ICON*/',json.dumps(I)).replace('/*LOCK*/',I['lock-key-fill'].replace('"',"'").replace('<','%3C').replace('>','%3E'))
open('../docs/index.html','w').write(p);print(len(p))
