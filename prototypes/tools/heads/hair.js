// The hair, close up:  node hair.js <folder of a built copy> <out.png> [styles, by comma]
// Four rows for each style: facing right (7x), facing left (7x), wearing the helm (4x), and at the size a phone shows it (2.667x), each on two skins and hair colours.
const { start } = require('../app.js'), [,, root, out, list] = process.argv;
(async () => { const s = await start(root), p = await s.open({ at:'2027-05-12T13:00', width:1500, height:900, dpr:1 });
  await p.evaluate(list => { const H = window.__HL, HERO = H.HERO, N = HERO.N, styles = list ? list.split(',') : ['short','swept','long','tail','curls','shaved'], [hx,hy,hn] = HERO.HEAD, cell = Math.max(190, Math.floor(1470/styles.length));
    const L = (hair, k) => ({ skin:k ? 5 : 1, hair, tint:k ? 0 : 2, eyes:k ? 0 : 1, cloth:k ? 0 : 1, beard:'none', extra:[], build:'medium', outfit:'tunic', helm:true });
    const crop = (model, z, x, y, n) => H.sprSVG(model, { n:N, width:N*z }).replace(/viewBox="[^"]*"/, `viewBox="${x} ${y} ${n} ${n}"`).replace(/width="[\d.]+"/, `width="${n*z}"`).replace(/height="[\d.]+"/, `height="${n*z}"`);
    const box = document.createElement('div'); box.id = 'hair9'; box.style.cssText = `position:absolute;left:0;top:0;z-index:99999;width:${cell*styles.length}px;background:#39404f;color:#e8dcc0;font:15px sans-serif`;
    const row = (name, f) => { const d = document.createElement('div'); d.style.cssText = `display:grid;grid-template-columns:repeat(${styles.length},${cell}px);justify-items:center;align-items:end;padding:6px 0;border-bottom:2px solid #10131c`; d.innerHTML = styles.map(f).join(''); box.insertAdjacentHTML('beforeend', `<div style="padding:3px 8px;background:#10131c">${name}</div>`); box.appendChild(d); };
    const mir = x => N-x-hn;
    row('Facing right', h=>`<div style="text-align:center">${crop(HERO.model(L(h,0),{}), 7, hx-1, hy-1, hn+1)}<div>${h}</div></div>`);
    row('Facing left, other skin and hair colour', h=>crop(HERO.model(L(h,1),{},'rest<'), 7, mir(hx), hy-1, hn+1));
    row('With the helm: forged and masterwork', h=>`<div style="display:flex;gap:4px">${crop(HERO.model(L(h,0),{ king:1 }), 3, hx-7, hy-6, hn+12)}${crop(HERO.model(L(h,1),{ king:3, yeti:2 }), 3, hx-7, hy-6, hn+12)}</div>`);
    row('At the size of a phone', h=>`<div style="display:flex;gap:4px">${H.sprSVG(HERO.model(L(h,0),{}), { n:N, width:N*2 })}${H.sprSVG(HERO.model(L(h,1),{ bramble:2, yeti:2 }), { n:N, width:N*2 })}</div>`);
    document.body.appendChild(box); window.scrollTo(0,0); }, list||'');
  // The outline of the hair from the crown down to its widest row, on both sides: how far each row reaches out from the one above. Smooth is a row of falling numbers (5 3 2 1 1 0 1 0). A minus is a step back in, a big number low down is a corner.
  const edges = await p.evaluate(list => { const H = window.__HL, HERO = H.HERO, styles = list ? list.split(',') : ['short','swept','long','tail','curls','shaved'], [hx,hy,hn] = HERO.HEAD, res = [];
    for(const hair of styles) for(const pose of ['idle','rest<']){ const px = H.heroPixels(HERO.model({ skin:1, hair, tint:2, eyes:1, cloth:1, beard:'none', extra:[], build:'medium', outfit:'tunic', helm:true }, {}, pose), 0), rows = {}; for(const [x,y] of px.out) if(y<hy+hn*.62){ const r = rows[y] = rows[y] || [99,-1]; r[0] = Math.min(r[0],x); r[1] = Math.max(r[1],x); }
      const ys = Object.keys(rows).map(Number).sort((a,b)=>a-b), w = ys.map(y=>rows[y][1]-rows[y][0]+1), top = ys[0], side = k => ys.slice(1,15).map((y,i)=>k ? rows[y][1]-rows[ys[i]][1] : rows[ys[i]][0]-rows[y][0]).join(' '); res.push(`${hair.padEnd(8)}${pose.padEnd(6)} width ${Math.max(...w)}  left: ${side(0)}   right: ${side(1)}`); }
    return res; }, list||''); console.log(edges.join('\n'));
  await p.waitForTimeout(150); await (await p.$('#hair9')).screenshot({ path:out }); console.log('hair', out, 'errors', p.errors); await s.stop(); })().catch(e=>{ console.error(e); process.exit(1); });
