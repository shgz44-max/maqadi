// What the player keeps between games: money, what they own, and settings.
const STORE='maqadiShop';
let shop={v:1,coins:0,hands:['thobe'],carts:['classic'],hand:'thobe',cart:'classic',sound:true,voice:true,vol:80,shake:true,used:[],met:[],taught:false,tools:{tape:1,magnet:1,clock:1}};
{let had=null;try{had=JSON.parse(localStorage.getItem(STORE)||'null')}catch{}
if(had&&typeof had=='object')shop={...shop,...had};
// players from before the shop start with what is already in their cart
else try{const d=JSON.parse(localStorage.maqadiSave||'null');if(d)for(const[i]of d.b)shop.coins+=ITEMS[i].p}catch{}}
try{if(+localStorage.maqadiBest)shop.taught=true}catch{}
const keep=()=>{try{localStorage.setItem(STORE,JSON.stringify(shop))}catch{}};
let handNow=HANDS[0],cartNow=CARTS[0],FX=82;
function wear(){handNow=HANDS.find(h=>h.id==shop.hand)||HANDS[0];cartNow=CARTS.find(k=>k.id==shop.cart)||CARTS[0];FX=cartNow.fx||82}
wear();
// Arabic counting: one, two, 3-10 plural, 11+ singular
const few=n=>n%100>=3&&n%100<=10;
const cnt=n=>n==0?'ولا غرض':n==1?'غرض واحد':n==2?'غرضين':`${n} ${few(n)?'أغراض':'غرض'}`;
const sar=n=>n==1?'ريال واحد':n==2?'ريالين':`${n} ${few(n)?'ريالات':'ريال'}`;
