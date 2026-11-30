// Draws the neon mid-air clash frame for 'Drown the Moon' (hbv33_uminari).
// Usage: node draw-drown-the-moon-clash.js <png-dir> [jpg-dir]  (PNG at 3840x2160, JPEG at 1920x1080)
const { chromium } = require('playwright');
const OUT = process.argv[2], JPG = process.argv[3];
let seed = 31;
const rnd = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
const W = 1920, H = 1080, CX = 960, HZ = 905;
const C = '#3fe0ff', CL = '#9ff8ff', M = '#ff2bd6', P = '#ff1f6e', INK = '#04050d';
const IMPACT = [963, 469];

const defs = `<defs>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="11" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="soft6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="bokeh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<radialGradient id="moon" cx="48%" cy="42%" r="58%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d4fbff"/><stop offset=".82" stop-color="${C}"/><stop offset="1" stop-color="#7a3cff"/></radialGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05020f"/><stop offset=".6" stop-color="#1c0642"/><stop offset="1" stop-color="#4a0b63"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0b30"/><stop offset="1" stop-color="#010208"/></linearGradient>
<radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
</defs>`;

const path = pts => 'M' + pts.map(p => p.join(' ')).join(' L');
// Each fighter part is drawn twice: a glowing rim colour underneath, then ink on top.
function fighter(f, x, y, s) {
  let rim = '', body = '';
  for (const [pts, w0] of f.limbs) {
    const w = w0 < 30 ? w0 * 1.4 : w0; // arms and legs thicker than the base sketch
    rim += `<path d="${path(pts)}" fill="none" stroke="${f.rim}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
    body += `<path d="${path(pts)}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  for (const d of f.shapes) { rim += `<path d="${d}" fill="none" stroke="${f.rim}" stroke-width="5" stroke-linejoin="round"/>`; body += `<path d="${d}" fill="${INK}"/>`; }
  for (const [cx, cy, r] of f.circles) { rim += `<circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="${f.rim}"/>`; body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${s})">${f.behind}<g filter="url(#glow)">${rim}</g>${body}${f.front}</g>`;
}

const A = { // our shinobi: hooded coat, hot-pink scarf, magenta blade, cyan rim; flying right
  rim: C,
  behind: `<path d="M54 -72 C0 -96 -80 -70 -150 -100 C-190 -116 -230 -98 -262 -112 L-256 -98 C-226 -86 -188 -104 -148 -88 C-78 -58 -2 -84 54 -62 Z" fill="${P}" filter="url(#glow)"/>`,
  shapes: ['M30 -58 C-20 -62 -92 -42 -162 -18 C-124 0 -152 30 -180 46 C-112 48 -52 30 -4 12 Z', 'M50 -100 C20 -114 -12 -104 -44 -114 C-14 -92 18 -88 48 -84 Z'],
  limbs: [[[[0, 0], [42, -52]], 34], [[[42, -52], [92, -58], [132, -62]], 13], [[[36, -48], [2, -30], [-30, -12]], 12], [[[0, 0], [-52, 22], [-114, 12]], 16], [[[0, 0], [-18, 44], [-70, 62]], 15]],
  circles: [[64, -84, 21]],
  front: `<line x1="134" y1="-62" x2="258" y2="-70" stroke="${M}" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/><line x1="134" y1="-62" x2="258" y2="-70" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><line x1="118" y1="-61" x2="140" y2="-63" stroke="#1d1f38" stroke-width="7" stroke-linecap="round"/><line x1="72" y1="-89" x2="83" y2="-87" stroke="${CL}" stroke-width="2.6" stroke-linecap="round" filter="url(#glow)"/>`
};
let swirl = '';
for (let i = 0; i < 4; i++) { const r = 24 + i * 9; swirl += `<path d="M${-134 + r} -64 A${r} ${r * 0.8} 0 1 0 ${-134 - r * 0.2} ${-64 + r * 0.78}" fill="none" stroke="${i % 2 ? CL : C}" stroke-width="${3 - i * 0.5}" stroke-opacity="${0.95 - i * 0.18}" filter="url(#glow)" transform="rotate(${i * 70} -134 -64)"/>`; }
const B = { // the rival: ponytail, short jacket, cyan water fist, magenta rim; flying left
  rim: M,
  behind: `<path d="M-56 -100 C-10 -128 60 -110 140 -136 C172 -146 202 -132 232 -142 L226 -128 C198 -120 170 -132 140 -122 C60 -96 -10 -110 -50 -80 Z" fill="${INK}" stroke="${M}" stroke-width="4" filter="url(#glow)"/><path d="M-4 -10 C40 -22 92 0 152 -18 L150 -6 C94 12 40 -8 -4 0 Z" fill="${C}" filter="url(#glow)"/>`,
  shapes: ['M-30 -56 C10 -50 50 -30 96 -14 C72 0 82 18 102 30 C54 30 20 18 -2 8 Z'],
  limbs: [[[[0, 0], [-42, -52]], 34], [[[-42, -52], [-92, -58], [-128, -64]], 14], [[[-36, -48], [-2, -26], [26, -6]], 12], [[[0, 0], [52, 24], [114, 14]], 16], [[[0, 0], [22, 46], [74, 66]], 15]],
  circles: [[-64, -86, 20], [-134, -64, 15]],
  front: `<circle cx="-134" cy="-64" r="17" fill="${C}" opacity=".55" filter="url(#glow)"/>${swirl}<line x1="-72" y1="-91" x2="-83" y2="-89" stroke="${M}" stroke-width="2.6" stroke-linecap="round" filter="url(#glow)"/>`
};

function clash() {
  let s = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#sky)"/>`;
  for (let i = 0; i < 80; i++) s += `<circle cx="${rnd() * W}" cy="${rnd() * 600}" r="${0.6 + rnd() * 1.3}" fill="#fff" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`;
  for (const [x, y, rx, ry] of [[160, 140, 420, 90], [1760, 120, 420, 100], [1500, 40, 300, 60], [380, 40, 320, 60]]) {
    s += `<ellipse cx="${x}" cy="${y + 28}" rx="${rx}" ry="${ry * 0.5}" fill="${M}" opacity=".22" filter="url(#soft)"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0a0320" opacity=".92" filter="url(#soft6)"/>`;
  }
  s += `<path d="M1630 60 L1590 160 L1626 190 L1560 300 L1590 330 L1530 450" fill="none" stroke="${M}" stroke-width="4" stroke-linejoin="round" filter="url(#glow)"/><path d="M1630 60 L1590 160 L1626 190 L1560 300 L1590 330 L1530 450" fill="none" stroke="#fff" stroke-width="1.4"/>`;
  s += `<circle cx="${CX}" cy="440" r="460" fill="${C}" opacity=".15" filter="url(#soft)"/><circle cx="${CX}" cy="440" r="330" fill="url(#moon)"/>`;
  for (const [x, y, r] of [[860, 330, 40], [1060, 300, 28], [1040, 520, 48], [870, 560, 24], [1150, 420, 20]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fdcf0" opacity=".35"/>`;
  s += `<circle cx="${CX}" cy="440" r="334" fill="none" stroke="${C}" stroke-width="5" filter="url(#glow)"/>`;
  s += `<path d="M780 250 L840 320 L820 390 L900 440 M1000 500 L1080 560 L1140 540 M1080 560 L1100 640" fill="none" stroke="${M}" stroke-width="3" filter="url(#glow)"/>`;
  s += `<rect x="-300" y="${HZ}" width="${W + 600}" height="${H}" fill="url(#sea)"/>`;
  for (let k = 0; k < 24; k++) { const w = 40 + k * 9 + rnd() * 40; s += `<rect x="${CX - w / 2 + (rnd() - .5) * 30}" y="${HZ + 6 + k * 7}" width="${w}" height="2.4" fill="${k % 3 ? CL : M}" opacity="${(0.7 - k * 0.022).toFixed(2)}"/>`; }
  for (let j = 0; j < 8; j++) { let d = `M -300 ${HZ + 24 + j * 22}`; for (let x = -300; x <= W + 300; x += 14) d += ` L ${x} ${(HZ + 24 + j * 22 + Math.sin((x + j * 40) / (100 + j * 14) * 6.283) * (3 + j)).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="${j % 2 ? C : M}" stroke-opacity=".22" stroke-width="1.5"/>`; }
  s += `<path d="M928 ${HZ} C944 840 930 800 948 770 L972 770 C990 800 976 840 992 ${HZ} Z" fill="${CL}" opacity=".3" filter="url(#soft6)"/>`;
  for (const [x, sc] of [[220, .8], [1700, .7]]) s += `<g transform="translate(${x} ${HZ}) scale(${sc})"><rect x="-60" y="-40" width="120" height="40" fill="${INK}"/><path d="M-90 -36 Q-40 -46 0 -62 Q40 -46 90 -36" fill="${INK}" stroke="${M}" stroke-width="2.5" filter="url(#glow)"/><rect x="-36" y="-92" width="72" height="30" fill="${INK}"/><path d="M-62 -88 Q-30 -98 0 -112 Q30 -98 62 -88" fill="${INK}" stroke="${C}" stroke-width="2.5" filter="url(#glow)"/><circle cx="-20" cy="-20" r="3" fill="${P}" filter="url(#glow)"/><circle cx="20" cy="-20" r="3" fill="${C}" filter="url(#glow)"/></g>`;
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2, r1 = 380 + rnd() * 240, r2 = 1500;
    s += `<line x1="${(IMPACT[0] + Math.cos(a) * r1).toFixed(1)}" y1="${(IMPACT[1] + Math.sin(a) * r1).toFixed(1)}" x2="${(IMPACT[0] + Math.cos(a) * r2).toFixed(1)}" y2="${(IMPACT[1] + Math.sin(a) * r2).toFixed(1)}" stroke="#fff" stroke-opacity="${(0.05 + rnd() * 0.12).toFixed(2)}" stroke-width="${(1 + rnd() * 2.5).toFixed(1)}"/>`;
  }
  for (let i = 0; i < 16; i++) { const x = 470 + rnd() * 150, y = 470 + rnd() * 150, L = 420 + rnd() * 380; s += `<line x1="${x}" y1="${y}" x2="${x - L}" y2="${y + 70 + rnd() * 60}" stroke="${M}" stroke-opacity="${(0.2 + rnd() * 0.3).toFixed(2)}" stroke-width="${(1.5 + rnd() * 3.5).toFixed(1)}" stroke-linecap="round" filter="url(#glow)"/>`; }
  for (let i = 0; i < 16; i++) { const x = 1230 + rnd() * 150, y = 460 + rnd() * 150, L = 420 + rnd() * 380; s += `<line x1="${x}" y1="${y}" x2="${x + L}" y2="${y + 70 + rnd() * 60}" stroke="${C}" stroke-opacity="${(0.2 + rnd() * 0.3).toFixed(2)}" stroke-width="${(1.5 + rnd() * 3.5).toFixed(1)}" stroke-linecap="round" filter="url(#glow)"/>`; }
  s += fighter(A, 573, 576, 1.5) + fighter(B, 1196, 564, 1.5);
  s += `<ellipse cx="${IMPACT[0]}" cy="${IMPACT[1]}" rx="980" ry="4" fill="${C}" opacity=".75" filter="url(#soft6)"/><ellipse cx="${IMPACT[0]}" cy="${IMPACT[1]}" rx="560" ry="1.6" fill="#fff" opacity=".9"/>`;
  s += `<ellipse cx="${IMPACT[0]}" cy="${IMPACT[1]}" rx="3" ry="140" fill="${M}" opacity=".5" filter="url(#soft6)"/>`;
  for (let i = 0; i < 18; i++) { const a = rnd() * 6.283, r1 = 14, r2 = 30 + rnd() * 50; s += `<line x1="${(IMPACT[0] + Math.cos(a) * r1).toFixed(1)}" y1="${(IMPACT[1] + Math.sin(a) * r1).toFixed(1)}" x2="${(IMPACT[0] + Math.cos(a) * r2).toFixed(1)}" y2="${(IMPACT[1] + Math.sin(a) * r2).toFixed(1)}" stroke="${i % 2 ? CL : M}" stroke-width="2" filter="url(#glow)"/>`; }
  s += `<circle cx="${IMPACT[0]}" cy="${IMPACT[1]}" r="9" fill="#fff" filter="url(#glow)"/>`;
  for (let i = 0; i < 260; i++) { const x = rnd() * (W + 400) - 200, y = rnd() * (H + 300) - 200; s += `<line x1="${x}" y1="${y}" x2="${x - 18}" y2="${y + 56}" stroke="${CL}" stroke-opacity=".15" stroke-width="1.4"/>`; }
  return `<g transform="rotate(-7 ${CX} 540)">${s}</g>`;
}

function overlay() {
  let s = '';
  for (const [x, y, r, col, op] of [[120, 160, 90, C, .16], [260, 980, 60, M, .18], [1820, 900, 110, C, .14], [1700, 120, 50, M, .2], [80, 640, 40, CL, .2], [1880, 520, 46, M, .14]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}" filter="url(#bokeh)"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".09" style="mix-blend-mode:overlay"/>`;
  return s;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const small = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const html = `<html><body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${clash()}${overlay()}</svg></body></html>`;
  const name = 'drown-the-moon-clash-frame';
  await page.setContent(html);
  await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: 0, y: 0, width: W, height: H } });
  if (JPG) { await small.setContent(html); await small.screenshot({ path: `${JPG}/${name}.jpg`, type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: W, height: H } }); }
  await browser.close();
})();
