/* ===== Fuze Tower art: night-time themes, guards, glass, lift, lasers, spare fuse ===== */
const TTHEMES = [
  { name: 'Garage', sub: 'Levels P1 to P8', accent: '#ffd166', bg: '#1a1d22', bg2: '#060709', frame: '#3b4048',
    floor: { k: 'plate', a: '#4a4f57', b: '#454a52', g: '#202328' },
    wall: { k: 'crate', top: '#d9a35f', top2: '#c48f4f', side: '#8a5f2c', line: '#5c3d1b' },
    col: { k: 'concrete', top: '#8d9199', side: '#5c6068', band: 1 },
    amb: [78, 84, 100], mote: { k: 'dust', c: '255,240,210' }, line: '#e0b93a' },
  { name: 'Loading Dock', sub: 'Deliveries', accent: '#ff9f5a', bg: '#221a14', bg2: '#090605', frame: '#4a3d33',
    floor: { k: 'flag', a: '#5a5650', b: '#524e48', g: '#26231f' },
    wall: { k: 'crate', top: '#d9a35f', top2: '#c48f4f', side: '#8a5f2c', line: '#5c3d1b' },
    col: { k: 'iron' }, stripes: '#e9c93a',
    amb: [118, 100, 88], mote: { k: 'dust', c: '255,225,190' } },
  { name: 'Lobby', sub: 'Ground floor', accent: '#e8c872', bg: '#1d1a16', bg2: '#080706', frame: '#4b4336',
    floor: { k: 'tile', a: '#7a7265', b: '#71695d', g: '#3f3a33' },
    wall: { k: 'stone', top: '#7b8c74', top2: '#6f8068', side: '#4a5a45', line: '#33402f' },
    col: { k: 'marble', top: '#efe9dd', side: '#b9ae99', trim: '#c9a54a' },
    amb: [70, 66, 74], mote: { k: 'dust', c: '255,240,215' } },
  { name: 'Offices', sub: 'Floor 12', accent: '#7fd1ff', bg: '#121824', bg2: '#04060a', frame: '#38445a',
    floor: { k: 'tile', a: '#34445e', b: '#2f3d55', g: '#18202e' },
    wall: { k: 'metal', top: '#c9ced6', top2: '#b6bcc6', side: '#6f7682', line: '#454b55', rivet: '#eef1f5' },
    col: { k: 'iron' },
    amb: [82, 90, 118], mote: { k: 'dust', c: '230,240,255' } }
];
const CAR_COLS = ['#c8323c', '#2f6fd6', '#e9e4d8', '#e7b416', '#3c9a5f', '#8a929e', '#22262d', '#d9692b'];

/* a fixed column: never moves. Concrete with a hazard band, or polished marble. Iron falls back to Fuze's pillar. */
function paintColumn(c, s, hh, th) {
  const cl = th.col || {};
  if (cl.k === 'iron' || !cl.k) return paintPillar(c, s, hh, th);
  const p = Math.max(1, Math.round(s * .05)), w = s - 2 * p, tp = s - p, r = s * .06;
  // front face
  const fg = c.createLinearGradient(0, tp, 0, s + hh);
  fg.addColorStop(0, shade(cl.side, .05)); fg.addColorStop(1, shade(cl.side, -.35));
  c.fillStyle = fg; rr(c, p, tp - r * 2, w, hh + r * 2 + p, r); c.fill();
  if (cl.band) { // black and yellow hazard band
    c.save(); c.beginPath(); c.rect(p, tp + hh * .2, w, hh * .55); c.clip();
    c.fillStyle = '#e9c93a'; c.fillRect(p, tp, w, hh);
    c.fillStyle = '#1c1d20';
    for (let x = -hh; x < s + hh; x += hh * .9) { c.beginPath(); c.moveTo(x, tp + hh); c.lineTo(x + hh * .45, tp + hh); c.lineTo(x + hh * .9, tp); c.lineTo(x + hh * .45, tp); c.fill(); }
    c.restore();
  }
  if (cl.trim) { c.fillStyle = cl.trim; c.fillRect(p, tp + hh * .78, w, Math.max(1, hh * .14)); }
  // top
  c.save(); rr(c, p, 0, w, tp, r); c.clip();
  const tg = c.createLinearGradient(0, 0, s, tp);
  tg.addColorStop(0, shade(cl.top, .12)); tg.addColorStop(1, shade(cl.top, -.18));
  c.fillStyle = tg; c.fillRect(0, 0, s, s);
  if (cl.k === 'marble') {
    const rnd = mulberry32(99);
    c.strokeStyle = 'rgba(120,110,95,.35)'; c.lineWidth = Math.max(1, s * .012);
    for (let i = 0; i < 4; i++) { c.beginPath(); let x = rnd() * s, y = 0; c.moveTo(x, y); while (y < s) { x += (rnd() - .5) * s * .25; y += s * .12; c.lineTo(x, y); } c.stroke(); }
    c.strokeStyle = cl.trim; c.lineWidth = Math.max(1, s * .03); c.strokeRect(p + s * .1, s * .1, w - s * .2, tp - s * .2);
  } else {
    // concrete: speckles and a cast seam
    const rnd = mulberry32(7);
    for (let i = 0; i < 30; i++) { c.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.08)'; c.fillRect(rnd() * s, rnd() * s, Math.max(1, s * .02), Math.max(1, s * .02)); }
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(p, tp * .5, w, Math.max(1, s * .015));
  }
  c.restore();
  c.lineWidth = Math.max(1, s * .025); c.strokeStyle = 'rgba(255,255,255,.25)'; rr(c, p + .5, .5, w - 1, tp - 1, r); c.stroke();
  c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.8)'; rr(c, p + .5, .5, w - 1, tp + hh - 1, r); c.stroke();
}

/* a parked car, seen from above and a little in front. h: lies left-right. Sprite: (2s x s+hh) or (s x 2s+hh). */
function paintCar(c, s, hh, h, col, rnd) {
  const L = s * 2, W = s, pad = s * .07, side = hh * 1.15;
  c.save();
  if (!h) { c.translate(0, 0); }
  const bw = h ? L - pad * 2 : W - pad * 2, bl = h ? W - pad * 2 : L - pad * 2; // body width on screen, depth on screen
  const x0 = pad, y0 = pad + hh - side * .2;
  const dark = shade(col, -.42), lite = shade(col, .22);
  // wheels peeking out below the body
  c.fillStyle = '#0c0d10';
  if (h) { for (const wx of [.2, .8]) rr(c, x0 + bw * wx - s * .13, y0 + bl - s * .02, s * .26, side + s * .06, s * .05), c.fill(); }
  else { for (const wy of [.18, .82]) { rr(c, x0 - s * .03, y0 + bl * wy - s * .12, s * .1, s * .24, s * .03); c.fill(); rr(c, x0 + bw - s * .07, y0 + bl * wy - s * .12, s * .1, s * .24, s * .03); c.fill(); } }
  // side skirt (the visible front face)
  const sg = c.createLinearGradient(0, y0 + bl - side, 0, y0 + bl + side);
  sg.addColorStop(0, shade(col, -.15)); sg.addColorStop(1, dark);
  c.fillStyle = sg; rr(c, x0, y0 + bl - side * 1.2, bw, side * 2.2, s * .12); c.fill();
  // body top
  const bg = c.createLinearGradient(x0, y0, x0 + bw, y0 + bl);
  bg.addColorStop(0, lite); bg.addColorStop(1, shade(col, -.12));
  c.fillStyle = bg; rr(c, x0, y0, bw, bl, s * .16); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = Math.max(1, s * .02); c.stroke();
  // cabin: windscreen, roof, rear window
  const glass = 'rgba(30,45,60,.92)', gl2 = 'rgba(140,190,230,.35)';
  if (h) {
    const fx = x0 + bw * .27, rx = x0 + bw * .73, cy0 = y0 + bl * .14, cy1 = y0 + bl * .86;
    c.fillStyle = glass; rr(c, fx - s * .13, cy0, (rx - fx) + s * .26, cy1 - cy0, s * .1); c.fill();
    c.fillStyle = gl2; c.beginPath(); c.moveTo(fx - s * .1, cy0 + s * .05); c.lineTo(fx + s * .02, cy0 + s * .05); c.lineTo(fx - s * .04, cy1 - s * .05); c.lineTo(fx - s * .1, cy1 - s * .05); c.fill();
    c.fillStyle = shade(col, .08); rr(c, fx + s * .06, cy0 + s * .03, (rx - fx) - s * .14, cy1 - cy0 - s * .06, s * .07); c.fill();
    // lights
    c.fillStyle = '#fff3c4'; rr(c, x0 + s * .02, y0 + bl * .14, s * .06, bl * .2, s * .02); c.fill(); rr(c, x0 + s * .02, y0 + bl * .66, s * .06, bl * .2, s * .02); c.fill();
    c.fillStyle = '#c4202a'; rr(c, x0 + bw - s * .08, y0 + bl * .14, s * .06, bl * .2, s * .02); c.fill(); rr(c, x0 + bw - s * .08, y0 + bl * .66, s * .06, bl * .2, s * .02); c.fill();
    // door lines on the skirt
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + bw * .5, y0 + bl - side * .9, Math.max(1, s * .015), side * 1.6);
  } else {
    const fy = y0 + bl * .3, ry = y0 + bl * .72, cx0 = x0 + bw * .12, cx1 = x0 + bw * .88;
    c.fillStyle = glass; rr(c, cx0, fy - s * .14, cx1 - cx0, (ry - fy) + s * .28, s * .1); c.fill();
    c.fillStyle = gl2; c.beginPath(); c.moveTo(cx0 + s * .05, fy - s * .1); c.lineTo(cx1 - s * .05, fy - s * .1); c.lineTo(cx1 - s * .1, fy - s * .02); c.lineTo(cx0 + s * .1, fy - s * .02); c.fill();
    c.fillStyle = shade(col, .08); rr(c, cx0 + s * .04, fy + s * .02, cx1 - cx0 - s * .08, (ry - fy) - s * .06, s * .07); c.fill();
    c.fillStyle = '#fff3c4'; rr(c, x0 + bw * .1, y0 + s * .03, bw * .22, s * .06, s * .02); c.fill(); rr(c, x0 + bw * .68, y0 + s * .03, bw * .22, s * .06, s * .02); c.fill();
    c.fillStyle = '#c4202a'; rr(c, x0 + bw * .1, y0 + bl + side * .3, bw * .22, side * .45, s * .02); c.fill(); rr(c, x0 + bw * .68, y0 + bl + side * .3, bw * .22, side * .45, s * .02); c.fill();
    c.fillStyle = '#c9ccd2'; rr(c, x0 + bw * .38, y0 + bl + side * .3, bw * .24, side * .4, s * .02); c.fill(); // number plate
  }
  // highlight
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = Math.max(1, s * .02); rr(c, x0 + s * .04, y0 + s * .04, bw - s * .08, bl - s * .08, s * .13); c.stroke();
  c.restore();
}

/* the lift: a steel cabin standing on one cell of the back row. Doors on the front, a green arrow on the roof.
   y is the top edge of its cell; H the height of its front. open 0..1 */
function drawLift(c, x, y, s, H, open, t, going, inside, locked) {
  const p = s * .04, w = s - p * 2, fy = y + s - H, top = fy - s * .55, r = s * .07;
  // roof (seen from above, foreshortened)
  const rg = c.createLinearGradient(0, top, 0, fy);
  rg.addColorStop(0, '#5f6772'); rg.addColorStop(1, '#8b939f');
  c.fillStyle = rg; rr(c, x + p, top, w, fy - top + r, r); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = Math.max(1, s * .02); c.stroke();
  // arrow lamp on the roof
  const ax = x + s / 2, ay = top + (fy - top) * .5, pulse = going ? .6 + .4 * Math.sin(t * 18) : .75 + .25 * Math.sin(t * 3);
  c.fillStyle = '#10151c'; rr(c, ax - s * .17, ay - s * .12, s * .34, s * .22, s * .05); c.fill();
  if (locked) { // no power or no green signal: a red cross and the doors stay shut
    c.strokeStyle = 'rgba(255,70,60,' + (.7 + .3 * Math.sin(t * 4)) + ')'; c.lineWidth = Math.max(1.5, s * .035); c.lineCap = 'round';
    c.beginPath(); c.moveTo(ax - s * .06, ay - s * .07); c.lineTo(ax + s * .06, ay + s * .05); c.moveTo(ax + s * .06, ay - s * .07); c.lineTo(ax - s * .06, ay + s * .05); c.stroke();
  } else {
    c.fillStyle = 'rgba(90,255,160,' + pulse + ')';
    c.beginPath(); c.moveTo(ax, ay - s * .09); c.lineTo(ax + s * .09, ay + s * .06); c.lineTo(ax - s * .09, ay + s * .06); c.closePath(); c.fill();
  }
  // front: steel frame
  const fg = c.createLinearGradient(x, 0, x + s, 0);
  fg.addColorStop(0, '#77808d'); fg.addColorStop(.5, '#b8c0cb'); fg.addColorStop(1, '#69717e');
  c.fillStyle = fg; c.fillRect(x + p, fy, w, H);
  c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeRect(x + p + .5, fy + .5, w - 1, H - 1);
  // doorway
  const dx = x + s * .17, dw = s * .66, dy = fy + H * .14, dh = H * .86;
  const ig = c.createLinearGradient(0, dy, 0, dy + dh);
  ig.addColorStop(0, '#f6dfac'); ig.addColorStop(.75, '#c09056'); ig.addColorStop(1, '#6b4a2a');
  c.fillStyle = ig; c.fillRect(dx, dy, dw, dh);
  if (inside) { c.save(); c.beginPath(); c.rect(dx, dy, dw, dh); c.clip(); inside(); c.restore(); }
  const half = dw / 2, pw = half * (1 - open);
  const panel = (px, ww) => {
    if (ww < .5) return;
    const g = c.createLinearGradient(px, 0, px + ww, 0);
    g.addColorStop(0, '#9aa3b0'); g.addColorStop(.5, '#dde2ea'); g.addColorStop(1, '#8b94a1');
    c.fillStyle = g; c.fillRect(px, dy, ww, dh);
  };
  panel(dx, pw); panel(dx + dw - pw, pw);
  if (pw > 1) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(dx + pw - .5, dy, 1, dh); c.fillRect(dx + dw - pw - .5, dy, 1, dh); }
  // a lit sill
  c.fillStyle = 'rgba(255,230,170,' + (.25 + .5 * open) + ')'; c.fillRect(dx, dy + dh - Math.max(1, s * .02), dw, Math.max(1, s * .02));
}

/* what a guard will do next: a dotted patrol line, or a curved arrow for a guard about to turn */
function drawGuardPlan(c, ox, oy, s, g, t, alpha) {
  if (!g.alive) return;
  c.save(); c.globalAlpha = alpha;
  if (g.path.length > 1) {
    c.fillStyle = 'rgba(255,214,110,.75)';
    for (let i = 0; i < g.path.length; i++) { const q = g.path[i]; ell(c, ox + (q.x + .5) * s, oy + (q.y + .5) * s, s * .045, s * .045); c.fill(); }
    c.strokeStyle = 'rgba(255,214,110,.45)'; c.lineWidth = Math.max(1, s * .025); c.setLineDash([s * .06, s * .08]);
    c.beginPath(); g.path.forEach((q, i) => { const X = ox + (q.x + .5) * s, Y = oy + (q.y + .5) * s; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
    c.setLineDash([]);
  } else if (g.look && g.look.length > 1) {
    const nf = g.look[(g.li + 1) % g.look.length];
    if (nf !== g.face) {
      const cx = ox + (g.x + .5) * s, cy = oy + (g.y + .5) * s, ang = [-Math.PI / 2, Math.PI / 2, Math.PI, 0][nf];
      const bob = 1 + .08 * Math.sin(t * 5);
      c.translate(cx + Math.cos(ang) * s * .42 * bob, cy + Math.sin(ang) * s * .42 * bob + s * .05); c.rotate(ang);
      c.fillStyle = 'rgba(255,226,140,.85)';
      c.beginPath(); c.moveTo(s * .09, 0); c.lineTo(-s * .05, -s * .08); c.lineTo(-s * .02, 0); c.lineTo(-s * .05, s * .08); c.closePath(); c.fill();
    }
  }
  c.restore();
}

/* a guard: dark uniform, cap, torch held out in front */
/* a security guard, drawn to sit with the hero: big head, peaked cap with a gold badge, navy uniform,
   a walkie-talkie on the shoulder and a torch held out the way he is looking */
function drawGuard(c, x, y, s, g) {
  c.save(); c.translate(x, y);
  c.globalAlpha = g.alpha == null ? 1 : g.alpha;
  c.lineJoin = 'round';
  const ol = Math.max(1, s * .024), OL = '#0b0e15';
  const NAVY = '#26324a', NAVY2 = '#33425f', SKIN = '#e0a985', SKIN2 = '#b97e5c', GOLD = '#f2c14e';
  const stroke = () => { c.strokeStyle = OL; c.lineWidth = ol; c.stroke(); };
  if (g.ko > 0) {
    // knocked out: flat on his back, cap rolled off, stars going round
    const k = Math.min(1, g.ko);
    c.fillStyle = 'rgba(0,0,0,.35)'; ell(c, 0, s * .3, s * .36, s * .09); c.fill();
    c.save(); c.translate(0, s * .2); c.rotate(-Math.PI / 2 * k);
    c.fillStyle = '#141a26'; rr(c, -s * .16, s * .14, s * .13, s * .1, s * .04); c.fill(); rr(c, s * .03, s * .14, s * .13, s * .1, s * .04); c.fill();
    c.fillStyle = NAVY; rr(c, -s * .21, -s * .1, s * .42, s * .28, s * .12); c.fill(); stroke();
    c.fillStyle = SKIN; ell(c, 0, -s * .24, s * .17, s * .16); c.fill(); stroke();
    c.strokeStyle = OL; c.lineWidth = ol * 1.2; // crossed-out eyes
    for (const ex of [-s * .06, s * .06]) { c.beginPath(); c.moveTo(ex - s * .025, -s * .27); c.lineTo(ex + s * .025, -s * .22); c.moveTo(ex + s * .025, -s * .27); c.lineTo(ex - s * .025, -s * .22); c.stroke(); }
    c.restore();
    c.save(); c.translate(-s * .3 * k, s * .22); c.rotate(.5 * k); // the cap, rolled away
    c.fillStyle = NAVY; c.beginPath(); c.ellipse(0, 0, s * .12, s * .07, 0, Math.PI, TAU); c.fill(); stroke();
    c.fillStyle = '#10141d'; rr(c, -s * .13, -s * .005, s * .26, s * .04, s * .02); c.fill();
    c.restore();
    if (k >= 1) for (let i = 0; i < 3; i++) { const a = g.t * 4 + i * TAU / 3; c.fillStyle = GOLD; drawStar(c, s * .05 + Math.cos(a) * s * .2, -s * .08 + Math.sin(a) * s * .06, s * .045); }
    c.restore(); return;
  }
  const fx = g.face === 2 ? -1 : g.face === 3 ? 1 : 0, fy = g.face === 0 ? -1 : g.face === 1 ? 1 : 0;
  const mv = g.moving || 0, ph = Math.sin(g.walk * TAU) * mv, bob = -Math.abs(Math.cos(g.walk * TAU)) * s * .03 * mv;
  const sway = mv ? 0 : Math.sin((g.t || 0) * 1.6 + x * .01) * s * .006;
  c.fillStyle = 'rgba(0,0,0,.38)'; ell(c, 0, s * .33, s * .28, s * .085); c.fill();
  // boots
  for (const i of [-1, 1]) { const o = i * ph * s * .06; c.fillStyle = '#121620'; rr(c, i * s * .11 - s * .09 + (fx ? o : 0), s * .2 + (fy ? o * .6 : 0), s * .18, s * .12, s * .05); c.fill(); stroke(); }
  c.translate(0, bob + sway);
  // body: navy jacket, light shirt at the collar, belt
  const gr = c.createLinearGradient(-s * .22, -s * .1, s * .22, s * .25);
  gr.addColorStop(0, NAVY2); gr.addColorStop(1, '#1b2436');
  c.fillStyle = gr; rr(c, -s * .23, -s * .1, s * .46, s * .34, s * .14); c.fill(); stroke();
  if (fy >= 0) {
    c.fillStyle = '#bcd3ea'; c.beginPath(); c.moveTo(-s * .07 + fx * s * .05, -s * .095); c.lineTo(fx * s * .05, s * .0); c.lineTo(s * .07 + fx * s * .05, -s * .095); c.closePath(); c.fill();
    c.fillStyle = GOLD; drawStar(c, (fx >= 0 ? -s * .12 : s * .12) + fx * s * .05, s * .02, s * .04); // badge
  }
  c.fillStyle = '#0f131b'; c.fillRect(-s * .23, s * .13, s * .46, s * .04);
  c.fillStyle = '#c9ced6'; rr(c, -s * .03 + fx * s * .06, s * .125, s * .06, s * .05, s * .01); c.fill();
  // walkie-talkie on the shoulder away from the torch
  const wx = fx ? -fx * s * .18 : -s * .19;
  c.fillStyle = '#20242b'; rr(c, wx - s * .035, -s * .14, s * .07, s * .1, s * .015); c.fill(); stroke();
  c.strokeStyle = '#20242b'; c.lineWidth = ol; c.beginPath(); c.moveTo(wx + s * .02, -s * .14); c.lineTo(wx + s * .02, -s * .21); c.stroke();
  c.fillStyle = '#ff5a4a'; ell(c, wx + s * .02, -s * .215, s * .012, s * .012); c.fill();
  // torch arm, held out the way he is looking
  const ax = fx * s * .22 + (fy ? s * .19 : 0), ay = s * .06 + fy * s * .1;
  c.fillStyle = NAVY; ell(c, ax, ay, s * .075, s * .075); c.fill(); stroke();
  c.save(); c.translate(ax, ay); c.rotate(Math.atan2(fy || 0, fx || (fy ? 0 : 1)) || 0);
  c.fillStyle = '#3a3f48'; rr(c, -s * .01, -s * .03, s * .12, s * .06, s * .015); c.fill(); stroke();
  c.fillStyle = '#d8dde4'; rr(c, s * .1, -s * .04, s * .04, s * .08, s * .015); c.fill();
  c.restore();
  c.globalCompositeOperation = 'lighter';
  const lx = ax + fx * s * .17, ly = ay + fy * s * .17, lg = c.createRadialGradient(lx, ly, 0, lx, ly, s * .2);
  lg.addColorStop(0, 'rgba(255,248,210,.95)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = lg; ell(c, lx, ly, s * .2, s * .2); c.fill();
  c.globalCompositeOperation = 'source-over';
  // head
  const hx = fx * s * .03, hy = -s * .23;
  const hg = c.createRadialGradient(hx - s * .06, hy - s * .05, s * .02, hx, hy, s * .21);
  hg.addColorStop(0, '#f0c3a1'); hg.addColorStop(1, SKIN2);
  c.fillStyle = hg; ell(c, hx, hy, s * .19, s * .18); c.fill(); stroke();
  if (fy >= 0) { // face: stern brows, eyes, a moustache
    const ex = hx + fx * s * .07;
    c.fillStyle = OL;
    for (const d of [-1, 1]) { if (fx && d === -fx) continue; ell(c, ex + d * s * .055, hy + s * .03, s * .02, s * .026); c.fill(); }
    c.strokeStyle = OL; c.lineWidth = ol * 1.3; c.lineCap = 'round';
    for (const d of [-1, 1]) { if (fx && d === -fx) continue; c.beginPath(); c.moveTo(ex + d * s * .09, hy - s * .015); c.lineTo(ex + d * s * .025, hy + s * .005); c.stroke(); }
    c.fillStyle = '#4a2e1c'; c.beginPath(); c.ellipse(ex, hy + s * .085, s * (fx ? .045 : .07), s * .022, 0, 0, TAU); c.fill();
  } else { c.fillStyle = 'rgba(0,0,0,.12)'; ell(c, hx, hy + s * .06, s * .14, s * .08); c.fill(); }
  // cap: crown, band, gold badge, brim pointing the way he looks
  c.fillStyle = NAVY; c.beginPath(); c.ellipse(hx, hy - s * .07, s * .2, s * .13, 0, Math.PI, TAU); c.fill(); stroke();
  c.fillStyle = '#10141d'; c.fillRect(hx - s * .19, hy - s * .085, s * .38, s * .04);
  if (fy >= 0) { c.fillStyle = GOLD; ell(c, hx + fx * s * .08, hy - s * .14, s * .035, s * .03); c.fill(); }
  c.fillStyle = '#0b0f17';
  if (fy > 0 && !fx) rr(c, hx - s * .17, hy - s * .06, s * .34, s * .06, s * .03);
  else if (fx) rr(c, hx + fx * s * .1 - s * .08, hy - s * .065, s * .16, s * .05, s * .025);
  else rr(c, hx - s * .13, hy - s * .2, s * .26, s * .04, s * .02);
  c.fill();
  if (g.alert > 0) { // the moment he notices something
    const k = Math.min(1, g.alert * 2.2), by = hy - s * .34 - k * s * .08;
    c.fillStyle = '#ff3b3b'; rr(c, -s * .07, by - s * .17, s * .14, s * .2, s * .05); c.fill(); stroke();
    c.fillStyle = '#fff'; rr(c, -s * .025, by - s * .14, s * .05, s * .1, s * .02); c.fill(); ell(c, 0, by - s * .005, s * .028, s * .028); c.fill();
  }
  c.restore();
}
function drawStar(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; i ? c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2) : c.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  c.closePath(); c.fill();
}

/* broken glass scattered over the floor */
function paintGlass(c, s, rnd) {
  for (let i = 0; i < 14; i++) {
    const x = s * (.1 + rnd() * .8), y = s * (.1 + rnd() * .8), r0 = s * (.04 + rnd() * .09), a = rnd() * TAU;
    c.beginPath();
    for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3 + (rnd() - .5) * .9, d = r0 * (.5 + rnd() * .7); k ? c.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d) : c.moveTo(x + Math.cos(b) * d, y + Math.sin(b) * d); }
    c.closePath();
    c.fillStyle = 'rgba(190,230,255,' + (.25 + rnd() * .3) + ')'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, s * .012); c.stroke();
  }
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.9)'; const x = s * (.1 + rnd() * .8), y = s * (.1 + rnd() * .8); c.fillRect(x, y, Math.max(1, s * .02), Math.max(1, s * .02)); }
}

/* a coiled spare fuse with a little spark */
function drawFuseCoil(c, x, y, s, t) {
  c.save(); c.translate(x, y + Math.sin(t * 3) * s * .03);
  c.fillStyle = 'rgba(0,0,0,.35)'; ell(c, 0, s * .26, s * .2, s * .06); c.fill();
  c.lineCap = 'round';
  c.strokeStyle = '#3d2c18'; c.lineWidth = s * .075;
  c.beginPath(); for (let a = 0; a < TAU * 2.4; a += .2) { const r = s * (.05 + a * .018); const px = Math.cos(a) * r, py = Math.sin(a) * r * .7; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  c.strokeStyle = '#e0bb80'; c.lineWidth = s * .045; c.stroke();
  const ex = Math.cos(TAU * 2.4) * s * .32, ey = Math.sin(TAU * 2.4) * s * .32 * .7;
  c.globalCompositeOperation = 'lighter';
  const sg = c.createRadialGradient(ex, ey, 0, ex, ey, s * .18);
  sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(.3, 'rgba(255,190,60,.8)'); sg.addColorStop(1, 'rgba(255,90,20,0)');
  c.fillStyle = sg; ell(c, ex, ey, s * .18 * (.8 + .2 * Math.sin(t * 30)), s * .18); c.fill();
  c.restore();
}

/* a mirror bolted on top of a crate: '/' (m 1) or '\' (m 2). px, py: top-left of the crate's cell. */
function drawMirror(c, px, py, s, hh, m, glow) {
  const top = py - hh, p = s * .16;
  const x0 = px + p, x1 = px + s - p, y0 = top + p, y1 = top + s - p;
  const a = m === 1 ? [x0, y1, x1, y0] : [x0, y0, x1, y1];
  c.save(); c.lineCap = 'round';
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = s * .2; c.beginPath(); c.moveTo(a[0], a[1] + s * .04); c.lineTo(a[2], a[3] + s * .04); c.stroke();
  const g = c.createLinearGradient(a[0], a[1], a[2], a[3]);
  g.addColorStop(0, '#9fb3c4'); g.addColorStop(.5, '#f4fbff'); g.addColorStop(1, '#8aa0b3');
  c.strokeStyle = g; c.lineWidth = s * .14; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke();
  c.strokeStyle = 'rgba(40,60,80,.8)'; c.lineWidth = Math.max(1, s * .02); c.stroke();
  if (glow) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = glow; c.lineWidth = s * .1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); }
  c.restore();
}
/* the green receiver: a steel post with a lens. on: a green beam is reaching it */
function drawReceiver(c, px, py, s, hh, on, t) {
  const p = s * .1, top = py - hh * 1.6, w = s - p * 2;
  const fg = c.createLinearGradient(0, top, 0, py + s);
  fg.addColorStop(0, '#5c6672'); fg.addColorStop(1, '#2b3139');
  c.fillStyle = fg; rr(c, px + p, top, w, s + hh * 1.6 - p, s * .1); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = Math.max(1, s * .02); c.stroke();
  const cx = px + s / 2, cy = py + s * .5 - hh * .55, r = s * .22; // the lens sits at beam height, so beams meet it square on
  c.fillStyle = '#10151a'; ell(c, cx, cy, r * 1.25, r * 1.25); c.fill();
  const g = c.createRadialGradient(cx - r * .3, cy - r * .3, 0, cx, cy, r);
  if (on) { g.addColorStop(0, '#eafff2'); g.addColorStop(.5, '#3dff8a'); g.addColorStop(1, '#0d7a3a'); }
  else { g.addColorStop(0, '#5b6b62'); g.addColorStop(1, '#1d2a23'); }
  c.fillStyle = g; ell(c, cx, cy, r, r); c.fill();
  if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(cx, cy, 0, cx, cy, r * 3); h.addColorStop(0, 'rgba(80,255,150,' + (.5 + .2 * Math.sin(t * 6)) + ')'); h.addColorStop(1, 'rgba(80,255,150,0)'); c.fillStyle = h; ell(c, cx, cy, r * 3, r * 3); c.fill(); c.restore(); }
}
/* floor switches: power (kind 1, a lever) and lights (kind 2, a bulb). on: power is on / lights are on */
function drawSwitch(c, x, y, s, kind, on, t) {
  const p = s * .14, w = s - p * 2;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + p + s * .03, y + p + s * .05, w, w, s * .1); c.fill();
  const g = c.createLinearGradient(x, y, x, y + s);
  g.addColorStop(0, '#59616c'); g.addColorStop(1, '#353b44');
  c.fillStyle = g; rr(c, x + p, y + p, w, w, s * .1); c.fill();
  c.strokeStyle = kind === 1 ? (on ? '#ffd23a' : '#7a6a3a') : (on ? '#fff3c4' : '#8a8a7a'); c.lineWidth = Math.max(1.5, s * .035); c.stroke();
  const cx = x + s / 2, cy = y + s / 2;
  if (kind === 1) { // a lightning bolt and a lever
    c.fillStyle = on ? '#ffd23a' : '#6b6450';
    c.beginPath(); c.moveTo(cx + s * .05, cy - s * .2); c.lineTo(cx - s * .1, cy + s * .03); c.lineTo(cx, cy + s * .03); c.lineTo(cx - s * .05, cy + s * .2); c.lineTo(cx + s * .1, cy - s * .03); c.lineTo(cx, cy - s * .03); c.closePath(); c.fill();
    if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(cx, cy, 0, cx, cy, s * .45); h.addColorStop(0, 'rgba(255,210,60,' + (.35 + .15 * Math.sin(t * 5)) + ')'); h.addColorStop(1, 'rgba(255,210,60,0)'); c.fillStyle = h; ell(c, cx, cy, s * .45, s * .45); c.fill(); c.restore(); }
  } else { // a light bulb
    c.fillStyle = on ? '#fff3c4' : '#9a9888'; ell(c, cx, cy - s * .04, s * .13, s * .13); c.fill();
    c.fillStyle = '#6d7178'; c.fillRect(cx - s * .07, cy + s * .08, s * .14, s * .09);
    if (!on) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(cx, cy, 0, cx, cy, s * .4); h.addColorStop(0, 'rgba(255,240,180,' + (.25 + .2 * Math.sin(t * 4)) + ')'); h.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = h; ell(c, cx, cy, s * .4, s * .4); c.fill(); c.restore(); }
  }
}
const VENT_COLS = ['#5fd0ff', '#ffb347', '#c38bff', '#7dff9a'];
/* a vent grille on the floor; both ends of a pair share a colour */
function drawVent(c, x, y, s, k) {
  const p = s * .1, w = s - p * 2, col = VENT_COLS[k % VENT_COLS.length];
  c.fillStyle = '#14181d'; rr(c, x + p, y + p, w, w, s * .08); c.fill();
  c.strokeStyle = '#8a939e'; c.lineWidth = Math.max(1, s * .03);
  for (let i = 1; i < 5; i++) { const yy = y + p + w * i / 5; c.beginPath(); c.moveTo(x + p + s * .05, yy); c.lineTo(x + s - p - s * .05, yy); c.stroke(); }
  c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * .05); rr(c, x + p, y + p, w, w, s * .08); c.stroke();
}
/* a patch of deep shadow: guards do not see you in it */
function drawShadowPatch(c, x, y, s) {
  const g = c.createRadialGradient(x + s / 2, y + s / 2, s * .1, x + s / 2, y + s / 2, s * .62);
  g.addColorStop(0, 'rgba(0,0,0,.78)'); g.addColorStop(.7, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - s * .1, y - s * .1, s * 1.2, s * 1.2);
}

/* a pressure plate: on while something weighs it down */
function drawPlate(c, x, y, s, on, t) {
  const p = s * .16, w = s - p * 2;
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x + p - s * .02, y + p - s * .02, w + s * .04, w + s * .04, s * .1); c.fill();
  const g = c.createLinearGradient(x, y + p, x, y + s - p);
  if (on) { g.addColorStop(0, '#6f7a3a'); g.addColorStop(1, '#4a5226'); } else { g.addColorStop(0, '#c9ced6'); g.addColorStop(1, '#8b929c'); }
  c.fillStyle = g; rr(c, x + p, y + p + (on ? s * .03 : 0), w, w - (on ? s * .03 : s * .05), s * .08); c.fill();
  c.strokeStyle = on ? 'rgba(200,255,90,.9)' : 'rgba(255,214,90,.75)'; c.lineWidth = Math.max(1.5, s * .035); c.stroke();
  if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(x + s / 2, y + s / 2, 0, x + s / 2, y + s / 2, s * .5); h.addColorStop(0, 'rgba(190,255,80,.35)'); h.addColorStop(1, 'rgba(190,255,80,0)'); c.fillStyle = h; ell(c, x + s / 2, y + s / 2, s * .5, s * .5); c.fill(); c.restore(); }
}
/* a door in a wall: a striped steel shutter when shut, open rails when open */
function drawDoorOpen(c, x, y, s) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + s * .02, s * .1, s * .96); c.fillRect(x + s * .9, y + s * .02, s * .1, s * .96);
  c.fillStyle = '#7b828c'; c.fillRect(x + s * .02, y, s * .05, s); c.fillRect(x + s * .93, y, s * .05, s);
}
function drawDoorShut(c, x, py, s, hh, t) {
  const top = py - hh, H = s + hh;
  c.save(); rr(c, x + s * .03, top, s * .94, H, s * .06); c.clip();
  c.fillStyle = '#e9c93a'; c.fillRect(x, top, s, H);
  c.fillStyle = '#23252a';
  for (let k = -H; k < s + H; k += s * .28) { c.beginPath(); c.moveTo(x + k, top + H); c.lineTo(x + k + s * .14, top + H); c.lineTo(x + k + s * .14 + H, top); c.lineTo(x + k + H, top); c.fill(); }
  const g = c.createLinearGradient(0, top, 0, top + H); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
  c.fillStyle = g; c.fillRect(x, top, s, H);
  c.restore();
  c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = Math.max(1, s * .025); rr(c, x + s * .03, top, s * .94, H, s * .06); c.stroke();
}

/* a small transistor radio on a side table. playing: notes and a pulsing speaker */
function drawRadio(c, px, py, s, hh, playing, t) {
  const ol = Math.max(1, s * .022);
  // the side table: a round wooden top on one leg
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, px + s * .5, py + s * .8, s * .3, s * .08); c.fill();
  c.fillStyle = '#3a2a1e'; rr(c, px + s * .46, py + s * .45, s * .08, s * .36, s * .02); c.fill();
  c.fillStyle = '#2a1e15'; ell(c, px + s * .5, py + s * .8, s * .16, s * .05); c.fill();
  const tg = c.createLinearGradient(0, py + s * .3, 0, py + s * .55);
  tg.addColorStop(0, '#9a6a44'); tg.addColorStop(1, '#6e4a2e');
  c.fillStyle = '#5a3c25'; ell(c, px + s * .5, py + s * .5, s * .36, s * .14); c.fill();
  c.fillStyle = tg; ell(c, px + s * .5, py + s * .46, s * .36, s * .14); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = ol; c.stroke();
  // the radio, about half a square wide
  const b = playing ? Math.abs(Math.sin(t * 14)) * s * .012 : 0;
  const x = px + s * .29, w = s * .42, top = py + s * .2 - b, H = s * .25;
  c.strokeStyle = '#2a2f36'; c.lineWidth = Math.max(1, s * .02); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + w * .82, top + s * .02); c.lineTo(x + w * 1.05, top - s * .16); c.stroke();
  const g = c.createLinearGradient(0, top, 0, top + H);
  g.addColorStop(0, '#e9e1cf'); g.addColorStop(1, '#b9ad93');
  c.fillStyle = g; rr(c, x, top, w, H, s * .05); c.fill();
  c.strokeStyle = '#3a3226'; c.lineWidth = ol; c.stroke();
  c.fillStyle = '#c0392b'; rr(c, x, top + H * .62, w, H * .38, s * .04); c.fill();
  const sx = x + w * .3, sy = top + H * .45, sr = s * .075 * (playing ? 1 + .1 * Math.sin(t * 22) : 1);
  c.fillStyle = '#2b2f35'; ell(c, sx, sy, sr, sr); c.fill();
  c.strokeStyle = '#59606b'; c.lineWidth = Math.max(1, s * .01); ell(c, sx, sy, sr * .55, sr * .55); c.stroke();
  c.fillStyle = playing ? '#ffe08a' : '#8f8672'; rr(c, x + w * .55, top + H * .22, w * .35, H * .2, s * .015); c.fill();
  c.fillStyle = '#3a3226'; ell(c, x + w * .72, top + H * .62, s * .025, s * .025); c.fill();
  if (playing) { c.save(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(sx, sy, 0, sx, sy, s * .4); h.addColorStop(0, 'rgba(255,220,120,.3)'); h.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = h; ell(c, sx, sy, s * .4, s * .4); c.fill(); c.restore(); }
}

/* a can of freeze spray lying on the floor, bobbing and glinting */
function drawCan(c, x, y, s, t) {
  const b = Math.sin(t * 3) * s * .04, h = s * .42, w = s * .2, top = y - h * .55 + b;
  c.fillStyle = 'rgba(0,0,0,.35)'; ell(c, x, y + s * .28, s * .17, s * .06); c.fill();
  c.save(); c.globalCompositeOperation = 'lighter';
  const g0 = c.createRadialGradient(x, y + b, 0, x, y + b, s * .45); g0.addColorStop(0, 'rgba(120,210,255,' + (.35 + .15 * Math.sin(t * 4)) + ')'); g0.addColorStop(1, 'rgba(120,210,255,0)');
  c.fillStyle = g0; ell(c, x, y + b, s * .45, s * .45); c.fill(); c.restore();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#3a8fd0'); g.addColorStop(.45, '#bfe8ff'); g.addColorStop(1, '#2a6fa8');
  c.fillStyle = g; rr(c, x - w / 2, top, w, h, w * .25); c.fill();
  c.strokeStyle = 'rgba(0,30,60,.7)'; c.lineWidth = Math.max(1, s * .015); c.stroke();
  c.fillStyle = '#e8eef3'; rr(c, x - w * .3, top - s * .06, w * .6, s * .07, s * .015); c.fill(); // cap
  c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1, s * .018); const cy = top + h * .55, r = w * .3;
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, cy - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke(); }
}

/* a laser emitter fixed to the wall: a steel housing, a coloured lens facing the room, and a chevron for the direction.
   x, y: where the beam leaves it. next (blinking lasers only): a ring showing whether it fires after your next step */
function drawEmitter(c, x, y, s, d, col, on, next, t) {
  const DXs = [0, 0, -1, 1], DYs = [-1, 1, 0, 0], dx = DXs[d], dy = DYs[d];
  const horiz = dx !== 0, dep = s * .28, wid = s * .48;
  const cx = x - dx * dep * .5, cy = y - dy * dep * .5, w = horiz ? dep : wid, h = horiz ? wid : dep;
  c.save();
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, cx - w / 2 + s * .02, cy - h / 2 + s * .03, w, h, s * .05); c.fill();
  const g = c.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
  g.addColorStop(0, '#8a929d'); g.addColorStop(1, '#3c424b');
  c.fillStyle = g; rr(c, cx - w / 2, cy - h / 2, w, h, s * .05); c.fill();
  c.strokeStyle = '#11151b'; c.lineWidth = Math.max(1, s * .022); c.stroke();
  c.strokeStyle = 'rgba(' + col + ',.85)'; c.lineWidth = Math.max(1.5, s * .03); rr(c, cx - w / 2 + s * .03, cy - h / 2 + s * .03, w - s * .06, h - s * .06, s * .03); c.stroke();
  // chevron pointing the way it fires
  c.fillStyle = 'rgba(' + col + ',.9)';
  c.translate(cx - dx * dep * .12, cy - dy * dep * .12); c.rotate(Math.atan2(dy, dx));
  c.beginPath(); c.moveTo(s * .06, 0); c.lineTo(-s * .04, -s * .07); c.lineTo(-s * .04, s * .07); c.closePath(); c.fill();
  c.restore();
  // the lens
  const lx = x, ly = y;
  c.fillStyle = '#0d1014'; ell(c, lx, ly, s * .095, s * .095); c.fill();
  c.fillStyle = 'rgba(' + col + ',' + (on ? 1 : .35) + ')'; ell(c, lx, ly, s * .065, s * .065); c.fill();
  if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const h2 = c.createRadialGradient(lx, ly, 0, lx, ly, s * .2); h2.addColorStop(0, 'rgba(' + col + ',.7)'); h2.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = h2; ell(c, lx, ly, s * .2, s * .2); c.fill(); c.restore(); }
  if (next != null) { c.strokeStyle = 'rgba(' + col + ',' + (next ? .95 : .25) + ')'; c.lineWidth = Math.max(1.5, s * .03); ell(c, lx, ly, s * .14, s * .14); c.stroke(); }
}
/* where a laser's line meets the far wall: a dark plate with a ring in the laser's colour */
function drawCatcher(c, x, y, s, d, col) {
  const DXs = [0, 0, -1, 1], DYs = [-1, 1, 0, 0], dx = DXs[d], dy = DYs[d];
  const horiz = dx !== 0, dep = s * .14, wid = s * .4;
  const cx = x + dx * dep * .5, cy = y + dy * dep * .5, w = horiz ? dep : wid, h = horiz ? wid : dep;
  c.fillStyle = '#2b3038'; rr(c, cx - w / 2, cy - h / 2, w, h, s * .03); c.fill();
  c.strokeStyle = '#11151b'; c.lineWidth = Math.max(1, s * .02); c.stroke();
  c.fillStyle = '#0d1014'; ell(c, x, y, s * .075, s * .075); c.fill();
  c.strokeStyle = 'rgba(' + col + ',.9)'; c.lineWidth = Math.max(1.5, s * .03); ell(c, x, y, s * .075, s * .075); c.stroke();
}
