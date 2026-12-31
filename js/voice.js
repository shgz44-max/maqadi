// Recorded lines. One voice at a time: a more important line cuts in, a lesser one waits its turn out.
const LINES={start:[2,0],bump:[1,14],perfect:[1,12],ten:[3,0],fall:[1,9],warning:[4,0],lose:[5,0],buy:[3,0],poor:[2,1.5],sky:[4,0],space:[4,0],cashier_hello:[5,0],cashier_many:[5,0],cashier_fast:[6,0],cashier_tired:[5,0],cashier_thanks:[5,0]}; // [importance, seconds before it may repeat]
const clips={},said={};let talking=null,wanted=null;
const getClip=n=>clips[n]||=fetch(`sounds/voice_${n}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>null);
// browsers only allow sound after a tap, so the audio starts (and the lines load) on the first one
function wake(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state!='running')ac.resume();for(const n in LINES)getClip(n)}catch{}}
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
function hush(){wanted=null;if(talking){try{talking.src.stop()}catch{}talking=null}}
// how loud the running line is right now, 0 to 1: moves the cashier's mouth
const wave8=new Uint8Array(256);function loud(){if(!talking)return 0;talking.ear.getByteTimeDomainData(wave8);let s=0;for(const v of wave8)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/256)/26)}
async function say(n){const[rank,gap]=LINES[n],now=performance.now()/1000;if(!ac||!shop.sound||!shop.voice||!shop.vol||(gap&&now-(said[n]??-99)<gap)||(talking&&talking.rank>=rank&&talking.name!=n))return false;said[n]=now;const me=wanted={};const buf=await getClip(n);if(!buf||wanted!=me)return false;hush();
const src=ac.createBufferSource(),v=ac.createGain();src.buffer=buf;v.gain.value=shop.vol/100;const ear=ac.createAnalyser();ear.fftSize=256;src.connect(v).connect(ac.destination);src.connect(ear);const t=talking={name:n,rank,src,ear};src.onended=()=>{if(talking==t)talking=null};src.start();return true}
