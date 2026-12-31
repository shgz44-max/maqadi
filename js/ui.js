// Menus, shops, settings, receipt, input and the main loop.
const PAGES=['home','market','settings','lose'];let from='home',market='hands';
function openPage(p){for(const q of PAGES)$(q).hidden=q!=p;$('menu').hidden=false;$('menu').scrollTop=0;document.body.classList.add('menu');if(on){paused=true;hush()}
if(p=='home'){const run=on||score>0;$('go').textContent=run?'كمّل اللعبة':'ابدأ اللعبة';$('fresh').hidden=!run;$('msg').textContent=run?`في عربيتك ${cnt(score)}، وطاح منك ${lost} من ${LIMIT}.`:'رصّ المقاضي في العربية، ولا تطيّح 20!';$('bestline').textContent=best?`أعلى رقم لك: ${best}`:'';thumbs();sound()}
if(p=='market')stock();if(p=='settings'){$('giftmsg').textContent='';$('vol').value=shop.vol;$('sfx').checked=shop.sound;$('talk').checked=shop.voice;$('quake').checked=shop.shake}
if(p=='lose'){$('lt').textContent=till?'تمّ الحساب!':score&&score>=best?'رقم جديد!':'خسرت!';$('paid').hidden=!till;$('lmsg').textContent=till?`حاسب لك الكاشير على ${cnt(score)} بقيمة ${sar(bill)}. أعلى رقم لك: ${best}.`:`طاح منك ${LIMIT} غرض. ثبّت ${cnt(score)} بقيمة ${sar(bill)}، وأعلى رقم لك ${best}.`}
for(const w of document.querySelectorAll('.coins'))w.textContent=sar(shop.coins);
const f=$(p).querySelector('[data-first]');f&&f.focus({preventScroll:true})}
function play(fresh){wake();const begin=!on;if(fresh){reset();try{localStorage.removeItem('maqadiSave')}catch{}}on=true;paused=false;if(begin||fresh)say('start');$('menu').hidden=true;document.body.classList.remove('menu');document.activeElement?.blur()}
// second tap confirms
function sure(b,run,ask='متأكد؟ اضغط مرة ثانية'){let t=0;const s=b.textContent;b.onclick=()=>{if(!t){b.textContent=ask;t=setTimeout(()=>{t=0;b.textContent=s},2500);return}clearTimeout(t);t=0;b.textContent=s;run()}}
const sound=()=>{$('mute').textContent=shop.sound?'الصوت: شغّال':'الصوت: مقفّل';$('mute').setAttribute('aria-pressed',shop.sound)};
// pictures of hands and carts, drawn by the same code as the game
function picture(cv,s,kind){const w=cv.clientWidth||150,h=cv.clientHeight||150,old=g;cv.width=w*2;cv.height=h*2;g=cv.getContext('2d');g.scale(2,2);
if(kind=='hands'){const k=ITEMS[[0,7,4,8,10,11,5,2][HANDS.indexOf(s)]],z=h/255;g.translate(w/2,h*.76);g.scale(z,z);g.drawImage(k.sh,-k.w/2-PAD+4,-PAD+6,k.w+PAD*2,k.h+PAD*2);g.drawImage(k.img,-k.w/2-2,-2,k.w+4,k.h+4);paintHand(s,k.w,1)}
else{const z=Math.min(w/440,h/262),i=CARTS.indexOf(s);g.translate(w/2-8*z,h*.5);g.scale(z,z);g.fillStyle='#3b1d1a30';g.beginPath();g.ellipse(10,FLOOR+3,150,8,0,0,PI*2);g.fill();CH=shine();s.back();s.wheel(RX,FLOOR);s.wheel(s.fx||82,FLOOR);for(const[k,x]of[[ITEMS[i],-52],[ITEMS[(i+4)%12],58]])g.drawImage(k.img,x-k.w/2-2,-k.h-2,k.w+4,k.h+4);s.front()}g=old}
function thumbs(){picture($('hpic'),handNow,'hands');picture($('cpic'),cartNow,'carts')}
function stock(){const list=market=='hands'?HANDS:CARTS,own=shop[market],one=market=='hands'?'hand':'cart';$('mt').textContent=market=='hands'?'سوق الأيادي':'سوق العربيات';for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab==market);
const box=$('goods');box.className=market;box.textContent='';for(const s of list){const d=document.createElement('article'),cv=document.createElement('canvas'),h=document.createElement('h3'),b=document.createElement('button'),has=own.includes(s.id),used=shop[one]==s.id,short=s.price-shop.coins;h.textContent=s.name;d.className=used?'used':has?'own':'';
b.textContent=used?'مستخدمة الحين':has?'استخدمها':short>0?`ناقصك ${sar(short)}`:`اشترِها بـ ${sar(s.price)}`;b.disabled=used;if(!has&&short>0)b.className='poor';b.onclick=()=>{if(!has){if(shop.coins<s.price){say('poor');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}say('buy');shop.coins-=s.price;own.push(s.id);snd(660,.1,990);setTimeout(()=>snd(990,.3,1480),110)}else snd(520,.1,700);shop[one]=s.id;keep();wear();for(const w of document.querySelectorAll('.coins'))w.textContent=sar(shop.coins);const top=$('menu').scrollTop;stock();$('menu').scrollTop=top;[...box.children][list.indexOf(s)].querySelector('button').parentElement.focus({preventScroll:true})};d.tabIndex=-1;
const p=document.createElement('p');p.textContent=has?'عندك':s.price?sar(s.price):'مجانية';d.append(cv,h,p,b);box.append(d);picture(cv,s,market)}}
$('go').onclick=()=>play(false);sure($('fresh'),()=>play(true));$('retry').onclick=()=>play(true);
for(const b of document.querySelectorAll('[data-market]'))b.onclick=()=>{market=b.dataset.market;from=$('lose').hidden?'home':'lose';openPage('market')};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{market=b.dataset.tab;openPage('market')};
$('toset').onclick=()=>{from='home';openPage('settings')};for(const b of document.querySelectorAll('.back'))b.onclick=()=>openPage(from);$('tohome').onclick=()=>{reset();openPage('home')};
$('mute').onclick=()=>{shop.sound=!shop.sound;keep();if(!shop.sound)hush();sound();snd(660,.12)};$('sfx').onchange=()=>{shop.sound=$('sfx').checked;keep();if(!shop.sound)hush();snd(660,.12)};$('talk').onchange=()=>{shop.voice=$('talk').checked;keep();if(shop.voice)say('perfect');else hush()};$('vol').oninput=()=>{shop.vol=+$('vol').value;keep();snd(660,.1)};$('quake').onchange=()=>{shop.shake=$('quake').checked;keep()};
sure($('wipe'),()=>{try{for(const k of['maqadiSave','maqadiBest',STORE])localStorage.removeItem(k)}catch{}location.reload()});
sure($('end'),()=>{$('end').blur();finish()},'متأكد؟');$('skip').onclick=tillEnd;$('paid').onclick=receipt;$('eye').onclick=look;$('unlook').onclick=unlook;
$('gift').onsubmit=async e=>{e.preventDefault();const m=await redeem($('promo').value);$('giftmsg').textContent=m;if(m.startsWith('مبروك')){$('promo').value='';for(const w of document.querySelectorAll('.coins'))w.textContent=sar(shop.coins)}};
$('pause').onclick=()=>{if(on&&!paused)openPage('home')};
c.onpointerdown=e=>{e.preventDefault();drop()};
addEventListener('keydown',e=>{if(till&&!till.done){if(e.code=='Escape')tillEnd();return}if(view){if(e.code=='Escape')unlook();return}if(!on||paused)return;if(e.code=='Escape'){openPage('home');return}if((e.code=='Space'||e.code=='ArrowDown'||e.code=='Enter')&&e.target.tagName!='BUTTON'){e.preventDefault();if(!e.repeat)drop()}});
addEventListener('visibilitychange',()=>{if(document.hidden&&on&&!paused)openPage('home')});
// receipt: pauses the game and unrolls like a till roll
const slip=$('slip'),paper=$('paper'),roll=$('roll');let slipT=0;
function receipt(){if(till?!till.done:!on||paused)return;paused=true;const lvl=Math.floor(score/10)+1,n=ITEMS.map(()=>0);for(const b of B)if(b.locked!==undefined)n[ITEMS.indexOf(b.k)]++;
$('date').textContent=new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{year:'numeric',month:'long',day:'numeric'});
$('lname').textContent=`المستوى ${lvl}: ${LEVELS[Math.min(lvl,LEVELS.length)-1]}`;$('bar').firstElementChild.style.width=score%10*10+'%';$('lnext').textContent=`باقي ${cnt(10-score%10)} للمستوى الجاي`;
const rows=$('rows');rows.textContent='';ITEMS.forEach((k,i)=>{if(!n[i])return;const tr=rows.insertRow(),a=tr.insertCell(),c=document.createElement('canvas'),q=c.getContext('2d'),z=60/Math.max(k.w,k.h);c.width=c.height=60;q.drawImage(k.img,30-k.w*z/2,30-k.h*z/2,k.w*z,k.h*z);a.append(c,NAMES[i]);for(const v of[n[i],k.p,n[i]*k.p])tr.insertCell().textContent=v});
if(!score){const a=rows.insertRow().insertCell();a.colSpan=4;a.style.textAlign='center';a.textContent='ما ثبّت ولا غرض للحين'}
$('total').textContent=sar(bill);$('extra').textContent=`ثبّت ${cnt(score)}، وطاح منك ${lost} من ${LIMIT}. أعلى رقم لك: ${best}.`;
paper.className='';roll.className='';paper.style.height='0px';slip.showModal();paper.scrollTop=0;
const h=Math.min($('in').offsetHeight,innerHeight-90);void paper.offsetHeight;paper.style.height=h+'px';roll.className='end';
clearTimeout(slipT);slipT=setTimeout(()=>{paper.classList.add('open');$('back').focus({preventScroll:true})},calm?0:1520);if(!calm)for(let i=0;i<13;i++)setTimeout(()=>paused&&snd(R(1500,900),.035,500,'square',.025),i*110)}
function closeSlip(){if(!paused||paper.className=='fast')return;clearTimeout(slipT);paper.className='fast';paper.style.height='0px';roll.className='';setTimeout(()=>{slip.close();paused=!on},calm?0:360)}
$('show').onclick=()=>{$('show').blur();receipt()};$('back').onclick=closeSlip;slip.oncancel=e=>{e.preventDefault();closeSlip()};slip.onclose=()=>paused=!on;slip.onclick=e=>{if(e.target==slip)closeSlip()};
addEventListener('resize',()=>{if(paused&&paper.className!='fast')paper.style.height=Math.min($('in').offsetHeight,innerHeight-90)+'px'});
sprites();buildWorld();reset();load();openPage('home');
document.fonts?.load('20px Lalezar','نودلز').then(()=>{sprites();buildWorld();for(const h of HANDS)h.arm=null;if(!$('home').hidden)thumbs();if(!$('market').hidden)stock()}).catch(()=>{});
let lt=performance.now(),acc=0;function loop(n){acc+=Math.max(0,Math.min(.1,(n-lt)/1000));lt=n;const real=Math.min(.05,Math.max(0,acc));if(paused)acc=0;while(acc>=1/60){acc-=1/60;step(1/60)}draw(real);requestAnimationFrame(loop)}requestAnimationFrame(loop);
