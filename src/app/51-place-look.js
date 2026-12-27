/* ============ The colors of the place your camp is in ============ */
// Boxes, lines and the ground behind them take on the color of the place. Gold stays gold everywhere: it says that something waits. On the road the app wears its own brown.
// Each place: gem, line, upper and lower tone of a box, inside of a field, background, thin line.
const PLACE_LOOK = {
  road:  ['#e8705a','#5c4a3e','#231d1a','#191514','#0b0a09','#0f0d0c','#3a302b'],
  wood:  ['#9ec07a','#40582f','#1a2115','#171c13','#0d100a','#0c0f0a','#2e3a25'],
  shore: ['#83cdca','#2f5f64','#122124','#111c1f','#091113','#0a1012','#233d41'],
  dunes: ['#e09a68','#6f432c','#281d16','#1f1712','#120c09','#110d0a','#473225'],
  ember: ['#e8795a','#6e2f26','#2a1b19','#1d1312','#100909','#110a0a','#4a2723'],
  peaks: ['#a3b2de','#444e79','#1b1e2d','#151823','#0c0e16','#0c0d14','#30364d'],
  frost: ['#b8e2ee','#476c7a','#152027','#131b21','#0a1014','#0a0f12','#2c4550'],
  deep:  ['#b391ea','#513b7d','#211b30','#171323','#0d0a16','#0d0a14','#392c54'],
  keep:  ['#c0b2bd','#5a4e5e','#221d24','#1a161c','#0f0c11','#0f0c10','#3e3542'],
  city:  ['#eaa0c0','#743c5b','#291b25','#1d131a','#110a0f','#110b0f','#49293c'],
};
// The gilt frame, 24x24: a bright and a dark gold line, and in each corner a square with a gem. It is written large, so no browser blurs it when it stretches the sides.
function giltFrame(gem, dark){
  const N = 24, o = '#060504', G = '#f2cd78', g = '#b98a3a', k = '#6b4a1c', R = [[0,0,24,3,o],[0,21,24,3,o],[0,0,3,24,o],[21,0,3,24,o]], ring = (i,c)=>R.push([i,i,N-2*i,1,c],[i,N-1-i,N-2*i,1,c],[i,i,1,N-2*i,c],[N-1-i,i,1,N-2*i,c]);
  ring(1,g); R.push([1,1,22,1,G],[1,1,1,22,G]); ring(2,k);
  for(const X of [0,1]) for(const Y of [0,1]) for(const [x,y,w,h,c] of [[0,0,8,8,o],[1,1,6,6,g],[1,1,6,1,G],[1,1,1,6,G],[2,2,4,4,k],[3,2,2,4,dark],[2,3,4,2,dark],[3,3,2,2,gem],[8,3,2,1,g],[3,8,1,2,g]]) R.push([X ? N-x-w : x, Y ? N-y-h : y, w, h, c]);
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" shape-rendering="crispEdges">${R.map(([x,y,w,h,c])=>`<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`).join('')}</svg>`)}`; }
let lookOf = '';
function placeLook(){
  const at = PLACE_LOOK[campAt()] ? campAt() : 'road'; if(at===lookOf) return; lookOf = at;
  const [gem, line, hi, panel, inset, bg, thin] = PLACE_LOOK[at], S = document.documentElement.style, rgb = [1,3,5].map(i=>parseInt(line.slice(i,i+2),16)).join(',');
  for(const [k, v] of Object.entries({ gem, 'line-hi':line, 'panel-hi':hi, panel, inset, bg, line:thin, glow:at==='road' ? '150,32,18' : rgb, gilt:`url("${giltFrame(gem, line)}")` })) S.setProperty('--'+k, v); }
