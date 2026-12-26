// Opens a built copy of the app in a real Chrome without a window. Everything stays on this computer: any address outside it is blocked.
//   const { start } = require('/tmp/claude-0/s/538350516292/scratchpad/kit/app.js');
//   const s = await start('/path/to/copy');                 // the folder that holds index.html and preview.html
//   const p = await s.open({ page:'preview.html' });        // the sample save. page:'index.html' with save:{...} or save:null (a brand new player)
//   options: save, at:'2027-01-01T08:00' (the date the app sees; timers still run), width:390, height:844, dpr:1, still:true (no movement)
//   await s.day(p, '2027-01-02T08:00')                      // moves the date on and lets the app notice
//   await s.tap(p, '#tabs [data-id=boss]')                  // clicks the first match
//   await p.evaluate(() => window.__HL.compute())           // R, everything the engine worked out. __HL.change(s => { s.log['2027-01-02'] = {...}; }) changes the save and recomputes
//   p.errors holds script errors. await s.stop() at the end.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const KEY = 'heros-codex-public-v1', T = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.woff2':'font/woff2', '.png':'image/png', '.json':'application/json', '.webmanifest':'application/json' };
exports.KEY = KEY;
exports.start = async root => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if(e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type':T[path.extname(f)]||'application/octet-stream' }); r.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://localhost:${srv.address().port}`, b = await chromium.launch();
  return {
    base, browser:b,
    async open({ page='preview.html', save, at, width=390, height=844, dpr=1, still=false, wait=700 } = {}){
      const c = await b.newContext({ viewport:{ width, height }, deviceScaleFactor:dpr, serviceWorkers:'block', reducedMotion:still?'reduce':'no-preference' });
      await c.route(u => !u.href.startsWith(base) && !u.href.startsWith('data:') && !u.href.startsWith('blob:'), r => r.abort());
      const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(String(e))); if(at) await p.clock.setFixedTime(new Date(at));
      if(save !== undefined && save !== null) await p.addInitScript(([k, v]) => { if(!localStorage[k]) localStorage[k] = v; }, [KEY, typeof save==='string' ? save : JSON.stringify(save)]);
      await p.goto(`${base}/${page}`); await p.waitForTimeout(wait); return p;
    },
    async day(p, at){ await p.clock.setFixedTime(new Date(at)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); },
    async tap(p, sel, ms=350){ const el = await p.$(sel); if(!el) throw new Error('not on the page: '+sel); await el.evaluate(e => e.click()); await p.waitForTimeout(ms); },
    async stop(){ await b.close(); srv.close(); },
  };
};
