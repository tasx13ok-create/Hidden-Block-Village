// Draws the neon start and end frames for 'Drown the Moon' (hbv33_uminari).
// Usage: node draw-drown-the-moon.js <png-dir> [jpg-dir]  (PNG at 3840x2160, JPEG at 1920x1080)
const { chromium } = require('playwright');
const OUT = process.argv[2], JPG = process.argv[3];
let seed = 11;
const rnd = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
const W = 1920, H = 1080, HZ = 760, CX = 960, FEET = 905;
const C = '#3fe0ff', CL = '#9ff8ff', M = '#ff2bd6', P = '#ff1f6e', INK = '#04050d';

const defs = `<defs>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="11" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="big" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="30" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="soft6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<radialGradient id="moon" cx="48%" cy="42%" r="58%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d4fbff"/><stop offset=".82" stop-color="${C}"/><stop offset="1" stop-color="#7a3cff"/></radialGradient>
<linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05020f"/><stop offset=".62" stop-color="#1c0642"/><stop offset="1" stop-color="#4a0b63"/></linearGradient>
<linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02030c"/><stop offset=".7" stop-color="#0c0e38"/><stop offset="1" stop-color="#2a1252"/></linearGradient>
<linearGradient id="seaA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0b30"/><stop offset="1" stop-color="#010208"/></linearGradient>
<linearGradient id="seaB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081640"/><stop offset="1" stop-color="#03081c"/></linearGradient>
<linearGradient id="col" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C}" stop-opacity=".35"/><stop offset="1" stop-color="#d4fbff" stop-opacity=".9"/></linearGradient>
<radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
</defs>`;

const wave = (y, amp, len, ph, stroke, op, w) => {
  let d = `M -20 ${y}`;
  for (let x = -20; x <= W + 20; x += 12) d += ` L ${x} ${(y + Math.sin((x + ph) / len * 2 * Math.PI) * amp).toFixed(1)}`;
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${w}"/>`;
};

const fin = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
<path d="M0 0 C8 -26 22 -58 48 -74 C42 -44 48 -18 68 0 Z" fill="${INK}" stroke="${C}" stroke-width="2.4" vector-effect="non-scaling-stroke" filter="url(#glow)"/>
<path d="M-30 4 Q-60 0 -100 6 M80 4 Q110 2 140 8" fill="none" stroke="${CL}" stroke-opacity=".5" stroke-width="2" vector-effect="non-scaling-stroke"/></g>`;

const village = (x0, s) => {
  let g = `<g transform="translate(${x0} ${HZ}) scale(${s})">`;
  const towers = [[0, 3, 70], [120, 2, 50], [-110, 2, 44], [220, 1, 36], [-200, 1, 30]];
  for (const [dx, tiers, w] of towers) {
    let y = 0;
    g += `<rect x="${dx - 3}" y="-6" width="6" height="12" fill="${INK}"/>`;
    for (let t = 0; t < tiers; t++) {
      const ww = w * (1 - t * 0.22), hh = 26;
      g += `<rect x="${dx - ww * 0.55}" y="${y - hh}" width="${ww * 1.1}" height="${hh}" fill="${INK}"/>`;
      g += `<circle cx="${dx - ww * 0.25}" cy="${y - hh / 2}" r="3" fill="${t % 2 ? C : P}" filter="url(#glow)"/><circle cx="${dx + ww * 0.25}" cy="${y - hh / 2}" r="3" fill="${t % 2 ? P : C}" filter="url(#glow)"/>`;
      const ry = y - hh;
      g += `<path d="M${dx - ww} ${ry + 4} Q${dx - ww * 0.6} ${ry - 4} ${dx} ${ry - 16} Q${dx + ww * 0.6} ${ry - 4} ${dx + ww} ${ry + 4}" fill="${INK}" stroke="${t % 2 ? C : M}" stroke-width="2.5" filter="url(#glow)"/>`;
      y = ry - 10;
    }
    g += `<line x1="${dx}" y1="${y}" x2="${dx}" y2="${y - 22}" stroke="${M}" stroke-width="2" filter="url(#glow)"/>`;
    for (let k = 0; k < 6; k++) g += `<rect x="${dx - 10 + rnd() * 20}" y="${10 + k * 9}" width="${8 + rnd() * 14}" height="2" fill="${k % 2 ? C : M}" opacity="${0.5 - k * 0.07}"/>`;
  }
  return g + '</g>';
};

const shinobi = (calm) => {
  const coat = calm
    ? 'M-34 -188 C-46 -176 -50 -140 -50 -112 L-56 -30 L-40 -22 L-30 -52 L30 -52 L40 -22 L56 -30 L46 -112 C46 -140 42 -176 34 -188 Z'
    : 'M-34 -188 C-46 -176 -50 -140 -50 -112 L-58 -44 L-122 -24 L-64 -30 L-30 -52 L30 -52 L52 -40 L46 -112 C46 -140 42 -176 34 -188 Z';
  const hoodTip = calm ? 'M-16 -228 C-26 -218 -28 -206 -22 -196 Z' : 'M-14 -232 C-36 -238 -52 -226 -66 -234 C-50 -218 -30 -212 -14 -216 Z';
  const scarf = calm
    ? ['M-8 -190 C-14 -160 -8 -130 -16 -96 L-5 -96 C3 -130 -3 -160 4 -190 Z', 'M3 -188 C7 -160 3 -140 9 -114 L17 -116 C13 -142 15 -162 13 -188 Z']
    : ['M-6 -196 C-60 -214 -124 -176 -214 -196 L-208 -182 C-128 -162 -66 -198 -6 -184 Z', 'M-6 -190 C-52 -196 -98 -158 -176 -160 L-172 -149 C-102 -148 -58 -180 -6 -180 Z'];
  const blade = calm ? [62, -100, 80, -2] : [62, -100, 176, -12];
  const rimOp = calm ? 1 : .85;
  return `<g transform="translate(${CX} ${FEET})">
<path d="${hoodTip}" fill="${INK}"/>
<path d="${coat}" fill="${INK}"/>
<path d="M-28 -56 L-12 -56 L-18 0 L-38 0 Z M12 -56 L28 -56 L42 0 L22 0 Z" fill="${INK}"/>
<path d="M-20 -196 C-24 -228 -4 -246 10 -240 C24 -234 26 -210 20 -196 Z" fill="${INK}"/>
<path d="M-32 -182 Q-56 -150 -50 -108" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
<path d="M32 -182 Q58 -150 60 -104" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
<path d="${coat}" fill="none" stroke="${C}" stroke-opacity="${rimOp}" stroke-width="1.8" filter="url(#glow)"/>
<path d="M-20 -196 C-24 -228 -4 -246 10 -240 C24 -234 26 -210 20 -196" fill="none" stroke="${C}" stroke-opacity="${rimOp}" stroke-width="1.6" filter="url(#glow)"/>
${scarf.map(d => `<path d="${d}" fill="${P}" filter="url(#glow)"/>`).join('')}
<line x1="-8" y1="-214" x2="10" y2="-214" stroke="${CL}" stroke-width="2.6" stroke-linecap="round" filter="url(#glow)"/>
<line x1="${blade[0]}" y1="${blade[1]}" x2="${blade[2]}" y2="${blade[3]}" stroke="${M}" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
<line x1="${blade[0]}" y1="${blade[1]}" x2="${blade[2]}" y2="${blade[3]}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
<line x1="52" y1="-110" x2="68" y2="-92" stroke="#1d1f38" stroke-width="7" stroke-linecap="round"/>
</g>`;
};

const rings = (list) => list.map(([rx, ry, op]) => `<ellipse cx="${CX}" cy="${FEET}" rx="${rx}" ry="${ry}" fill="none" stroke="${CL}" stroke-opacity="${op}" stroke-width="2.4" filter="url(#glow)"/>`).join('');

function startFrame() {
  seed = 11;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyA)"/>`;
  for (let i = 0; i < 90; i++) s += `<circle cx="${rnd() * W}" cy="${rnd() * 520}" r="${0.6 + rnd() * 1.3}" fill="#fff" opacity="${0.3 + rnd() * 0.5}"/>`;
  s += `<circle cx="${CX}" cy="340" r="430" fill="${C}" opacity=".16" filter="url(#soft)"/>`;
  s += `<circle cx="${CX}" cy="340" r="300" fill="url(#moon)"/>`;
  for (const [x, y, r] of [[880, 270, 38], [1040, 230, 26], [1010, 410, 44], [890, 430, 22], [1100, 330, 18]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fdcf0" opacity=".35"/>`;
  s += `<circle cx="${CX}" cy="340" r="304" fill="none" stroke="${C}" stroke-width="5" filter="url(#glow)"/>`;
  s += `<path d="M790 170 L850 240 L832 300 L905 360 L888 430 L940 500 M905 360 L990 330 L1060 380 M1060 380 L1120 340 M940 500 L1010 560" fill="none" stroke="${M}" stroke-width="3.2" stroke-linejoin="round" filter="url(#glow)"/>`;
  for (const [x, y, rx, ry] of [[220, 120, 380, 90], [520, 60, 300, 70], [1650, 110, 360, 90], [1380, 50, 280, 60], [120, 300, 260, 60], [1820, 320, 260, 60]]) {
    s += `<ellipse cx="${x}" cy="${y + 26}" rx="${rx}" ry="${ry * 0.5}" fill="${M}" opacity=".22" filter="url(#soft)"/>`;
    s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0a0320" opacity=".92" filter="url(#soft6)"/>`;
  }
  s += `<path d="M330 70 L372 170 L344 200 L410 300 L384 330 L452 470 L430 500 L470 560" fill="none" stroke="${M}" stroke-width="4.5" stroke-linejoin="round" filter="url(#glow)"/>`;
  s += `<path d="M330 70 L372 170 L344 200 L410 300 L384 330 L452 470 L430 500 L470 560" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
  s += `<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#seaA)"/>`;
  s += village(1580, 0.9);
  for (let k = 0; k < 42; k++) { const w = 30 + k * 7 + rnd() * 40; s += `<rect x="${CX - w / 2 + (rnd() - .5) * 24}" y="${HZ + 8 + k * 7.4}" width="${w}" height="2.6" fill="${k % 3 ? CL : M}" opacity="${(0.75 - k * 0.014).toFixed(2)}"/>`; }
  for (let j = 0; j < 15; j++) s += wave(HZ + 26 + j * 21, 3 + j * 0.7, 110 + j * 12, j * 37, j % 2 ? C : M, 0.22, 1.5);
  for (let i = 0; i < 6; i++) s += `<ellipse cx="${CX}" cy="${HZ + 14}" rx="${80 + i * 46}" ry="${9 + i * 5}" fill="none" stroke="${i % 2 ? M : C}" stroke-opacity="${0.7 - i * 0.1}" stroke-width="2" filter="url(#glow)"/>`;
  s += `<path d="M836 ${HZ + 12} C884 700 858 636 902 586 L1018 586 C1062 636 1036 700 1084 ${HZ + 12} Z" fill="url(#col)" filter="url(#soft6)"/>`;
  s += `<path d="M912 ${HZ + 8} C930 700 916 640 940 592 L980 592 C1004 640 990 700 1008 ${HZ + 8} Z" fill="${CL}" opacity=".35" filter="url(#glow)"/>`;
  for (let i = 0; i < 15; i++) { const y = HZ + 6 - i * 12, w = 120 - i * 4.6; s += `<path d="M${CX - w} ${y} Q${CX} ${y + 13} ${CX + w} ${y - 7}" fill="none" stroke="${i % 3 ? CL : M}" stroke-width="2.6" stroke-opacity=".85" filter="url(#glow)"/>`; }
  for (let i = 0; i < 40; i++) s += `<circle cx="${CX + (rnd() - .5) * 160}" cy="${590 + (rnd() - .5) * 70}" r="${1.5 + rnd() * 3.5}" fill="${CL}" opacity="${0.4 + rnd() * 0.5}" filter="url(#glow)"/>`;
  s += fin(700, 935, 1, false) + fin(1230, 965, 1.15, true) + fin(1085, 870, 0.62, false);
  s += rings([[42, 7, .6], [74, 12, .35]]);
  s += shinobi(false);
  for (let i = 0; i < 280; i++) { const x = rnd() * (W + 200), y = rnd() * H - 60; s += `<line x1="${x}" y1="${y}" x2="${x - 15}" y2="${y + 48}" stroke="${CL}" stroke-opacity=".17" stroke-width="1.4"/>`; }
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return s;
}

function endFrame() {
  seed = 23;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyB)"/>`;
  for (let i = 0; i < 460; i++) { const r = rnd() < 0.06 ? 1.8 + rnd() * 1.4 : 0.5 + rnd() * 1.1; const col = rnd() < 0.12 ? (rnd() < .5 ? C : M) : '#fff'; s += `<circle cx="${rnd() * W}" cy="${rnd() * (HZ - 20)}" r="${r.toFixed(2)}" fill="${col}" opacity="${(0.35 + rnd() * 0.65).toFixed(2)}"${r > 1.8 ? ' filter="url(#glow)"' : ''}/>`; }
  s += `<path d="M-50 300 C300 200 600 380 960 260 C1300 150 1600 330 1980 230" fill="none" stroke="${M}" stroke-opacity=".14" stroke-width="70" filter="url(#soft)"/>`;
  s += `<path d="M-50 380 C340 290 620 450 960 340 C1320 240 1580 400 1980 320" fill="none" stroke="${C}" stroke-opacity=".12" stroke-width="60" filter="url(#soft)"/>`;
  s += `<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#seaB)"/>`;
  s += village(1580, 0.9);
  s += `<ellipse cx="${CX}" cy="1000" rx="760" ry="250" fill="${C}" opacity=".38" filter="url(#soft)"/>`;
  for (let i = -4; i <= 4; i++) s += `<path d="M${CX + i * 36 - 14} 975 L${CX + i * 150 - 34} ${HZ + 4} L${CX + i * 150 + 34} ${HZ + 4} L${CX + i * 36 + 14} 975 Z" fill="#d4fbff" opacity=".09" filter="url(#soft6)"/>`;
  s += `<ellipse cx="${CX}" cy="985" rx="380" ry="112" fill="url(#moon)" opacity=".7" filter="url(#soft6)"/>`;
  for (const [x, y, rx, ry] of [[870, 962, 50, 15], [1060, 1004, 64, 19], [1004, 948, 30, 9], [902, 1022, 28, 8], [1150, 960, 22, 7]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7fcfe6" opacity=".4" filter="url(#soft6)"/>`;
  for (let j = 0; j < 9; j++) s += wave(925 + j * 15, 4, 140 + j * 9, j * 53, '#06315c', 0.55, 3);
  for (let i = 0; i < 90; i++) s += `<circle cx="${rnd() * W}" cy="${HZ + 6 + rnd() * 120}" r="${0.5 + rnd() * 1}" fill="#fff" opacity="${(0.15 + rnd() * 0.35).toFixed(2)}"/>`;
  for (let j = 0; j < 6; j++) s += wave(HZ + 20 + j * 24, 1.2, 220, j * 41, C, 0.12, 1.2);
  s += `<rect y="${HZ - 26}" width="${W}" height="54" fill="#cfefff" opacity=".1" filter="url(#soft)"/>`;
  for (const [x, y, rx] of [[420, 860, 260], [1520, 880, 300], [760, 820, 160], [1220, 830, 180]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="26" fill="#bfefff" opacity=".1" filter="url(#soft)"/>`;
  s += rings([[112, 16, .95], [250, 36, .55], [430, 62, .28]]);
  s += shinobi(true);
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return s;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const small = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [name, fn] of [['drown-the-moon-start-frame', startFrame], ['drown-the-moon-end-frame', endFrame]]) {
    await page.setContent(`<html><body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${fn()}</svg></body></html>`);
    await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: 0, y: 0, width: W, height: H } });
    if (JPG) { await small.setContent(await page.content()); await small.screenshot({ path: `${JPG}/${name}.jpg`, type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: W, height: H } }); }
  }
  await browser.close();
})();
