# Turns a built preview.html into one file that opens anywhere: own fonts, own storage, no way to reach the internet.
import re,sys,base64
src,out,hour=sys.argv[1],sys.argv[2],sys.argv[3]
s=open(src+'/preview.html',encoding='utf-8').read()
s,n=re.subn(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',s); assert n==1
s=re.sub(r'@font-face\{[^}]*latin-ext\.woff2[^}]*\}\n?','',s)
def font(m): return 'url(data:font/woff2;base64,'+base64.b64encode(open(src+'/fonts/'+m.group(1),'rb').read()).decode()+')'
s,n=re.subn(r'url\(fonts/([a-z-]+\.woff2)\)',font,s); assert n==2,n
pre='''<script>(()=>{ const shelf = () => { const m = new Map(); return { getItem:k=>m.has(String(k)) ? m.get(String(k)) : null, setItem:(k,v)=>{ m.set(String(k), String(v)); }, removeItem:k=>{ m.delete(String(k)); }, clear:()=>m.clear(), key:i=>[...m.keys()][i]||null, get length(){ return m.size; } }; };
for(const k of ['localStorage','sessionStorage']) Object.defineProperty(window, k, { value:shelf(), configurable:true });
try{ Object.defineProperty(navigator, 'serviceWorker', { value:undefined, configurable:true }); }catch(e){}
window.fetch = () => Promise.reject(new TypeError('This copy stays offline')); const Real = Date; let shift = 0;
window.Date = class extends Real { constructor(...a){ if(a.length) super(...a); else super(Real.now()+shift); } static now(){ return Real.now()+shift; } };
window.__when = h => { const d = new Real(), at = new Real(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round(h%1*60)); shift = at-d; }; window.__when('''+hour+'''); })();</script>
'''
s=s.replace('<script>window.XP_DEMO=true</script>',pre+'<script>window.XP_DEMO=true</script>',1)
s=re.sub(r'<title>[^<]*</title>',"<title>Hero's Codex try-out</title>",s,count=1)
open(out,'w',encoding='utf-8').write(s); print(out,len(s))
