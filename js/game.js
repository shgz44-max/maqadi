// The game itself: physics, scoring, bumps and drawing the scene.
const LIMIT=20;
let best=0;try{best=+localStorage.maqadiBest||0}catch{}
let eng,B=[],P=[],F=[],on=false,score=0,bill=0,prepaid=0,lost=0,ending=0,zone=0,paused=false,hand={y:-205,off:200,g:0,h:60},hook=null,wait=0,phase=0,peak=0,topX=0,camY=0,shake=0,noteT=0,dropped=0,clock=0,dist=0,bump=null,bumpT=9,streak=0,last=-1;
let ac;function snd(f,t,to=f,type='triangle',v=.13){if(!ac||!shop.sound||!shop.vol)return;v*=shop.vol/80;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(a).connect(ac.destination);o.start();o.stop(n+t)}
function note(s,t=1.2,w){$('note').firstElementChild.textContent=s;$('note').className=w?'warn':'';$('note').style.opacity=1;noteT=t}
function puff(x,y,n,cols,sp,up=60){for(let i=0;i<n&&P.length<700;i++){const a=R(PI*2),v=R(sp,sp*.2);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,l:R(1,.4),r:R(6,2),a:R(6),s:R(9,-9),c:cols[R(cols.length)|0]})}}
function reset(){till=null;order=null;tips=served=sinceGold=0;live={tape:0,magnet:0,clock:0};nap=0;eng=Engine.create({positionIterations:10,velocityIterations:8});const o={isStatic:true,friction:.9};Composite.add(eng.world,[Bodies.rectangle(0,20,252,40,o),Bodies.rectangle(-122,-22,12,64,o),Bodies.rectangle(122,-22,12,64,o)]);B=[];P=[];F=[];score=bill=prepaid=lost=0;hook=null;wait=.3;phase=R(6);peak=topX=camY=0;bump=null;bumpT=8;dropped=streak=0;last=-1;ending=0;zone=0;hand={y:-205,off:200,g:0,h:60}}
function save(){try{localStorage.maqadiSave=JSON.stringify({v:3,prepaid,lost,o:order,tips,served,nap,b:B.filter(b=>b.isStatic).map(b=>[idx(b.k),Math.round(b.position.x*10)/10,Math.round(b.position.y*10)/10,Math.round(b.angle*1e4)/1e4,b.k.gold?1:0,b.taped?1:0])})}catch{}}
function load(){try{const d=JSON.parse(localStorage.maqadiSave||'null');if(!d||!d.b.length)return;lost=d.v>1?Math.min(LIMIT-1,d.lost|0):0;tips=d.tips|0;served=d.served|0;nap=d.nap|0;order=d.o||null;for(const[i,x,y,a,au,ta]of d.b){const k=kindOf(i,au),b=body(k,x,y);b.taped=!!ta;Body.setAngle(b,a);Body.setStatic(b,true);b.hit=true;b.locked=-9;B.push(b);Composite.add(eng.world,b);score++;bill+=k.p;if(b.bounds.min.y<peak){peak=b.bounds.min.y;topX=Math.max(-90,Math.min(90,x))}}// towers saved before version 3 were paid for piece by piece
prepaid=d.v>2?Math.min(bill,d.prepaid|0):bill;dropped=score;camY=Math.min(0,peak+90);hand.y=peak-185;zone=zoneOf()}catch{reset()}}
// losing: everything breaks loose and tumbles, then the end screen opens
function lose(){on=false;hook=null;ending=1.9;try{localStorage.removeItem('maqadiSave')}catch{}note('خلصت المحاولات!',2,true);say('lose');snd(320,1,45,'sawtooth',.16);if(quake())shake=22;
for(const b of B)if(b.isStatic&&b.position.y<camY+420){Body.setStatic(b,false);Body.setVelocity(b,{x:R(7,-7),y:-R(8,2)});Body.setAngularVelocity(b,R(.12,-.12));puff(b.position.x,b.position.y,8,[b.k.c,'#fff'],260,90)}}
const quake=()=>!calm&&shop.shake;
// a rolling item is a true ball until it settles, then gets a flat top so things can sit on it
const body=(k,x,y,loose)=>{const o={friction:k.f.fr,frictionStatic:k.f.fr*1.7,frictionAir:k.f.air,restitution:k.f.b,density:.002*k.f.m,chamfer:{radius:Math.min(16,k.r||4)}};if(loose&&k.f.roll)delete o.chamfer;const b=loose&&k.f.roll?Bodies.circle(x,y,k.h/2,o):Bodies.rectangle(x,y,k.w,k.h,o);b.k=k;b.still=b.age=0;b.ax=b.ay=b.aa=0;return b};
const GAP=.15; // seconds between letting go and holding the next item
function drop(){if(!on||paused||!hook)return;let y=hook.y;// never start inside an item that is still falling
for(const o of[...B].sort((a,b)=>b.position.y-a.position.y))if(!o.isStatic&&Math.abs(o.position.x-hook.x)<(o.k.w+hook.k.w)/2+4&&o.bounds.min.y<y+hook.k.h/2+2&&o.bounds.max.y>y-hook.k.h/2-2)y=o.bounds.min.y-hook.k.h/2-3;
const b=body(hook.k,hook.x,y,true);Body.setVelocity(b,{x:hook.v*.04,y:0});if(b.k.f.roll)Body.setAngularVelocity(b,hook.v*.004);else Body.setInertia(b,b.inertia*2.2);if(!shop.taught){shop.taught=true;keep()}B.push(b);Composite.add(eng.world,b);hook=null;wait=GAP;if(live.magnet>0&&--pulls<1)live.magnet=Math.min(live.magnet,.9);dropped++;snd(520,.12,260)}
function lock(b){if(b.k.f.roll&&b.circleRadius){Composite.remove(eng.world,b);const n=body(b.k,b.position.x,b.position.y);n.hit=true;B[B.indexOf(b)]=n;Composite.add(eng.world,n);b=n}const q=Math.round(b.angle/(PI/2))*PI/2;if(Math.abs(b.angle-q)<.3)Body.setAngle(b,q);Body.setStatic(b,true);b.locked=clock;score++;bill+=b.k.p;if(score==5&&!shop.coins)note('«إنهاء» يعطيك فلوسك',2.6);if(nap>0&&!--nap)showTools();fillOrder(b.k);if(b.k.gold)puff(b.position.x,b.position.y,50,['#ffd24a','#fffbe0','#e0a020'],320,160);if(score>best){best=score;try{localStorage.maqadiBest=best}catch{}}if(score%10==0){note(`${cnt(score)}، يا وحش!`,2);say('ten');for(const x of[-90,0,90])puff(x,b.position.y-60,34,['#ffd21f','#c8202f','#0f8a5f','#5b3fc4','#ff8fb8'],330,150)}save();puff(b.position.x,b.position.y,26,['#ffd21f','#0f8a5f','#fff',b.k.c],230);F.push({x:b.position.x,y:b.position.y-20,l:1.1,t:'+'+sar(b.k.p)});snd(660,.09,660,'square',.05);snd(500+Math.min(score,30)*12,.25,1000+Math.min(score,30)*16)}
function jolt(d){const s=(.4+.75*hard())*Math.sqrt(grav);if(quake())shake=9;snd(95,.22,45,'square',.13);puff(d<0?FX:RX,FLOOR,16,['#ffd21f','#8a6a58','#fff'],170,90);
for(const b of B)if(!b.isStatic&&b.hit){Body.setVelocity(b,{x:b.velocity.x+d*R(1.9,1)*s,y:b.velocity.y-R(2.8,1.8)*s});Body.setAngularVelocity(b,b.angularVelocity+d*R(.03,.008)*s);puff(b.position.x,b.position.y+b.k.h/2,5,[b.k.c,'#f3dfb8'],110)}}
// how far the hand swings: wide, but never past the edge of the screen
const reach=()=>Math.min(260,W/2/Z-32),handX=()=>{const a=reach(),m=Math.max(0,W/2/Z-32-a);return Math.max(-m,Math.min(m,topX))+Math.sin(phase)*a};
function step(dt){clock+=dt;const sp=on?190:110;dist+=sp*dt;
if(on){
 if(!hook){wait-=dt;if(wait<=0&&B.filter(b=>!b.isStatic&&!b.hit).length<2){ // two in the air at most
const k=pick(),i=idx(k);last=i;if(HINTS[i]&&!shop.met.includes(i)&&noteT<=0&&!bump){note(HINTS[i],2);shop.met=[...shop.met,i];keep()}hook={k,x:0,y:0,v:0};}}
 const w=shop.taught?(1.1+hard()*1.1)*(1.05-.05*(hook?hook.k.f.m:1))*(live.clock>0?.42:1):.8;if(shop.taught&&!order)newOrder();phase+=w*dt;hand.y+=(peak-185-hand.y)*.1;hand.off+=((hook?0:95)-hand.off)*(hook?.08:.25);hand.g+=((hook?1:0)-hand.g)*.3;
 if(hook){hook.v=Math.cos(phase)*reach()*w/60;hook.x=handX();hook.y=hand.y-hand.off;hand.h=hook.k.h;}
 if(shop.taught&&!bump&&(bumpT-=dt)<=0){bump={x:460,f:0,r:0};note('مطب!',1.9,true);say('bump');snd(880,.1);setTimeout(()=>on&&snd(880,.1),170)}}
if(bump){bump.x-=sp*dt;if(!bump.f&&bump.x<FX){bump.f=1;jolt(-1)}if(!bump.r&&bump.x<RX){bump.r=1;jolt(1)}if(bump.x<-900){bump=null;bumpT=R(9,6)-4*hard()}}
weather(dt);Engine.update(eng,1000/60);
const near=new Set;for(const q of eng.pairs.list)if(q.isActive){const a=q.bodyA.parent,b=q.bodyB.parent;for(const[m,o]of[[a,b],[b,a]])if(!m.isStatic){if(o.isStatic)near.add(m);if(!m.hit){m.hit=true;m.hitAt=clock;const wt=m.k.f.m;puff(m.position.x,m.position.y+m.k.h/2,6+wt*7|0,['#f3dfb8',m.k.c],120);if(wt<.6)snd(420,.07,260,'sine',.09);else snd(({metal:260,card:150,cloth:90}[m.k.m]||180)/Math.sqrt(wt),.09+wt*.05,50,m.k.m=='metal'?'triangle':'square',.04+wt*.03);if(quake())shake=Math.max(shake,wt*2.6);
 if(o.k&&Math.abs(o.angle)<.06&&Math.abs(o.position.x-m.position.x)<9){streak++;m.need=NEED/2;note(streak>1?`رصّة مضبوطة! ×${streak}`:'رصّة مضبوطة!',1),say('perfect')}else streak=0}}}
if(on)runTools(dt,near);if(!ending)peak=-20;let tb=null;
for(const b of B){const p=b.position;if(!b.isStatic){if(Math.hypot(p.x-b.ax,p.y-b.ay)>1.5||Math.abs(b.angle-b.aa)>.02){b.ax=p.x;b.ay=p.y;b.aa=b.angle;b.still=0}else if(near.has(b))b.still+=dt;if(on){b.age+=dt;if(b.age>=(b.need||NEED)&&near.has(b))lock(b)}
 if(p.y>FLOOR-20||p.y>camY+520){b.gone=true;Composite.remove(eng.world,b);puff(p.x,Math.min(p.y,FLOOR),46,[b.k.c,b.k.c,'#fff','#c8202f'],300,170);if(on){lost++;streak=0;if(quake())shake=12;snd(200,.35,55,'sawtooth');if(lost>=LIMIT)lose();else{note(LIMIT-lost<=5?`انتبه! طاح ${lost} من ${LIMIT}`:b.k.gold?'راح الذهبي!':'طاح غرض!',1.4,LIMIT-lost<=5);say(LIMIT-lost==5?'warning':'fall');save()}}}}
 if(!ending&&!b.gone&&b.hit&&(b.isStatic||b.still>.15)&&b.bounds.min.y<peak){peak=b.bounds.min.y;tb=b}}
B=B.filter(b=>!b.gone);if(B.length>40)for(const b of B)if(b.isStatic&&!b.off&&b.position.y>peak+1100){b.off=true;Composite.remove(eng.world,b)}if(tb)topX+=(Math.max(-90,Math.min(90,tb.position.x))-topX)*.04;
if(!ending)camY+=(Math.min(0,peak+90)-camY)*.05;shake*=.87;
P=P.filter(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=520*grav*dt;q.vx+=wind*900*dt;q.a+=q.s*dt;if(q.y>FLOOR&&q.vy>0){q.y=FLOOR;q.vy*=-.35;q.vx=q.vx*.6-60}return(q.l-=dt)>0});
F=F.filter(q=>{q.y-=40*dt;return(q.l-=dt)>0});if(noteT>0&&(noteT-=dt)<=0)$('note').style.opacity=0;
if(on){const q=zoneOf();if(q>zone){zone=q;note(`وصلت ${ZONES[q][1]}!${q==4?' انتبه من الرياح':q==8?' الجاذبية خفيفة':''}`,2.4);if(q==4)say('sky');if(q==8)say('space');snd(520,.15,780);setTimeout(()=>snd(780,.3,1170),130)}}
if(ending>0&&(ending-=dt)<=0)openPage('lose')}
const lift=x=>bump&&Math.abs(bump.x-x)<30?13*Math.cos((bump.x-x)/30*PI/2):0;
function item(k,x,y,a,b){g.save();g.translate(x,y);g.rotate(a);g.drawImage(k.img,-k.w/2-2,-k.h/2-2,k.w+4,k.h+4);if(k.gold)twinkle(k);if(b&&b.taped)tapeOn(k);
if(b&&b.locked!==undefined){const t=Math.min(1,(clock-b.locked)*5),X=k.w/2-9,Y=-k.h/2+9;g.translate(X,Y);g.scale(t,t);dot(0,0,9,'#fff');dot(0,0,7.5,'#0f8a5f');g.strokeStyle='#fff';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-3.5,0);g.lineTo(-1,3);g.lineTo(4,-3);g.stroke()}g.restore()}
function drawHand(){const sw=Math.sin(phase),x=handX(),y=(hook?hook.y:hand.y-hand.off)-hand.h/2,a=-sw*.1;
g.save();g.globalAlpha=.16;g.translate(x+16,y+18);g.rotate(a);g.drawImage(armOf(handNow).sh,-75,-640,150,650);g.restore();
if(hook){shadow(hook.k,hook.x+4,hook.y+6,a*.3);item(hook.k,hook.x,hook.y,a*.3)}
g.save();g.translate(x,y);g.rotate(a);paintHand(handNow,hook?hook.k.w:70,hand.g);g.restore()}
function ground(gy,floorY,hw){if(floorY<H){const e=(H-gy)/Z+camY+30,t=70,o=dist%(t*2);g.fillStyle='#fff4dd';g.fillRect(-hw,FLOOR-14,hw*2,e);g.fillStyle='#f0b9a0';for(let r=0;r<2;r++){const y0=FLOOR-14+r*34,y1=r?e+FLOOR:y0+34;for(let x=-Math.ceil(hw/140)*140-140+(r?t:0)-o;x<hw+140;x+=t*2)g.fillRect(x,y0,t,y1-y0)}
g.fillStyle=lin(0,FLOOR-14,0,FLOOR+70,0,'#3b1d1a38',.25,'#3b1d1a00',1,'#ffffff55');g.fillRect(-hw,FLOOR-14,hw*2,e);for(let x=-hw-((dist*.6)%230);x<hw;x+=230)poly('#ffffff38',x,FLOOR-14,x+46,FLOOR-14,x+22,FLOOR+e,x-24,FLOOR+e);g.fillStyle='#7a2f2a55';g.fillRect(-hw,FLOOR-18,hw*2,5);g.fillStyle='#3b1d1a38';g.beginPath();g.ellipse(0,FLOOR+4,135,9,0,0,PI*2);g.fill();}}
function draw(dt=1/60){if(till)return drawTill(dt);if(!view)return scene();const z=Z,y=camY;[Z,camY]=eyeCam(H*.76);try{scene()}finally{Z=z;camY=y}}
function scene(){const gy=H*.76,floorY=gy+(FLOOR-14-camY)*Z;drawWorld(gy);drawWind();
g.save();g.translate(W/2+(calm?0:R(shake,-shake)),gy+(calm?0:R(shake,-shake)*.6));g.scale(Z,Z);g.translate(0,-camY);const hw=W/2/Z+20;
ground(gy,floorY,hw);
if(bump&&floorY<H){g.save();g.beginPath();g.ellipse(bump.x,FLOOR+3,32,17,0,PI,0);g.clip();g.fillStyle='#ffd21f';g.fillRect(bump.x-40,FLOOR-20,80,30);g.fillStyle='#2c2530';for(let i=-3;i<4;i++)poly('#2c2530',bump.x+i*20,FLOOR+4,bump.x+i*20+9,FLOOR+4,bump.x+i*20+19,FLOOR-18,bump.x+i*20+10,FLOOR-18);g.restore()}
const f=lift(FX),r=lift(RX),py=Math.min(40,camY+60);g.save();g.translate(0,py-(f+r)/2);g.rotate(-(f-r)/(FX-RX)*(calm?.4:1));g.translate(0,-py);
const low=view||camY>-520,vis=view?B:B.filter(b=>b.position.y<camY+330&&b.position.y>camY-720);if(low){CH=shine();cartNow.back();cartNow.wheel(RX,FLOOR);cartNow.wheel(FX,FLOOR)}
for(const b of vis)shadow(b.k,b.position.x,b.position.y,b.angle);for(const b of vis)item(b.k,b.position.x,b.position.y,b.angle,b);if(low)cartNow.front();
for(const b of B)if(on&&b.locked===undefined){const N=b.need||NEED,X=b.position.x,Y=b.position.y;dot(X,Y,16,'#3b1d1ad0');g.strokeStyle='#ffd21f';g.lineWidth=4;g.beginPath();g.arc(X,Y,16,-PI/2,-PI/2+PI*2*Math.min(1,b.age/N));g.stroke();txt(Math.max(1,Math.ceil(N-b.age)),X,Y+1,21,'#fff')}
g.restore();
if(on&&!view){drawPull();drawHand();drawTeach()}
for(const q of P){g.save();g.globalAlpha=Math.min(1,q.l*2);g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle=q.c;g.fillRect(-q.r/2,-q.r/2,q.r,q.r*.7);g.restore()}
for(const q of F){g.globalAlpha=Math.min(1,q.l*2);g.strokeStyle='#fff';g.lineWidth=6;g.lineJoin='round';g.font='24px '+FONT;g.textAlign='center';g.textBaseline='middle';g.strokeText(q.t,q.x,q.y);txt(q.t,q.x,q.y,24,'#0b6e4b')}g.globalAlpha=1;g.restore();
$('n').textContent=score;$('bill').textContent=sar(bill-prepaid);$('lost').textContent=lost;$('drops').style.width=lost/LIMIT*100+'%'}
