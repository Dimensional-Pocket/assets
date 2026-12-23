// Generates one HTML page per Play Store image. Rendered by render.sh.
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const F = 'fonts';
const LOGO = '../../logo/badge/dimensional-pocket-badge-512.png';
const RB = `${F}/roboto/files`;

const NAVY = '#1E2937', NAVY_D = '#121925', CREAM = '#F4F3EF', GOLD = '#B48D54', GOLD_L = '#C9A46A';

// Source screenshots are 932x2000 with the phone frame baked in; the screen sits here.
const SX = 42, SY = 56, SW = 839, SH = 1864;

const css = `
@font-face{font-family:Roboto;font-weight:400;src:url(${fontPath('roboto','400')})}
@font-face{font-family:Roboto;font-weight:500;src:url(${fontPath('roboto','500')})}
@font-face{font-family:Roboto;font-weight:700;src:url(${fontPath('roboto','700')})}
@font-face{font-family:DMSerif;src:url(${F}/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2)}
@font-face{font-family:DMSerif;font-style:italic;src:url(${F}/dm-serif-display/files/dm-serif-display-latin-400-italic.woff2)}
@font-face{font-family:Taka;src:url(${F}/noto-sans-bengali/files/noto-sans-bengali-bengali-500-normal.woff2);unicode-range:U+09F3}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:var(--w);height:var(--h);overflow:hidden}
body{font-family:Roboto,Taka,sans-serif;-webkit-font-smoothing:antialiased;position:relative}
.bg-navy{background:radial-gradient(120% 80% at 20% 0%,#2B3A4F 0%,${NAVY} 45%,${NAVY_D} 100%);color:${CREAM}}
.bg-cream{background:radial-gradient(120% 80% at 80% 0%,#FFFFFF 0%,${CREAM} 50%,#E9E4D8 100%);color:${NAVY}}
/* denim weave texture */
.weave::before{content:"";position:absolute;inset:0;opacity:.07;pointer-events:none;
 background-image:repeating-linear-gradient(45deg,currentColor 0 1px,transparent 1px 6px),repeating-linear-gradient(-45deg,currentColor 0 1px,transparent 1px 6px)}
/* pocket stitching around the canvas */
.stitch{position:absolute;border:3px dashed ${GOLD};border-radius:36px;opacity:.75;pointer-events:none}
.eyebrow{font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:${GOLD}}
.bg-cream .eyebrow{color:#9A7440}
h1{font-family:DMSerif,serif;font-weight:400;line-height:1.04;letter-spacing:-.01em}
h1 em{font-style:italic;color:${GOLD_L}}
.bg-cream h1 em{color:#A57B3E}
.sub{line-height:1.4;opacity:.82}
.phone{position:absolute;background:#0B0F17;box-shadow:0 0 0 2px #3A4458 inset,0 50px 90px -20px rgba(0,0,0,.55),0 20px 40px -10px rgba(0,0,0,.35)}
.screen{position:absolute;overflow:hidden;background:#000}
.screen .inner{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0}
.screen img.shot{position:absolute;left:${-SX}px;top:${-SY}px;width:932px;height:2000px}
.chip{position:absolute;display:flex;align-items:center;gap:.55em;background:#fff;color:${NAVY};font-weight:500;
 border-radius:999px;padding:.7em 1.15em;box-shadow:0 18px 40px -12px rgba(0,0,0,.4);white-space:nowrap}
.chip .dot{width:1.9em;height:1.9em;border-radius:50%;background:#EFE6D4;display:grid;place-items:center;flex:none}
.chip svg{width:1.1em;height:1.1em;stroke:${NAVY};fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.chip.gold{background:${GOLD};color:${NAVY_D}}
.chip.gold .dot{background:rgba(255,255,255,.35)}
.brand{display:flex;align-items:center;gap:.6em;font-weight:500}
.brand img{border-radius:50%;background:${NAVY}}
.pills{display:flex;flex-wrap:wrap;gap:.6em}
.pill{border:2px dashed ${GOLD};border-radius:999px;padding:.55em 1em;font-weight:500;color:${CREAM}}
`;

function fontPath(name, w) { return `${RB}/roboto-latin-${w}-normal.woff2`; }

const ICON = {
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.6A8 8 0 1 1 21 12z"/>',
  bag: '<path d="M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
};
const chip = (icon, text, style, cls = '') =>
  `<div class="chip ${cls}" style="${style}"><span class="dot"><svg viewBox="0 0 24 24">${ICON[icon]}</svg></span>${text}</div>`;

// Fixes painted over the source screenshots, in source-image pixels.
const PATCH = {
  // An orange pen stroke crosses the cash-on-delivery banner: redraw the banner.
  shop: `
    <div style="position:absolute;left:${851 - SX}px;top:${415 - SY}px;width:40px;height:90px;background:${CREAM}"></div>
    <div style="position:absolute;left:${70 - SX}px;top:${367 - SY}px;width:781px;height:128px;background:${NAVY};border-radius:16px">
      <div style="position:absolute;inset:9px;border:2.5px dashed ${GOLD_L};border-radius:9px"></div>
      <svg viewBox="0 0 24 24" style="position:absolute;left:30px;top:44px;width:44px;height:40px;fill:none;stroke:${GOLD_L};stroke-width:1.9">
        <rect x="2" y="6" width="20" height="12" rx="1"/><circle cx="12" cy="12" r="2.6"/><path d="M5.5 9v6M18.5 9v6"/></svg>
      <div style="position:absolute;left:101px;top:29px;color:#fff;font-size:30.5px;font-weight:500;letter-spacing:.012em">Cash on delivery</div>
      <div style="position:absolute;left:101px;top:73px;color:#D9DCE2;font-size:21.5px;letter-spacing:.02em">Pay the courier when it arrives. We call to confirm first.</div>
    </div>`,
  // Test-data variant name in the bag: show the product name like the row below does.
  bag: `<div style="position:absolute;left:${268 - SX}px;top:${328 - SY}px;width:420px;height:34px;background:#fff;color:#6B7280;font-size:21.5px;line-height:34px;padding-left:5px;letter-spacing:.01em">White BMW M4 GT3 model Alloy Car</div>`,
};

// A phone at (x,y) whose screen is `w` px wide.
function phone(shot, x, y, w, extra = '') {
  const s = w / SW, h = SH * s, bz = Math.round(w * 0.035), r = Math.round(w * 0.12);
  return `<div class="phone" style="left:${x - bz}px;top:${y - bz}px;width:${w + 2 * bz}px;height:${h + 2 * bz}px;border-radius:${r + bz}px;${extra}">
    <div class="screen" style="left:${bz}px;top:${bz}px;width:${w}px;height:${h}px;border-radius:${r}px">
      <div class="inner" style="transform:scale(${s})"><img class="shot" src="screens/${shot}.png">${PATCH[shot] || ''}</div>
    </div></div>`;
}
const phoneH = (w) => (SH * w) / SW;

function page(name, w, h, bodyCls, html) {
  fs.writeFileSync(path.join(ROOT, `${name}.html`),
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px}${css}</style></head>
<body class="${bodyCls} weave">${html}</body></html>`);
}

// ---------- Phone: 1080 x 1920 ----------
const PW = 1080, PH = 1920;
const head = (eyebrow, title, sub, top = 120) => `
  <div style="position:absolute;left:90px;right:90px;top:${top}px;text-align:center">
    <div class="eyebrow" style="font-size:26px;margin-bottom:26px">${eyebrow}</div>
    <h1 style="font-size:96px">${title}</h1>
    ${sub ? `<div class="sub" style="font-size:34px;margin-top:26px">${sub}</div>` : ''}
  </div>`;
const stitchP = `<div class="stitch" style="inset:28px"></div>`;
const pw = 590, px = (PW - pw) / 2, py = 505;

page('phone-1', PW, PH, 'bg-navy', `${stitchP}
  <div class="brand" style="position:absolute;top:96px;left:0;right:0;justify-content:center;font-size:34px">
    <img src="${LOGO}" style="width:76px;height:76px">Dimensional Pocket</div>
  <div style="position:absolute;left:80px;right:80px;top:200px;text-align:center">
    <h1 style="font-size:100px">Collectibles &amp; gadgets, <em>delivered</em></h1>
    <div class="sub" style="font-size:34px;margin-top:26px">Shop die-cast cars, retro gadgets and baby items</div>
  </div>
  ${phone('shop', px, py + 40, pw)}
  ${chip('cash', 'Cash on delivery', 'left:44px;top:1180px;font-size:30px', 'gold')}
  ${chip('truck', 'Delivery from ৳75', 'right:44px;top:1500px;font-size:30px')}`);

page('phone-2', PW, PH, 'bg-cream', `<div class="stitch" style="inset:28px;opacity:.6"></div>
  ${head('Cash on delivery', 'Pay cash <em>when it arrives</em>', 'No card, no advance. We call to confirm before we ship.')}
  ${phone('product', px, py + 40, pw)}
  ${chip('phone', 'We call to confirm', 'left:44px;top:1330px;font-size:30px')}
  ${chip('truck', 'Delivery from ৳75', 'right:44px;top:1000px;font-size:30px', 'gold')}`);

page('phone-3', PW, PH, 'bg-navy', `${stitchP}
  ${head('Easy checkout', 'Fill your bag, <em>check out fast</em>', 'Delivery ৳75 inside Dhaka, ৳120 everywhere else')}
  ${phone('bag', px, py + 40, pw)}
  ${chip('bag', '2 items · ৳2,500', 'right:44px;top:1180px;font-size:30px', 'gold')}
  ${chip('truck', 'Nationwide delivery', 'left:44px;top:1400px;font-size:30px')}`);

page('phone-4', PW, PH, 'bg-cream', `<div class="stitch" style="inset:28px;opacity:.6"></div>
  ${head('Here to help', 'Help is <em>one tap away</em>', 'Call, WhatsApp or Messenger us about any order')}
  ${phone('contact', px, py + 40, pw)}
`);

page('phone-5', PW, PH, 'bg-navy', `${stitchP}
  ${head('Dimensional Pocket', 'Shop now, <em>pay at your door</em>', '', 120)}
  <div class="pills" style="position:absolute;top:430px;left:0;right:0;justify-content:center;font-size:28px">
    <span class="pill">Cash on delivery</span><span class="pill">Call to confirm</span><span class="pill">Nationwide</span></div>
  ${phone('shop', 90, 660, 520, 'transform:rotate(-7deg)')}
  ${phone('product', 470, 760, 520, 'transform:rotate(6deg)')}`);

// ---------- Tablet: designed at 1920 x 1080, rendered at 1x (7") and 4/3x (10") ----------
const TW = 1920, TH = 1080;
const tHead = (eyebrow, title, sub, extra = '') => `
  <div style="position:absolute;left:150px;width:820px;top:50%;transform:translateY(-50%)">
    <div class="brand" style="font-size:28px;margin-bottom:56px"><img src="${LOGO}" style="width:62px;height:62px">Dimensional Pocket</div>
    <div class="eyebrow" style="font-size:22px;margin-bottom:22px">${eyebrow}</div>
    <h1 style="font-size:100px">${title}</h1>
    <div class="sub" style="font-size:32px;margin-top:28px;max-width:720px">${sub}</div>${extra}
  </div>`;
const stitchT = `<div class="stitch" style="inset:26px"></div>`;
const tpw = 400;
const ty = (TH - phoneH(tpw)) / 2;

page('tablet-1', TW, TH, 'bg-navy', `${stitchT}
  ${tHead('Gadgets & collectibles', 'Curated finds, <em>delivered</em>', 'Die-cast cars, retro gadgets and baby items, with cash on delivery across Bangladesh.',
    `<div class="pills" style="margin-top:44px;font-size:24px"><span class="pill">Cash on delivery</span><span class="pill">Call to confirm</span><span class="pill">Nationwide</span></div>`)}
  ${phone('product', 1150, ty + 40, tpw * 0.9, 'transform:rotate(-5deg)')}
  ${phone('shop', 1460, ty, tpw)}`);

page('tablet-2', TW, TH, 'bg-cream', `<div class="stitch" style="inset:26px;opacity:.6"></div>
  ${tHead('Cash on delivery', 'Pay <em>when it arrives</em>', 'No card, no advance payment. We call you to confirm before anything ships.')}
  ${phone('product', 1240, ty, tpw)}
  ${chip('phone', 'We call to confirm', 'left:1090px;top:780px;font-size:26px')}
  ${chip('cash', 'Pay the courier', 'left:1520px;top:230px;font-size:26px', 'gold')}`);

page('tablet-3', TW, TH, 'bg-navy', `${stitchT}
  ${tHead('Easy checkout', 'Fill your bag, <em>check out fast</em>', 'Delivery ৳75 inside Dhaka and ৳120 everywhere else, added at checkout.')}
  ${phone('bag', 1240, ty, tpw)}
  ${chip('bag', '2 items · ৳2,500', 'left:1520px;top:640px;font-size:26px', 'gold')}
  ${chip('truck', 'Nationwide delivery', 'left:960px;top:600px;font-size:26px')}`);

page('tablet-4', TW, TH, 'bg-cream', `<div class="stitch" style="inset:26px;opacity:.6"></div>
  ${tHead('Here to help', 'Help is <em>one tap away</em>', 'Questions about a product, an order or delivery? Call, WhatsApp or Messenger us.')}
  ${phone('contact', 1240, ty, tpw)}
  ${chip('chat', 'WhatsApp & Messenger', 'left:1010px;top:880px;font-size:26px', 'gold')}`);

// ---------- Feature graphic: 1024 x 500 ----------
page('feature-graphic', 1024, 500, 'bg-navy', `<div class="stitch" style="inset:14px;border-width:2px;border-radius:22px"></div>
  <div style="position:absolute;left:64px;top:50%;transform:translateY(-50%);width:560px">
    <div class="brand" style="font-size:22px;margin-bottom:26px"><img src="${LOGO}" style="width:52px;height:52px">Dimensional Pocket</div>
    <h1 style="font-size:52px;max-width:520px">Shop now, <em>pay at your door</em></h1>
    <div class="sub" style="font-size:20px;margin-top:16px">Gadgets & collectibles · Cash on delivery</div>
  </div>
  ${phone('shop', 620, 60, 210, 'transform:rotate(-6deg)')}
  ${phone('product', 785, 100, 210, 'transform:rotate(5deg)')}`);

console.log('ok');
