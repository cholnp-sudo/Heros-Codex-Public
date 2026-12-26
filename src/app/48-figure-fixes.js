/* ============ Figures: what a picture from the front never had to say ============ */
// A companion is drawn to be seen from the front, so a crown may float before its head, a ring stop where the arm hides it, and hair end at the ears. figureShapes(name, parts) gives its shapes as a figure needs them; whoever isn't listed is fine as it is. The front never changes by this: its blocks always take the colors of the picture (48-figure.js).
// For figures only, a shape can also have: Z, how far towards you each point of a tube is, so it can run round something. hoop [middle, half its width, half its depth]: a flat shape bent into a ring that is hollow inside, such as a crown. deep and edge: a flat shape this thick, rounded over its last bit. only: what is painted on it ends this far before its middle.
const figureShapes = (()=>{
  const { E, T, F, TAU, sin, cos } = MODKIT, all = o => L => L.map(p=>({ ...p, ...o(p) })), some = (when, o) => all(p => when(p) ? (typeof o==='function' ? o(p) : o) : {});
  // What is only painted on (a shine, a mouth, cheeks) goes: its color stays on the front, flush with the body.
  const paint = letters => L => L.filter(p=>typeof p.m!=='string' || !letters.includes(p.m));
  const plain = some(p=>p.tag==='goo', { only:.6 });   // the light in a slime belongs to its front
  const round = (pts, Z, r0, r1, m, o) => ({ ...T(pts, r0, r1, m, o), Z:T(Z.map(z=>[z,0]), 1, 1, m).P.map(p=>p[0]) });
  const on = (p, cx, cz, rx, rz) => ({ ...p, z:cz+rz*Math.sqrt(Math.max(0, 1-((p.x-cx)/rx)**2)) }), behind = (p, cz) => ({ ...p, z:2*cz-p.z });
  // A crown cut from one flat shape, bent round a head that is cz deep in the room. jewels: which shapes sit on it.
  const crown = (flat, jewels, rx, rz, cz) => L => L.flatMap(p => p.k===2 && flat(p) ? [{ ...p, z:cz, hoop:[50,rx,rz] }] : jewels(p) ? (Math.abs(p.x-50)>rx*.88 ? [{ ...p, z:cz }] : [on(p,50,cz,rx,rz), behind(on(p,50,cz,rx,rz),cz)]) : [p]);
  const add = (...more) => L => [...L, ...more], both = (...steps) => L => steps.reduce((l,f)=>f(l), L);
  const locks = (n, r, l, z, m, w) => Array.from({ length:n }, (_,i)=>{ const a = (i+.5)/n*TAU, at = q => [50+cos(a)*q, 41+sin(a)*q]; return T([at(Math.max(1,r-5)),at(r+l*.4),at(r+l)], 0, 0, m, { z, r:t=>1+w*sin(Math.min(1,t*.8+.2)*Math.PI) }); });
  let known = null; const list = () => ({   // made when the first figure is, not when the app opens
    lion: add(E(50,40,2,17,16.5,12,'n'), ...locks(13,11,9,-6,'x',4.6), ...locks(9,5,8,-9,'n',4.2), ...locks(5,1,5,-11.5,'x',3.6)),
    fairy: add(E(50,30,13,17.2,16.2,11,'y')), tengu: add(E(50,31,11,17.4,17.4,12,'w')), oni: add(E(50,33,9,18.6,17,15.6,'d')), mermaid: add(E(50,28,9,17.8,17,14,'x')), centaur: add(E(57,29,14,14.6,14.6,10,'x')),
    slime: both(paint('hkt'), plain), mandrake: paint('kpt'), axolotl: L => L.filter(p=>p.m!=='k' && !(p.m==='x' && p.z===28)),
    kingslime: both(paint('hkpt'), plain, crown(()=>true, p=>'zx'.includes(p.m), 24, 17, 0), some(p=>p.m==='y' && p.k===0, { z:0, rz:15 })),
    emperorslime: both(paint('hkp'), plain, some(p=>p.m==='w' && p.z===46, { z:27 }), L => L.flatMap(p=>{ if(p.box[3]>48 || p.z<18) return [p]; if(p.tag==='band' || p.k===1 && p.z===34) return []; if(p.k===1 && p.z===32 || p.k===0 && p.m==='x' && p.rx>9 || p.z>=36 && p.box[3]<24) return [{ ...p, z:0 }]; return p.k===0 && p.z===38 ? [on(p,50,0,18,19), behind(on(p,50,0,18,19),0)] : [p]; }),
      add(...[1,-1].flatMap(s=>[round([[33.6,37.4],[41,39.6],[50,s>0 ? 40.8 : 39.6],[59,39.6],[66.4,37.4]], [0,12.6*s,17*s,12.6*s,0], 3.8, 3.8, 'y', { tag:'band' }), round([[50,37],[50,25],[50,17.6]], [16*s,14.6*s,0], 2.4, 2.1, 'y')]))),
    kingape: both(crown(p=>p.tag==='crown', p=>p.k===0 && p.box[3]<24 && p.z>28, 19.4, 15, 8), some(p=>p.m==='y' && p.k===0 && p.z===17, { z:8, rz:14 })),
    lich: crown(p=>p.m==='y', p=>p.k===0 && p.box[3]<22 && p.z>28, 19.6, 15.6, 13), chefrat: some(p=>p.m==='w' && p.box[3]<40, p=>({ z:p.z-13 })),
    mimic: L => L.map(p => p.tag==='box' ? { ...p, z:0, deep:15, edge:4 } : p.tag==='lid' ? { ...p, z:0, deep:15.4, edge:11 } : p.m==='d' && p.k===2 ? { ...p, z:-1, deep:12, edge:1 } : p.m==='n' && p.k===0 ? { ...p, rz:14, z:0 } : p),
    hermitcrab: L => L.map(p => p.tag==='wall' ? { ...p, z:-12, deep:11, edge:2 } : p.tag==='roof' ? { ...p, z:-12, deep:16, edge:2 } : p.k===2 && p.box[3]<32 && p.z<0 ? { ...p, z:-14, deep:p.m==='c' ? 6.4 : 5, edge:1 } : p),
    hippo: L => [...L.filter(p=>typeof p.m!=='function'), ...[1,-1].map(s=>round(s>0 ? [[14,68],[22,76],[36,80.6],[50,82],[64,80.6],[78,76],[86,68]] : [[15,68],[22,61],[36,57],[50,56],[64,57],[78,61],[85,68]], [2,2+14*s,2+22*s,2+25*s,2+22*s,2+14*s,2], 6.6, 6.6, t=>(t*6.01%1)<.5?'r':'w'))],
    vampire: add(F([[41,46],[59,46],[63,92],[37,92]],-14,'x',{ bev:5, tag:'lining' })),
    rubberduck: L => [...L.filter(p=>!(p.k===2 && p.m==='c') && p.m!=='h'), E(50,91,2,47,6.6,31,'c',{ tag:'sea' })]
  });
  return (name, parts) => { known = known||list(); return known[name] ? known[name](parts) : parts; };
})();
