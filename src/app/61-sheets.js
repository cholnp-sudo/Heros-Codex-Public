/* ============ Pop-ups: the frame every screen opens in, and the parts they share ============ */
// openSheet puts an X in the corner by itself, unless the screen brings its own (.mapx).
// leave: what the X and a tap outside do instead of closing. stay: no X, and a tap outside does nothing (the welcome).
// data-busy on the sheet: a scene plays that must not be cut short, so neither a tap outside nor a pull closes it.
// With typed text that isn't kept yet they only move it a little: many tap beside a form to put the keyboard away. The X still closes it.
// same: a name for a screen that draws itself again after a tap. It then changes in place: no fading in, and it stays where you had scrolled to.
// Keeps the page behind a pop-up still: a finger or wheel only scrolls what is inside el, and never the camp behind it. The end of a scroller is handled in CSS (overscroll-behavior).
function holdPage(el){
  let from = null; const rolls = v => v==='auto' || v==='scroll';
  const inside = (t, side) => { for(let x = t; x && x!==el.parentNode && x.nodeType===1; x = x.parentNode){ const o = getComputedStyle(x);
    if(side ? rolls(o.overflowX) && x.scrollWidth>x.clientWidth+1 : rolls(o.overflowY) && x.scrollHeight>x.clientHeight+1) return true; } return false; };
  const hold = (e, dx, dy) => { if(e.cancelable && !inside(e.target, Math.abs(dx)>Math.abs(dy))) e.preventDefault(); };
  el.addEventListener('touchstart', e=>{ from = e.touches[0]; }, { passive:true });
  el.addEventListener('touchmove', e=>{ const p = e.touches[0]; if(from && e.touches.length===1) hold(e, p.clientX-from.clientX, p.clientY-from.clientY); }, { passive:false });
  el.addEventListener('wheel', e=>{ if(!e.ctrlKey) hold(e, e.deltaX, e.deltaY); }, { passive:false });
}
// calm: for a moment it takes no taps, so the second tap of a double tap never presses what has just appeared under the finger (keys and tests, which have no detail, do).
function openSheet(html, onMount, { leave, stay, same, calm } = {}){
  const old = $('#sheet'), again = !!(old && same && old.dataset.same===same), top = again ? old.firstChild.scrollTop : 0; if(old) old.remove(); document.querySelectorAll('.backdrop.going').forEach(x=>x.remove());
  const bd = document.createElement('div'), out = leave || closeSheet; bd.className = 'backdrop'+(old ? ' over' : '')+(again ? ' again' : ''); bd.id='sheet'; bd.dataset.same = same||'';
  bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${stay || html.includes('class="mapx"') ? '' : '<button type="button" class="sheetx" aria-label="Close">\u00d7</button>'}${html}</div>`;
  bd.addEventListener('click', e=>{ const sh = bd.firstChild; if(e.target!==bd || stay || sh.dataset.busy) return; if(unkept(sh)) glide(sh, 'translateY(12px)', ''); else out(); });
  if(calm && !again){ const born = performance.now(); bd.addEventListener('click', e=>{ if(e.detail && performance.now()-born<500){ e.stopPropagation(); e.preventDefault(); } }, true); }
  const x = bd.querySelector('.sheetx'); if(x) x.onclick = ()=>out();
  if(!stay) pullDown(bd, out); holdPage(bd); document.body.appendChild(bd); if(onMount) onMount(bd.firstChild); if(top) bd.firstChild.scrollTop = top;
}
// Closed for the app at once; what is left of it slides away without its name and takes no taps.
function closeSheet(){ const s = $('#sheet'); if(!s) return; if(STILL.matches || document.hidden) return s.remove();
  if(s.contains(document.activeElement)) document.activeElement.blur(); s.removeAttribute('id'); s.inert = true; s.classList.add('going'); const o = { duration:150, easing:'ease-in', fill:'forwards' }; s.firstChild.animate([{ transform:'none' }, { transform:'translateY(36px)' }], o); s.animate([{ opacity:1 }, { opacity:0 }], o); setTimeout(()=>s.remove(), 150); }

// The rules of a screen, folded away until someone wants them. Each argument is one paragraph; { guide } names the topic of the guide that says more (49-guide-text.js).
const how = (...lines) => { const L = lines.filter(x=>x && !x.guide), G = lines.find(x=>x && x.guide); return L.length ? `<details class="how"><summary><i>?</i>How it works</summary>${L.map(t=>`<p>${t}</p>`).join('')}${G ? `<button type="button" class="linkbtn more" data-act="guidebook" data-id="${G.guide}">More in the guide</button>` : ''}</details>` : ''; };
// A label with what is chosen on the right of it.
const lrow = (label, id, value='') => `<div class="lrow"><span class="label">${label}</span><span class="num" ${id ? `id="${id}"` : ''}>${value}</span></div>`;
// A switch with one line saying what it does.
const switchBtn = (act, on, name, off) => `<button type="button" class="sw" role="switch" data-act="${act}" aria-checked="${on}" aria-label="${name}" ${off ? 'disabled' : ''}><i></i></button>`;   // the same switch where a tap is handled in 80
const switchRow = (id, on, name, hint, hintId) => `<label class="checkrow" id="${id}-wrap"><span><b>${name}</b><span class="hint" ${hintId ? `id="${hintId}"` : ''}>${hint}</span></span><input type="checkbox" id="${id}" ${on?'checked':''}></label>`;
// Only one of these folds is open at a time.
function oneOpen(root, sel){ const L = [...root.querySelectorAll(sel)]; L.forEach(d=>d.addEventListener('toggle', ()=>{ if(d.open) L.forEach(x=>{ if(x!==d) x.open = false; }); })); }

function iconPicker(sel){ return `<div class="icons" id="f-icons">${SKILL_ICONS.map(i=>`<button type="button" data-icon="${i}" aria-label="${i}" aria-pressed="${i===sel}">${svg(i)}</button>`).join('')}</div>`; }
function wireIcons(root, cb){ root.querySelectorAll('[data-icon]').forEach(b=>b.addEventListener('click',()=>{ root.querySelectorAll('[data-icon]').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); cb(b.dataset.icon); })); }
const abilityPicker = sel => `<div class="abpick">${ABILITIES.map(([ab,n])=>`<button type="button" data-ab="${ab}" style="${abVar(ab)}" aria-pressed="${ab===sel}">${n}</button>`).join('')}</div>`;
function wireAbility(root, cb){ const L = root.querySelectorAll('[data-ab]'); L.forEach(b=>b.onclick = ()=>{ L.forEach(x=>x.setAttribute('aria-pressed', x===b)); cb(b.dataset.ab); }); }
// What you unfold by hand comes in softly. One that is drawn open again after a tap doesn't.
document.addEventListener('toggle', e=>{ const d = e.target; if(!d.open || STILL.matches || d!==tappedFold) return; tappedFold = null;
  for(const x of d.children) if(x.tagName!=='SUMMARY') x.animate([{ opacity:0, transform:'translateY(-6px)' }, { opacity:1, transform:'none' }], { duration:180, easing:'ease-out' }); }, true);
let tappedFold = null; document.addEventListener('click', e=>{ const s = e.target.closest && e.target.closest('summary'); tappedFold = s ? s.parentNode : null; }, true);
