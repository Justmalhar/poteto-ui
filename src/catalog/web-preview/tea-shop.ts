// A made up shop, written the way an agent would ship it in one file. The first version has a bug: one tea has no price.
const TEAS = [
  { name: "Morning Fog", note: "Black tea, bergamot, oat", price: 9.5, color: "#c9a27a" },
  { name: "Green Hour", note: "Sencha, mint, lime peel", price: 8, color: "#a9b87c" },
  { name: "Smoked Oolong", note: "Pine smoke, dark honey", price: 12, color: "#8a6a58" },
]

export function teaShop({ fixed = false, button = "Add to basket" } = {}) {
  const teas = TEAS.map((tea, i) => (i === 2 && !fixed ? { ...tea, price: undefined } : tea))
  return `<title>Moss and Kettle</title><meta name="viewport" content="width=device-width">
<style>
*{box-sizing:border-box;margin:0}body{font:16px/1.5 Georgia,serif;color:#2c2a24;background:#f6f1e7}
header{display:flex;align-items:center;gap:28px;padding:22px 48px;font-size:17px}header b{font-size:22px;font-weight:400;margin-right:auto}
.hero{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:40px;padding:8px 48px 32px}h1{font-size:54px;line-height:1.04;font-weight:400;letter-spacing:-.02em}
.hero p{margin:14px 0 20px;font-size:19px;color:#645f52;max-width:26em}
button,.cta{font:inherit;border:0;cursor:pointer;border-radius:99px;padding:12px 22px;background:#2f4a3a;color:#f6f1e7;text-decoration:none}
button:focus-visible{outline:3px solid #c9a27a;outline-offset:2px}
.art{height:236px;border-radius:24px;background:#dfe3cd;overflow:hidden}.art svg{width:100%;height:100%;display:block}
.teas{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:0 48px 48px}
.tea{background:#fffdf8;border-radius:20px;padding:20px}.tin{height:72px;border-radius:12px;margin-bottom:16px}
.tea h2{font-size:21px;font-weight:400}.tea p{color:#645f52;font-size:15px}.row{display:flex;align-items:center;justify-content:space-between;margin-top:16px}.row button{padding:9px 16px;font-size:15px}
@media(max-width:600px){header{padding:16px 20px;gap:16px}header span:not(.bag){display:none}.hero{grid-template-columns:1fr;padding:8px 20px 28px;gap:24px}h1{font-size:40px}.hero p{font-size:16px;margin:12px 0 18px}.art{height:170px}.teas{grid-template-columns:1fr;padding:0 20px 28px}}
</style>
<header><b>Moss and Kettle</b><span>Teas</span><span>Our farm</span><span class="bag">Basket (<i id="count" style="font-style:normal">0</i>)</span></header>
<section class="hero"><div><h1>Slow tea for quick mornings</h1><p>Small batches from one hillside, blended on Mondays and posted on Tuesdays.</p><button id="shop">Shop the blends</button></div>
<div class="art"><svg viewBox="0 0 440 300" preserveAspectRatio="xMidYMid slice"><circle cx="340" cy="76" r="38" fill="#f3d9a4"/><path d="M0 190c90-70 170-60 250-20s130 20 190-20v150H0Z" fill="#a9b87c"/><path d="M0 240c110-50 220-40 440 6v60H0Z" fill="#7d9468"/><path d="M150 146h120v52c0 34-24 56-60 56s-60-22-60-56Z" fill="#fffdf8"/><path d="M270 160h18c26 0 26 52-8 52h-14" fill="none" stroke="#fffdf8" stroke-width="12"/><path d="M190 126c-12-18 12-26 0-46M226 126c-12-18 12-26 0-46" fill="none" stroke="#fffdf8" stroke-width="6" stroke-linecap="round"/></svg></div></section>
<section class="teas" id="teas"></section>
<script>
const teas=${JSON.stringify(teas)};let count=0
document.getElementById("teas").innerHTML=teas.map((t)=>{if(t.price===undefined)console.error("TypeError: teas[2].price is undefined, "+t.name);return '<article class="tea"><div class="tin" style="background:'+t.color+'"></div><h2>'+t.name+'</h2><p>'+t.note+'</p><div class="row"><span>\\u20ac'+Number(t.price).toFixed(2)+'</span><button>${button}</button></div></article>'}).join("")
document.querySelectorAll(".tea button").forEach((b)=>b.onclick=()=>{document.getElementById("count").textContent=++count})
document.getElementById("shop").onclick=()=>document.getElementById("teas").scrollIntoView({behavior:"smooth"})
</script>`
}
