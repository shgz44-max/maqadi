// Gift codes. Only fingerprints are kept here, so reading this file does not give the codes away.
const GIFTS={'e4c20e7c11e629382d120587eb543b6192cdf319fa1b1b1f9a8d68b2b621ddc7':1000,'926c43af6385f271dbaebefb271418956f318ceca8e47ac36818f2e21be33038':5000,'36f574f59c098c0360ba34d4818c5e69c26ac9d8556322ebbb00763346e57500':'all'};
async function redeem(text){const s=text.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g,'').toUpperCase();if(!s)return'اكتب الكود أول';if(!crypto.subtle)return'المتصفح ما يدعم الأكواد هنا';
const id=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('maqadi:'+s)))].map(b=>b.toString(16).padStart(2,'0')).join(''),gift=Object.hasOwn(GIFTS,id)?GIFTS[id]:0;
if(!gift)return'الكود غلط، تأكد منه';if(shop.used.includes(id))return'استخدمت هذا الكود من قبل';
shop.used=[...shop.used,id];if(gift=='all'){shop.hands=HANDS.map(h=>h.id);shop.carts=CARTS.map(k=>k.id);for(const t of TOOLS)shop.tools={...shop.tools,[t.id]:(shop.tools[t.id]||0)+10}}else shop.coins+=gift;keep();say('buy');snd(660,.12,990);
return gift=='all'?'مبروك! كل الأيادي والعربيات صارت عندك':`مبروك! جاك ${sar(gift)}`}
