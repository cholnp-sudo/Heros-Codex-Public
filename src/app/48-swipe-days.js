/* ============ Swipe between days ============ */
// On a phone the lists of the Quests page follow a finger that moves clearly sideways, with the day before or after beside them. The camp stays where it is.
const SWIPE = { slop:10, far:.3, flick:.4, gap:32 };
// Another day. The page keeps its place, also when that day has less to show than you had scrolled: #app then stays high enough until another day or page is drawn (render), so a tick on that day moves nothing either.
let tall = '';
function goDay(n, up=0){ const k = addDays(viewDate, n), y = scrollY-up; if(k>R.today) return; viewDate = tall = k; $('#app').style.minHeight = y+innerHeight+'px'; render(); if(up) scrollTo(0, y); }
const freeDay = () => { tall = ''; $('#app').style.minHeight = ''; };
// How far the page goes up for a day whose lists would end above the screen: until they end where a page ends, or until the bar of the day is there. While that bar is in sight nothing moves.
function goesUp(el, next){ const bar = $('.daybar').getBoundingClientRect().top, r = el.getBoundingClientRect(), under = $('.wrap').getBoundingClientRect().bottom-r.bottom, notch = parseFloat(getComputedStyle($('.pastbar')).top)||0; return bar>=0 ? 0 : Math.round(Math.max(0, Math.min(notch+12-bar, innerHeight-under-next.offsetHeight-r.top))); }   // one of the two days is not today, so it has a .pastbar, which keeps clear of the notch
function dayLists(k){ const was = viewDate, n = lastEmbers, box = document.createElement('template'); viewDate = k; try{ box.innerHTML = viewToday(); }finally{ viewDate = was; lastEmbers = n; } return box.content.querySelector('.daylists'); }
function swipeDays(){
  const el = $('.daylists'); let s = null; if(!el || DESK.matches) return;
  const put = (x, into, n) => { x.classList.add('beside'); x.inert = true; x.style.cssText = `${n<0 ? 'right' : 'left'}:calc(100% + ${SWIPE.gap}px)`; into.append(x); };
  const back = () => { const { d, n, next } = s; s = null; glide(el, `translateX(${-d*n}px)`, '', ()=>next && next.remove()); };
  const start = e => { if(s && s.on) back(); s = null; const t = e.touches[0]; if(e.touches.length>1 || zoomed() || $('#sheet') || t.clientX<22 || t.clientX>innerWidth-22) return;   // the edges of the screen belong to the phone
    for(let x = e.target; x && x!==document.body; x = x.parentNode) if(x.scrollWidth>x.clientWidth+1 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return;
    s = { x:t.clientX, y:t.clientY, d:0, on:false, was:[[e.timeStamp, t.clientX]] }; };
  const move = e => { if(!s) return; if(e.touches.length>1){ if(s.on) back(); s = null; return; }   // a second finger, on the camp above
    const t = e.touches[0], dx = t.clientX-s.x, dy = t.clientY-s.y;
    if(!s.on){ if(Math.hypot(dx, dy)<SWIPE.slop) return; if(Math.abs(dx)<Math.abs(dy)*1.5 || !e.cancelable){ s = null; return; }   // not cancelable: the page is scrolling already
      const n = dx<0 ? 1 : -1, k = addDays(viewDate, n); s.on = true; s.n = n; s.x = t.clientX; el.getAnimations().forEach(x=>x.cancel()); if(k<=R.today){ put(s.next = dayLists(k), el, n); s.up = goesUp(el, s.next); s.next.style.top = s.up+'px'; } }
    if(e.cancelable) e.preventDefault(); const d = Math.max(0, (s.x-t.clientX)*s.n); s.d = s.next ? d : 40*(1-Math.exp(-d/120));   // tomorrow can't be opened: it only gives a little
    s.was.push([e.timeStamp, t.clientX]); if(s.was.length>6) s.was.shift(); el.style.transform = `translateX(${-s.d*s.n}px)`; };
  const end = e => { if(!s || !s.on){ s = null; return; } if(e.cancelable) e.preventDefault();   // a swipe that began on a button is not a tap
    const { d, n, next, up } = s, [far, v] = paceOf(s.was, e.timeStamp), w = el.offsetWidth, go = next && el.isConnected && e.type==='touchend' && (d>w*SWIPE.far && v*n<.2 || -far*n>24 && -v*n>SWIPE.flick); if(!go) return back();
    s = null; next.remove(); goDay(n, up); const now = $('.daylists'); put(el, now, -n); el.style.top = -up+'px'; glide(now, `translateX(${n*(w+SWIPE.gap-d)}px)`, '', ()=>el.remove()); };   // the new day is there at once, and comes in from where it was
  for(const x of [el, $('.daybar')]){ x.addEventListener('touchstart', start, { passive:true }); x.addEventListener('touchmove', move, { passive:false }); x.addEventListener('touchend', end); x.addEventListener('touchcancel', end); }
}
