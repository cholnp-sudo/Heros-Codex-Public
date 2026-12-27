/* ============ Pull a pop-up down to close it ============ */
// It follows the finger and the page behind it gets lighter. Past a third of its height, or with a flick, it slides away; otherwise it springs back.
// A pull starts on the handle, or anywhere while what is under the finger stands at its top, so lists scroll as before. With typed text that isn't kept yet, or while it is busy (61-sheets), it only gives a little.
const PULL = { slop:8, far:1/3, flick:.5, grip:28 };
function pullDown(bd, out){
  const sh = bd.firstChild; let s = null;
  const back = () => { const y = s.d; s = null; bd.classList.remove('held'); bd.style.backgroundColor = ''; glide(sh, `translateY(${y}px)`, ''); };
  bd.addEventListener('touchstart', e=>{ if(s && s.on) back(); s = null; const t = e.touches[0], el = e.target; if(e.touches.length>1 || zoomed() || el===bd || el.closest('.grip, select, input[type=range], input:focus, textarea:focus')) return;
    if(t.clientY > sh.getBoundingClientRect().top+PULL.grip) for(let x = el; x && x!==bd; x = x.parentNode) if(x.scrollTop>0) return;
    s = { x:t.clientX, y:t.clientY, d:0, on:false, was:[[e.timeStamp, t.clientY]] }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end); }, { passive:true });   // on what was touched, which hears it even when it has been drawn anew meanwhile
  bd.addEventListener('touchmove', e=>{ if(!s) return; const t = e.touches[0], dx = t.clientX-s.x, dy = t.clientY-s.y;
    if(!s.on){ if(Math.hypot(dx, dy)<PULL.slop) return; if(dy<=Math.abs(dx)){ s = null; return; } s.on = true; s.y = t.clientY; s.h = sh.offsetHeight; s.typed = unkept(sh) || sh.dataset.busy; sh.getAnimations().forEach(a=>a.cancel()); bd.classList.add('held'); }
    if(e.cancelable) e.preventDefault(); const d = Math.max(0, t.clientY-s.y); s.d = s.typed ? 36*(1-Math.exp(-d/110)) : d; s.was.push([e.timeStamp, t.clientY]); if(s.was.length>6) s.was.shift();
    sh.style.transform = `translateY(${s.d}px)`; bd.style.backgroundColor = `rgba(5,3,2,${.72*Math.max(0, 1-s.d/s.h)})`; }, { passive:false });
  const end = e => { if(!s || !s.on){ s = null; return; } if(e.cancelable) e.preventDefault();
    const { d, h } = s, [far, v] = paceOf(s.was, e.timeStamp); if(e.type!=='touchend' || s.typed || !(d>h*PULL.far && v>-.2 || far>24 && v>PULL.flick)) return back();
    s = null; if(!bd.isConnected) return; if(bd.contains(document.activeElement)) document.activeElement.blur();   // a name still being typed is kept
    const to = innerHeight-sh.getBoundingClientRect().top+d; bd.classList.remove('held'); bd.style.backgroundColor = 'transparent'; bd.inert = true; bd.removeAttribute('id'); glide(sh, `translateY(${d}px)`, `translateY(${to}px)`, ()=>bd.remove()); if(out!==closeSheet) out(); };   // without its name it is closed for the app at once: what slides away is only its picture
}
// Typed text that would be gone with the pop-up. The journal and the hero's name keep themselves.
const unkept = sh => [...sh.querySelectorAll('input, textarea')].some(x=>x.value!==x.defaultValue && !x.matches('[readonly], [type=checkbox], [type=range], [type=file], #f-journal, #f-letter, #f-heroname, #f-guide'));
// With the page zoomed in, one finger moves the view around, so it neither pulls nor swipes.
const zoomed = () => !!window.visualViewport && visualViewport.scale>1.05;
// How far and how fast the finger went in the last tenth of a second. was: the time and place of its last moves. A busy page hears of a quick finger only once, at the end: then the move before counts too.
function paceOf(was, now){ const i = was.findIndex(w=>now-w[0]<100), z = was.length-1, a = was[i===z && i ? i-1 : i], far = a ? was[z][1]-a[1] : 0; return [far, a ? far/Math.max(1, now-a[0]) : 0]; }
// Slides something from where the finger left it to where it belongs. With movement switched off it is there at once.
function glide(el, from, to, then){
  let done = false; const go = ()=>{ if(!done){ done = true; if(then) then(); } }; el.style.transform = to; if(STILL.matches) return go();
  el.animate([{ transform:from }, { transform:to || 'none' }], { duration:200, easing:'cubic-bezier(.2,.7,.3,1)' }).onfinish = go; setTimeout(go, 300);   // the timer is for a page that is hidden meanwhile
}
