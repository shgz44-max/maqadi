// Checkout: the cart rolls to the cashier, who scans the tower one piece at a time, faster and faster.
let till=null;
const ARM_R=HANDS.find(h=>h.id=='cashier'),ARM_L={...ARM_R,watch:null,wrist:null,arm:null},DESK=-40,SCAN=100,BAG=242,PER=8;
const ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,curve=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t);
function finish(){if(!on||paused)return;if(!score){note('رصّ غرض أول!');return}
on=false;paused=true;hook=null;bump=null;hush();$('note').style.opacity=0;try{localStorage.removeItem('maqadiSave')}catch{}B=B.filter(b=>b.isStatic);
const s=[...B].sort((a,b)=>b.position.y-a.position.y),order=[];let lo=0,hi=s.length-1;
// a tower taller than the screen is fed from below, the last stretch is taken off the top
while(lo<=hi)order.push(s[hi].position.y-s[lo].position.y<-560?s[lo++]:s[hi--]);
till={order,left:new Set(order),n:0,next:0,sum:0,seen:0,fly:[],t:0,wait:.7,sink:0,z:Z,cam:camY,d0:dist,bags:[],lines:[],hush:0,mouth:0,fill:0,hop:0,flash:0,last:null,over:0,A:[-20,-70],B:[150,-80],pa:[],pb:[],pop:[]};
document.body.classList.add('till');$('skip').focus({preventScroll:true})}
const pace=i=>Math.max(Math.max(.014,Math.min(.3,5/till.order.length)),.95*Math.pow(.88,i));
function ring(){const q=till,f=q.fly.find(f=>!f.rung&&f.p>=.6);if(!f)return false;f.rung=true;q.sum+=f.b.k.p;q.seen++;q.last=f.b.k;q.flash=1;return f}
function tillStep(dt){const q=till;q.t+=dt;clock+=dt;const u=Math.min(1,q.t/2.4);dist=q.d0+1000*(1-(1-u)**2);if(u<1)return;
if((q.hush-=dt)<=0&&!talking&&q.lines.length){say('cashier_'+q.lines.shift());q.hush=.25}q.mouth+=(loud()-q.mouth)*Math.min(1,dt*22);
const big=q.order.length>=30;if(big&&!q.fast&&pace(q.next)<.2){q.fast=true;q.lines=[];say('cashier_fast');q.hush=.25}
if(!q.met){q.met=true;q.lines.push('hello');if(q.order.length>=20)q.lines.push('many');snd(880,.12);setTimeout(()=>snd(1175,.2),130)}
q.flash*=Math.exp(-dt*9);q.hop*=Math.exp(-dt*10);
if(q.next<q.order.length&&(q.wait-=dt)<=0)while(q.wait<=0&&q.next<q.order.length){const b=q.order[q.next],v=pace(q.next++);q.fly.push({b,p:0,d:Math.max(.26,v),x:b.position.x,y:b.position.y+q.sink});q.wait+=v}
let beep=null;for(const f of q.fly){f.p+=dt/f.d;if(!f.up&&f.p>=.3){f.up=true;f.y=f.b.position.y+q.sink;q.left.delete(f.b);if(f.d>.3)snd(300,.12,520,'sine',.07)}
if(!f.rung&&f.p>=.6)beep=ring()||beep;if(f.p>=1){q.hop=1;if(++q.fill>=PER){q.fill=0;q.bags.push({x:BAG})}}}
if(beep&&clock-(q.beep||0)>.055){q.beep=clock;snd(1480,.07,1480,'square',.045);if(beep.d>.3)q.pop.push({x:BAG,y:-180,l:.9,t:'+'+sar(beep.b.k.p)})}
q.fly=q.fly.filter(f=>f.p<1);let low=-1e9;for(const b of q.left)low=Math.max(low,b.position.y+b.k.h/2);if(q.left.size)q.sink+=(Math.max(0,-low)-q.sink)*Math.min(1,dt*16);
for(const b of q.bags)b.x+=dt*Math.max(260,PER/pace(q.next)*22);q.bags=q.bags.filter(b=>b.x<W/Z+400);q.pop=q.pop.filter(p=>(p.y-=60*dt,(p.l-=dt)>0));
if(q.next==q.order.length&&!q.fly.length){if(!q.over){if(big)q.lines.push('tired');q.lines.push('thanks');q.hush=.45;snd(1047,.12);setTimeout(()=>snd(1319,.12),110);setTimeout(()=>snd(1568,.35),220);for(let i=0;i<4;i++)puff(-20+i*90,-330,22,['#ffd21f','#c8202f','#0f8a5f','#ff8fb8','#fff'],260,120)}
q.over+=dt;P=P.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.a+=p.s*dt;return(p.l-=dt)>0});if((q.over>2.1&&!q.lines.length&&!talking&&q.hush<-.3||q.over>9)&&!q.done)tillEnd()}}
function tillEnd(){if(!till||till.done)return;hush();const q=till;q.done=true;q.t=9;dist=q.d0+1000;q.seen=q.order.length;q.sum=bill;q.left.clear();q.fly=[];q.bags=[];q.over=q.over||.01;document.body.classList.remove('till');openPage('lose')}
// one straight arm: the hand's own long sleeve, cut off at the shoulder
function tillArm(s,sx,sy,x,y,wd,grip,flip){const k=.74,l=Math.hypot(x-sx,y-sy)/k;g.save();g.translate(x,y);g.rotate(Math.atan2(y-sy,x-sx)-PI/2);g.scale(flip?-k:k,k);g.beginPath();g.roundRect(-58,-l-14,160,l+110,[52,52,0,0]);g.clip();paintHand(s,wd,grip);g.restore()}
function desk(){const q=till;g.fillStyle='#3b1d1a30';g.beginPath();g.ellipse(155,FLOOR+4,205,9,0,0,PI*2);g.fill();
rr(-24,DESK+10,364,FLOOR-DESK-10,6,lin(0,DESK,0,FLOOR,0,'#e2b981',1,'#a86f3c'));g.strokeStyle='#7a4a1c40';g.lineWidth=1.2;for(let y=DESK+30;y<FLOOR-14;y+=11){g.beginPath();g.moveTo(-22,y);g.bezierCurveTo(90,y+5,210,y-5,338,y+2);g.stroke()}
rr(-24,DESK+22,364,14,0,'#c8202f');rr(-24,FLOOR-14,364,14,[0,0,6,6],'#4a2d22');rr(94,DESK+58,130,60,10,'#fffaf0');txt('كاشير 1',159,DESK+89,32,'#c8202f');rr(-34,DESK-2,384,15,5,lin(0,DESK-2,0,DESK+13,...STEEL));
rr(SCAN-48,DESK-5,96,9,3,'#14181e');rr(SCAN-38,DESK-4,76,3,1.5,q.flash>.1?'#ff5a4a':'#8a1420')}
function screen(){const q=till,x=140;rr(x-7,-420,14,80,3,lin(x-7,0,x+7,0,...STEEL));g.fillStyle='#3b1d1a28';g.beginPath();g.roundRect(x-158,-462,324,126,14);g.fill();rr(x-162,-470,324,126,14,lin(0,-470,0,-344,0,'#4a525e',1,'#20262e'));rr(x-152,-460,304,106,8,'#071a10');
const now=q.over?'شكرًا لك!':q.last?`${NAMES[ITEMS.indexOf(q.last)]}: ${sar(q.last.p)}`:'أهلًا وسهلًا';txt(now,x,-437,26,q.over?'#ffd21f':'#8dffc0',290);txt(sar(q.sum),x,-399,42,'#4dff9a',290);txt(`${q.seen} من ${q.order.length}`,x,-367,17,'#8dffc0')}
function bagBack(x){poly('#8f5c2a',x-50,DESK-96,x+50,DESK-96,x+46,DESK-70,x-46,DESK-70)}
function bagFront(x,fill,hop){g.save();g.translate(x,DESK);g.scale(1+hop*.05,1-hop*.06);poly(lin(-54,0,54,0,0,'#b87f45',.18,'#dcab70',.7,'#cf9a5c',1,'#9a6632'),-50,-88,50,-88,54,0,-54,0);poly('#7a4a1c30',-50,-88,-36,-88,-42,0,-54,0);g.strokeStyle='#8f5c2a';g.lineWidth=1.2;g.beginPath();for(let i=0;i<=20;i++)g.lineTo(-50+i*5,-88+(i%2?4:0));g.stroke();dot(0,-42,25,'#c8202f');txt('مقاضي',0,-41,16,'#fff');g.restore()}
function drawTill(dt){if(!till.done)tillStep(dt);const q=till,gy=H*.76,z0=Z,c0=camY,u=Math.min(1,q.t/2.4),e=ease(u),zz=z0*.655;Z=q.t>=2.4?zz:mix(z0,zz,e);camY=mix(q.cam,FLOOR-H*.115/zz,e);
try{const cx=mix(0,-172-(FX-82)*.5,e),dx=1000*(1-u)**2+(u<1?60*(1-u):0),slow=pace(Math.max(0,q.next-1)),rush=q.next&&!q.over?1-Math.min(1,Math.max(0,(slow-.06)/.45)):0;drawWorld(gy);g.save();g.translate(W/2+(calm||!shop.shake?0:R(rush,-rush)*1.5),gy);g.scale(Z,Z);g.translate(0,-camY);ground(gy,gy+(FLOOR-14-camY)*Z,W/2/Z+20);
const f=q.fly.at(-1),S0=[34,-160],S1=[166,-160];
// where each flying piece is, and the hands that carry it
for(const k of q.fly){const h=k.b.k.h/2,sy=DESK-8-h,p=k.p;if(p<.3){k.X=cx+k.b.position.x;k.Y=k.b.position.y+q.sink;k.s=1}else if(p<.6){const t=ease((p-.3)/.3);k.X=curve(cx+k.x,(cx+k.x+SCAN)/2,SCAN,t);k.Y=curve(k.y,Math.min(k.y,sy)-110,sy,t);k.s=1}else{const t=ease(Math.min(1,(p-.6)/.4));k.X=curve(SCAN,(SCAN+BAG)/2+20,BAG,t);k.Y=curve(sy,DESK-250,DESK-50,t);k.s=1-.35*t}}
let a=[-30+(q.met?0:0),DESK-26],b=[170,DESK-26],wa=60,wb=60,ga=0,gb=0;
if(q.over||!q.met||!q.next){const w=calm?0:Math.sin(clock*9)*16;b=[226+w,-262];if(q.over)a=[-22-w,-262]}
if(f){if(f.p<.3){const t=ease(f.p/.3);a=[mix(q.A[0],f.X,t),mix(q.A[1],f.Y-f.b.k.h/2,t)];ga=t}else if(f.p<.6){a=[f.X,f.Y-f.b.k.h/2];wa=f.b.k.w;ga=1}else if(f.p<.92){b=[f.X,Math.min(DESK-104,f.Y-f.b.k.h/2)];wb=f.b.k.w;gb=1}}
const gl=1-Math.exp(-dt*(f?60:9));for(const[h,t]of[[q.A,a],[q.B,b]]){h[0]+=(t[0]-h[0])*gl;h[1]+=(t[1]-h[1])*gl}q.pa.unshift([...q.A]);q.pb.unshift([...q.B]);q.pa.length=q.pb.length=Math.min(5,q.pa.length);
g.save();g.translate(dx,0);cashier(100,q.over||!q.next?0:f&&f.p<.45?-1:f&&f.p>.7?1:0,rush,q.over>0,q.mouth);desk();screen();
g.restore();
CH=shine();g.save();g.translate(cx,0);cartNow.back();cartNow.wheel(RX,FLOOR);cartNow.wheel(FX,FLOOR);const vis=[...q.left].filter(b=>{const y=b.position.y+q.sink-camY;return y<330/.65&&y>-900});for(const b of vis)shadow(b.k,b.position.x,b.position.y+q.sink,b.angle);for(const b of vis)item(b.k,b.position.x,b.position.y+q.sink,b.angle);cartNow.front();g.restore();
g.save();g.translate(dx,0);for(const o of q.bags){bagBack(o.x);bagFront(o.x,PER,0)}bagBack(BAG);g.restore();
const go=k=>{g.save();g.translate(k.X,k.Y);g.scale(k.s,k.s);item(k.b.k,0,0,k.b.angle*Math.max(0,1-k.p*1.6));g.restore()};for(const k of q.fly)if(k.up&&k.p>=.6)go(k);
g.save();g.translate(dx,0);bagFront(BAG,q.fill,q.hop);if(q.flash>.05){g.globalAlpha=q.flash;poly(lin(0,DESK-110,0,DESK,0,'#ff2a2a00',1,'#ff2a2a90'),SCAN-34,DESK-4,SCAN+34,DESK-4,SCAN+62,DESK-110,SCAN-62,DESK-110);g.fillStyle='#ff2a2a';g.fillRect(SCAN-60,DESK-34,120,2.5);g.globalAlpha=1}g.restore();
for(const k of q.fly)if(k.up&&k.p<.6)go(k);
g.save();g.translate(dx,0);if(rush>.8&&!calm){g.globalAlpha=.3;for(const i of[2,4]){if(q.pa[i])tillArm(ARM_L,...S0,...q.pa[i],wa,ga,true);if(q.pb[i])tillArm(ARM_R,...S1,...q.pb[i],wb,gb)}g.globalAlpha=1}
tillArm(ARM_L,...S0,...q.A,wa,ga,true);tillArm(ARM_R,...S1,...q.B,wb,gb);g.restore();
for(const p of q.pop){g.globalAlpha=Math.min(1,p.l*2);g.font='30px '+FONT;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#fff';g.strokeText(p.t,p.x,p.y);txt(p.t,p.x,p.y,30,'#0b6e4b')}g.globalAlpha=1;
for(const p of P){g.save();g.globalAlpha=Math.min(1,p.l*2);g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r/2,-p.r/2,p.r,p.r*.7);g.restore()}g.restore()}finally{Z=z0;camY=c0}}
