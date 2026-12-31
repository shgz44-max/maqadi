// How each grocery behaves. m weight, air drag while falling, wind how much gusts push it,
// fr grip, b bounce, slosh wobble after landing, roll keeps spinning. Same order as ITEMS.
const FEEL=[{},{m:1.3,slosh:1},{m:2.3,wind:.4,fr:1.4},{m:.8},{m:.3,air:.055,wind:2.4,flutter:1},{m:1.4,wind:.7,fr:.6},{m:.6,air:.02,wind:1.6},{m:1.1,slosh:.8},{m:1.5,wind:.7},{m:1.2,wind:.6,fr:.6},{m:1.8,wind:.5,slosh:.7},{m:2,wind:.5,slosh:1.2},
{m:3,air:.006,wind:.3,roll:1},{m:.25,air:.045,wind:2.2,flutter:.7,b:.2},{m:.5,air:.015,wind:1.5,b:.12},{m:1.2,wind:.8},{m:1.1},{m:.9},{m:1.1,fr:.5,slosh:.6},{m:1.6,wind:.6,fr:3},{m:.5,air:.02,wind:1.8,b:.38},{m:.7,air:.02,wind:1.5},{m:.6,wind:1.3},{m:2,wind:.4,fr:1.3}];
ITEMS.forEach((k,i)=>k.f={m:1,air:.002,wind:1,fr:.95,b:0,slosh:0,flutter:0,roll:0,...FEEL[i]});
// shown once ever, the first time the hand brings one of these
const HINTS={4:'مناديل: خفيفة وتطير',12:'بطيخة: ثقيلة وتتدحرج',13:'شيبس: أخف من الريشة',19:'عسل: يلصق مكانه',20:'حفايظ: طرية وتنطّ'};
// everything below grows with height, not with the number of tries
const upNow=()=>heightOf()+250,hard=()=>1-Math.exp(-Math.max(0,-peak)/3000),ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
let wind=0,blown=0,grav=1;
function weather(dt){const u=upNow(),most=u<1920?0:(.06+.15*ramp(u,1920,4900))*(1-ramp(u,5000,5250));
wind=most*Math.max(-1,Math.min(1,1.7*Math.sin(clock*.55)*Math.cos(clock*.21+1)));blown+=wind*dt*3600;grav=1-.6*ramp(u,5150,5500);eng.gravity.y=grav;
for(const b of B)if(!b.isStatic){const f=b.k.f;b.fly=(b.fly||0)+dt;let a=wind*f.wind*(b.hit?.35:1);if(!b.hit&&f.flutter)a+=f.flutter*.16*Math.sin(b.fly*11);b.force.x+=b.mass*.001*a;
if(f.slosh&&b.hitAt){const s=clock-b.hitAt;if(s<1)Body.setAngularVelocity(b,b.angularVelocity+Math.sin(s*20)*(1-s)*.0016*f.slosh)}}}
// where the held item would come down if let go right now
function landing(){let x=hook.x,y=hook.y,vx=hook.v*.04,vy=0;const f=hook.k.f,end=peak-hook.k.h/2;for(let i=0;i<150&&y<end;i++){vx=vx*(1-f.air)+.278*(wind*f.wind+f.flutter*.16*Math.sin(i/60*11));vy=vy*(1-f.air)+.278*grav;x+=vx;y+=vy}return x}
function drawWind(){const q=Math.abs(wind);if(q<.02||view)return;const s=Math.sign(wind);g.save();g.lineCap='round';g.strokeStyle='#fff';for(let i=0;i<16;i++){const w=W+260*Z,p=.7+(i*37%10)/16,x=(((i*173*Z+blown*p*Z)%w)+w)%w-130*Z,y=H*(.1+(i*61%80)/100),l=(40+q*420)*p*Z;g.globalAlpha=Math.min(.75,q*4.5)*(.5+p*.4);g.lineWidth=2.4*Z*p;g.beginPath();g.moveTo(x-s*l,y);g.quadraticCurveTo(x-s*l*.4,y-9*Z,x,y);if(i%4==0)g.arc(x,y-7*Z,7*Z,PI/2,s>0?-PI:PI*2,s>0);g.stroke()}g.restore()}
// first game only: a finger shows when to tap, until the first drop
let press=0;
function drawTeach(){if(shop.taught||!hook||paused)return;const x=landing(),ok=Math.abs(x)<55;press+=((ok?1:0)-press)*.3;
g.save();g.setLineDash([9,9]);g.lineWidth=5;g.lineCap='round';g.strokeStyle='#ffffffe0';g.beginPath();g.moveTo(hook.x,hook.y+hook.k.h/2+8);g.quadraticCurveTo(x,hook.y+70,x,-30);g.stroke();g.setLineDash([]);g.lineWidth=3;g.strokeStyle=ok?'#0f8a5f':'#c8202f';g.stroke();g.restore();
const X=112,Y=-112;g.save();if(press>.2){g.strokeStyle='#ffd21f';g.lineWidth=6;g.globalAlpha=press;for(const r of[20,34]){g.beginPath();g.arc(X,Y,r*press,0,PI*2);g.stroke()}g.globalAlpha=1}
g.translate(X,Y+(1-press)*20);g.scale(1.15,1.15);g.rotate(-.18);g.lineJoin='round';g.beginPath();g.roundRect(-8,0,16,46,8);g.roundRect(6,25,13,24,6);g.roundRect(17,28,13,24,6);g.roundRect(-21,32,18,16,7);g.roundRect(-14,38,44,34,13);g.strokeStyle='#3b1d1a';g.lineWidth=7;g.stroke();g.fillStyle='#fff';g.fill();g.strokeStyle='#3b1d1a55';g.lineWidth=2;g.beginPath();L(7,34,7,48);L(18,37,18,49);g.stroke();g.restore();
g.save();g.globalAlpha=.35+.65*press;rr(X-38,Y-62,76,36,12,ok?'#0f8a5f':'#3b1d1a');txt('اضغط!',X,Y-43,24,'#fff');g.restore()}
// the eye: travel up the tower from the cart, then step back until all of it fits
let view=null;
function look(){if(!on||paused)return;paused=true;hush();const tall=-peak;view={at:performance.now(),up:calm||tall<450?0:Math.min(4500,900+tall*.9),out:calm?1:900};document.body.classList.add('look');$('high').textContent=score?`برجك: ${cnt(score)}، ارتفاعه ${(tall/100).toFixed(1)} متر`:'العربية فاضية، رصّ أول غرض!';$('unlook').focus({preventScroll:true})}
function unlook(){if(!view)return;view=null;paused=false;document.body.classList.remove('look');document.activeElement?.blur()}
function eyeCam(gy){const t=performance.now()-view.at,ease=x=>x*x*(3-2*x),foot=z=>FLOOR+30-(H-96-gy)/z,a=Math.min(1,view.up?t/view.up:1),b=ease(ramp(t,view.up,view.up+view.out)),z1=Math.min(Z,(H-196)/(FLOOR+30-peak)),c0=foot(Z)+(Math.min(foot(Z),peak+90)-foot(Z))*ease(a);
const z=Z*Math.pow(z1/Z,b),s0=gy+(peak-c0)*Z,s1=gy+(peak-foot(z1))*z1;return[z,peak-(s0+(s1-s0)*b-gy)/z]}
