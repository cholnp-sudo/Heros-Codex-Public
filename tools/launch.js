// The picture that shows while the app opens, drawn from the app's own art: a tent and a fire at night. Run it after ./build.sh, then build again:
//   node tools/launch.js
// It writes src/app/08-launch.css (the picture inside the page) and icons/launch-*.png (the same for an iPhone's Home Screen, one for each size of screen) and icons/preview.png (what a shared link shows).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const SIZES = [[375,812],[390,844],[393,852],[402,874],[420,912],[428,926],[430,932],[440,956]], DOTS = 3, ZOOM = 3, BG = '#0f0d0c';   // build.sh lists the same sizes
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers:'block' })).newPage();
  const html = fs.readFileSync(root+'/preview.html', 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('window.__HL = {', 'window.__HL = { Scenery, BUILD, Light,');
  await p.route('**/*', r => r.request().url()==='http://launch.test/' ? r.fulfill({ contentType:'text/html', body:html }) : r.abort()); await p.goto('http://launch.test/'); await p.waitForTimeout(2000);
  const shot = await p.evaluate(({ BG }) => {
    const { Scenery, BUILD } = window.__HL, W = 104, H = 84, G = 68, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const put = (x,y,c) => { g.fillStyle = c; g.fillRect(x,y,1,1); }, glow = Scenery.glow, DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
    // a round window of night around the camp, its edge scattered into the dark of the page
    const SKY = ['#120f1c','#15142a','#1a1a38','#202248','#272b56'], SOIL = ['#171012','#22171a','#2f2020','#3e2a26','#53382c'];
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const d = Math.hypot((x-W/2)/50,(y-44)/41), n = (1-d)*7+DITH[(y&3)*4+(x&3)]*1.2; if(n<.4) continue; const C = y<G-6+Math.round(Math.sin(x*.13)*1.2) ? SKY : SOIL, near = C===SOIL ? Math.max(0,1-Math.hypot((x-62)/34,(y-G-3)/13))*4 : (y/G)*3.4+.4; put(x, y, C[Math.max(0,Math.min(4,Math.floor(Math.min(near+DITH[(y&3)*4+(x&3)], n*1.1))))]); }
    for(const [x,y,big] of [[18,30],[30,13,1],[62,24],[60,9],[73,17,1],[86,27],[24,24],[70,33],[44,10]]){ put(x,y,'#fff6d0'); if(big) for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]) put(x+i,y+j,'#8b93c8'); }
    for(const [x,h] of [[14,20],[24,27],[80,29],[91,21]]) for(let j=0;j<h;j++){ const w = Math.round((j%7)*.45+j*.24); for(let i=-w;i<=w;i++) put(x+i, G-7-h+j, i<-w*.2 ? '#1c3038' : '#14222c'); }
    const B = (id,l,x,y) => { const T = BUILD(id,l); for(const [i,j,c,light] of (T.back||T).px){ const near = Math.max(0, 1-Math.hypot(x+i-66, (y+j-G+4)*.8)/46), dim = light ? 1 : .34+near*.62, warm = light ? 0 : near*.3;   // night over everything, firelight on what is close
        put(x+i, y+j, light===3 ? `rgb(${[168,88,44].map(v=>Math.round(v+j))})` : `rgb(${c.map((v,k)=>Math.round((v*dim+[4,6,22][k]*(1-dim))*(1-warm)+[255,150,70][k]*warm*(v/255+.25)))})`); } }; B('tent',3,36,G);
    glow(g, 66, G-2, 27, [255,140,50], .5); B('fire',2,66,G+5);
    const FLAME = ['.....h.....','.....h.....','....hh..o..','.o..hhh....','....hyh.o..','..o.hyyh...','...hhyyho..','..ohyyyyh..','..hhywwyho.','..hyywwyyh.','.ohywwwwyh.','.ohyywwyyho','..ohhyyhho.'], INK = { o:'#c9301c', h:'#ec6a22', y:'#f7a531', w:'#ffe9a0' };
    FLAME.forEach((r,j)=>[...r].forEach((c,i)=>{ if(INK[c]) put(61+i, G-9+j, INK[c]); }));
    return { url:cv.toDataURL(), W, H }; }, { BG });
  // the same picture in the middle of a screen, and small enough to travel inside the page
  const { execFileSync } = require('child_process'), small = path.join(require('os').tmpdir(), 'launch-small.png'); fs.writeFileSync(small, Buffer.from(shot.url.split(',')[1], 'base64'));
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nm=Image.open(sys.argv[1]).convert("RGBA");b=Image.new("RGBA",m.size,sys.argv[2]);b.alpha_composite(m);b.convert("RGB").quantize(160,dither=0).save(sys.argv[1],optimize=True)\ns=Image.open(sys.argv[1]).convert("RGB")\nd,z=int(sys.argv[4]),int(sys.argv[5])\nfor q in sys.argv[6:]:\n w,h=map(int,q.split("x"));o=Image.new("RGB",(w*d,h*d),sys.argv[2]);k=s.resize((s.width*z*d,s.height*z*d),0);o.paste(k,((w*d-k.width)//2,(h*d-k.height)//2));o.quantize(160,dither=0).save(f"{sys.argv[3]}/launch-{q}.png",optimize=True)', small, BG, root+'/icons', String(DOTS), String(ZOOM), ...SIZES.map(s=>s.join('x'))]);
  // The picture under a shared link: the sample's camp at nightfall with the name above it
  const c = await b.newContext({ viewport:{ width:452, height:900 }, serviceWorkers:'block', timezoneId:'UTC' }), q = await c.newPage(); await q.addInitScript(T => { const D = Date, o = T-D.now(); window.Date = class extends D { constructor(...a){ a.length ? super(...a) : super(D.now()+o); } static now(){ return D.now()+o; } }; }, Date.UTC(2027,5,9,20,40));
  await q.route('**/*', r => { const u = new URL(r.request().url()); return u.host!=='launch.test' ? r.abort() : u.pathname==='/' ? r.fulfill({ contentType:'text/html', body:html }) : fs.existsSync(root+u.pathname) ? r.fulfill({ path:root+u.pathname }) : r.abort(); }); await q.goto('http://launch.test/'); await q.waitForTimeout(3500);
  const url = await q.evaluate(async () => { const cv = document.createElement('canvas'), g = cv.getContext('2d'), camp = document.querySelector('.campcv'), z = 4, w = camp.width*z; cv.width = 1200; cv.height = 630; g.imageSmoothingEnabled = false; g.drawImage(camp, Math.round((1200-w)/2), 630-camp.height*z, w, camp.height*z);
    await document.fonts.load('700 84px Cinzel'); const f = g.createLinearGradient(0,0,0,240); f.addColorStop(0,'rgba(12,9,14,.92)'); f.addColorStop(.6,'rgba(12,9,14,.6)'); f.addColorStop(1,'rgba(12,9,14,0)'); g.fillStyle = f; g.fillRect(0,0,1200,240);
    g.font = '700 84px Cinzel'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 16; g.fillStyle = '#f2cd78'; g.fillText('Hero\u2019s Codex', 600, 116); return [cv.toDataURL(), camp.width, camp.height]; });
  fs.writeFileSync(root+'/icons/preview.png', Buffer.from(url[0].split(',')[1], 'base64')); console.log('camp', url[1], url[2]);
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").quantize(200,dither=0).save(sys.argv[1],optimize=True)', root+'/icons/preview.png']);
  const data = fs.readFileSync(small).toString('base64');
  fs.writeFileSync(root+'/src/app/08-launch.css', `/* What shows until the app is there: made by tools/launch.js, taken away at the end of 80-events.js. It is part of the page, so it can be seen while the script is still being read. */
#boot{position:fixed;inset:0;z-index:200;pointer-events:none;image-rendering:pixelated;background:${BG} url(data:image/png;base64,${data}) center/${shot.W*ZOOM}px ${shot.H*ZOOM}px no-repeat;transition:opacity .25s}
#boot.gone{opacity:0}
@media (prefers-reduced-motion:reduce){#boot{transition:none}}
`); await b.close(); console.log('picture', shot.W+'x'+shot.H, data.length, 'letters');
})();
