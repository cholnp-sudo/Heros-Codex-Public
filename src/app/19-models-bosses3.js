/* ============ 16-bit bosses: the Wildwood, the Long Shore and the Amber Dunes ============ */
// Bosses from BOSSES.md that live in the first three places of the trail. Our own versions, drawn like the ones in 19-models-bosses.js.
Object.assign(MODELS, (()=>{
  const { TAU, sin, cos, rad, lerp, E, T, F } = MODKIT, abs = Math.abs, hyp = Math.hypot, max = Math.max;
  const both = fn => [-1,1].flatMap(s=>fn(s, v=>50+s*v));
  const tuft = (x,y,dx,dy,r,m,z,o) => T([[x,y],[x+dx*.35,y+dy*.55],[x+dx,y+dy]],r,.4,m,{ z, ...o });
  const shingle = (x,y,s,w) => { const r = Math.floor((y+90)/s), u = (x+(r%2)*s*.65+90)%(s*1.3)-s*.65, q = (y+90)%s; return abs(q-s*.74+abs(u)*.8)<w; };
  const stare = (d,y,c,l,px=['cc....','cccc..','clllcc','.cllcc','..ccc.']) => [-1,1].map(s=>({ x:50+s*d, y, col:{ c, l }, px: s<0 ? px : px.map(r=>[...r].reverse().join('')), lid:['......','......','cccccc'] }));
  function ape(f){
    // Knocked down more often than anyone can count, and bandaged every time. He is already getting up again.
    const w = sin(f*TAU), up = .5+.5*sin(f*TAU-.6), b = 2.4-up*4, P = [], H = (x,y)=>[x,y+b];
    P.push(E(50,60+b*.6,-4,33,27,20,'a',{tag:'fur'}), E(50,74,2,25,18,18,'a',{tag:'fur'}));
    for(let i=0;i<13;i++){ const a = 192+i*13, c = cos(rad(a)), d = sin(rad(a)); P.push(tuft(50+c*30,57+d*24+b*.6,c*8+w,d*7,4.6,'a',-6,{tag:'fur'})); }
    // a snapped signpost he never bothered to pull out of his shoulder
    P.push(T([[74,44+b*.6],[80,26+b],[84,8+b]],2.2,2.2,'x',{z:-2}), F([[72,10+b],[93,15+b],[96,20+b],[91,24+b],[70,19+b]],2,'x',{bev:2,tag:'sign'}));
    P.push(...both((s,X)=>[ E(X(17),86,8,14,11,13,'a',{tag:'fur'}), E(X(17),93,16,10,4,8,'c'), T([[X(27),50+b*.6],[X(39),66],[X(35),85]],0,0,'a',{z:10,tag:'fur',r:t=>12-t*3.4}), E(X(35),88.6,18,10,7,9,'c'), ...[-6,-1.6,2.8,7].map(d=>E(X(35+d),92.4,24,2.6,3,3.4,'c')),
      ...[0,1,2,3].map(i=>tuft(X(30+i*4),74+(i%2)*2,s*(i-1.4)*1.2,9,3.6,'a',18+i%2,{tag:'fur'})) ]));
    P.push(E(50,70+b*.3,14,17,13,10,'c',{tag:'chest'}), T([[36,65+b*.3],[50,71+b*.3],[64,64+b*.3]],1,1,'d',{z:23}));
    // bandages round one arm and the brow
    P.push(...[59,63.6,68.2,72.8].map((y,i)=>T([[4+i*.6,y+2],[13,y+5],[25-i,y+1]],2.5,2.5,'e',{z:22+i*.6})), T([[24,74],[29,79],[27,85]],2,.8,'e',{z:23}));
    P.push(E(50,37+b,18,21,18,16,'a',{tag:'fur'}), ...both((s,X)=>[ E(X(20),39+b,20,4.6,5.6,4,'c'), E(X(20),39.6+b,23,2.2,3,2,'d') ]));
    for(let i=0;i<7;i++) P.push(tuft(41+i*3,22+b+abs(i-3)*.6,(i-3)*1.8+w,-8+abs(i-3)*1.3,3.6,'a',22,{tag:'fur'}));
    P.push(E(43.4,39+b,26,8.6,8,8,'c'), E(56.6,39+b,26,8.6,8,8,'c'), E(50,48.6+b,28,13,8.6,10,'c'), T([H(35,34.4),H(43,32.6),H(50,35.4),H(57,32.6),H(65,34.4)],3.4,3.4,'c',{z:34}));
    P.push(...both((s,X)=>[ E(X(7.6),39.4+b,33,5.4,3.6,2.4,'k'), E(X(2.6),43.6+b,38,1.5,1.1,1.4,'k') ]));
    P.push(E(50,52+b+up,36,9.4,2.6+up*1.6,3,'k'), ...[-6.4,6.4].map(d=>F([H(50+d-1.9,50),H(50+d+1.9,50),H(50+d,56.4)],41,'w',{bev:1.3})), ...[-2.4,2.4].map(d=>F([H(50+d-1.6,50),H(50+d+1.6,50),H(50+d,52.4)],41,'w',{bev:1})), T([H(41.4,55.8+up*2),H(50,57.4+up*2.4),H(58.6,55.8+up*2)],1.8,1.8,'c',{z:39}));
    P.push(T([H(29,32),H(39,26.4),H(50,24.6),H(61,26.4),H(71,32)],3.8,3.8,'r',{z:35,tag:'band'}), T([H(69,30),H(78+w,34),H(82+w*2,42)],3,1.2,'r',{z:20}), T([H(69,29),H(79+w,27),H(87+w*2,31)],3,1.2,'r',{z:19}), T([H(36.4,45.4),H(42,50)],1.5,1.5,'e',{z:41}), T([H(41.6,45),H(37,50.4)],1.5,1.5,'e',{z:41}));
    for(const [x,y,r] of [[27,41,5],[35,36.6,4],[21,48,3.6]]) P.push(E(x,y+b*.6,9,r*1.4,r*.8,6,'m'));
        return { parts:P, glow:{}, decals:[ { on:'fur', m:'h', test:(x,y)=>shingle(x+sin(y)*.6,y,7.2,.55) }, { on:'sign', m:'k', test:(x,y)=>abs(y-b-15.6-(x-80)*.26)<.8 && x>74 && x<89 }, { on:'band', m:'e', test:(x,y)=>(x+90)%10<3 } ],
      eyes:stare(8,39.6+b,[255,120,50],[255,232,150],['cc..','cllc','.ccc']), mats:P=>({ h:[P.a[0]-12,20,60], d:[P.c[0]-6,P.c[1],P.c[2]*.66], e:[204,30,94], m:[92,42,40], r:[4,72,46] }) };
  }
  function crab(f){
    // It moved in under the pier, and then it grew. Now it wears the pier.
    const w = sin(f*TAU), b = w*.9, P = [], H = (x,y)=>[x,y+b], v = k => sin(f*TAU+k), snap = max(0,sin(f*TAU*2+.8))*3.4;
    P.push(...both((s,X)=>[0,1,2].flatMap(i=>{ const l = v(i*2+(s>0?1.5:0))*1.3; return [ T([[X(24+i*3),70+i*3],[X(39+i*2),64+i*7+l],[X(45-i*3),80+i*5]],3.8,2.6,'a',{z:-4+i*3,tag:'shell'}), T([[X(45-i*3),80+i*5],[X(46-i*5),92+i*1]],2.6,.7,'d',{z:-3+i*3}) ]; })));
    P.push(E(50,66+b,2,33,19,18,'a',{tag:'shell'}), E(50,80+b,7,24,8.6,14,'c',{tag:'under'}), T([H(18,66),H(34,58.6),H(50,57),H(66,58.6),H(82,66)],2.8,2.8,'d',{z:18}));
    for(const [x,y,r] of [[27,59,2.6],[72,60,3],[36,54,2],[66,53,2.2],[22,66,2]]) P.push(E(x,y+b,20,r,r*.9,2.6,'e'), E(x,y+b,22.4,r*.44,r*.4,1,'k'));
    // the pier: planks, posts, a string of lamps and a striped parasol
    P.push(F([H(26,45),H(76,43),H(80,50),H(23,52)],10,'x',{bev:1.6,tilt:[0,-.3],tag:'plank'}), F([H(23,52),H(80,50),H(80,54),H(23,56)],10,'x',{bev:1.2}), ...[[28,54,33],[74,52,29],[50,55,36]].map(([x,y0,y1],i)=>T([H(x,y0),H(x+(i-1)*.8,y1)],2.5,2.3,'x',{z:12-(i===2?6:0)})), T([H(28,35),H(39,41),H(50,38),H(63,40),H(74,31)],.8,.8,'k',{z:14}), ...[[34,40.4,0],[43,41.6,2],[57,40.8,4],[67,38.4,1]].map(([x,y,k])=>E(x,y+b,16,2.1,2.4,2,v(k)>-.3?'g':'q')));
    P.push(T([H(58,46),H(60,24)],1.2,1.2,'e',{z:6}), F([H(39,27),H(45,17.4),H(60,12.4),H(75,17),H(82,26),H(74,24.6),H(67,28),H(60,25),H(53,28.6),H(46,25.4)],8,'r',{bev:5,tag:'sun'}), E(60,12.6+b,12,1.7,1.7,1.7,'y'));
    // its face, low and patient, and two eyes on stalks
    P.push(...both((s,X)=>[ T([H(X(9),64),H(X(12),56),H(X(14)+w*.6,49.6)],3.2,2.8,'a',{z:22}), E(X(14)+w*.6,46.4+b,25,6.4,6.2,5,'e'), T([H(X(18),76),H(X(13),80.4),H(X(12)+v(s)*1.2,86)],2.4,1.2,'d',{z:24}) ]), T([H(35,75),H(42,71.6),H(50,70.6),H(58,71.6),H(65,75)],2.5,2.5,'k',{z:22}), ...[-10,-5,0,5,10].map(d=>F([H(50+d-1.7,69.4+abs(d)*.17),H(50+d+1.7,69.4+abs(d)*.17),H(50+d,73.6+abs(d)*.17)],27,'w',{bev:.9})));
    for(let i=0;i<3;i++){ const q = (f+i/3)%1; P.push(E(40+i*9+v(i)*1.4,77+q*5+b,31,1.7*(1-q)+.6,1.7*(1-q)+.6,1.4,'u')); }
    // the claws. One still holds a parking ticket
    const claw = (s,X,k) => { const x = X(37), y = 34+v(k)*2.4, o = snap*(k?1:.4); P.push(T([[X(28),66+b],[X(43),62],[X(41),47+v(k)*2]],5.4,4.6,'a',{z:18,tag:'shell'}), E(x,y+4,22,9.4,10.6,10,'a',{tag:'shell'}), F([[X(28.4),y+1],[X(27.6)-s*o*.2,y-13],[X(33),y-24-o*.3],[X(37.4),y-21],[X(33.6),y-12],[X(37),y-1]],24,'a',{bev:4.4,tilt:[-.1*s,-.1],tag:'shell'}), F([[X(37),y-1],[X(39.6)+s*o*.5,y-11],[X(44)+s*o*1.2,y-19],[X(47.6)+s*o*.8,y-10],[X(46.6),y+2]],23,'a',{bev:4,tilt:[.1*s,-.1],tag:'shell'}), ...[[33.6,-8],[34,-13],[35.4,-17]].map(([q,r])=>E(X(q),y+r,28,1.4,1.4,1.4,'e')), ...[[38,4,2.4],[33,7,1.8],[42,9,1.8]].map(([q,r,z])=>E(X(q),y+r,30,z,z*.9,2.4,'d'))); };
    both((s,X)=>{ claw(s,X,s<0?0:2.2); return []; }); P.push(F([[8.6,13+v(0)*2.4],[18,10.6+v(0)*2.4],[20,21+v(0)*2.4],[10.6,23.4+v(0)*2.4]],31,'w',{bev:.8,tag:'ticket'}));
    for(let i=0;i<8;i++) P.push(E(6+i*12.6+v(i*2)*1.4,94.4+v(i*2+1)*.7,30,7.4,2.8,4,i%2?'s':'u'));
    const T0 = 13+v(0)*2.4;
    return { parts:P, glow:{ g:.8, u:.5 }, decals:[ { on:'shell', m:'d', test:(x,y)=>hyp(((x+y*.5+90)%11)-5,(y%9)-4)<1.3 }, { on:'under', m:'o', test:(x,y)=>(y-b+abs(x-50)*.24)%5<1.1 }, { on:'plank', m:'k', test:(x)=>(x+90)%7.4<.9 }, { on:'sun', m:'w', test:(x,y)=>(Math.atan2(x-60,40-(y-b))*5.4+9)%2<1 }, { on:'ticket', m:'r', test:(x,y)=>y>T0-.4&&y<T0+1.8&&x>10&&x<18 }, { on:'ticket', m:'k', test:(x,y)=>(y-T0)>3&&(y-T0+90)%2.6<.8&&x>11.6&&x<18 } ],
      eyes:[-1,1].map(s=>({ x:50+s*14+w*.6, y:46.6+b, col:{ k:[24,14,16], w:[255,255,255], c:[250,200,70] }, px:['.kkk.','kwkkk','kkkkk','.kck.'], lid:['.....','ccccc','kkkkk','.....'] })), mats:P=>({ d:[P.a[0]-8,P.a[1],P.a[2]*.66], o:[P.c[0]-6,P.c[1],P.c[2]*.8], e:[40,40,82], g:[42,98,72], q:[36,50,40], r:[202,56,46], s:[190,50,60], u:[186,60,84] }) };
  }
  function lure(f){
    // Out in the fog hangs one small, friendly light. Everything behind it is teeth.
    const w = sin(f*TAU), b = w*1.2-1, P = [], H = (x,y)=>[x,y+b], v = k => sin(f*TAU+k), jaw = .5+.5*sin(f*TAU-1), j = jaw*2.4;
    P.push(...both((s,X)=>[ F([H(X(30),50),H(X(47),38+v(s)*3),H(X(45),48+v(s)*2),H(X(49),56+v(s)*3),H(X(43),62+v(s)*2),H(X(44),72+v(s)*2),H(X(30),68)],-8,'c',{bev:3,tag:'fin'}) ]), F([H(34,24),H(40,10+w),H(46,18),H(51,8+w),H(56,17),H(62,11+w),H(67,25)],-9,'c',{bev:3,tag:'fin'}));
    P.push(E(50,53+b,0,37,33,26,'a',{tag:'skin'}), E(50,34+b,10,27,14,16,'a',{tag:'skin'}));
    // the mouth: an underbite like a castle gate, and a glow far down the throat
    P.push(E(50,63+b,24,30,17+j*.5,4,'k'), E(50,66+b,27,17,9,2,'t'), E(50,67.6+b,28.4,8,4.6+jaw,1.4,'q'), T([H(18,58),H(28,48.6),H(50,45),H(72,48.6),H(82,58)],4.4,4.4,'a',{z:27,tag:'skin'}));
    P.push(T([H(17,60),H(20,77+j),H(34,87+j),H(50,89.6+j),H(66,87+j),H(80,77+j),H(83,60)],6.4,6.4,'a',{z:26,tag:'skin'}));
    for(const [x,y,L,l] of [[25,53,11,-1],[33,49.6,15,0],[41.6,48,10,0],[50,47.4,13,0],[58.6,48,9,0],[67,49.6,16,0],[75,53,11,1]]) P.push(F([H(x-2.5,y),H(x+2.5,y),H(x+l,y+L)],35,'e',{bev:1.8}));
    for(const [x,y,L,l] of [[21.6,75,15,1],[29,82,19,0],[37.6,85,12,0],[46,86.4,16,0],[54.4,86.4,11,0],[62.6,85,17,0],[71,82,13,0],[78.6,75,16,-1]]) P.push(F([[x-2.7,y+b+j],[x+2.7,y+b+j],[x+l,y+b+j-L]],37,'e',{bev:1.8}));
    P.push(...both((s,X)=>[ E(X(19),36+b,20,7.4,6.6,7,'d'), E(X(19),36+b,25,5,4.6,3,'k'), T([H(X(27),29.6),H(X(19),28.6),H(X(11),33)],2.4,1.8,'a',{z:29}), ...[[30,43,2],[34,50,1.6],[8,38,1.6],[36,62,1.6]].map(([x,y,r])=>E(X(x),y+b,24,r,r,2,'d')) ]));
    // the light, on its rod: shaped like a little lantern with a kind face
    const lx = 71+v(.6)*3, ly = 21+v(1.4)*2+b; P.push(T([H(50,25),H(50,13),H(59,4.4),[lx-3,4+b],[lx,ly-9]],2.6,1.1,'a',{z:33}), E(lx,ly,34,8.6,8.6,7,'l'), E(lx,ly,38,6.2,6.6,5,'g'), T([[lx-3,ly-9],[lx+3,ly-9]],1.6,1.6,'y',{z:41}), T([[lx-3,ly+8.4],[lx+3,ly+8.4]],1.4,1.4,'y',{z:41}), T([[lx-2.6,ly+2.4],[lx,ly+4],[lx+2.6,ly+2.4]],.8,.8,'n',{z:44}), ...[-2.7,2.7].map(d=>E(lx+d,ly-1,44,1,1.4,1,'n')));
    for(const [x,y,r] of [[33,30,1.4],[41,26,1.2],[62,30,1.3],[24,57,1.3],[77,46,1.3],[36,38,1],[66,40,1]]) P.push(E(x,y+b,27,r,r,1.4,v(x)>0?'q':'d'));
    for(let i=0;i<9;i++) P.push(E(9+i*10.3+v(i*1.7)*2.2,93.2+v(i)*1.2,42,9,3.8,3,i%2?'s':'u'));
    return { parts:P, glow:{ g:.93, l:.6+.1*w, q:.7, u:.5, s:.42 }, decals:[ { on:'skin', m:'d', test:(x,y)=>hyp(((x+y*.6+90)%12)-6,(y%10)-5)<1.5 }, { on:'fin', m:'a', test:(x,y)=>abs(((Math.atan2(y-b-55,x-50)*14)%4+4)%4-2)<.6 } ],
      eyes:[-1,1].map(s=>({ x:50+s*19, y:36.4+b, col:{ c:[150,250,230], l:[240,255,250] }, px:['.cc.','clcc','cccc','.cc.'], lid:['....','....','cccc','....'] })), mats:P=>({ d:[P.a[0]+14,P.a[1],P.a[2]*.62], e:[48,36,82], t:[340,42,24], q:[168,70,56], l:[44,90,66], g:[48,100,82], n:[24,60,30], s:[206,24,62], u:[200,28,76] }) };
  }
  function worm(f){
    // The desert's drain. The sand slides towards it, and so does your afternoon.
    const w = sin(f*TAU), P = [], v = k => sin(f*TAU+k), b = w*1.2, open = 1+.09*sin(f*TAU-.7), cx = 50+v(.5)*1.4, cy = 35+b;
    P.push(T([[60,73],[61,68],[57,60],[51,50+b]],0,0,'a',{z:-4,tag:'hide',r:t=>23-t*1.4}));
    for(let i=0;i<4;i++){ const y = 90-i*10.4, x = 61-i*i*.55, r = 24-i*.7; P.push(T([[x-r,y-5],[x-r*.6,y+.6],[x,y+2.8],[x+r*.6,y+.6],[x+r,y-5]],3,3,'d',{z:17-i*.5})); for(const s of [-1,1]) P.push(tuft(x+s*r*.94,y-3,s*7,-3,2.6,'e',14-i*.5)); }
    // four jaws around a throat with a small sunset in it
    const petal = (a,k) => { const c = cos(rad(a)), d = sin(rad(a)), R = 32*open+v(k)*1.4, q = (u,t)=>[cx+c*u-d*t,cy+d*u*.94+c*t]; P.push(F([q(10,-15),q(R*.66,-17.4),q(R*.94,-8),q(R*1.06,0),q(R*.94,8),q(R*.66,17.4),q(10,15)],16,'a',{bev:5,tilt:[c*.24,d*.24],tag:'hide'}), F([q(8,-10.6),q(R*.62,-12.4),q(R*.88,0),q(R*.62,12.4),q(8,10.6)],20,'t',{bev:4,tilt:[-c*.3,-d*.3],tag:'gum'})); for(const [u,t] of [[.93,-5],[.93,5],[.66,-13.6],[.66,13.6],[1.02,0]]) P.push(F([q(R*u-1,t-2.4),q(R*u-1,t+2.4),q(R*u-9.6,t*.72)],26,'e',{bev:1.4})); };
    [-90,0,180,90].forEach((a,i)=>petal(a+(a===90?0:0),i*.7)); P.push(E(cx,cy,25,14.6*open,13.6*open,3,'k'), E(cx,cy+1,27.4,9.6,8.8,1.6,'q'), E(cx,cy+1.6,28.6,5.8,5,1.2,'g'));
    for(let i=0;i<14;i++){ const a = i/14*TAU+f*TAU/14, c = cos(a), d = sin(a), r = 14.8*open; P.push(F([[cx+c*r-d*2.2,cy+d*r*.94+c*2.2],[cx+c*r+d*2.2,cy+d*r*.94-c*2.2],[cx+c*(r-6.4),cy+d*(r-6.4)*.94]],30,'e',{bev:1})); }
    // sand pouring in from both sides, and what it already took
    for(const [x,y,rx,ry,z] of [[50,91,47,7,20],[19,89,18,8,16],[84,89,14,8,16],[34,92.4,20,5,28],[72,93,21,4.6,28]]) P.push(E(x,y,z,rx*.94,ry,12,'s',{tag:'sand'}));
    P.push(F([[13,79],[25,76],[28,87],[16,90]],26,'x',{bev:1.6}), F([[14.6,80.6],[24,78.2],[24.8,81.2],[15.4,83.6]],28,'w',{bev:.6}), T([[80,90],[84,76],[82,73]],1.4,1.4,'x',{z:28}), F([[84,75],[94,77+w],[92,82+w],[83,81]],27,'r',{bev:1}));
    for(let i=0;i<10;i++){ const q = (f+i*.31)%1, s = i%2?1:-1; P.push(E(50+s*(44-q*20),86-sin(q*3)*7+i*.4,31,1.1,1,1,'s')); }
    return { parts:P, glow:{ g:.95, q:.6+.12*w }, decals:[ { on:'hide', m:'h', test:(x,y)=>hyp(((x+y*.4+90)%9)-4,((y+90)%7.4)-3.4)<1.1 }, { on:'gum', m:'u', test:(x,y)=>(hyp(x-cx,y-cy)-f*6+60)%6<1.3 }, { on:'sand', m:'z', test:(x,y)=>((y+sin(x*.16+f*TAU)*1.6+90)%4.4)<.9 } ],
      eyes:[], mats:P=>({ d:[P.a[0]-8,P.a[1],P.a[2]*.7], h:[P.a[0]-6,P.a[1],P.a[2]*.8], e:[42,40,84], t:[356,48,44], u:[350,50,34], q:[22,88,50], g:[44,98,72], s:P.c, z:[P.c[0]-6,P.c[1],P.c[2]*.82], r:[4,60,46] }) };
  }
  function bones(f){
    // You beat it once. It put itself back together, and now it spins.
    const w = sin(f*TAU), P = [], v = k => sin(f*TAU+k), b = w*1.1, H = (x,y)=>[x,y+b], turn = f*TAU;
    // the top it stands on: three rings and a point, with knuckles flying round
    for(const [y,r,h,m] of [[76,24,3.4,'c2'],[79,26,4,'x'],[84,20,4.6,'c2'],[88.4,12,3.6,'x']]) P.push(E(50,y,8-(y-78)*.3,r,h,r*.6,m,{tag:'disc'})); F0([[44,90],[56,90],[50.4,96]],8,'y',{bev:2}); P.push(E(50,74,8,7,3.4,6,'y'));
    function F0(...a){ P.push(F(...a)); }
    for(let k=0;k<5;k++){ const a = turn/5+k*TAU/5, c = cos(a), d = sin(a); P.push(E(50+c*34,77+d*4,d>0?26:-10,3,2.2,2,'e')); }
    // spine, three pairs of ribs with air between them, collarbone
    P.push(T([[50,74],[50,60],H(50,42)],3.4,3.4,'d',{z:4})); for(let i=0;i<3;i++){ const y = 50+i*7.6+b*.6, r = [21,19,14][i]; P.push(...both((s,X)=>[ T([[X(1),y],[X(r*.8),y-2.6],[X(r),y+2.4],[X(r*.62),y+6]],2,1.5,'e',{z:10-i}) ])); }
    P.push(T([H(26,45),H(38,42.4),H(50,44.4),H(62,42.4),H(74,45)],2.6,2.6,'a',{z:14}), E(50,58+b*.5,-1,5,5,4,'g'));
    // arms thrown wide, three long fingers each
    P.push(...both((s,X)=>{ const l = v(s>0?1.2:0)*2.4; return [ E(X(25),45+b,12,5,5,5,'a'), T([[X(26),46+b],[X(38),58+l*.4]],2.4,2,'a',{z:11}), E(X(38.6),58.6+l*.4,13,3.2,3.2,3,'e'), T([[X(39),58+l*.4],[X(42),46+l]],2,1.8,'a',{z:12}), E(X(42),43+l,14,4.4,3.8,3.4,'a'), ...[-5,0,5].map((d,i)=>T([[X(42+d*.6),41+l],[X(42+d*1.2),35+l],[X(42+d*1.1),29+l]],1.5,.7,'e',{z:16+i})) ]; }));
    // the skull: ram's horns and a long jaw
    P.push(...both((s,X)=>[ T([H(X(9),18),H(X(20),8),H(X(32),11),H(X(35),22),H(X(27),28),H(X(22),22)],0,0,t=>(t*9%1)<.3?'n':'h',{z:8,r:t=>5.8-t*4.4}) ]));
    P.push(E(50,20+b,17,14,11.4,13,'a',{tag:'skull'}), F([H(42,24),H(58,24),H(56,36),H(53,43),H(47,43),H(44,36)],25,'a',{bev:4,tag:'skull'}), ...both((s,X)=>[ E(X(8.4),22.6+b,32,5.2,5,2,'k'), T([H(X(14.6),17),H(X(8),16.4),H(X(2.6),20.6)],2,1.5,'a',{z:34}), F([H(X(.8),32),H(X(3.2),37),H(X(.8),37.6)],36,'k',{bev:.6}) ]));
    const j = max(0,v(2))*2.4; P.push(F([H(43,43+j),H(57,43+j),H(54,50+j),H(46,50+j)],22,'d',{bev:3}), ...[-4.5,-1.5,1.5,4.5].map(d=>F([H(50+d-1.4,41.4),H(50+d+1.4,41.4),H(50+d,45.6)],38,'w',{bev:.7})), T([H(57,11),H(60,17),H(57,20)],.8,.8,'k',{z:33}));
    for(const [x,y,rx,ry] of [[50,94.6,42,1.6],[22,94,14,2],[79,94,14,2]]) P.push(E(x,y,-12,rx,ry,8,'s',{tag:'sand'}));
    return { parts:P, glow:{ g:.62+.2*w }, decals:[ { on:'sand', m:'z', test:(x,y)=>((y+sin(x*.2-turn)*1.4+90)%4.2)<.9 }, { on:'disc', m:'n', test:(x)=>(x+turn*2.6+90)%13<2 } ],
      eyes:[-1,1].map(s=>({ x:50+s*8.4, y:23+b, col:{ c:[90,240,170], l:[232,255,240] }, px:['.cc.','cllc','.cc.'], lid:['....','cccc','....'] })), mats:P=>({ d:[P.a[0]-6,P.a[1],P.a[2]*.6], e:[P.a[0]+4,P.a[1],91], h:[28,22,40], n:[24,24,26], g:[158,80,54], c2:[40,60,60], s:P.c, z:[P.c[0]-6,P.c[1],P.c[2]*.82] }) };
  }
  function hours(f){
    // He has all the time in the world. Some of it used to be yours.
    const w = sin(f*TAU), P = [], v = k => sin(f*TAU+k), b = w*1.2, H = (x,y)=>[x,y+b], turn = f*TAU;
    P.push(E(50,27+b,-16,27,26,3,'y',{tag:'dial'}), E(50,27+b,-14,20.6,19.8,2.4,'n',{tag:'face'})); for(let i=0;i<12;i++){ const a = i*TAU/12-TAU/4, l = i%3?0:3; P.push(T([[50+cos(a)*24,27+b+sin(a)*23],[50+cos(a)*(28+l),27+b+sin(a)*(27+l*.8)]],i%3?1.5:2.4,i%3?1:1.2,'y',{z:-10})); }
    // robe, and an hourglass where his middle should be
    P.push(F([H(30,47),H(70,47),[82,70],[86,95],[14,95],[18,70]],-4,'a',{bev:9,tag:'robe'})); for(let i=0;i<9;i++) P.push(tuft(17+i*8.2,87,v(i*1.2)*2.4,9+(i%2)*2,5,'a',-3+(i%2)*2,{tag:'robe'}));
    P.push(E(50,62+b*.5,6,14,10.6,10,'u'), E(50,83,6,14,10.4,10,'u'), T([[50,70],[50,76]],3.6,3.6,'u',{z:12}), F([[33,49.6+b*.5],[67,49.6+b*.5],[65,55+b*.5],[35,55+b*.5]],20,'y',{bev:2}), F([[35,91],[65,91],[68,96],[32,96]],20,'y',{bev:2}), ...both((s,X)=>[ T([[X(15.4),54],[X(14.4),73],[X(15.4),92]],1.9,1.9,'y',{z:20}), E(X(14.4),73,24,2.8,2.8,2,'r') ]));
    const lv = 62+f*3; P.push(F([[38.6,lv+b*.5],[61.4,lv+b*.5],[57,70],[50,73.6],[43,70]],17,'s',{bev:2}), T([[50,72],[50,88]],.9,.9,'s',{z:18}), F([[38.4,91],[42,86.6],[50,81+f*-1.6+1],[58,86.6],[61.6,91]],17,'s',{bev:3}), T([[41,57],[39.6,62]],1,.8,'w',{z:19}), T([[40.6,80],[39,85]],1,.8,'w',{z:19}));
    // arms held out, time running through his fingers
    P.push(...both((s,X)=>{ const l = v(s>0?1.6:0)*1.6; return [ E(X(23),51+b,4,12,8.6,10,'a',{tag:'robe'}), T([[X(24),52+b],[X(36),58+l*.5],[X(41),51+l]],0,0,'a',{z:12,tag:'robe',r:t=>6+t*2.4}), T([[X(35),47+l],[X(40),54+l],[X(47),54+l]],1.7,1.7,'y',{z:19}), E(X(41),45+l,18,5.4,4,4,'c'), ...[-4.6,-1.6,1.4,4.2].map(d=>T([[X(41+d*.8),45+l],[X(41+d*1.3),41+l],[X(41+d*1.1),38.4+l]],1.5,1,'c',{z:21})), ...[-3.4,0,3.2].map((d,i)=>T([[X(41+d),48+l],[X(41+d*1.1),64],[X(41+d*1.2),92]],1.1,.8,'s',{z:22+i})), E(X(41),95,20,8.6,3.4,5,'s',{tag:'sand'}), ...[0,1,2].map(i=>{ const q = (f+i/3+(s>0?.2:0))%1; return E(X(38+i*3),52+q*38,24,1.3,1.6,1,'s'); }) ]; }));
    // an old, patient face
    P.push(F([H(50,2),H(62,8),H(68,22),H(66,42),H(56,50),H(44,50),H(34,42),H(32,22),H(38,8)],2,'a',{bev:8,tag:'robe'}), E(50,28+b,12,12.6,14,11,'c'));
    for(let i=0;i<9;i++){ const q = i-4; P.push(T([H(50+q*2.7,36+abs(q)*.2),[50+q*3+v(i*.6),48+b],[50+q*2+v(i*.6+1)*2,62-abs(q)*2.8+b]],3,.7,i%2?'e':'h',{z:24-abs(q)*.5})); }
    P.push(...both((s,X)=>[ T([H(X(1),35),H(X(6),34.6),H(X(12),38+w)],2.4,.7,'e',{z:32}), T([H(X(12),21.6),H(X(7),20.8),H(X(2.4),23.6)],2.4,1.6,'e',{z:26}), E(X(6),26+b,21.6,4.2,3,2,'k') ]), E(50,31+b,22,2.4,4.6,4,'c'), T([H(36.6,18),H(43,12.4),H(50,10.6),H(57,12.4),H(63.4,18)],2.4,2.4,'y',{z:22}), F([H(50,4),H(53,10),H(50,14.6),H(47,10)],25,'r',{bev:1.6}));
    P.push(T([[50,27+b],[50+cos(turn-1.57)*18.6,27+b+sin(turn-1.57)*17.8]],1.3,.6,'r',{z:-9}));
    return { parts:P, glow:{ s:.62, r:.5 }, decals:[ { on:'robe', m:'d', test:(x,y)=>abs(((x-50)*(1-(y-60)*.004)+60)%8.4-4)<.6&&y>54 }, { on:'robe', m:'y', test:(x,y)=>y>89&&y<91.4 }, { on:'dial', m:'o', test:(x,y)=>abs(hyp(x-50,(y-b-27)*1.04)-22)<.9 }, { on:'sand', m:'z', test:(x,y)=>(y+90)%3<.8 } ],
      eyes:[-1,1].map(s=>({ x:50+s*6, y:26.4+b, col:{ c:[255,204,80], l:[255,248,200] }, px:['ccc','clc'], lid:['...','ccc'] })), mats:P=>({ d:[P.a[0]-6,P.a[1],P.a[2]*.62], o:[30,60,34], n:[P.a[0],P.a[1],16], e:[44,14,90], h:[40,12,76], u:[186,30,40], s:[42,84,62], z:[36,70,50], r:[4,72,50] }) };
  }
  const of = (f,ms,lift,fit) => ({ f, ms, lift, fit, n:64 });
  return { boss_ape:of(ape,3000,2,1.06), boss_crab:of(crab,3400,3,1.08), boss_lure:of(lure,4200,5,1.08), boss_worm:of(worm,3600,3,1.04), boss_bones:of(bones,2600,5,1.12), boss_hours:of(hours,4400,3,1.08) };
})());
