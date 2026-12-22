import re,os,shutil
R='/home/claude/pathofexile2/';W='/home/claude/poe2/web/';shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
h=open(R+'index.html').read()
def r(s,a,b):assert s.count(a)==1,(s.count(a),a[:80]);return s.replace(a,b)
i=h.index('<script src="%EB');j=h.index('<script>',i);k=h.index('</script>',j)
app=h[j+8:k];d=open(R+'데이터/검색기_데이터.js').read();js=d[len('window.POE2='):].rstrip().rstrip(';');open(W+'data.json','w').write(js)
app=r(app,"if(!D)app.innerHTML=","window.poeStore=ls;window.poeSync.start();\nif(!D)app.innerHTML=")
app=r(app,"$('thb').innerHTML=ico('sun');$('imgb').innerHTML=ico('img');\n","")
app=re.sub(r"\$\('thb'\)\.onclick=.*\n","",app);app=re.sub(r"const setI=.*\n","",app)
open(W+'app.js','w').write(app);open(W+'sync.js','w').write(open('/home/claude/poe2/sync.js').read())
n=len(js.encode())
loader='''<script>window.POE2WEB=1;
(async()=>{const e=document.getElementById('ld');try{const r=await fetch('data.json');if(!r.ok)throw 0;const g=r.body.getReader(),c=[];let n=0;for(;;){const {done,value}=await g.read();if(done)break;c.push(value);n+=value.length;e.textContent='자료를 불러오는 중입니다. '+Math.min(99,Math.round(n/%d*100))+'%%'}
window.POE2=JSON.parse(await new Blob(c).text());for(const f of['sync.js','app.js'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=no;document.body.append(s)})}catch(x){e.textContent='자료를 불러오지 못했습니다. 페이지를 새로 고치십시오.'}})()</script>'''%n
h=h[:i]+loader+h[k+9:]
h=r(h,'<main id="app"></main>','<main id="app"><div class="in"><p class="empty" id="ld">자료를 불러오는 중입니다.</p></div></main>')
h=r(h,'<html lang="ko" data-theme="dark">','<html lang="ko">');h=r(h,',viewport-fit=cover','')
h=r(h,"<script>try{document.documentElement.dataset.theme=localStorage.poe2theme||'dark'}catch(e){}</script>\n","")
h=re.sub(r'\n?<button class="ib" id="imgb".*?</button><button class="ib" id="thb".*?</button>','<span class="m" id="sy" role="status" style="text-align:right"></span>',h,flags=re.S)
h=r(h,'<title>POE2 자료실</title>','<title>POE2 자료실</title>\n<meta name="claude:search" content="Path of Exile 2 한국어 자료 사이트. 고유 아이템, 옵션 티어, 스킬 젬, 보스 저항 등을 검색하고, 장비·스킬·패시브를 묶은 빌드를 저장하고, 무기 DPS·저항·경험치를 계산한다. 어두운 화면의 게임 도감과 빌드 플래너.">')
h=h.replace('게임 그림의 권리는 Grinding Gear Games에 있습니다.','Path of Exile 2의 권리는 Grinding Gear Games에 있습니다. 비공식 자료입니다.')
assert 'imgb' not in h and 'thb' not in h;open(W+'index.html','w').write(h)
t=open(R+'패시브_트리.html').read()
t=re.sub(r'<a href="index\.html".*?</a>','',t);t=re.sub(r'<script src="%EB[^"]*"></script>','<script>window.POE2WEB=1</script><script src="tree-data.js"></script>',t);t=r(t,',viewport-fit=cover','');open(W+'tree.html','w').write(t)
shutil.copy(R+'데이터/패시브_트리_데이터.js',W+'tree-data.js')
