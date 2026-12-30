const $=i=>document.getElementById(i),c=$('c'),{Engine,Bodies,Body,Composite}=Matter,PI=Math.PI,R=(a=1,b=0)=>b+Math.random()*(a-b),FONT='Lalezar,Tahoma,sans-serif';
let g=c.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,NEED=2,FLOOR=128,RX=-82;
let W,H,Z;function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;Z=Math.min(W/430,H/680);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)}
addEventListener('resize',size);size();
// drawing helpers (always draw on the current context g)
const rr=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}},dot=(x,y,r,f)=>{if(f)g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()},
txt=(s,x,y,z,f,mw)=>{g.font=z+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle=f;g.fillText(s,x,y,mw)},
poly=(f,...p)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const lin=(x0,y0,x1,y1,...q)=>{const a=g.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<q.length;i+=2)a.addColorStop(q[i],q[i+1]);return a},rad=(x,y,z,...q)=>{const a=g.createRadialGradient(x-z*.3,y-z*.35,z*.05,x,y,z);for(let i=0;i<q.length;i+=2)a.addColorStop(q[i],q[i+1]);return a};
// brushed steel: hard light and dark bands across a cylinder
const STEEL=[0,'#4a525e',.08,'#9aa4b2',.2,'#ffffff',.3,'#c4ccd6',.46,'#77818f',.6,'#aeb8c4',.74,'#f4f7fa',.84,'#98a2b0',1,'#3c434e'];
const kraft=(w,h)=>{rr(-w/2,-h/2,w,h,2,lin(0,-h/2,0,h/2,0,'#dcab70',1,'#bf8649'));for(let i=0;i<w*h/16;i++){g.fillStyle=i%2?'#7a4a1c30':'#ffe3b838';g.fillRect(R(w/2,-w/2),R(h/2,-h/2),R(6,1),.6)}
 g.fillStyle='#8f5c2a26';for(let x=-w/2+3;x<w/2;x+=4)g.fillRect(x,-h/2,1,h);
 g.fillStyle='#a06a33';g.fillRect(-w/2,-h/2,w,4);g.strokeStyle='#f0cb97';g.lineWidth=1;g.beginPath();for(let x=-w/2,i=0;x<=w/2;x+=2.5,i++)g.lineTo(x,-h/2+(i%2?.6:3.4));g.stroke()},
crease=(w,h,n,a='#ffffff66')=>{g.lineWidth=1.4;for(let i=0;i<n;i++){const x=R(w/2-8,-w/2+8),y=R(h/2-8,-h/2+8),l=R(16,6);g.strokeStyle=i%2?a:'#3b1d1a22';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+R(5,-5),x+l,y+R(8,-8));g.stroke()}},
can=(w,h)=>{rr(-w/2,-h/2,w,h,5,lin(-w/2,0,w/2,0,...STEEL));for(const y of[-h/2+2,-h/2+6,h/2-7,h/2-3]){g.fillStyle='#2d333c88';g.fillRect(-w/2+1,y,w-2,1);g.fillStyle='#ffffffb0';g.fillRect(-w/2+1,y+1,w-2,.8)}};
// polyline into the current path
const L=(...p)=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])};
